// SECURITY: Atomic rate limit + monthly metering.
// - Per-API-key RPM uses a fixed-window keyed by minute bucket.
// - Per-organization monthly metering uses a YYYY-MM bucket and is the
//   authoritative usage counter for plan enforcement.
// - The DB-backed UsageCounter remains as a per-day analytics aggregate.
//   Redis is the fast, atomic source for plan checks; DB is the slower,
//   queryable history.

import { getLocalCache, setLocalCache } from "./localCache";
import {
  AGENCY_LIMIT_PER_MONTH,
  AGENCY_RPM,
  ENTERPRISE_LIMIT_PER_MONTH,
  ENTERPRISE_RPM,
  FREE_PLAN_LIMIT_PER_MONTH,
  FREE_PLAN_RPM,
  PRO_LIMIT_PER_MONTH,
  PRO_RPM,
  STARTER_LIMIT_PER_MONTH,
  STARTER_RPM,
  USAGE_WARNING_THRESHOLD,
} from "./guard/constants";
import { db } from "./db";
import { getFallbackRedis, getRedis, type RedisLike } from "./redis";

export const PLAN_LIMITS: Record<string, number> = {
  FREE: FREE_PLAN_LIMIT_PER_MONTH,
  DEMO: FREE_PLAN_LIMIT_PER_MONTH,
  STARTER: STARTER_LIMIT_PER_MONTH,
  PRO: PRO_LIMIT_PER_MONTH,
  AGENCY: AGENCY_LIMIT_PER_MONTH,
  ENTERPRISE: ENTERPRISE_LIMIT_PER_MONTH,
};

export function planLimit(plan: string) {
  return PLAN_LIMITS[plan] ?? FREE_PLAN_LIMIT_PER_MONTH;
}

// Per-minute burst ceilings. See the rationale block in guard/constants.ts: the
// monthly meter enforces spend, this only bounds abuse, so it must stay above
// the sustained rate each plan sells or it becomes the de-facto quota.
export const PLAN_RPM: Record<string, number> = {
  FREE: FREE_PLAN_RPM,
  DEMO: FREE_PLAN_RPM,
  STARTER: STARTER_RPM,
  PRO: PRO_RPM,
  AGENCY: AGENCY_RPM,
  ENTERPRISE: ENTERPRISE_RPM,
};

export function planRpm(plan: string | null | undefined) {
  return (plan && PLAN_RPM[plan]) || FREE_PLAN_RPM;
}

function minuteBucketKey(identifier: string) {
  const minute = Math.floor(Date.now() / 60_000);
  return `crg:rl:${identifier}:m${minute}`;
}

function monthBucketKey(scope: string) {
  const now = new Date();
  const yyyymm = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  return `crg:meter:${scope}:${yyyymm}`;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

async function incrementWindow(redis: RedisLike, key: string, windowMs: number) {
  const count = await redis.incrBy(key, 1);
  // The TTL read is advisory — it only decides whether the expiry still needs
  // applying. It must never fail the call: the increment above has already been
  // committed, so a rejection here would send the caller into the fallback
  // store, which starts empty. A client that had already exhausted its window
  // would get a fresh allowance, and across pods the limit would stop being
  // global — the counter has to stay wherever the increment landed.
  let ttl: number;
  try {
    ttl = await redis.ttl(key);
  } catch {
    // TTL unknown: only (re-)apply the expiry for a freshly created key, never
    // for an established one — re-expiring on every request would slide the
    // window forward indefinitely and the counter would never reset.
    ttl = count === 1 ? -1 : 0;
  }
  // CRG-RT-013: incrBy + expire are two commands. If the expire after the first
  // increment was ever lost (process crash / partial failure), the key persists
  // with no TTL (-1) and would never reset — a permanent lockout. Self-heal by
  // re-applying the expiry whenever the key has no TTL.
  if (count === 1 || ttl < 0) {
    try {
      await redis.expire(key, Math.ceil(windowMs / 1000));
    } catch {
      // Best effort. A dropped expiry self-heals on the next request, which
      // observes ttl < 0 and re-applies it — and losing the write is not a
      // reason to discard the increment we already made.
    }
  }
  return { count, ttl };
}

// AVAILABILITY: a limiter that throws takes its whole route down with it, because
// every rate-limited route enforces the limit before doing any work — an
// unreachable Redis would otherwise turn sign-in and /api/guard/analyze into hard
// failures. Degrade to the process-local counter instead: per-instance rather
// than global, but still a real limit.
async function incrementWindowWithFallback(redis: RedisLike, key: string, windowMs: number) {
  try {
    return await incrementWindow(redis, key, windowMs);
  } catch {
    return incrementWindow(getFallbackRedis(), key, windowMs);
  }
}

export async function checkRedisRateLimit(
  identifier: string,
  limit: number,
  windowMs = 60_000,
  redis: RedisLike = getRedis(),
): Promise<RateLimitResult> {
  const key = minuteBucketKey(identifier);
  const { count, ttl } = await incrementWindowWithFallback(redis, key, windowMs);
  const effectiveTtl = ttl > 0 ? ttl : Math.ceil(windowMs / 1000);
  const resetAt = Date.now() + effectiveTtl * 1000;
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt };
}

export async function checkRedisFixedWindowRateLimit(
  identifier: string,
  limit: number,
  windowMs: number,
  redis: RedisLike = getRedis(),
): Promise<RateLimitResult> {
  const now = Date.now();
  const safeWindowMs = Math.max(1_000, windowMs);
  const bucket = Math.floor(now / safeWindowMs);
  const key = `crg:rl:${identifier}:w${safeWindowMs}:${bucket}`;
  const { count } = await incrementWindowWithFallback(redis, key, safeWindowMs);
  const resetAt = (bucket + 1) * safeWindowMs;
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt };
}

