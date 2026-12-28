import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { fetchMicroCms } from '../../lib/micro-cms';
import BlogPage from './page';

vi.mock('../../lib/micro-cms', () => ({ fetchMicroCms: vi.fn() }));

function post(id: string, date: string, title: string) {
  return { id, markdown: `---\ndate: "${date}"\ntitle: ${title}\n---` };
}

describe('BlogPage', () => {
  it('複数年の記事があるとき、最新年の記事だけを新しい順に並べて記事へリンクする', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: [
        post('reading', '2026-03-12', '春に読んだ歌集'),
        post('diary', '2025-12-31', '一年を振り返る'),
        post('summer', '2026-08-15', '夏の歌会を終えて'),
      ],
    });
    render(await BlogPage());

    const blog = within(screen.getByRole('main'));
    expect(blog.getAllByRole('link').map((link) => link.textContent)).toEqual([
      '夏の歌会を終えて',
      '春に読んだ歌集',
    ]);
    expect(
      blog.getByRole('link', { name: '夏の歌会を終えて' }),
    ).toHaveAttribute('href', '/blog/summer');
  });

  it('過去の年を選ぶと、その年の記事だけを表示する', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: [
        post('reading', '2026-03-12', '春に読んだ歌集'),
        post('diary', '2025-12-31', '一年を振り返る'),
      ],
    });
    render(await BlogPage());
    fireEvent.click(screen.getByRole('button', { name: '2025' }));

    expect(
      screen.getByRole('link', { name: '一年を振り返る' }),
    ).toHaveAttribute('href', '/blog/diary');
    expect(screen.queryByText('春に読んだ歌集')).not.toBeInTheDocument();
  });
});
