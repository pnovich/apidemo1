import { describe, expect, it } from 'vitest';
import { createTraceContext } from './traceContext';

describe('createTraceContext', () => {
  it('formats W3C trace context for an API request', () => {
    const random = { getRandomValues: (values) => values.fill(0xab) };
    const trace = createTraceContext(random);
    expect(trace.traceId).toBe('ab'.repeat(16));
    expect(trace.spanId).toBe('ab'.repeat(8));
    expect(trace.traceparent).toBe(`00-${trace.traceId}-${trace.spanId}-01`);
  });
});
