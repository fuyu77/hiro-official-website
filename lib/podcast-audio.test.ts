import { afterEach, expect, it, vi } from 'vitest';
import { appleShow } from './podcast';
import { getPodcastAudio } from './podcast-audio';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('Appleの配信順に依存せず各回のIDで音声を紐付け、未掲載の回も残す', async () => {
  const episodes = [1, 2, 3].map((id) => ({
    appleUrl: `${appleShow}?i=${id}`,
    date: '2026-12-12',
    title: `第${id}回`,
  }));
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      Response.json({
        results: [
          { trackId: 1896752143 },
          {
            trackId: 3,
            episodeUrl: 'https://example.com/3.m4a',
            trackTimeMillis: 30000,
          },
          {
            trackId: 1,
            episodeUrl: 'https://example.com/1.m4a',
            trackTimeMillis: 120000,
          },
        ],
      }),
    ),
  );
  expect(await getPodcastAudio(episodes)).toMatchObject([
    { ...episodes[0], audioUrl: 'https://example.com/1.m4a', duration: 120 },
    { ...episodes[1], audioUrl: undefined },
    { ...episodes[2], audioUrl: 'https://example.com/3.m4a', duration: 30 },
  ]);
});
