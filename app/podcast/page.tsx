import type { Metadata } from 'next';
import Layout from '../../components/layout';
import PodcastClient from '../../components/podcast-client';
import { getPodcastAudio } from '../../lib/podcast-audio';

export const metadata: Metadata = {
  title: 'Podcast｜榊原紘のプレゼン',
  description:
    '榊原紘のポッドキャスト「榊原紘のプレゼン」の配信一覧。各回をこのページで聴けます。',
};

export const revalidate = 300;

export default async function PodcastPage() {
  return (
    <Layout activeTab="Podcast">
      <PodcastClient episodes={await getPodcastAudio()} />
    </Layout>
  );
}
