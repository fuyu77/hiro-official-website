import { afterEach, expect, it, vi } from 'vitest';
import { getPodcastAudio } from './podcast-audio';

afterEach(() => vi.unstubAllGlobals());

function item(id: number, title: string) {
  return `<item>
    <guid isPermaLink="false">${id}</guid>
    <title><![CDATA[${title}]]></title>
    <pubDate>${new Date(Date.UTC(2026, 0, id, 16)).toUTCString()}</pubDate>
    <enclosure url="https://example.com/${id}.m4a" type="audio/x-m4a" />
    <itunes:duration>00:03:42</itunes:duration>
    <itunes:image href="https://example.com/cover.jpg" />
  </item>`;
}

it('RSSの全件をGUIDで重複排除し、先頭のヒロプレと空白だけを除いて新しい順に並べる', async () => {
  const items = Array.from({ length: 198 }, (_, i) => item(i + 4, '配信')).join(
    '',
  );
  const xml = `<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel>
    ${item(1, '告知')}${item(2, 'ヒロプレ（準備）')}${items}
    ${item(3, 'ヒロプレ　尚仁沢の天然水：「速い」水')}${item(1, '告知')}
  </channel></rss>`;
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(xml)));
  const episodes = await getPodcastAudio();
  expect(episodes).toHaveLength(201);
  expect(episodes.slice(-3).map((episode) => episode.title)).toEqual([
    '尚仁沢の天然水：「速い」水',
    '（準備）',
    '告知',
  ]);
  expect(episodes.at(-1)).toEqual({
    id: '1',
    title: '告知',
    date: '2026-01-02',
    duration: 222,
    audioUrl: 'https://example.com/1.m4a',
    artwork: 'https://example.com/cover.jpg',
  });
});
