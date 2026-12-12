import HomeClient from '../components/home-client';
import Layout from '../components/layout';
import { pageMetadata } from '../lib/metadata';
import { getTankasData } from '../lib/tanka';

export const metadata = pageMetadata({
  path: '/',
  description:
    '歌人・榊原紘の公式サイト。短歌、著書、執筆活動のほか、ブログやポッドキャストをお届けします。',
});
export default async function HomePage() {
  const tankasData = await getTankasData();

  return (
    <Layout activeTab="">
      <HomeClient tankasData={tankasData} />
    </Layout>
  );
}
