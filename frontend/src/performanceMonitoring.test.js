import { afterEach, describe, expect, it, vi } from 'vitest';
import { reportPerformance } from './performanceMonitoring';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('browser telemetry', () => {
  it('keeps measurements local by default', () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    reportPerformance('webvitals.LCP', 123);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('forwards only the measurement when explicitly enabled', () => {
    vi.stubEnv('VITE_BROWSER_TELEMETRY_ENABLED', 'true');
    const fetch = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetch);
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    reportPerformance('api.duration', 42, { traceId: 'example' });
    expect(fetch).toHaveBeenCalledOnce();
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ name: 'api.duration', value: 42 });
  });
});
