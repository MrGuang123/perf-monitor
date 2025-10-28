
import { sendMetric, startSpan } from './wire';

export function initLongTasks() {
  if (!('PerformanceObserver' in window)) return;
  try {
    const obs = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        sendMetric({ type:'long_task', name:'long-task', value: e.duration, unit:'ms' });
      }
    });
    obs.observe({ type: 'longtask', buffered: true } as any);
  } catch {}
}

export function initResourceTimings() {
  if (!('PerformanceObserver' in window)) return;
  try {
    const obs = new PerformanceObserver((list) => {
      for (const e of list.getEntriesByType('resource') as PerformanceResourceTiming[]) {
        const start = performance.timeOrigin + e.startTime;
        const end = performance.timeOrigin + e.responseEnd;
        sendMetric({ type:'custom', name:'resource.duration', value: e.responseEnd - e.startTime, unit:'ms', tags:{ type: e.initiatorType, url: e.name } });
      }
    });
    obs.observe({ type: 'resource', buffered: true } as any);
  } catch {}
}

let _routeSpan: any = null;
export function startRouteSpan(name: string) { _routeSpan = startSpan('route:'+name); }
export function endRouteSpan() { _routeSpan?.end(); _routeSpan = null; }
