import Image from '../../components/image';
import InlineItem from '../../components/inline-item';
import InlineWrapper from '../../components/inline-wrapper';
import Layout from '../../components/layout';
import MdxContent from '../../components/mdx-content';
import { pageMetadata } from '../../lib/metadata';
import { getSiteData } from '../../lib/site';

const components = { Image, InlineWrapper, InlineItem };

export const metadata = pageMetadata({
  path: '/profile',
  description:
    '歌人・榊原紘のプロフィール。略歴、受賞歴、歌集や著書をご紹介します。',
  title: 'Profile',
});

export default async function ProfilePage() {
  const { profile } = await getSiteData();

  return (
    <Layout activeTab="Profile">
      <div className="hero-body container is-max-desktop">
        <article className="content">
          <MdxContent source={profile} components={components} />
        </article>
      </div>
    </Layout>
  );
}
