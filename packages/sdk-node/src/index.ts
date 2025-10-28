
import type { Envelope, EventPayload } from '@monitoring/protocol';
import { randomUUID } from 'node:crypto';
import http from 'node:http';

import { setupWire } from './wire';
export function init(opts: { dsn: string; project?: string; release?: string }) {
  setupWire(opts.dsn, opts.project, opts.release);
  process.on('uncaughtException', (err) => captureException(err));
  process.on('unhandledRejection', (reason: any) => captureException(reason instanceof Error ? reason : new Error(String(reason))));
}

export function captureException(err: Error, extras: Partial<EventPayload> = {}) {
  const evt: EventPayload = {
    event_id: randomUUID(),
    project: extras.project ?? _project,
    platform: 'node',
    timestamp: Date.now(),
    environment: extras.environment,
    release: extras.release ?? _release,
    level: 'error',
    message: err.message,
    exception: {
      type: err.name || 'Error',
      value: err.message,
      stacktrace: (err.stack || '').split('\n').map(l => ({ filename: l.trim() }))
    },
    ...extras
  };
  sendEnvelope({ events: [evt] });
}

function sendEnvelope(env: Envelope) {
  if (!_dsn) return;
  const url = new URL('/envelope', _dsn);
  const data = Buffer.from(JSON.stringify(env));
  const req = http.request({
    hostname: url.hostname,
    port: url.port || (url.protocol === 'https:' ? 443 : 80),
    path: url.pathname,
    method: 'POST',
    headers: { 'content-type': 'application/json', 'content-length': data.length }
  });
  req.on('error', () => {});
  req.end(data);
}


export { koaTracing } from './koa';
export { startSystemMetrics } from './system';
export { sendMetric as sendNodeMetric, sendSpan as sendNodeSpan } from './wire';
