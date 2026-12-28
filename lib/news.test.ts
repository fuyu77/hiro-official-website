import { describe, expect, it, vi } from 'vitest';
import { fetchMicroCms } from './micro-cms';
import { getSortedNewsData } from './news';
import { spotifyShow } from './podcast';

vi.mock('./micro-cms', () => ({ fetchMicroCms: vi.fn() }));

describe('getSortedNewsData', () => {
  it('Podcastの固定リンクしかない年は、お知らせのある年に含めない', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: [
        {
          id: 'show',
          markdown: `---
date: "2026-04-01"
title: 【固定】榊原紘のプレゼン
url: ${spotifyShow}
---`,
        },
        {
          id: 'book',
          markdown: `---
date: "2025-10-01"
title: 歌集刊行のお知らせ
url: https://example.com/books
---`,
        },
      ],
    });
    const news = await getSortedNewsData();
    expect(Object.keys(news)).toEqual(['2025']);
    expect(news['2025'][0].url).toBe('https://example.com/books');
  });
});
