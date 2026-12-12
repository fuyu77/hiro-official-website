import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getPodcast } from '../../../lib/podcast-audio';

export const dynamic = 'force-static';
export const revalidate = 300;

const font = readFile(
  join(
    process.cwd(),
    'node_modules/@fontsource/anton/files/anton-latin-400-normal.woff',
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
        justifyContent: 'space-between',
        padding: '0 45px',
        backgroundColor: '#ffff01',
        color: 'black',
        fontFamily: 'Anton',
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
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          lineHeight: 1,
          width: 500,
          paddingBottom: 15,
          height: 540,
          borderTop: '4px solid black',
          borderBottom: '4px solid black',
        }}
      >
        <span style={{ fontSize: 313 }}>POD</span>
        <span style={{ fontSize: 243 }}>CAST</span>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: 'Anton', data: await font }] },
  );
}
