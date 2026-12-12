import type { Metadata } from 'next';
import Layout from '../../components/layout';
import MdxContent from '../../components/mdx-content';
import { getSiteData } from '../../lib/site';

export const metadata: Metadata = {
  title: 'Contact',
};

export default async function ContactPage() {
  const { contact } = await getSiteData();

  return (
    <Layout activeTab="Contact">
      <div className="hero-body container is-max-desktop">
        <article className="content">
          <MdxContent source={contact} />
        </article>
      </div>
    </Layout>
  );
}
