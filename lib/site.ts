import { fetchMicroCms } from './micro-cms';

interface SiteResponse {
  markdown: string;
  contact: string;
}

export const getSiteData = async () => {
  const { markdown, contact } = await fetchMicroCms<SiteResponse>('profile');
  if (!markdown?.trim() || !contact?.trim()) {
    throw new Error('Profile または Contact の本文が空です');
  }
  return { profile: markdown, contact };
};
