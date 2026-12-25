function randomHex(bytes, random) {
  const values = new Uint8Array(bytes);
  random.getRandomValues(values);
  return Array.from(values, (value) => value.toString(16).padStart(2, '0')).join('');
}

export function createTraceContext(random = globalThis.crypto) {
  const traceId = randomHex(16, random);
  const spanId = randomHex(8, random);
  return { traceId, spanId, traceparent: `00-${traceId}-${spanId}-01` };
}
