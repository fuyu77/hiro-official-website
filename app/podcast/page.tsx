import Layout from '../../components/layout';
import PodcastClient from '../../components/podcast-client';
import { pageMetadata } from '../../lib/metadata';
import { getPodcast } from '../../lib/podcast-audio';

export const metadata = pageMetadata({
  path: '/podcast',
  title: 'Podcast｜榊原紘のプレゼン',
  description:
    '榊原紘が、日々の気になることを語るポッドキャスト「榊原紘のプレゼン」。これまでの配信をまとめて聴けます。',
  image: '/podcast/ogp',
});

export const revalidate = 300;

export default async function PodcastPage() {
  const { episodes } = await getPodcast();
  return (
    <Layout activeTab="Podcast">
      <PodcastClient episodes={episodes} />
    </Layout>
  );
}