export interface MonthlyUsage {
  used: number;
  limit: number;
  remaining: number;
  warning: boolean;
  exceeded: boolean;
  ratio: number;
}

export async function recordMonthlyUsage(organizationId: string, projectId: string, plan: string, increment = 1, limitOverride?: number | null): Promise<MonthlyUsage> {
  const redis = getRedis();
  const orgKey = monthBucketKey(`org:${organizationId}`);
  const projectKey = monthBucketKey(`project:${projectId}`);
  const [used, projectUsed] = await Promise.all([
    redis.incrBy(orgKey, increment),
    redis.incrBy(projectKey, increment),
  ]);
  const expireSeconds = 60 * 60 * 24 * 35;
  await Promise.all([
    used === increment ? redis.expire(orgKey, expireSeconds) : Promise.resolve(),
    projectUsed === increment ? redis.expire(projectKey, expireSeconds) : Promise.resolve(),
  ]);

  const limit = limitOverride && limitOverride > 0 ? limitOverride : planLimit(plan);
  const ratio = limit > 0 ? used / limit : 0;
  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
    warning: ratio >= USAGE_WARNING_THRESHOLD && used <= limit,
    exceeded: used > limit,
    ratio,
  };
}

const MONTHLY_USAGE_CACHE_TTL_MS = 10_000;

export async function peekMonthlyUsage(organizationId: string, plan: string, limitOverride?: number | null): Promise<MonthlyUsage> {
  const orgKey = monthBucketKey(`org:${organizationId}`);
  const limit = limitOverride && limitOverride > 0 ? limitOverride : planLimit(plan);
  const cacheKey = `monthly-usage:${orgKey}:${limit}`;
  const cached = getLocalCache<MonthlyUsage>(cacheKey);
  if (cached) return cached;

  // AVAILABILITY: degrade to the fallback store when Redis is unreachable,
  // matching checkRedisRateLimit. A dead Redis must not turn authenticated
  // guard routes into hard 500s.
  let used: number;
  try {
    used = (await getRedis().get<number>(orgKey)) ?? 0;
  } catch {
    used = (await getFallbackRedis().get<number>(orgKey)) ?? 0;
  }
  const ratio = limit > 0 ? used / limit : 0;
  const usage: MonthlyUsage = {
    used,
    limit,
    remaining: Math.max(0, limit - used),
    warning: ratio >= USAGE_WARNING_THRESHOLD && used <= limit,
    exceeded: used > limit,
    ratio,
  };
  if (!usage.exceeded && ratio < 0.85) {
    setLocalCache(cacheKey, usage, MONTHLY_USAGE_CACHE_TTL_MS);
  }
  return usage;
}
/**
 * Backwards-compatible per-project monthly usage. Phase 2 callers used the
 * DB usage_counter aggregate. Phase 3 prefers Redis; the DB is still updated
 * (in lib/guard/persistence.ts) for analytics and for environments without
 * Redis.
 */
export async function checkMonthlyLimit(projectId: string, plan: string): Promise<MonthlyUsage & { allowed: boolean }> {
  // Try Redis first (project-scoped bucket).
  const redis = getRedis();
  const projectKey = monthBucketKey(`project:${projectId}`);
  const redisValue = await redis.get<number>(projectKey);
  let used: number;
  if (redisValue === null) {
    // Cold cache: derive from DB UsageCounter aggregate to avoid
    // under-reporting until the next request rehydrates Redis.
    const aggregate = await getMonthlyUsage(projectId);
    used = aggregate.requestCount;
  } else {
    used = redisValue;
  }
  const limit = planLimit(plan);
  const ratio = limit > 0 ? used / limit : 0;
  return {
    allowed: used < limit,
    used,
    limit,
    remaining: Math.max(0, limit - used),
    warning: ratio >= USAGE_WARNING_THRESHOLD && used < limit,
    exceeded: used >= limit,
    ratio,
  };
}

export async function getMonthlyUsage(projectId: string) {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const aggregate = await db.usageCounter.aggregate({
    where: { projectId, date: { gte: monthStart } },
    _sum: { requestCount: true, blockedCount: true, redactedCount: true },
  });
  return {
    requestCount: aggregate._sum.requestCount ?? 0,
    blockedCount: aggregate._sum.blockedCount ?? 0,
    redactedCount: aggregate._sum.redactedCount ?? 0,
  };
}

// --- Legacy in-memory bucket retained for tests + as a generic helper ---

type Bucket = { count: number; resetAt: number };
const memBuckets = new Map<string, Bucket>();
let lastCleanup = 0;

function cleanupBuckets(now: number) {
  if (now - lastCleanup < 60_000 && memBuckets.size < 10_000) return;
  for (const [key, bucket] of memBuckets) if (bucket.resetAt <= now) memBuckets.delete(key);
  lastCleanup = now;
}

export function checkMemoryRateLimit(identifier: string, limit: number, windowMs = 60_000) {
  const now = Date.now();
  cleanupBuckets(now);
  const current = memBuckets.get(identifier);
  if (!current || current.resetAt <= now) {
    memBuckets.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }
  current.count += 1;
  return { allowed: current.count <= limit, remaining: Math.max(0, limit - current.count), resetAt: current.resetAt };
}

export function resetRateLimitBucketsForTests() {
  memBuckets.clear();
  lastCleanup = 0;
}
