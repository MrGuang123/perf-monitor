
import { onLCP, onFCP, onCLS, onINP, onTTFB } from 'web-vitals';
import { sendMetric } from './wire';

export function initWebVitals() {
  onFCP(({ value }) => sendMetric({ type:'web_vital', name:'FCP', value }));
  onLCP(({ value }) => sendMetric({ type:'web_vital', name:'LCP', value }));
  onCLS(({ value }) => sendMetric({ type:'web_vital', name:'CLS', value, unit:'' }));
  onINP(({ value }) => sendMetric({ type:'web_vital', name:'INP', value }));
  onTTFB(({ value }) => sendMetric({ type:'web_vital', name:'TTFB', value }));
}
