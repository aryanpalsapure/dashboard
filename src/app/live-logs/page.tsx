"use client";

import { useState, useEffect, useRef } from "react";
import { INITIAL_STREAM_LOGS, generateStreamLogs } from "@/data/mock";
import type { StreamLogEntry, LogLevel } from "@/types";

const LEVEL_STYLES: Record<LogLevel, string> = {
  ERROR: "text-red-400",
  WARN: "text-yellow-400",
  INFO: "text-[var(--text-muted)]",
};

const SERVICES = ["order-service", "auth-service", "search-api", "analytics-worker", "notification-sender"];

function formatLogTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export default function LiveLogsPage() {
  const [logs, setLogs] = useState<StreamLogEntry[]>(INITIAL_STREAM_LOGS);
  const [paused, setPaused] = useState(false);
  const [levelFilter, setLevelFilter] = useState<LogLevel | "ALL">("ALL");
  const [serviceFilter, setServiceFilter] = useState<string>("ALL");
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      const newEntries = generateStreamLogs(3);
      setLogs((prev) => [...prev.slice(-500), ...newEntries]);
    }, 800);
    return () => clearInterval(interval);
  }, [paused]);

  useEffect(() => {
    if (!autoScroll || !containerRef.current) return;
    containerRef.current.scrollTop = containerRef.current.scrollHeight;
  }, [logs, autoScroll]);

  const filtered = logs.filter((log) => {
    if (levelFilter !== "ALL" && log.level !== levelFilter) return false;
    if (serviceFilter !== "ALL" && log.service !== serviceFilter) return false;
    return true;
  });

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col bg-[#0d1117] font-mono text-sm">
      <div className="flex flex-wrap items-center gap-4 border-b border-[var(--border)] bg-[#161b22] px-4 py-3">
        <span className="text-[var(--text-muted)]">Filters:</span>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as LogLevel | "ALL")}
          className="rounded border border-[var(--border)] bg-[#0d1117] px-2 py-1.5 text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="ALL">All levels</option>
          <option value="ERROR">ERROR</option>
          <option value="WARN">WARN</option>
          <option value="INFO">INFO</option>
        </select>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="rounded border border-[var(--border)] bg-[#0d1117] px-2 py-1.5 text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="ALL">All services</option>
          {SERVICES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-[var(--text-muted)]">
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={(e) => setAutoScroll(e.target.checked)}
            className="rounded border-[var(--border)] bg-[#0d1117] text-[var(--accent)] focus:ring-[var(--accent)]"
          />
          Auto-scroll
        </label>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className={`rounded px-3 py-1.5 text-sm font-medium ${
            paused
              ? "bg-green-600/30 text-green-400"
              : "bg-red-600/30 text-red-400"
          }`}
        >
          {paused ? "Resume" : "Pause"}
        </button>
        <span className="ml-auto text-xs text-[var(--text-muted)]">
          {filtered.length} lines
        </span>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 text-xs leading-relaxed"
      >
        {filtered.map((log) => (
          <div
            key={log.id}
            className="flex gap-3 border-b border-[#21262d]/50 py-1 hover:bg-[#161b22]/50"
          >
            <span className="shrink-0 text-[var(--text-muted)]">
              {formatLogTime(log.timestamp)}
            </span>
            <span className={`shrink-0 w-14 font-semibold ${LEVEL_STYLES[log.level]}`}>
              [{log.level}]
            </span>
            <span className="shrink-0 text-cyan-400/90">{log.service}</span>
            <span className="min-w-0 break-all text-[var(--text-primary)]">
              {log.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
