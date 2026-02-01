"use client";

import { useState, useEffect } from "react";
import { IssuesTable } from "@/components/dashboard/IssuesTable";
import { TrendsCharts } from "@/components/dashboard/TrendsCharts";
import { MOCK_ISSUES, MOCK_TRENDS, MOCK_LATENCY_TRENDS } from "@/data/mock";
import type { DetectedIssue, TrendPoint } from "@/types";

function simulateNewLogs(issues: DetectedIssue[]): DetectedIssue[] {
  return issues.map((issue) => {
    const r = Math.random();
    if (r < 0.15) {
      return {
        ...issue,
        count: issue.count + Math.floor(Math.random() * 5) + 1,
        lastSeen: new Date().toISOString(),
        status: issue.count > 30 ? "SPIKE" : issue.status,
      };
    }
    return issue;
  });
}

export default function DashboardPage() {
  const [issues, setIssues] = useState<DetectedIssue[]>(MOCK_ISSUES);
  const [errorTrends, setErrorTrends] = useState<TrendPoint[]>(MOCK_TRENDS);
  const spikeIds = new Set(issues.filter((i) => i.status === "SPIKE").map((i) => i.id));

  useEffect(() => {
    const interval = setInterval(() => {
      setIssues((prev) => simulateNewLogs(prev));
      setErrorTrends((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last) {
          next.push({
            time: new Date().toISOString(),
            errors: Math.max(0, last.errors + Math.floor((Math.random() - 0.4) * 10)),
            latency: last.latency,
          });
          return next.slice(-96);
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-white">Detected Issues</h1>
        <span className="text-xs text-[var(--text-muted)]">Auto-refresh every 5s</span>
      </header>

      <section>
        <h2 className="mb-3 text-sm font-medium text-[var(--text-muted)]">Trends (24h)</h2>
        <TrendsCharts
          errorTrends={errorTrends}
          latencyTrends={MOCK_LATENCY_TRENDS}
          spikeThreshold={40}
        />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium text-[var(--text-muted)]">Issues (grouped by signature)</h2>
        <IssuesTable issues={issues} spikeIds={spikeIds} />
      </section>
    </div>
  );
}
