import type { DetectedIssue, TrendPoint, StreamLogEntry } from "@/types";

export const MOCK_ISSUES: DetectedIssue[] = [
  {
    id: "iss-001",
    summary: "NullPointerException in OrderService.processPayment",
    serviceName: "order-service",
    issueType: "Error",
    count: 47,
    status: "SPIKE",
    lastSeen: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    firstSeen: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    stackTrace: `at com.example.orders.OrderService.processPayment(OrderService.java:142)
at com.example.orders.PaymentHandler.handle(PaymentHandler.java:89)
at java.base/java.util.concurrent.ThreadPoolExecutor.runWorker(ThreadPoolExecutor.java:1136)
at java.base/java.util.concurrent.ThreadPoolExecutor$Worker.run(ThreadPoolExecutor.java:635)
Caused by: java.lang.NullPointerException: Cannot invoke "Payment.getAmount()" because "payment" is null`,
    affectedServices: ["order-service", "payment-gateway"],
    affectedEndpoints: ["POST /api/orders", "POST /api/payments"],
    affectedHosts: ["ord-01.prod", "ord-02.prod"],
    logSnippets: [
      { timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), level: "ERROR", message: "NullPointerException in processPayment", raw: "ERROR [order-service] NullPointerException: payment is null at OrderService.processPayment:142" },
      { timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(), level: "ERROR", message: "Payment validation failed", raw: "ERROR [order-service] Payment validation failed: null payment reference" },
    ],
  },
  {
    id: "iss-002",
    summary: "OutOfMemoryError in analytics-worker",
    serviceName: "analytics-worker",
    issueType: "Crash",
    count: 3,
    status: "NEW",
    lastSeen: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    firstSeen: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    stackTrace: `java.lang.OutOfMemoryError: Java heap space
at com.example.analytics.Aggregator.aggregate(Aggregator.java:201)
at com.example.analytics.Worker.run(Worker.java:78)`,
    affectedServices: ["analytics-worker"],
    affectedEndpoints: ["internal/aggregate"],
    affectedHosts: ["anl-03.prod"],
    logSnippets: [
      { timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(), level: "ERROR", message: "OutOfMemoryError: Java heap space", raw: "ERROR [analytics-worker] OutOfMemoryError: Java heap space" },
    ],
  },
  {
    id: "iss-003",
    summary: "P99 latency > 2s on /api/search",
    serviceName: "search-api",
    issueType: "Latency",
    count: 128,
    status: "RECURRING",
    lastSeen: new Date(Date.now() - 30 * 1000).toISOString(),
    firstSeen: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    affectedServices: ["search-api", "elasticsearch"],
    affectedEndpoints: ["GET /api/search", "GET /api/search/suggest"],
    affectedHosts: ["srch-01.prod", "srch-02.prod", "es-01.prod"],
    logSnippets: [
      { timestamp: new Date(Date.now() - 1 * 60 * 1000).toISOString(), level: "WARN", message: "Slow query: 2.4s", raw: "WARN [search-api] Slow query /api/search took 2431ms" },
      { timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(), level: "WARN", message: "Slow query: 2.1s", raw: "WARN [search-api] Slow query /api/search took 2102ms" },
    ],
  },
  {
    id: "iss-004",
    summary: "Connection refused to redis cache",
    serviceName: "auth-service",
    issueType: "Error",
    count: 89,
    status: "SPIKE",
    lastSeen: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
    firstSeen: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    stackTrace: `redis.clients.jedis.exceptions.JedisConnectionException: java.net.ConnectException: Connection refused
at redis.clients.jedis.Connection.connect(Connection.java:207)
at com.example.auth.SessionStore.get(SessionStore.java:56)`,
    affectedServices: ["auth-service"],
    affectedEndpoints: ["GET /api/session", "POST /api/login"],
    affectedHosts: ["auth-01.prod", "auth-02.prod"],
    logSnippets: [
      { timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(), level: "ERROR", message: "JedisConnectionException: Connection refused", raw: "ERROR [auth-service] Connection refused connecting to redis:6379" },
    ],
  },
  {
    id: "iss-005",
    summary: "Unhandled promise rejection in notification-sender",
    serviceName: "notification-sender",
    issueType: "Error",
    count: 12,
    status: "NEW",
    lastSeen: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    firstSeen: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    stackTrace: `UnhandledPromiseRejectionWarning: TypeError: Cannot read property 'id' of undefined
at NotificationSender.send (notification-sender/src/sender.js:45)
at async QueueConsumer.process (queue-consumer.js:22)`,
    affectedServices: ["notification-sender"],
    affectedEndpoints: ["internal/notify"],
    affectedHosts: ["notif-01.prod"],
    logSnippets: [
      { timestamp: new Date(Date.now() - 9 * 60 * 1000).toISOString(), level: "ERROR", message: "TypeError: Cannot read property 'id' of undefined", raw: "ERROR [notification-sender] TypeError at sender.js:45" },
    ],
  },
];

function generateTrendPoints(hours: number, intervalMinutes: number): TrendPoint[] {
  const points: TrendPoint[] = [];
  const now = Date.now();
  for (let i = hours * 60; i >= 0; i -= intervalMinutes) {
    const t = new Date(now - i * 60 * 1000);
    const spike = i < 60 ? 1.8 : 1; // recent spike
    const base = 20 + Math.sin(i / 30) * 10;
    points.push({
      time: t.toISOString(),
      errors: Math.round(base * spike + Math.random() * 5),
      latency: 80 + Math.sin(i / 20) * 30 + (i < 45 ? 60 : 0),
    });
  }
  return points;
}

export const MOCK_TRENDS: TrendPoint[] = generateTrendPoints(24, 15);
export const MOCK_LATENCY_TRENDS: TrendPoint[] = generateTrendPoints(24, 15);

const LOG_LEVELS: ("ERROR" | "WARN" | "INFO")[] = ["ERROR", "WARN", "INFO"];
const SERVICES = ["order-service", "auth-service", "search-api", "analytics-worker", "notification-sender"];
const MESSAGES: Record<string, string[]> = {
  ERROR: ["NullPointerException", "Connection refused", "OutOfMemoryError", "Timeout after 5000ms", "Database connection failed"],
  WARN: ["Slow query", "High memory usage", "Retry attempt 3/3", "Deprecated API used"],
  INFO: ["Request completed", "Cache hit", "Job started", "Health check passed"],
};

export function generateStreamLogs(count: number): StreamLogEntry[] {
  const entries: StreamLogEntry[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const level = LOG_LEVELS[Math.floor(Math.random() * LOG_LEVELS.length)];
    const service = SERVICES[Math.floor(Math.random() * SERVICES.length)];
    const messages = MESSAGES[level];
    const message = messages[Math.floor(Math.random() * messages.length)];
    entries.push({
      id: `log-${now}-${i}`,
      timestamp: new Date(now - (count - i) * 200).toISOString(),
      level,
      service,
      message: `${message} [${service}]`,
    });
  }
  return entries;
}

export const INITIAL_STREAM_LOGS = generateStreamLogs(50);
