"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  AreaChart,
} from "recharts";
import type { TrendPoint } from "@/types";

function formatChartTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

interface TrendsChartsProps {
  errorTrends: TrendPoint[];
  latencyTrends?: TrendPoint[];
  spikeThreshold?: number;
}

export function TrendsCharts({
  errorTrends,
  latencyTrends,
  spikeThreshold = 40,
}: TrendsChartsProps) {
  const errorData = errorTrends.map((p) => ({
    ...p,
    timeLabel: formatChartTime(p.time),
  }));

  const baseline = errorData.length
    ? errorData.slice(0, Math.floor(errorData.length * 0.7)).reduce((s, p) => s + p.errors, 0) /
      Math.max(1, Math.floor(errorData.length * 0.7))
    : 0;

  const latencyData = (latencyTrends ?? errorTrends).map((p) => ({
    ...p,
    timeLabel: formatChartTime(p.time),
    latency: p.latency ?? 80,
  }));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
        <h3 className="mb-3 text-sm font-medium text-[var(--text-muted)]">Error count (24h)</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={errorData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="timeLabel"
                tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-tertiary)",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                }}
                labelStyle={{ color: "var(--text-primary)" }}
                formatter={(value: number) => [value, "Errors"]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <ReferenceLine
                y={spikeThreshold}
                stroke="var(--warn)"
                strokeDasharray="4 4"
                label={{ value: "Spike threshold", fill: "var(--text-muted)", fontSize: 10 }}
              />
              <Line
                type="monotone"
                dataKey="errors"
                stroke="var(--error)"
                strokeWidth={2}
                dot={false}
                name="Errors"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          Baseline avg: {Math.round(baseline)} — Recent spike highlighted
        </p>
      </div>

      <div className="rounded border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
        <h3 className="mb-3 text-sm font-medium text-[var(--text-muted)]">Latency (24h)</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={latencyData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="timeLabel"
                tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                unit="ms"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-tertiary)",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                }}
                formatter={(value: number) => [`${value} ms`, "Latency"]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Area
                type="monotone"
                dataKey="latency"
                stroke="var(--accent)"
                fill="var(--accent)"
                fillOpacity={0.2}
                strokeWidth={2}
                name="Latency"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-[var(--text-muted)]">P99 response time</p>
      </div>
    </div>
  );
}
