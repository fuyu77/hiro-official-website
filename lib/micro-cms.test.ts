import { afterEach, expect, it, vi } from 'vitest';
import { fetchMicroCms } from './micro-cms';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('リクエスト制限時は指定された秒数を待って再試行する', async () => {
  vi.useFakeTimers();
  vi.stubEnv('MICROCMS_API_KEY', 'test');
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(null, { status: 429, headers: { 'Retry-After': '2' } }),
    )
    .mockResolvedValueOnce(Response.json({ markdown: '本文' }));
  vi.stubGlobal('fetch', request);
  const result = fetchMicroCms('profile');
  await vi.advanceTimersByTimeAsync(1999);
  expect(request).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  await expect(result).resolves.toEqual({ markdown: '本文' });
  expect(request).toHaveBeenCalledTimes(2);
});
