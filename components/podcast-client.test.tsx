import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appleShow, spotifyShow } from '../lib/podcast';
import PodcastClient from './podcast-client';

const episodes = [
  {
    id: 'water',
    title: '尚仁沢の天然水：「速い」水',
    date: '2026-10-04',
    duration: 222,
    audioUrl: 'https://audio.example.com/water.m4a',
  },
  {
    id: 'golem',
    title: 'ゴーレム',
    date: '2026-09-27',
    duration: 372,
    audioUrl: 'https://audio.example.com/golem.m4a',
  },
];

describe('PodcastClient', () => {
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
    const { container } = render(<PodcastClient episodes={episodes} />);
    const player = container.querySelector('audio');
    if (!player) throw new Error('プレイヤーなし');
    return { player, play, pause };
  }

  const button = (name: string) => screen.getByRole('button', { name });

  it('タイトルの一部で検索すると一致した回だけが残り、選ぶとその回の再生が始まる', () => {
    const { player } = setup();
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: ' レム ' },
    });
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    fireEvent.click(button('ゴーレムを再生'));
    expect(player.src).toBe(episodes[1].audioUrl);
    expect(button('ゴーレムを一時停止')).toBeInTheDocument();
  });

  it('一覧で一時停止した回をプレイヤーから再開すると、続きから聴ける', () => {
    const { player, pause } = setup();
    fireEvent.click(button('ゴーレムを再生'));
    player.currentTime = 12;
    fireEvent.click(button('ゴーレムを一時停止'));
    expect(pause).toHaveBeenCalledOnce();
    fireEvent.click(button('再生'));
    expect(player.src).toBe(episodes[1].audioUrl);
    expect(player.currentTime).toBe(12);
    expect(button('ゴーレムを一時停止')).toBeInTheDocument();
  });

  it('再生前に再生位置を選ぶと、最新回を指定した位置から聴ける', () => {
    const { player } = setup();
    fireEvent.change(screen.getByRole('slider', { name: '再生位置' }), {
      target: { value: '90' },
    });
    fireEvent.click(button('再生'));
    expect(player.src).toBe(episodes[0].audioUrl);
    expect(player.currentTime).toBe(90);
    expect(button('一時停止')).toBeInTheDocument();
  });

  it('初期設定では最新回から順に自動再生し、いちばん古い回が終わると停止する', () => {
    const { player, play } = setup();
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(button('再生'));
    expect(player.src).toBe(episodes[0].audioUrl);
    fireEvent.ended(player);
    expect(player.src).toBe(episodes[1].audioUrl);
    expect(button('ゴーレムを一時停止')).toBeInTheDocument();
    fireEvent.ended(player);
    expect(play).toHaveBeenCalledTimes(2);
    expect(button('ゴーレムを再生')).toBeInTheDocument();
  });

  it('再生速度を変更して次の回に移ると、選んだ速度で再生する', () => {
    const { player } = setup();
    fireEvent.click(button('再生'));
    fireEvent.change(screen.getByRole('combobox', { name: '再生速度' }), {
      target: { value: '1.25' },
    });
    fireEvent.click(button('次の回'));
    expect(player.src).toBe(episodes[1].audioUrl);
    expect(player.playbackRate).toBe(1.25);
  });

  it('連続再生をオフにすると自動で次の回へ移らない', () => {
    const { player, play } = setup();
    fireEvent.click(button('連続再生'));
    fireEvent.click(button('尚仁沢の天然水：「速い」水を再生'));
    fireEvent.ended(player);
    expect(play).toHaveBeenCalledOnce();
    expect(button('尚仁沢の天然水：「速い」水を再生')).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('自動再生を拒否されたら手動で再生できるようにする', async () => {
    const { play, player } = setup();
    fireEvent.click(button('再生'));
    play.mockRejectedValueOnce(new DOMException('blocked', 'NotAllowedError'));
    fireEvent.ended(player);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    fireEvent.click(button('再生'));
    expect(button('ゴーレムを一時停止')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('配信回がないときもApple PodcastsとSpotifyから番組を聴ける', () => {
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
