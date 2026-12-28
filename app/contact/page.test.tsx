import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getSiteData } from '../../lib/site';
import ContactPage from './page';

vi.mock('../../lib/site', () => ({ getSiteData: vi.fn() }));
vi.mock('../../components/mdx-content', () => ({
  default: ({ source }: { source: string }) => <p>{source}</p>,
}));

describe('ContactPage', () => {
  it('サイト情報から問い合わせ先の本文だけを表示する', async () => {
    const site = {
      profile: '榊原紘。歌人。短歌の制作と批評を行う。',
      contact: '執筆のご依頼は work@example.com までお願いします。',
    };
    vi.mocked(getSiteData).mockResolvedValueOnce(site);
    render(await ContactPage());
    expect(screen.getByText(site.contact)).toBeInTheDocument();
    expect(screen.queryByText(site.profile)).not.toBeInTheDocument();
  });
});
