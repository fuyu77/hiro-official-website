import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import SiteHeader from './site-header';

it('メニューからPodcastを選べ、Escapeで閉じられる', () => {
  render(<SiteHeader activeTab="Podcast" />);
  const toggle = screen.getByRole('button', { name: 'メニューを開く' });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const link = screen.getByRole('link', { name: 'Podcast' });
  expect(link).toHaveAttribute('href', '/podcast');
  expect(link).toHaveAttribute('aria-current', 'page');
  fireEvent.keyDown(link, { key: 'Escape' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(toggle).toHaveFocus();
});

it('メニューの外を押しても閉じられる', () => {
  render(<SiteHeader activeTab="News" />);
  const toggle = screen.getByRole('button', { name: 'メニューを開く' });
  fireEvent.click(toggle);
  fireEvent.pointerDown(document.body);
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
