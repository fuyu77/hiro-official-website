import Layout from '../../components/layout';
import NewsClient from '../../components/news-client';
import { pageMetadata } from '../../lib/metadata';
import { getSortedNewsData } from '../../lib/news';

export const metadata = pageMetadata({
  path: '/news',
  description: '榊原紘の新刊、寄稿、作品掲載、イベント出演などの最新情報。',
  title: 'News',
});

export default async function NewsPage() {
  const allNewsData = await getSortedNewsData();
  const years = Object.keys(allNewsData).sort((a, b) => {
    if (a < b) {
      return 1;
    }

    return -1;
  });

  return (
    <Layout activeTab="News">
      <NewsClient allNewsData={allNewsData} years={years} />
    </Layout>
  );
}
