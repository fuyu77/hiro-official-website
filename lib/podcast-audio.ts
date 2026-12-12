import Parser from 'rss-parser';

const feedUrl = 'https://anchor.fm/s/112b29284/podcast/rss';
const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' });

interface PodcastItem {
  itunes: { duration?: string; image?: string };
}

export async function getPodcast() {
  const response = await fetch(feedUrl, { next: { revalidate: 300 } });
  if (!response.ok) throw new Error(`Podcast RSS: ${response.status}`);
  const feed = await new Parser<unknown, PodcastItem>().parseString(
    await response.text(),
  );
  const episodes = new Map<string, AudioEpisode>();
  for (const item of feed.items) {
    if (!item.guid || !item.isoDate || !item.title || !item.enclosure?.url)
      continue;
    episodes.set(item.guid, {
      id: item.guid,
      title: item.title.replace(/^ヒロプレ\s*/, ''),
      date: item.isoDate,
      audioUrl: item.enclosure.url,
      artwork: item.itunes?.image ?? feed.itunes?.image,
      duration: (item.itunes?.duration ?? '0')
        .split(':')
        .reduce((seconds, part) => seconds * 60 + Number(part), 0),
    });
  }
  return {
    artwork: feed.itunes?.image ?? feed.image?.url,
    episodes: [...episodes.values()]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((episode) => ({
        ...episode,
        date: date.format(new Date(episode.date)),
      })),
  };
}

export interface AudioEpisode {
  id: string;
  title: string;
  date: string;
  audioUrl: string;
  artwork?: string;
  duration: number;
}
