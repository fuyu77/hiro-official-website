import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SiteHeader from './site-header';

describe('SiteHeader', () => {
  it('Podcastを閲覧中はメニューでPodcastだけが現在のページとして示される', () => {
    render(<SiteHeader activeTab="Podcast" />);
    fireEvent.click(screen.getByRole('button', { name: 'メニューを開く' }));
    expect(screen.getByRole('link', { current: 'page' })).toHaveAccessibleName(
      'Podcast',
    );
  });

  it('メニューを開いてEscapeを押すと、メニューが閉じて開閉ボタンにフォーカスが戻る', () => {
    render(<SiteHeader activeTab="Podcast" />);
    const toggle = screen.getByRole('button', { name: 'メニューを開く' });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const link = screen.getByRole('link', { name: 'Podcast' });
    fireEvent.keyDown(link, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('開いたメニューの外を押すとメニューが閉じる', () => {
    render(<SiteHeader activeTab="News" />);
    const toggle = screen.getByRole('button', { name: 'メニューを開く' });
    fireEvent.click(toggle);
    fireEvent.pointerDown(document.body);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
