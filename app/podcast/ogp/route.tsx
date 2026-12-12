import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getPodcast } from '../../../lib/podcast-audio';

export const dynamic = 'force-static';
export const revalidate = 300;

const font = readFile(
  join(
    process.cwd(),
    'node_modules/@fontsource/zen-old-mincho/files/zen-old-mincho-latin-400-normal.woff',
  ),
);

export async function GET() {
  const { artwork } = await getPodcast();
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 64,
        paddingRight: 18,
        backgroundColor: '#ffff01',
        color: 'black',
        fontFamily: 'Zen Old Mincho',
      }}
    >
      {artwork && (
        // biome-ignore lint/performance/noImgElement: ImageResponse内でRSSの番組画像を描画する
        <img
          src={artwork}
          alt=""
          width={540}
          height={540}
          style={{ objectFit: 'contain' }}
        />
      )}
      <span style={{ fontSize: 78, letterSpacing: 5 }}>PODCAST</span>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'Zen Old Mincho', data: await font }],
    },
  );
}
