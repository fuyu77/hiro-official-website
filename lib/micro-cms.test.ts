import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchMicroCms } from './micro-cms';

describe('fetchMicroCms', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  it('APIキーが未設定のときはmicroCMSに接続せずに設定不足を知らせる', async () => {
    vi.stubEnv('MICROCMS_API_KEY', undefined);
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    await expect(fetchMicroCms('posts')).rejects.toThrow('MICROCMS_API_KEY');
    expect(fetch).not.toHaveBeenCalled();
  });
});
