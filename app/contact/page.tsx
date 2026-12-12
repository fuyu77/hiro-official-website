import Layout from '../../components/layout';
import MdxContent from '../../components/mdx-content';
import { pageMetadata } from '../../lib/metadata';
import { getSiteData } from '../../lib/site';

export const metadata = pageMetadata({
  path: '/contact',
  description:
    '榊原紘への執筆・出演のご依頼、その他のお問い合わせはこちらから。',
  title: 'Contact',
});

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
