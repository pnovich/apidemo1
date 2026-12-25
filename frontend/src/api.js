import { createTraceContext } from './traceContext';
import { reportPerformance } from './performanceMonitoring';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export class ApiError extends Error {
  constructor(code, status, requestId) {
    super(code);
    this.code = code;
    this.status = status;
    this.requestId = requestId;
  }
}

export class ConnectionError extends Error {
  constructor(cause) {
    super('API connection failed', { cause });
  }
}

export async function request(path, options) {
  const trace = createTraceContext();
  const start = performance.now();
  let status = 0;
  try {
    return await performRequest(path, options, trace, (value) => { status = value; });
  } finally {
    const duration = performance.now() - start;
    reportPerformance('api.duration', duration, { method: options?.method || 'GET', status, traceId: trace.traceId });
    performance.measure('api.request', { start, duration, detail: { traceId: trace.traceId, status } });
    if (performance.getEntriesByName('api.request').length > 100) performance.clearMeasures('api.request');
  }
}

async function performRequest(path, options, trace, setStatus) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers, traceparent: trace.traceparent },
    });
  } catch (error) {
    console.error('API connection failed', { method: options?.method || 'GET', path, error });
    throw new ConnectionError(error);
  }
  setStatus(response.status);

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const error = new ApiError(body.code || 'INTERNAL_ERROR', response.status, body.requestId);
    console.error('API request failed', { method: options?.method || 'GET', path, status: error.status, code: error.code, requestId: error.requestId });
    throw error;
  }
  return response.status === 204 ? null : response.json();
}
