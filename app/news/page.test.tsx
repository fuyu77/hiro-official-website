import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { fetchMicroCms } from '../../lib/micro-cms';
import { appleShow, spotifyShow } from '../../lib/podcast';
import NewsPage from './page';

vi.mock('../../lib/micro-cms', () => ({ fetchMicroCms: vi.fn() }));

function news(id: string, date: string, title: string, url: string) {
  return {
    id,
    markdown: `---\ndate: "${date}"\ntitle: ${title}\nurl: ${url}\n---`,
  };
}

describe('NewsPage', () => {
  it('最新年のお知らせを新しい順に表示し、Podcastの配信回を除いて番組開始の告知を残す', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: [
        news(
          'launch',
          '2026-04-01',
          '「榊原紘のプレゼン」配信開始',
          spotifyShow,
        ),
        news(
          'book',
          '2025-10-01',
          '歌集刊行のお知らせ',
          'https://example.com/books',
        ),
        news(
          'golem',
          '2026-09-27',
          '音声：「榊原紘のプレゼン」ゴーレム',
          `${appleShow}?i=1000765432100`,
        ),
        news(
          'talk',
          '2026-08-15',
          '短歌朗読会に出演します',
          'https://example.com/events/reading',
        ),
      ],
    });
    render(await NewsPage());

    const list = within(screen.getByRole('main'));
    expect(list.getAllByRole('link').map((link) => link.textContent)).toEqual([
      '短歌朗読会に出演します',
      '「榊原紘のプレゼン」配信開始',
    ]);
  });

  it('過去の年を選ぶと、その年のお知らせだけに切り替わり、詳細を別タブで開ける', async () => {
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: [
        news(
          'launch',
          '2026-04-01',
          '「榊原紘のプレゼン」配信開始',
          spotifyShow,
        ),
        news(
          'book',
          '2025-10-01',
          '歌集刊行のお知らせ',
          'https://example.com/books',
        ),
      ],
    });
    render(await NewsPage());
    fireEvent.click(screen.getByRole('button', { name: '2025' }));

    const link = screen.getByRole('link', { name: '歌集刊行のお知らせ' });
    expect(link).toHaveAttribute('href', 'https://example.com/books');
    expect(link).toHaveAttribute('target', '_blank');
    expect(
      screen.queryByText('「榊原紘のプレゼン」配信開始'),
    ).not.toBeInTheDocument();
  });
});
