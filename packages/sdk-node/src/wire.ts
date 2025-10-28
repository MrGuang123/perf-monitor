
import type { Envelope, MetricPoint, Span } from '@monitoring/protocol';
import http from 'node:http';

let _dsn = '', _project = 'default', _release = 'dev';

export function setupWire(dsn: string, project?: string, release?: string) {
  _dsn = dsn; if (project) _project = project; if (release) _release = release;
}

function post(env: Envelope) {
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
  post({ metrics: [mp] });
}

export function sendSpan(s: Span) {
  const span: Span = { project: s.project || _project, ...s };
  post({ spans: [span] });
}
