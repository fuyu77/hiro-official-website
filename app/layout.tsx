import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../styles/global.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://hiro-tohma-official-website.com'),
  icons: { icon: '/favicon.ico' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
