
import { performance } from 'node:perf_hooks';
import { sendMetric, sendSpan } from './wire';
import { captureException } from './index';

export function koaTracing() {
  return async (ctx, next) => {
    const start = performance.now();
    try {
      await next();
    } catch (e) {
      captureException(e as any);
      throw e;
    } finally {
      const dur = performance.now() - start;
      sendSpan({
        trace_id: crypto.randomUUID(),
        span_id: crypto.randomUUID(),
        name: `HTTP ${ctx.method} ${ctx._matchedRoute || ctx.path}`,
        start_ts: performance.timeOrigin + start,
        end_ts: performance.timeOrigin + performance.now(),
        attributes: { status: ctx.status }
      });
      sendMetric({
        type: 'http_server',
        name: 'http.server.duration',
        value: dur,
        unit: 'ms',
        tags: { route: ctx._matchedRoute || ctx.path, method: ctx.method, status: String(ctx.status) }
      });
    }
  };
}
