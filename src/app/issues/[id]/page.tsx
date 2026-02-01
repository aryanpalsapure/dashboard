"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { MOCK_ISSUES } from "@/data/mock";
import { AIChatPanel } from "@/components/AIChatPanel";
import type { DetectedIssue, IssueType } from "@/types";

const TYPE_STYLES: Record<IssueType, string> = {
  Error: "text-red-400",
  Crash: "text-orange-400",
  Latency: "text-yellow-400",
};

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString();
}

function CollapsibleStackTrace({ stackTrace }: { stackTrace: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded border border-[var(--border)] bg-[var(--bg-secondary)]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)]"
      >
        Stack trace
        <span className="text-[var(--text-muted)]">{open ? "▼" : "▶"}</span>
      </button>
      {open && (
        <pre className="max-h-64 overflow-auto border-t border-[var(--border)] bg-[var(--bg-primary)] p-4 font-mono text-xs text-[var(--text-primary)] whitespace-pre">
          {stackTrace}
        </pre>
      )}
    </div>
  );
}

export default function IssueDetailsPage() {
  const params = useParams();
  const id = params?.id as string;
  const issue = MOCK_ISSUES.find((i) => i.id === id) ?? null;
  const [chatOpen, setChatOpen] = useState(false);

  if (!issue) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8">
        <p className="text-[var(--text-muted)]">Issue not found</p>
        <Link href="/dashboard" className="text-[var(--accent)] hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-4xl space-y-8 p-6">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="text-sm text-[var(--text-muted)] hover:text-white"
          >
            ← Dashboard
          </Link>
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Analyze with AI
          </button>
        </header>

        <section>
          <h1 className="mb-2 font-mono text-lg font-semibold text-white">
            {issue.summary}
          </h1>
          <div className="flex flex-wrap gap-3 text-sm">
            <span className={TYPE_STYLES[issue.issueType]}>{issue.issueType}</span>
            <span className="text-[var(--text-muted)]">{issue.serviceName}</span>
            <span className="text-[var(--text-muted)]">Count: {issue.count}</span>
            <span className="rounded bg-slate-500/20 px-2 py-0.5 text-slate-300">
              {issue.status}
            </span>
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-medium text-[var(--text-muted)]">Timestamps</h2>
          <div className="flex flex-wrap gap-6 rounded border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3 font-mono text-sm">
            <span>First seen: {issue.firstSeen ? formatTime(issue.firstSeen) : "—"}</span>
            <span>Last seen: {formatTime(issue.lastSeen)}</span>
          </div>
        </section>

        {issue.stackTrace && (
          <section>
            <CollapsibleStackTrace stackTrace={issue.stackTrace} />
          </section>
        )}

        <section>
          <h2 className="mb-2 text-sm font-medium text-[var(--text-muted)]">Affected</h2>
          <div className="space-y-3">
            {issue.affectedServices?.length ? (
              <div>
                <span className="text-xs text-[var(--text-muted)]">Services: </span>
                <span className="font-mono text-sm">{issue.affectedServices.join(", ")}</span>
              </div>
            ) : null}
            {issue.affectedEndpoints?.length ? (
              <div>
                <span className="text-xs text-[var(--text-muted)]">Endpoints: </span>
                <span className="font-mono text-sm">{issue.affectedEndpoints.join(", ")}</span>
              </div>
            ) : null}
            {issue.affectedHosts?.length ? (
              <div>
                <span className="text-xs text-[var(--text-muted)]">Hosts: </span>
                <span className="font-mono text-sm">{issue.affectedHosts.join(", ")}</span>
              </div>
            ) : null}
          </div>
        </section>

        {issue.logSnippets && issue.logSnippets.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-medium text-[var(--text-muted)]">Evidence log snippets</h2>
            <div className="max-h-64 overflow-auto rounded border border-[var(--border)] bg-[var(--bg-primary)] font-mono text-xs">
              {issue.logSnippets.map((s, i) => (
                <div
                  key={i}
                  className="border-b border-[var(--border)] px-4 py-2 last:border-b-0"
                >
                  <span className="text-[var(--text-muted)]">{formatTime(s.timestamp)}</span>{" "}
                  <span
                    className={
                      s.level === "ERROR"
                        ? "text-red-400"
                        : s.level === "WARN"
                        ? "text-yellow-400"
                        : "text-[var(--text-muted)]"
                    }
                  >
                    [{s.level}]
                  </span>{" "}
                  {s.raw ?? s.message}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <AIChatPanel
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        context={{ issue }}
      />
    </>
  );
}
