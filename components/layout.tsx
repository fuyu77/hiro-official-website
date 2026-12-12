import type { ReactNode } from 'react';
import SiteHeader from './site-header';

interface Props {
  readonly children: ReactNode;
  readonly activeTab: string;
}

export const siteTitle = '榊原紘｜Official Website';

export default function Layout({ children, activeTab }: Props) {
  return (
    <div className="hero is-fullheight">
      <SiteHeader activeTab={activeTab} />
      <main>{children}</main>
    </div>
  );
}
