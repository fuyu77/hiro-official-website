import type { Metadata } from 'next';
import { cache } from 'react';
import BlogPostClient from '../../../components/blog-post-client';
import Image from '../../../components/image';
import InlineItem from '../../../components/inline-item';
import InlineWrapper from '../../../components/inline-wrapper';
import Layout from '../../../components/layout';
import MdxContent from '../../../components/mdx-content';
import Pdf from '../../../components/pdf';
import { getAllPostIds, getPostData, type PostDetail } from '../../../lib/blog';
import { postDescription } from '../../../lib/blog-description';
import { pageMetadata } from '../../../lib/metadata';

const getPostDataCached = cache(
  async (id: string): Promise<PostDetail> => getPostData(id),
);

const components = {
  Image,
  Pdf,
  InlineWrapper,
  InlineItem,
};

export async function generateStaticParams() {
  const postIds = await getAllPostIds();

  return postIds.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const postData = await getPostDataCached(id);
  return pageMetadata({
    path: `/blog/${id}`,
    title: postData.title,
    description: postDescription(postData),
    image: `/blog/${id}/ogp`,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const postData = await getPostDataCached(id);

  return (
    <Layout activeTab="Blog">
      <BlogPostClient
        title={postData.title}
        date={postData.date}
        isPrivate={postData.private}
      >
        <MdxContent source={postData.markdown} components={components} />
      </BlogPostClient>
    </Layout>
  );
}
