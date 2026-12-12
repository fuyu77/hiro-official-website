import BlogClient from '../../components/blog-client';
import Layout from '../../components/layout';
import { getSortedPostsData } from '../../lib/blog';
import { blogDescription } from '../../lib/blog-description';
import { pageMetadata } from '../../lib/metadata';

export const metadata = pageMetadata({
  path: '/blog',
  description: blogDescription,
  title: 'Blog',
});

export default async function BlogPage() {
  const allPostsData = await getSortedPostsData();
  const years = Object.keys(allPostsData).sort((a, b) => {
    if (a < b) {
      return 1;
    }

    return -1;
  });

  return (
    <Layout activeTab="Blog">
      <BlogClient allPostsData={allPostsData} years={years} />
    </Layout>
  );
}
