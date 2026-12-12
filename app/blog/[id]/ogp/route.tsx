import { getAllPostIds, getPostData } from '../../../../lib/blog';
import { ogImage } from '../../../../lib/og-image';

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

  return ogImage(
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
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
    { bookmark: true },
  );
}
