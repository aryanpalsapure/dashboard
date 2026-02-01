"use client";

import { useState, useRef, useEffect } from "react";
import type { ChatMessage } from "@/types";
import type { DetectedIssue } from "@/types";

const MOCK_RESPONSES: Record<string, string> = {
  default: `**Root cause analysis**

Based on the issue signature and logs:

1. **Likely cause**: The stack trace points to a null reference when accessing \`payment\` in \`processPayment\`. This often occurs when the upstream payment gateway returns an empty or malformed response, or when the request is retried without re-validating the payload.

2. **Evidence**: Multiple \`NullPointerException\` entries with the same stack hash; affected endpoints \`POST /api/orders\` and \`POST /api/payments\`; spike in count in the last hour.

3. **Next steps**:
   - Add a null check and early return in \`OrderService.processPayment\` before calling \`payment.getAmount()\`.
   - Validate gateway response in \`PaymentHandler.handle\` and log a warning when \`payment\` is null.
   - Check payment-gateway health and recent deployments.
   - Consider a circuit breaker if the gateway is flaky.`,
  "OutOfMemoryError": `**Root cause: Memory pressure**

The analytics worker is hitting Java heap limits during aggregation. This is typically due to:
- A single large batch or unbounded in-memory accumulation.
- Missing pagination or streaming in \`Aggregator.aggregate\`.

**Next steps**:
- Increase heap for the worker temporarily; add monitoring.
- Refactor \`aggregate()\` to stream or process in chunks.
- Add a max batch size and backpressure.`,
  "Latency": `**Root cause: Slow dependency**

P99 latency > 2s on \`/api/search\` suggests the bottleneck is downstream (e.g. Elasticsearch or network). The recurring pattern indicates a sustained load or misconfiguration rather than a one-off spike.

**Next steps**:
- Profile Elasticsearch query time and add tracing.
- Check connection pool and timeouts for the search client.
- Consider caching for hot queries and scaling the search cluster.`,
};

function getMockResponse(issue?: DetectedIssue | null): string {
  if (!issue) return MOCK_RESPONSES.default;
  if (issue.summary.includes("OutOfMemoryError")) return MOCK_RESPONSES.OutOfMemoryError;
  if (issue.issueType === "Latency") return MOCK_RESPONSES.Latency;
  return MOCK_RESPONSES.default;
}

function Markdownish({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\n-|\n\d+\.)/g);
  return (
    <div className="whitespace-pre-wrap text-sm leading-relaxed">
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**"))
          return <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>;
        if (p.startsWith("`") && p.endsWith("`"))
          return <code key={i} className="rounded bg-[var(--bg-tertiary)] px-1 font-mono text-xs">{p.slice(1, -1)}</code>;
        return <span key={i}>{p}</span>;
      })}
    </div>
  );
}

interface AIChatPanelProps {
  open: boolean;
  onClose: () => void;
  context?: { issue?: DetectedIssue | null; trendsSummary?: string };
}

export function AIChatPanel({ open, onClose, context }: AIChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && context?.issue) {
      setMessages([
        {
          id: "ai-welcome",
          role: "assistant",
          content: getMockResponse(context.issue),
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  }, [open, context?.issue]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!open) return null;

  const send = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");

    setTimeout(() => {
      const reply: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: getMockResponse(context?.issue),
        timestamp: new Date().toISOString(),
      };
      setMessages((m) => [...m, reply]);
    }, 600);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed right-0 top-0 z-50 flex h-full w-full max-w-lg flex-col border-l border-[var(--border)] bg-[var(--bg-secondary)] shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
          <h2 className="text-base font-semibold">Analyze with AI</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)] hover:text-white"
            aria-label="Close"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {context?.issue && (
          <div className="border-b border-[var(--border)] px-4 py-2 text-xs text-[var(--text-muted)]">
            Context: {context.issue.summary}
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-lg px-3 py-2 ${
                  msg.role === "user"
                    ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                    : "bg-[var(--bg-tertiary)] text-[var(--text-primary)]"
                }`}
              >
                {msg.role === "assistant" ? (
                  <Markdownish text={msg.content} />
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <div className="border-t border-[var(--border)] p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
              placeholder="Ask about root cause, next steps..."
              className="flex-1 rounded border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="button"
              onClick={send}
              className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
