import matter from '@11ty/gray-matter';
import type { NewsByYear } from '../additional';
import { fetchMicroCms } from './micro-cms';
import { isLegacyPodcast } from './podcast';

interface NewsResponse {
  contents: Array<{
    id: string;
    markdown: string;
  }>;
}

interface FrontMatter {
  date: string;
  title: string;
  url: string;
}

export const getSortedNewsData = async (): Promise<NewsByYear> => {
  const data: NewsResponse = await fetchMicroCms('news');
  const allNewsData = data.contents
    .map((content) => {
      const matterResult = matter(content.markdown);
      return {
        id: content.id,
        ...(matterResult.data as FrontMatter),
      };
    })
    .filter((post) => !isLegacyPodcast(post));
  allNewsData.sort((a, b) => {
    if (a.date < b.date) {
      return 1;
    }

    return -1;
  });
  return allNewsData.reduce<NewsByYear>((result, post) => {
    const year = post.date.slice(0, 4);
    const posts = result[year] ?? [];
    posts.push(post);
    result[year] = posts;
    return result;
  }, {});
};
