import { fetchMicroCms } from './micro-cms';

interface SiteResponse {
  profile: string;
  contact: string;
}

export const getSiteData = () => fetchMicroCms<SiteResponse>('profile', 1);
