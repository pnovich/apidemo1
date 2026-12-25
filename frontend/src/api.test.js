import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, ConnectionError, request } from './api';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('request', () => {
  it('returns data and handles empty responses', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => [{ id: 1 }] })
      .mockResolvedValueOnce({ ok: true, status: 204 });
    vi.stubGlobal('fetch', fetch);
    await expect(request('/api/todos')).resolves.toEqual([{ id: 1 }]);
    await expect(request('/api/todos/1', { method: 'DELETE' })).resolves.toBeNull();
  });

  it('preserves the server error code and request ID', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 409, json: async () => ({ code: 'TODO_TITLE_DUPLICATE', requestId: 'abc' }),
    }));
    const result = await request('/api/todos').catch((error) => error);
    expect(result).toBeInstanceOf(ApiError);
    expect(result).toMatchObject({ code: 'TODO_TITLE_DUPLICATE', status: 409, requestId: 'abc' });
  });

  it('keeps connection failures distinct from API errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const failure = new TypeError('Failed to fetch');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(failure));
    const result = await request('/api/todos').catch((error) => error);
    expect(result).toBeInstanceOf(ConnectionError);
    expect(result.cause).toBe(failure);
  });
});
