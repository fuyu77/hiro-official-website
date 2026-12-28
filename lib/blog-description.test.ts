import { describe, expect, it } from 'vitest';
import { blogDescription, postDescription } from './blog-description';

describe('postDescription', () => {
  it('公開記事では見出しと画像を除き、リンクの表示名を含む本文を説明文にする', () => {
    const markdown = `# 春の読書記録

<Image src="/cover.png" />

![表紙](cover.jpg)

**短歌**の[本](https://example.com/books)を買った。

帰りの電車で読み始めた。`;
    expect(postDescription({ markdown, private: false })).toBe(
      '短歌の本を買った。 帰りの電車で読み始めた。',
    );
  });

  it('パスワード付きの記事では本文を説明文に載せず、Blog共通の説明文を使う', () => {
    expect(
      postDescription({
        markdown: '歌会の参加者に当日の詠草を共有します。',
        private: true,
      }),
    ).toBe(blogDescription);
  });

  it('本文に段落がない記事ではBlog共通の説明文を使う', () => {
    expect(
      postDescription({
        markdown: '![歌会の案内](utakai.jpg)',
        private: false,
      }),
    ).toBe(blogDescription);
  });

  it('本文が120文字を超えると絵文字を分割せず末尾の「…」を含めて120文字に収める', () => {
    const paragraph =
      '図書館で借りた歌集を返しに行く途中、川沿いに桜が咲いていた。去年もこの道を歩いたはずなのに、花の色を少しも覚えていない。橋を渡って振り返ると、薄い花びらが風に吹かれて水面に落ちていく。帰りにもう一度ここを通って、今度は写真を撮ろうと思った。';
    const prefix = paragraph.slice(0, 118);
    expect(
      postDescription({ markdown: `${prefix}🌸春の散歩。`, private: false }),
    ).toBe(`${prefix}🌸…`);
  });
});
