import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getAllPostIds, getPostData } from '../../../../lib/blog';

const font = readFile(
  join(
    process.cwd(),
    'node_modules/@fontsource/zen-old-mincho/files/zen-old-mincho-japanese-400-normal.woff',
  ),
);

export async function generateStaticParams() {
  return (await getAllPostIds()).map((id) => ({ id }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { title, date } = await getPostData(id);
  // 配布フォントにない記号は画像内だけ代替表記にする。
  const heading = title
    .replaceAll('～', '〜')
    .replaceAll('―', '—')
    .replaceAll('①', '（1）')
    .replaceAll('Ⅰ', 'I')
    .replace(/‼\uFE0E?/g, '!!')
    .replace(/　(?=〜)/g, '\n');
  const length = Array.from(heading).length;
  const fontSize =
    length <= 12 ? 84 : length <= 28 ? 68 : length <= 45 ? 58 : 48;

  return new ImageResponse(
    <div
      lang="ja"
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: '#eff3eb',
        color: '#1d2520',
        padding: '0 80px 52px',
        fontFamily: 'Zen Old Mincho',
      }}
    >
      <div
        style={{
          display: 'flex',
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontSize,
            lineHeight: 1.55,
            textAlign: 'center',
            whiteSpace: 'pre-wrap',
            lineClamp: 4,
          }}
        >
          {heading}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#40594b',
          borderTop: '1px solid #86998a',
          paddingTop: 23,
          fontSize: 30,
          letterSpacing: 2,
        }}
      >
        <span>榊原紘のブログ</span>
        <span>{date.slice(0, 10).replaceAll('-', '.')}</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'Zen Old Mincho', data: await font }],
    },
  );
}
