import { expect, it, vi } from 'vitest';
import { fetchMicroCms } from './micro-cms';
import { getSiteData } from './site';

vi.mock('./micro-cms', () => ({ fetchMicroCms: vi.fn() }));

it('統合先から各ページの本文を取得する', async () => {
  vi.mocked(fetchMicroCms).mockResolvedValueOnce({
    markdown: '# Profile',
    contact: '# Contact',
  });
  await expect(getSiteData()).resolves.toEqual({
    profile: '# Profile',
    contact: '# Contact',
  });
  expect(fetchMicroCms).toHaveBeenCalledWith('profile');
});

it('Contact が取得できなければ空のページを公開しない', async () => {
  vi.mocked(fetchMicroCms).mockResolvedValueOnce({ markdown: '# Profile' });
  await expect(getSiteData()).rejects.toThrow('本文が空です');
});
