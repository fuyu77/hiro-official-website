import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { blogDescription } from '../../../lib/blog-description';
import { fetchMicroCms } from '../../../lib/micro-cms';
import BlogPostPage, { generateMetadata } from './page';

vi.mock('../../../lib/micro-cms', () => ({ fetchMicroCms: vi.fn() }));
vi.mock('../../../components/mdx-content', () => ({
  default: ({ source }: { source: string }) => <p>{source}</p>,
}));

const params = Promise.resolve({ id: 'utakai' });
const body = '次の歌会に向けて詠草をまとめました。';
const post = {
  id: 'utakai',
  markdown: `---
title: 春の歌会の詠草
date: "2026-04-12"
private: true
---
${body}`,
};

describe('BlogPostPage', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });
  it('パスワード付きで登録した記事を開くと、本文を伏せてパスワードの入力を求める', async () => {
    vi.stubGlobal('speechSynthesis', { speaking: false });
    vi.mocked(fetchMicroCms).mockResolvedValueOnce(post);
    render(await BlogPostPage({ params }));
    expect(screen.getByLabelText('パスワード')).toBeInTheDocument();
    expect(screen.queryByText(body)).not.toBeInTheDocument();
  });
});

describe('generateMetadata', () => {
  it('パスワード付きの記事を共有するときは記事のURLとBlog共通の説明文を使う', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce(post);
    const metadata = await generateMetadata({ params });
    expect(metadata.openGraph).toMatchObject({
      url: '/blog/utakai',
      description: blogDescription,
    });
    expect(metadata.twitter?.description).toBe(blogDescription);
  });
});
