import { ImageResponse } from 'next/og';
import { getPodcast } from '../../../lib/podcast-audio';

export const dynamic = 'force-static';
export const revalidate = 300;

export async function GET() {
  const { artwork } = await getPodcast();
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        alignItems: 'flex-end',
        justifyContent: 'center',
        backgroundColor: '#ffff01',
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: ImageResponse内でRSSの番組画像を描画する */}
      <img
        src={artwork}
        alt=""
        width={600}
        height={600}
        style={{ objectFit: 'contain' }}
      />
    </div>,
    { width: 1200, height: 630 },
  );
}
