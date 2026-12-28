import { describe, expect, it, vi } from 'vitest';
import { getAllPostIds, getPostData, getSortedPostsData } from './blog';
import { fetchMicroCms } from './micro-cms';

vi.mock('./micro-cms', () => ({ fetchMicroCms: vi.fn() }));

const reading = {
  id: 'reading',
  markdown: `---
date: "2026-03-12"
title: 春に読んだ歌集
---
帰りの電車で読み始めた。`,
};
const utakai = {
  id: 'utakai',
  markdown: `---
date: "2025-12-31"
title: 年末歌会の詠草
private: true
---
歌会に参加した皆さんへ。`,
};

describe('getSortedPostsData', () => {
  it('年をまたいだ記事を公開年ごとに分け、各年の中で新しい順に並べる', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: [
        reading,
        utakai,
        {
          id: 'summer',
          markdown: '---\ndate: "2026-08-15"\ntitle: 夏の歌会を終えて\n---',
        },
      ],
    });
    const posts = await getSortedPostsData();
    expect(posts['2026'].map((post) => post.title)).toEqual([
      '夏の歌会を終えて',
      '春に読んだ歌集',
    ]);
    expect(posts['2025'].map((post) => post.title)).toEqual(['年末歌会の詠草']);
  });
});

describe('getAllPostIds', () => {
  it('記事ページの生成対象にパスワード付きの記事も含める', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: [reading, utakai],
    });
    expect(await getAllPostIds()).toContain('utakai');
  });
});

describe('getPostData', () => {
  it('パスワードの指定がない記事は公開記事として扱い、タイトルや日付を本文から分ける', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce(reading);
    expect(await getPostData('reading')).toEqual({
      title: '春に読んだ歌集',
      date: '2026-03-12',
      private: false,
      markdown: '帰りの電車で読み始めた。',
    });
  });
});
