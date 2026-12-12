import type { Metadata } from 'next';
import { siteTitle } from '../components/layout';

export function pageMetadata({
  path,
  title,
  description,
  image = '/images/ogp.png',
}: {
  path: string;
  title?: string;
  description: string;
  image?: string;
}): Metadata {
  const fullTitle = title ? `${title} - ${siteTitle}` : siteTitle;
  const card = { title: fullTitle, description, images: [image] };

  return {
    title: fullTitle,
    description,
    openGraph: { ...card, siteName: siteTitle, url: path },
    twitter: { ...card, card: 'summary_large_image' },
  };
}
