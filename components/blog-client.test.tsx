import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BlogClient from './blog-client';

describe('BlogClient', () => {
  it('過去の年を選ぶと、その年の記事だけを表示し、タイトルから記事を開ける', () => {
    const allPostsData = {
      '2026': [{ id: 'reading', date: '2026-03-12', title: '春に読んだ歌集' }],
      '2025': [{ id: 'diary', date: '2025-12-31', title: '一年を振り返る' }],
    };
    render(<BlogClient allPostsData={allPostsData} years={['2026', '2025']} />);
    expect(
      screen.getByRole('link', { name: '春に読んだ歌集' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2025' }));
    expect(
      screen.getByRole('link', { name: '一年を振り返る' }),
    ).toHaveAttribute('href', '/blog/diary');
    expect(screen.queryByText('春に読んだ歌集')).not.toBeInTheDocument();
  });
});
