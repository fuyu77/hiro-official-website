import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getPodcast } from '../../lib/podcast-audio';
import PodcastPage, { generateMetadata } from './page';

vi.mock('../../lib/podcast-audio', () => ({ getPodcast: vi.fn() }));

describe('PodcastPage', () => {
  it('複数の配信回があるとき、プレイヤーと一覧で最新回が選ばれている', async () => {
    vi.mocked(getPodcast).mockResolvedValueOnce({
      artwork: undefined,
      episodes: [
        {
          id: 'golem',
          title: 'ゴーレム',
          duration: 222,
          date: '2026-09-27',
          audioUrl: 'https://audio.example.com/golem.m4a',
        },
        {
          id: 'letter',
          title: 'お便り紹介',
          duration: 350,
          date: '2026-09-20',
          audioUrl: 'https://audio.example.com/letter.m4a',
        },
      ],
    });
    render(await PodcastPage());
    expect(
      screen.getByRole('heading', { name: 'ゴーレム' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'ゴーレムを再生', current: true }),
    ).toBeEnabled();
  });
});

describe('generateMetadata', () => {
  it('番組画像があるときはPodcast専用の画像を共有に使う', async () => {
    vi.mocked(getPodcast).mockResolvedValueOnce({
      artwork: 'https://audio.example.com/cover.jpg',
      episodes: [],
    });
    const metadata = await generateMetadata();
    expect(metadata.openGraph?.images).toEqual(['/podcast/ogp']);
  });
});
