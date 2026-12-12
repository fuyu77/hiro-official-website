import { type Episode, episodeId } from './podcast';

interface AppleTrack {
  trackId: number;
  episodeUrl?: string;
  trackTimeMillis?: number;
  artworkUrl160?: string;
}

export async function getPodcastAudio(episodes: Episode[]) {
  const response = await fetch(
    'https://itunes.apple.com/lookup?id=1896752143&country=jp&entity=podcastEpisode&limit=200',
    { next: { revalidate: 300 } },
  );
  const { results }: { results: AppleTrack[] } = await response.json();
  const byId = new Map(results.map((track) => [String(track.trackId), track]));
  return episodes.map((episode) => {
    const track = byId.get(episodeId(episode.appleUrl) ?? '');
    return {
      ...episode,
      audioUrl: track?.episodeUrl,
      artwork: track?.artworkUrl160,
      duration: (track?.trackTimeMillis ?? 0) / 1000,
    };
  });
}

export type AudioEpisode = Awaited<ReturnType<typeof getPodcastAudio>>[number];
