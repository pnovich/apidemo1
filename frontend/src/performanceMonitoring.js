import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';

export function reportPerformance(name, value, details = {}) {
  console.debug('Performance', { name, value, ...details });
}

export function startPerformanceMonitoring() {
  const reportVital = ({ name, value }) => reportPerformance(`webvitals.${name}`, value);
  onCLS(reportVital);
  onFCP(reportVital);
  onINP(reportVital);
  onLCP(reportVital);
  onTTFB(reportVital);
}
