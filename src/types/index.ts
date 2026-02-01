export type IssueType = "Error" | "Crash" | "Latency";
export type IssueStatus = "NEW" | "SPIKE" | "RECURRING";

export interface DetectedIssue {
  id: string;
  summary: string;
  serviceName: string;
  issueType: IssueType;
  count: number;
  status: IssueStatus;
  lastSeen: string; // ISO
  firstSeen?: string;
  stackTrace?: string;
  affectedServices?: string[];
  affectedEndpoints?: string[];
  affectedHosts?: string[];
  logSnippets?: LogSnippet[];
}

export interface LogSnippet {
  timestamp: string;
  level: "ERROR" | "WARN" | "INFO";
  message: string;
  raw?: string;
}

export interface TrendPoint {
  time: string;
  errors: number;
  latency?: number;
}

export type LogLevel = "ERROR" | "WARN" | "INFO";

export interface StreamLogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
