import { describe, expect, it } from 'vitest';
import { appleShow, isLegacyPodcast, spotifyShow } from './podcast';

describe('isLegacyPodcast', () => {
  const episode = {
    id: 'golem',
    title: '音声：「榊原紘のプレゼン」ゴーレム',
    date: '2026-09-27',
    url: `${appleShow}?i=1000765432100`,
  };

  it('Apple Podcastsの配信回は「榊原紘のプレゼン」の回だけをNewsから除く', () => {
    expect(isLegacyPodcast(episode)).toBe(true);
    expect(
      isLegacyPodcast({
        ...episode,
        title: '短歌の番組にゲスト出演しました',
        url: 'https://podcasts.apple.com/jp/podcast/id1234567890?i=1000765432101',
      }),
    ).toBe(false);
  });

  it('Spotifyの番組リンクは固定のお知らせだけをNewsから除く', () => {
    const show = { ...episode, url: spotifyShow };
    expect(
      isLegacyPodcast({
        ...show,
        title: '【固定】榊原紘のプレゼン（Spotify）',
      }),
    ).toBe(true);
    expect(
      isLegacyPodcast({ ...show, title: '「榊原紘のプレゼン」配信開始' }),
    ).toBe(false);
  });
});
