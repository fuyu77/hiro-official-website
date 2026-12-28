import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPodcast } from './podcast-audio';

function item(
  id: string,
  title: string,
  date = 'Sun, 27 Sep 2026 16:00:00 GMT',
) {
  return `<item>
    <guid isPermaLink="false">${id}</guid>
    <title><![CDATA[${title}]]></title>
    <pubDate>${date}</pubDate>
    <enclosure url="https://audio.example.com/${id}.m4a" type="audio/x-m4a" />
    <itunes:duration>00:03:42</itunes:duration>
  </item>`;
}

function feed(...items: string[]) {
  const xml = `<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel>
    <itunes:image href="https://audio.example.com/cover.jpg" />
    ${items.join('')}
  </channel></rss>`;
  vi.stubGlobal('fetch', async () => new Response(xml));
}

describe('getPodcast', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('RSSの配信日時を日本の日付に、再生時間を秒に換算し、画像のない回には番組画像を使う', async () => {
    feed(item('golem', 'ヒロプレ　ゴーレム'));
    const { episodes } = await getPodcast();
    expect(episodes[0]).toEqual({
      id: 'golem',
      title: 'ゴーレム',
      date: '2026-09-28',
      duration: 222,
      audioUrl: 'https://audio.example.com/golem.m4a',
      artwork: 'https://audio.example.com/cover.jpg',
    });
  });

  it('RSSに200回を超える配信があるときも全回を取り込む', async () => {
    const archive = Array.from({ length: 201 }, (_, index) =>
      item(
        `letter-${index + 1}`,
        `ヒロプレ お便り紹介 第${index + 1}回`,
        new Date(Date.UTC(2026, 0, index + 1)).toUTCString(),
      ),
    );
    feed(...archive);
    const { episodes } = await getPodcast();
    expect(episodes).toHaveLength(201);
  });

  it('同じGUIDの配信回は一度だけ取り込み、同じ日でも配信時刻の新しい順に並べる', async () => {
    const earlier = item('golem', 'ヒロプレ ゴーレム');
    feed(
      earlier,
      item(
        'water',
        'ヒロプレ 尚仁沢の天然水：「速い」水',
        'Sun, 27 Sep 2026 18:00:00 GMT',
      ),
      earlier,
    );
    const { episodes } = await getPodcast();
    expect(episodes.map((episode) => episode.id)).toEqual(['water', 'golem']);
  });

  it('タイトルの先頭にある「ヒロプレ」と直後の空白だけを取り除く', async () => {
    feed(
      item('intro', 'ヒロプレ（準備）'),
      item(
        'letter',
        'お便り募集：ヒロプレについて',
        'Sat, 26 Sep 2026 16:00:00 GMT',
      ),
    );
    const { episodes } = await getPodcast();
    expect(episodes.map((episode) => episode.title)).toEqual([
      '（準備）',
      'お便り募集：ヒロプレについて',
    ]);
  });

  it('音声のない配信回が混ざっていても、再生できる回を取り込む', async () => {
    feed(
      `<item><guid>notice</guid><title>次回配信のお知らせ</title><pubDate>Sun, 27 Sep 2026 16:00:00 GMT</pubDate></item>`,
      item('golem', 'ヒロプレ ゴーレム'),
    );
    const { episodes } = await getPodcast();
    expect(episodes.map((episode) => episode.title)).toEqual(['ゴーレム']);
  });
});
