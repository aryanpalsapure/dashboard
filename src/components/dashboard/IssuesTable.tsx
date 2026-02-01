"use client";

import { useRouter } from "next/navigation";
import type { DetectedIssue, IssueStatus, IssueType } from "@/types";

const STATUS_STYLES: Record<IssueStatus, string> = {
  NEW: "bg-blue-500/20 text-blue-300 border border-blue-500/40",
  SPIKE: "bg-amber-500/20 text-amber-300 border border-amber-500/40",
  RECURRING: "bg-slate-500/20 text-slate-300 border border-slate-400/40",
};

const TYPE_STYLES: Record<IssueType, string> = {
  Error: "text-red-400",
  Crash: "text-orange-400",
  Latency: "text-yellow-400",
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffM = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffM / 60);
  if (diffM < 1) return "just now";
  if (diffM < 60) return `${diffM}m ago`;
  if (diffH < 24) return `${diffH}h ago`;
  return d.toLocaleDateString();
}

interface IssuesTableProps {
  issues: DetectedIssue[];
  spikeIds?: Set<string>;
}

export function IssuesTable({ issues, spikeIds = new Set() }: IssuesTableProps) {
  const router = useRouter();

  return (
    <div className="overflow-x-auto rounded border border-[var(--border)] bg-[var(--bg-secondary)]">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--bg-tertiary)]">
            <th className="px-4 py-2.5 font-medium text-[var(--text-muted)]">Issue summary</th>
            <th className="px-4 py-2.5 font-medium text-[var(--text-muted)] w-36">Service</th>
            <th className="px-4 py-2.5 font-medium text-[var(--text-muted)] w-24">Type</th>
            <th className="px-4 py-2.5 font-medium text-[var(--text-muted)] w-20">Count</th>
            <th className="px-4 py-2.5 font-medium text-[var(--text-muted)] w-28">Status</th>
            <th className="px-4 py-2.5 font-medium text-[var(--text-muted)] w-28">Last seen</th>
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => {
            const isSpike = spikeIds.has(issue.id) || issue.status === "SPIKE";
            return (
              <tr
                key={issue.id}
                onClick={() => router.push(`/issues/${issue.id}`)}
                className={`
                  border-b border-[var(--border)] cursor-pointer transition-colors
                  hover:bg-[var(--bg-tertiary)]
                  ${isSpike ? "bg-amber-950/20 border-l-2 border-l-amber-500" : ""}
                `}
              >
                <td className="px-4 py-2.5 font-mono text-xs max-w-md truncate" title={issue.summary}>
                  {issue.summary}
                </td>
                <td className="px-4 py-2.5 text-[var(--text-muted)]">{issue.serviceName}</td>
                <td className={`px-4 py-2.5 font-medium ${TYPE_STYLES[issue.issueType]}`}>
                  {issue.issueType}
                </td>
                <td className="px-4 py-2.5 tabular-nums">{issue.count}</td>
                <td className="px-4 py-2.5">
                  <span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[issue.status]}`}>
                    {issue.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-[var(--text-muted)]">{formatTime(issue.lastSeen)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
