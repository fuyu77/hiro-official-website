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
    length <= 12 ? 80 : length <= 28 ? 68 : length <= 45 ? 58 : 48;

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: '#fafaf3',
        color: '#163f37',
        padding: '60px 86px',
        fontFamily: 'Zen Old Mincho',
      }}
    >
      <svg
        width="1200"
        height="630"
        viewBox="0 0 1200 630"
        style={{ position: 'absolute', left: 0, top: 0 }}
        aria-hidden="true"
      >
        <path fill="#d5f0da" d="M690 630 Q1070 600 1200 230 V630Z" />
        <path fill="#a9e0c4" d="M850 630 Q1050 480 1200 485 V630Z" />
        <path
          fill="none"
          stroke="#399770"
          strokeWidth="2"
          d="M730 630 Q1010 435 1200 445"
        />
        <path fill="#318464" d="M86 0h38v103l-19-14-19 14Z" />
      </svg>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#318464',
          fontSize: 28,
          letterSpacing: 4,
          paddingLeft: 62,
        }}
      >
        <span>BLOG</span>
        <span>{date.slice(0, 10).replaceAll('-', '.')}</span>
      </div>
      <div style={{ display: 'flex', flex: 1, alignItems: 'center' }}>
        <div
          lang="ja"
          style={{
            fontSize,
            lineHeight: 1.45,
            lineClamp: 4,
            whiteSpace: 'pre-wrap',
          }}
        >
          {heading}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          fontSize: 38,
          letterSpacing: 5,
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
        榊原紘
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'Zen Old Mincho', data: await font }],
    },
  );
}
