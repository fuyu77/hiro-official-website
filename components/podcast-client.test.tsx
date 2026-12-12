import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function setup() {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(function (this: HTMLMediaElement) {
        fireEvent.play(this);
        return Promise.resolve();
      });
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(function (this: HTMLMediaElement) {
        fireEvent.pause(this);
      });
    const episodes = sortEpisodes([recent, first]).map((episode) => ({
      ...episode,
      duration: 60,
      artwork: undefined,
      audioUrl: episode.appleUrl.replace(
        'podcasts.apple.com',
        'audio.example.com',
      ),
    }));
    const { container } = render(<PodcastClient episodes={episodes} />);
    const player = container.querySelector('audio');
    if (!player) throw new Error('プレイヤーなし');
    return { player, play, pause, episodes };
  }

  const button = (name: string) => screen.getByRole('button', { name });

  it('検索結果を押すとすぐに再生し、一覧と上部のボタンは同じ音声を操作する', () => {
    const { player, play, pause, episodes } = setup();
    expect(play).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'ゴーレム' },
    });
    fireEvent.click(button('ゴーレムを再生'));
    expect(play).toHaveBeenCalledTimes(1);
    expect(player.src).toBe(episodes[1].audioUrl);
    expect(button('一時停止')).toBeInTheDocument();
    player.currentTime = 12;
    fireEvent.click(button('ゴーレムを一時停止'));
    expect(pause).toHaveBeenCalledOnce();
    fireEvent.click(button('再生'));
    expect(player.currentTime).toBe(12);
    expect(button('ゴーレムを一時停止')).toBeInTheDocument();
    fireEvent.click(button('一時停止'));
    expect(button('ゴーレムを再生')).toBeInTheDocument();
  });

  it('終了時に次の回を再生し、最終回で停止する', () => {
    const { player, play, episodes } = setup();
    fireEvent.click(button('再生'));
    fireEvent.ended(player);
    expect(player.src).toBe(episodes[1].audioUrl);
    expect(button('ゴーレムを一時停止')).toBeInTheDocument();
    fireEvent.ended(player);
    expect(play).toHaveBeenCalledTimes(2);
    expect(button('ゴーレムを再生')).toBeInTheDocument();
  });

  it('再生速度を変えても連続再生の設定は維持される', () => {
    const { player } = setup();
    const speed = screen.getByRole('combobox', { name: '再生速度' });
    const continuous = button('連続再生');
    fireEvent.change(speed, { target: { value: '1.25' } });
    expect(player.playbackRate).toBe(1.25);
    expect(continuous).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(continuous);
    expect(continuous).toHaveAttribute('aria-pressed', 'false');
    expect(speed).toHaveValue('1.25');
  });

  it('連続再生をオフにすると自動で次の回へ移らない', () => {
    const { player, play } = setup();
    fireEvent.click(button('連続再生'));
    fireEvent.click(button('最新回を再生'));
    fireEvent.ended(player);
    expect(play).toHaveBeenCalledOnce();
    expect(button('最新回を再生')).toHaveAttribute('aria-current', 'true');
  });

  it('自動再生を拒否されたら手動で再生できるようにする', async () => {
    const { play, player } = setup();
    fireEvent.click(button('再生'));
    play.mockRejectedValueOnce(new DOMException('blocked', 'NotAllowedError'));
    fireEvent.ended(player);
    expect(await screen.findByRole('alert')).toHaveTextContent('再生ボタン');
    fireEvent.click(button('再生'));
    expect(button('ゴーレムを一時停止')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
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
