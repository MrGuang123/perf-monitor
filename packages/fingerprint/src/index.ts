
import type { EventPayload } from '@monitoring/protocol';
import crypto from 'node:crypto';

function normalizeFrameName(name: string) {
  return name.replace(/:\d+(?::\d+)?$/,'').replace(/\?.*$/,'').replace(/^at\s+/,'').trim();
}

export function fingerprintFromEvent(evt: EventPayload, topN: number = 4): string {
  const type = evt.exception?.type ?? evt.message ?? 'UnknownError';
  const frames = evt.exception?.stacktrace ?? [];
  const norm = frames.slice(0, topN).map(f => normalizeFrameName(f.filename || '')).join('|');
  const base = `${type}|${norm}`;
  return crypto.createHash('sha1').update(base).digest('hex');
}

export function titleFromEvent(evt: EventPayload): string {
  return evt.message || `${evt.exception?.type || 'Error'}: ${evt.exception?.value || 'Exception'}`;
}
