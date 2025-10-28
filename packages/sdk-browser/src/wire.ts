
import type { Envelope, MetricPoint, Span } from '@monitoring/protocol';

let _dsn = '', _project = 'default', _release = 'dev';

export function setupWire(dsn: string, project?: string, release?: string) {
  _dsn = dsn; if (project) _project = project; if (release) _release = release;
}

export function sendMetric(m: Omit<MetricPoint,'timestamp'> & { timestamp?: number }) {
  const mp: MetricPoint = {
    project: m.project || _project,
    timestamp: m.timestamp || Date.now(),
    type: m.type,
    name: m.name,
    value: m.value,
    unit: m.unit,
    tags: m.tags
  };
  sendEnvelope({ metrics: [mp] });
}

export function sendSpan(s: Span) {
  const span: Span = { project: s.project || _project, ...s };
  sendEnvelope({ spans: [span] });
}

export function startSpan(name: string) {
  const start = performance.now();
  return {
    end(attrs: Record<string, any> = {}) {
      sendSpan({
        trace_id: crypto.randomUUID(),
        span_id: crypto.randomUUID(),
        name,
        start_ts: performance.timeOrigin + start,
        end_ts: performance.timeOrigin + performance.now(),
        attributes: attrs
      });
    }
  };
}

function sendEnvelope(env: Envelope) {
  if (!_dsn) return;
  fetch(_dsn + '/envelope', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(env),
    keepalive: true
  }).catch(()=>{});
}

export const _wire_state = () => ({ _dsn, _project, _release });
