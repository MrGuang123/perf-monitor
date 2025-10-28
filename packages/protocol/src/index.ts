
export type EventLevel = 'debug'|'info'|'warning'|'error'|'fatal';

export interface ExceptionFrame {
  filename: string;
  lineno?: number;
  colno?: number;
  function?: string;
}

export interface Exception {
  type: string;
  value: string;
  stacktrace?: ExceptionFrame[];
}

export interface TraceContext {
  trace_id: string;
  span_id?: string;
  parent_span_id?: string;
}

export interface EventPayload {
  event_id: string;
  project: string;
  platform: 'javascript'|'node';
  timestamp: number;
  environment?: string;
  release?: string;
  level: EventLevel;
  message?: string;
  exception?: Exception;
  user?: { id?: string; ip?: string; email?: string };
  request?: { url?: string; method?: string };
  tags?: Record<string,string>;
  breadcrumbs?: { category: string; message: string; ts: number }[];
  trace?: TraceContext;
}

export interface Span {
  project?: string;
  trace_id: string;
  span_id: string;
  parent_span_id?: string;
  name: string;
  start_ts: number;
  end_ts: number;
  attributes?: Record<string, any>;
}

export interface Envelope {
  metrics?: MetricPoint[];
  events?: EventPayload[];
  spans?: Span[];
}


export interface MetricPoint {
  project?: string;
  timestamp: number;  // epoch ms
  type: 'web_vital'|'long_task'|'http_server'|'system'|'custom';
  name: string;       // e.g., LCP, http.server.duration
  value: number;
  unit?: string;      // e.g., ms, bytes
  tags?: Record<string,string>;
}
