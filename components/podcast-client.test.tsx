import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  appleShow,
  isLegacyPodcast,
  sortEpisodes,
  spotifyShow,
} from '../lib/podcast';
import PodcastClient from './podcast-client';

const old = {
  id: '1',
  title: '音声：「榊原紘のプレゼン」ゴーレム',
  date: '2026-09-27',
  url: `${appleShow}?i=100`,
};
const first = { title: 'ゴーレム', date: old.date, appleUrl: old.url };
const recent = {
  title: '最新回',
  date: '2026-11-11T00:00:00.000Z',
  appleUrl: `${appleShow}?i=200`,
};

describe('Podcast', () => {
  it('各回と固定リンクだけをNewsから分離し、番組開始の告知を残す', () => {
    expect(isLegacyPodcast(old)).toBe(true);
    expect(
      isLegacyPodcast({ ...old, title: '【固定】Spotify', url: spotifyShow }),
    ).toBe(true);
    expect(
      isLegacyPodcast({ ...old, title: '番組開始', url: spotifyShow }),
    ).toBe(false);
    expect(
      isLegacyPodcast({
        ...old,
        url: 'https://podcasts.apple.com/jp/podcast/id123?i=100',
      }),
    ).toBe(false);
  });

  it('同じ回の重複を除いて新しい順に並べる', () => {
    expect(sortEpisodes([first, recent, first]).map((e) => e.title)).toEqual([
      '最新回',
      'ゴーレム',
    ]);
  });

  it('最新回を表示し、検索してプレイヤーを切り替える', () => {
    render(<PodcastClient episodes={sortEpisodes([recent, first])} />);
    expect(screen.getByTitle('「最新回」を聴く')).toHaveAttribute(
      'src',
      expect.stringContaining('?i=200'),
    );
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'ゴーレム' },
    });
    expect(screen.getAllByRole('button')).toHaveLength(1);
    const button = screen.getByRole('button', { name: /ゴーレム/ });
    const player = screen.getByTitle('「最新回」を聴く').parentElement;
    if (player) player.scrollIntoView = vi.fn();
    fireEvent.click(button);
    expect(screen.getByTitle('「ゴーレム」を聴く')).toHaveAttribute(
      'src',
      expect.stringContaining('?i=100'),
    );
    expect(
      screen.getByRole('link', { name: /Apple Podcasts/ }),
    ).toHaveAttribute('href', old.url);
  });

  it('エピソード未登録なら番組へのリンクを表示する', () => {
    render(<PodcastClient episodes={[]} />);
    expect(
      screen.getByRole('link', { name: /Apple Podcasts/ }),
    ).toHaveAttribute('href', appleShow);
    expect(screen.getByRole('link', { name: /Spotify/ })).toHaveAttribute(
      'href',
      spotifyShow,
    );
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });
});
