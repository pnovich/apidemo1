import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';

export function reportPerformance(name, value, details = {}) {
  console.debug('Performance', { name, value, ...details });
  if (import.meta.env.VITE_BROWSER_TELEMETRY_ENABLED === 'true') {
    const api = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    // Use fetch directly so reporting does not generate another performance event.
    void fetch(`${api}/api/todos/performance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, value }),
      keepalive: true,
    }).then((response) => {
      if (!response.ok) console.warn('Performance reporting failed', response.status);
    }).catch((error) => console.warn('Performance reporting failed', error));
  }
}

export function startPerformanceMonitoring() {
  const reportVital = ({ name, value }) => reportPerformance(`webvitals.${name}`, value);
  onCLS(reportVital);
  onFCP(reportVital);
  onINP(reportVital);
  onLCP(reportVital);
  onTTFB(reportVital);
}
