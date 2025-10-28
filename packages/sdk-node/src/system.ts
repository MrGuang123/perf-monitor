
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { sendMetric } from './wire';

export function startSystemMetrics(intervalMs = 5000) {
  const h = monitorEventLoopDelay({ resolution: 10 });
  h.enable();
  const t = setInterval(() => {
    const mem = process.memoryUsage();
    sendMetric({ type:'system', name:'process.rss', value: mem.rss, unit:'bytes' });
    sendMetric({ type:'system', name:'process.heapUsed', value: mem.heapUsed, unit:'bytes' });
    sendMetric({ type:'system', name:'event_loop.lag.mean', value: h.mean / 1e6, unit:'ms' });
    h.reset();
  }, intervalMs).unref?.();
  return () => { clearInterval(t); h.disable(); };
}
