"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
  X,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { Table, TBody, TD, TEmpty, TH, THead, TR } from "@/components/ui/DataTable";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/Dialog";
import { formatDate } from "@/lib/utils";

type Project = { id: string; name: string };
type Key = {
  id: string;
  name: string;
  prefix: string;
  projectId: string;
  isActive: boolean;
  lastUsedAt: Date | string | null;
  createdAt: Date | string;
  project: { name: string };
};

type FilterTab = "all" | "active" | "live" | "test" | "inactive";

function formatRequestError(caught: unknown, fallback: string): string {
  if (caught instanceof TypeError) {
    return "Could not reach the SoterAI server. Please verify the app server is running and refresh the page.";
  }
  return caught instanceof Error ? caught.message : fallback;
}

export function ApiKeyManager({ projects, keys }: { projects: Project[]; keys: Key[] }) {
  const router = useRouter();
  const [rawKey, setRawKey] = useState("");
  const [createdMeta, setCreatedMeta] = useState<{ id: string; name: string; prefix: string } | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState<Key | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Key | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<FilterTab>("all");

  const activeCount = useMemo(() => keys.filter((k) => k.isActive).length, [keys]);
  const liveCount = useMemo(() => keys.filter((k) => k.prefix.startsWith("ck_live_")).length, [keys]);
  const inactiveCount = keys.length - activeCount;

  const filteredKeys = useMemo(() => {
    const q = query.trim().toLowerCase();
    return keys.filter((k) => {
      if (tab === "active" && !k.isActive) return false;
      if (tab === "inactive" && k.isActive) return false;
      if (tab === "live" && !k.prefix.startsWith("ck_live_")) return false;
      if (tab === "test" && !k.prefix.startsWith("ck_test_")) return false;
      if (!q) return true;
      return (
        k.name.toLowerCase().includes(q) ||
        k.prefix.toLowerCase().includes(q) ||
        k.project.name.toLowerCase().includes(q)
      );
    });
  }, [keys, query, tab]);

  async function createKey(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setLoading(true);
    setError("");
    setSuccess("");
    setCopied(false);
    try {
      const form = new FormData(formElement);
      const response = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          projectId: form.get("projectId"),
          environment: form.get("environment"),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "API key generation failed.");
      setRawKey(data.apiKey);
      setCreatedMeta({
        id: data.id ?? "",
        name: data.name ?? String(form.get("name") ?? ""),
        prefix: data.prefix ?? "",
      });
      setSuccess("API key generated successfully.");
      setTimeout(() => setSuccess(""), 4000);
      formElement.reset();
      router.refresh();
    } catch (caught) {
      setError(formatRequestError(caught, "API key generation failed."));
    } finally {
      setLoading(false);
    }
  }

  async function applyKeyStatus(key: Key, nextActive: boolean) {
    setUpdatingId(key.id);
    setError("");
    try {
      const response = await fetch("/api/api-keys", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: key.id, isActive: nextActive }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "API key update failed.");
      setConfirmDeactivate(null);
      router.refresh();
    } catch (caught) {
      setError(formatRequestError(caught, "API key update failed."));
    } finally {
      setUpdatingId("");
    }
  }

  async function deleteKey(key: Key) {
    setDeletingId(key.id);
    setError("");
    try {
      const response = await fetch("/api/api-keys", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: key.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "API key deletion failed.");
      if (createdMeta?.id === key.id) {
        setRawKey("");
        setCreatedMeta(null);
      }
      setConfirmDelete(null);
      setSuccess(`Credential "${key.name}" deleted permanently.`);
      setTimeout(() => setSuccess(""), 4000);
      router.refresh();
    } catch (caught) {
      setError(formatRequestError(caught, "API key deletion failed."));
    } finally {
      setDeletingId("");
    }
  }

  async function copyKey() {
    if (!rawKey) return;
    await navigator.clipboard.writeText(rawKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Credential Summary Strip */}
      <section aria-label="Credential overview" className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Active credentials"
          value={activeCount}
          detail={`${keys.length} total keys across ${projects.length} project${projects.length === 1 ? "" : "s"}`}
          icon={ShieldCheck}
        />
        <StatCard
          label="Live production keys"
          value={liveCount}
          detail="Scoped ck_live_ credentials"
          icon={KeyRound}
        />
        <StatCard
          label="Inactive / revoked"
          value={inactiveCount}
          detail="Immediately rejected at gateway"
          icon={ShieldOff}
        />
      </section>

      {!projects.length && (
        <div className="warn-card flex flex-wrap items-center justify-between gap-3">
          <span>You need a project before you can issue an API key.</span>
          <Link href="/dashboard/projects/new" className="text-xs font-semibold underline">
            Create your first project →
          </Link>
        </div>
      )}

      {/* Enterprise Key Issuance Panel */}
      <section aria-labelledby="issue-key-heading" className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-2)]/60 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]">
              <KeyRound size={14} aria-hidden="true" />
            </span>
            <div>
              <h2 id="issue-key-heading" className="text-sm font-semibold text-[var(--text)]">
                Issue new API key
              </h2>
            </div>
          </div>
          <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
            SHA-256 pepper-hashed
          </span>
        </div>

        <form
          onSubmit={createKey}
          className="grid gap-4 p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_185px_auto] md:items-end"
        >
          <div>
            <label htmlFor="api-key-name" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
              API Key Name
            </label>
            <input
              id="api-key-name"
              name="name"
              required
              minLength={2}
              maxLength={80}
              placeholder="Production gateway"
              className="h-11 w-full rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15"
            />
          </div>

          <div>
            <label htmlFor="api-key-project" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
              Project
            </label>
            <div className="relative">
              <select
                id="api-key-project"
                name="projectId"
                required
                defaultValue={projects[0]?.id}
                className="h-11 w-full appearance-none rounded-[10px] border border-[var(--border)] bg-[var(--bg)] pl-3 pr-9 text-sm font-medium text-[var(--text)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15"
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id} className="bg-[var(--surface)] text-[var(--text)]">
                    {project.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="api-key-environment" className="mb-1.5 block text-xs font-medium text-[var(--text-muted)]">
              Environment
            </label>
            <div className="relative">
              <select
                id="api-key-environment"
                name="environment"
                defaultValue="test"
                className="h-11 w-full appearance-none rounded-[10px] border border-[var(--border)] bg-[var(--bg)] pl-3 pr-9 text-sm font-medium text-[var(--text)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15"
              >
                <option value="test" className="bg-[var(--surface)] text-[var(--text)]">
                  Test (ck_test_)
                </option>
                <option value="live" className="bg-[var(--surface)] text-[var(--text)]">
                  Live (ck_live_)
                </option>
              </select>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !projects.length}
            className="button-primary h-11 shrink-0 px-5"
          >
            <Plus size={15} aria-hidden="true" />
            {loading ? "Generating..." : "Generate"}
          </button>
        </form>
      </section>

      {error && (
        <div className="danger-card" role="alert" aria-live="assertive">
          {error}
        </div>
      )}
      {success && (
        <div
          className="rounded-panel border border-[var(--success)]/30 bg-[var(--success)]/10 px-4 py-3 text-sm font-medium text-[var(--success)]"
          role="status"
          aria-live="polite"
        >
          {success}
        </div>
      )}

      {/* One-Time Secret Reveal Vault */}
      {rawKey && (
        <section
          aria-label="New secret key"
          className="card border-[var(--accent)]/40 bg-[var(--accent-soft)] p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]">
                <ShieldAlert size={16} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">
                  Store this secret key now — it will never be shown again
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {createdMeta?.name ? `Credential “${createdMeta.name}”` : "Credential"} generated. Save it in your secret manager or environment variables before leaving this page.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setRawKey("");
                setCreatedMeta(null);
              }}
              aria-label="Dismiss new API key banner"
              className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 font-mono text-xs text-[var(--text)]">
              {rawKey}
            </code>
            <button
              type="button"
              className="button-secondary h-10 shrink-0 px-4"
              onClick={copyKey}
              aria-label="Copy API key"
            >
              {copied ? <Check size={15} className="text-[var(--success)]" aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span>{copied ? "Copied" : "Copy key"}</span>
            </button>
          </div>
        </section>
      )}

      {/* Credential Registry Table */}
      <section aria-labelledby="keys-registry-heading" className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="keys-registry-heading" className="text-base font-semibold text-[var(--text)]">
              Issued credentials
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Deactivate temporarily, reactivate, or permanently delete unused credentials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                id="api-keys-search"
                name="api-keys-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name, prefix, project..."
                aria-label="Filter API keys"
                className="h-9 w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] pl-8 pr-7 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear API key filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Status/Environment Tabs */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter keys by status">
          {(
            [
              { key: "all", label: `All (${keys.length})` },
              { key: "active", label: `Active (${activeCount})` },
              { key: "live", label: `Live (${liveCount})` },
              { key: "test", label: `Test (${keys.length - liveCount})` },
              { key: "inactive", label: `Inactive (${inactiveCount})` },
            ] as const
          ).map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {keys.length === 0 ? (
          <div className="card p-10 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]">
              <KeyRound size={18} aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--text)]">No API keys issued yet</p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--text-muted)]">
              Use the issuance panel above to create your first key, then authenticate requests to{" "}
              <code className="font-mono">/api/guard/analyze</code> or test in the Playground.
            </p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <Table label="API keys" minWidth="52rem">
              <THead>
                <TR>
                  <TH>Credential</TH>
                  <TH>Key prefix</TH>
                  <TH>Project</TH>
                  <TH>Status</TH>
                  <TH>Last used</TH>
                  <TH>Created</TH>
                  <TH numeric>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {filteredKeys.length === 0 ? (
                  <TEmpty colSpan={7} message="No credentials match your current search or filter." />
                ) : (
                  filteredKeys.map((key) => {
                    const isLive = key.prefix.startsWith("ck_live_");
                    const isBusy = updatingId === key.id || deletingId === key.id;
                    return (
                      <TR key={key.id} interactive>
                        <TD>
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]">
                              <KeyRound size={13} aria-hidden="true" />
                            </span>
                            <span className="font-semibold text-[var(--text)]">{key.name}</span>
                          </div>
                        </TD>
                        <TD>
                          <div className="flex items-center gap-2">
                            <code className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-xs text-[var(--text)]">
                              {key.prefix}••••••••
                            </code>
                            <span className={isLive ? "badge-brand" : "badge-neutral"}>
                              {isLive ? "LIVE" : "TEST"}
                            </span>
                          </div>
                        </TD>
                        <TD>
                          <span className="text-xs font-medium text-[var(--text-muted)]">
                            {key.project.name}
                          </span>
                        </TD>
                        <TD>
                          <span className={key.isActive ? "badge-success" : "badge-neutral"}>
                            {key.isActive ? "Active" : "Inactive"}
                          </span>
                        </TD>
                        <TD className="whitespace-nowrap text-xs text-[var(--text-muted)]">
                          {key.lastUsedAt ? formatDate(key.lastUsedAt) : "Never"}
                        </TD>
                        <TD className="whitespace-nowrap text-xs text-[var(--text-muted)]">
                          {formatDate(key.createdAt)}
                        </TD>
                        <TD numeric>
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                if (key.isActive) {
                                  setConfirmDeactivate(key);
                                } else {
                                  void applyKeyStatus(key, true);
                                }
                              }}
                              className={`button-secondary button-sm ${
                                key.isActive ? "text-[var(--warning)]" : "text-[var(--success)]"
                              }`}
                            >
                              {updatingId === key.id
                                ? "Updating..."
                                : key.isActive
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDelete(key)}
                              aria-label={`Delete API key ${key.name}`}
                              title="Delete API key permanently"
                              className="button-secondary button-sm inline-flex items-center gap-1.5 text-[var(--danger)]"
                            >
                              <Trash2 size={13} aria-hidden="true" />
                              <span>{deletingId === key.id ? "Deleting..." : "Delete"}</span>
                            </button>
                          </div>
                        </TD>
                      </TR>
                    );
                  })
                )}
              </TBody>
            </Table>
          </div>
        )}
      </section>

      {/* Deactivate Confirmation Dialog */}
      <Dialog open={Boolean(confirmDeactivate)} onOpenChange={(open) => !open && setConfirmDeactivate(null)}>
        <DialogContent
          title="Deactivate API key?"
          description="Integrations authenticating with this credential will immediately receive 401 Unauthorized responses."
          size="sm"
        >
          <DialogBody>
            {confirmDeactivate && (
              <div className="surface space-y-2 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Credential</span>
                  <span className="font-semibold text-[var(--text)]">{confirmDeactivate.name}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Prefix</span>
                  <code className="font-mono text-[var(--text)]">{confirmDeactivate.prefix}••••••••</code>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Project</span>
                  <span className="font-medium text-[var(--text)]">{confirmDeactivate.project.name}</span>
                </div>
              </div>
            )}
          </DialogBody>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setConfirmDeactivate(null)}
              className="button-secondary button-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!confirmDeactivate || updatingId === confirmDeactivate.id}
              onClick={() => confirmDeactivate && void applyKeyStatus(confirmDeactivate, false)}
              className="button-danger button-sm"
            >
              {updatingId === confirmDeactivate?.id ? "Deactivating..." : "Deactivate key"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Permanent Delete Confirmation Dialog */}
      <Dialog open={Boolean(confirmDelete)} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <DialogContent
          title="Delete API key permanently?"
          description="This permanently removes the credential and revokes all access immediately. Historical guard logs remain intact."
          size="sm"
        >
          <DialogBody>
            {confirmDelete && (
              <div className="surface space-y-2 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Credential</span>
                  <span className="font-semibold text-[var(--text)]">{confirmDelete.name}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Prefix</span>
                  <code className="font-mono text-[var(--text)]">{confirmDelete.prefix}••••••••</code>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Project</span>
                  <span className="font-medium text-[var(--text)]">{confirmDelete.project.name}</span>
                </div>
              </div>
            )}
          </DialogBody>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="button-secondary button-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!confirmDelete || deletingId === confirmDelete.id}
              onClick={() => confirmDelete && void deleteKey(confirmDelete)}
              className="button-danger button-sm"
            >
              <Trash2 size={13} aria-hidden="true" />
              {deletingId === confirmDelete?.id ? "Deleting..." : "Delete permanently"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
