import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSiteData } from './site';

describe('getSiteData', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
  it('サイト情報からプロフィールと問い合わせ先の本文をまとめて取得する', async () => {
    const site = {
      profile: '榊原紘。歌人。短歌の制作と批評を行う。',
      contact: '執筆のご依頼は work@example.com までお願いします。',
    };
    vi.stubEnv('MICROCMS_API_KEY', 'test-key');
    vi.stubGlobal('fetch', async (url: string) =>
      new URL(url).pathname === '/api/v1/pages'
        ? Response.json(site)
        : Response.json({ contents: [] }),
    );
    expect(await getSiteData()).toEqual(site);
  });
});
