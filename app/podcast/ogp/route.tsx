import { ogImage } from '../../../lib/og-image';
import { getPodcast } from '../../../lib/podcast-audio';

export const dynamic = 'force-static';
export const revalidate = 300;

export async function GET() {
  const { artwork } = await getPodcast();
  return ogImage(
    <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: 78 }}>
      {artwork && (
        // biome-ignore lint/performance/noImgElement: ImageResponse内でRSSの番組画像を描画する
        <img
          src={artwork}
          alt=""
          width={462}
          height={462}
          style={{ objectFit: 'contain' }}
        />
      )}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: 28,
            letterSpacing: 5,
            color: '#318464',
            marginBottom: 36,
          }}
        >
          <div
            style={{
              width: 60,
              height: 2,
              backgroundColor: '#318464',
              marginRight: 24,
            }}
          />
          PODCAST
        </div>
        <div style={{ fontSize: 92, lineHeight: 1.3 }}>榊原紘の</div>
        <div style={{ fontSize: 92, lineHeight: 1.3 }}>プレゼン</div>
      </div>
    </div>,
  );
}
