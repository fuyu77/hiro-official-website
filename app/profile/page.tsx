import type { Metadata } from 'next';
import Image from '../../components/image';
import InlineItem from '../../components/inline-item';
import InlineWrapper from '../../components/inline-wrapper';
import Layout from '../../components/layout';
import MdxContent from '../../components/mdx-content';
import { getSiteData } from '../../lib/site';

const components = { Image, InlineWrapper, InlineItem };

export const metadata: Metadata = {
  title: 'Profile',
};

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
