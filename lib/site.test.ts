import { expect, it, vi } from 'vitest';
import { fetchMicroCms } from './micro-cms';
import { getSiteData } from './site';

vi.mock('./micro-cms', () => ({ fetchMicroCms: vi.fn() }));

it('統合先からProfileとContactの本文を取得する', async () => {
  const site = { profile: '# Profile', contact: '# Contact' };
  vi.mocked(fetchMicroCms).mockResolvedValueOnce(site);

  await expect(getSiteData()).resolves.toEqual(site);
  expect(fetchMicroCms).toHaveBeenCalledWith('profile', 1);
});
