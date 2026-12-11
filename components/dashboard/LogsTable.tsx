import Link from "next/link";
import { KeyRound, Play, ShieldCheck } from "lucide-react";
import { RiskBadge } from "@/components/guard/RiskBadge";
import { Table, THead, TBody, TH, TR, TD } from "@/components/ui/DataTable";
import { formatDate } from "@/lib/utils";
import { FeedbackButtons } from "./FeedbackButtons";

interface StoredFinding {
  type: string;
  label: string;
  severity: string;
  score: number;
  message: string;
}

export interface LogRow {
  id: string;
  createdAt: Date | string;
  direction: string;
  action: string;
  riskScore: number;
  riskTypes: string[];
  reason: string;
  redactedText?: string | null;
  safeText?: string | null;
  metadata?: unknown;
}

export function LogsTable({ logs }: { logs: LogRow[] }) {
  if (!logs.length) {
    return (
      <div className="card p-8 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]">
          <ShieldCheck size={18} aria-hidden="true" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-[var(--text)]">No guard decisions yet</h3>
        <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--text-muted)]">
          Input and output guard telemetry will stream here as soon as your application or playground sends its first guarded request.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <Link href="/dashboard/api-keys" className="button-primary button-sm">
            <KeyRound size={13} aria-hidden="true" />
            Create API key
          </Link>
          <Link href="/playground" className="button-secondary button-sm">
            <Play size={13} aria-hidden="true" />
            Test in Playground
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="max-h-[70vh] overflow-auto">
        <Table label="Guard decisions" minWidth="54rem">
          <THead>
            <TR>
              <TH>Date</TH>
              <TH>Direction</TH>
              <TH>Action</TH>
              <TH numeric>Risk</TH>
              <TH>Risk types</TH>
              <TH>Reason</TH>
              <TH>Details</TH>
            </TR>
          </THead>
          <TBody>
            {logs.map((log) => {
              const findings = readFindings(log.metadata);
              const displayText = log.redactedText ?? log.safeText;
              return (
                <TR key={log.id} interactive>
                  <TD numeric className="whitespace-nowrap text-xs text-[var(--text-muted)]">
                    {formatDate(log.createdAt)}
                  </TD>
                  <TD className="text-xs font-medium text-[var(--text-muted)]">{log.direction}</TD>
                  <TD>
                    <RiskBadge action={log.action} />
                  </TD>
                  <TD numeric className="font-semibold text-[var(--text)]">
                    {log.riskScore}
                  </TD>
                  <TD className="max-w-48 text-xs text-[var(--text-muted)]">{log.riskTypes.join(", ")}</TD>
                  <TD className="max-w-72 text-xs leading-5 text-[var(--text)]">{log.reason}</TD>
                  <TD>
                    <details className="min-w-64">
                      <summary className="cursor-pointer text-xs font-semibold text-[var(--accent)] hover:underline">
                        View details
                      </summary>
                      <div className="surface mt-3 space-y-3 p-4">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-micro text-[var(--text-muted)]">
                            Redacted / safe text
                          </p>
                          <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-5 text-[var(--text)]">
                            {displayText ?? "No text retained for this decision."}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-micro text-[var(--text-muted)]">
                            Findings
                          </p>
                          {findings.length ? (
                            findings.map((finding, index) => (
                              <div
                                className="mt-2 border-t border-[var(--border)] pt-2 first:mt-1.5 first:border-t-0 first:pt-0"
                                key={`${finding.label}-${index}`}
                              >
                                <p className="text-xs font-semibold text-[var(--text)]">
                                  {finding.label} · {finding.severity}
                                </p>
                                <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{finding.message}</p>
                              </div>
                            ))
                          ) : (
                            <p className="mt-1.5 text-xs text-[var(--text-muted)]">No material findings.</p>
                          )}
                        </div>
                        <FeedbackButtons guardLogId={log.id} />
                      </div>
                    </details>
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </div>
    </div>
  );
}

function readFindings(metadata: unknown): StoredFinding[] {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return [];
  const findings = (metadata as Record<string, unknown>).findings;
  if (!Array.isArray(findings)) return [];
  return findings.filter((finding): finding is StoredFinding => {
    if (!finding || typeof finding !== "object" || Array.isArray(finding)) return false;
    const value = finding as Record<string, unknown>;
    return typeof value.label === "string" && typeof value.message === "string";
  });
}
