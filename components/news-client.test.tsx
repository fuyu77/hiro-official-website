import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NewsClient from './news-client';

describe('NewsClient', () => {
  it('過去の年を選ぶと、その年のお知らせだけに切り替わり、詳細を別タブで開ける', () => {
    const allNewsData = {
      '2026': [
        {
          id: 'talk',
          date: '2026-08-15',
          title: '短歌朗読会に出演します',
          url: 'https://example.com/events/reading',
        },
      ],
      '2025': [
        {
          id: 'book',
          date: '2025-10-01',
          title: '歌集刊行のお知らせ',
          url: 'https://example.com/books',
        },
      ],
    };
    render(<NewsClient allNewsData={allNewsData} years={['2026', '2025']} />);
    expect(
      screen.getByRole('link', { name: '短歌朗読会に出演します' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2025' }));
    const link = screen.getByRole('link', { name: '歌集刊行のお知らせ' });
    expect(link).toHaveAttribute('href', 'https://example.com/books');
    expect(link).toHaveAttribute('target', '_blank');
    expect(
      screen.queryByText('短歌朗読会に出演します'),
    ).not.toBeInTheDocument();
  });
});
