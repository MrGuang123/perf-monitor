
import type { Envelope, EventPayload } from '@monitoring/protocol';

import { setupWire } from './wire';
import { initWebVitals } from './webvitals';
import { initLongTasks, initResourceTimings } from './perf';

export function init(opts: { dsn: string; project?: string; release?: string; webVitals?: boolean; longTasks?: boolean; resources?: boolean }) {
  setupWire(opts.dsn, opts.project, opts.release);
  window.addEventListener('error', (e) => { captureException(e.error ?? new Error(e.message)); });
  window.addEventListener('unhandledrejection', (e) => { captureException(e.reason instanceof Error ? e.reason : new Error(String(e.reason))); });
  if (opts.webVitals !== false) initWebVitals();
  if (opts.longTasks) initLongTasks();
  if (opts.resources) initResourceTimings();
}

export function captureException(err: Error, extras: Partial<EventPayload> = {}) {
  const stack = (err.stack || '').split('\n').map(l => l.trim());
  const frames = stack.map((line) => {
    // try parse file:line:col
    const m = line.match(/([^\s\)\(]+):(\d+):(\d+)/);
    return {
      filename: m ? `${m[1]}:${m[2]}:${m[3]}` : line
    };
  });
  const evt: EventPayload = {
    event_id: crypto.randomUUID(),
    project: extras.project ?? _project,
    platform: 'javascript',
    timestamp: Date.now(),
    environment: extras.environment,
    release: extras.release ?? _release,
    level: 'error',
    message: err.message,
    exception: {
      type: err.name || 'Error',
      value: err.message,
      stacktrace: frames
    },
    ...extras
  };
  sendEnvelope({ events: [evt] });
}

async function sendEnvelope(env: Envelope) {
  if (!_dsn) return;
  try {
    await fetch(_dsn + '/envelope', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(env),
    });
  } catch {}
}
