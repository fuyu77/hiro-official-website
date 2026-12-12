import type { News } from '../additional';

export const appleShow = 'https://podcasts.apple.com/jp/podcast/id1896752143';
export const spotifyShow =
  'https://open.spotify.com/show/033ickB0sFLPscMDaK0J8z';

function episodeId(url: string) {
  let link: URL;
  try {
    link = new URL(url);
  } catch {
    return;
  }
  const id = link.searchParams.get('i');
  if (
    link.origin === 'https://podcasts.apple.com' &&
    /\/id1896752143\/?$/.test(link.pathname) &&
    id &&
    /^\d+$/.test(id)
  ) {
    return id;
  }
}

export function isLegacyPodcast(post: News) {
  return (
    Boolean(episodeId(post.url)) ||
    (post.title.startsWith('【固定】') &&
      post.url?.split('?')[0]?.replace(/\/$/, '') === spotifyShow)
  );
}
