import { expect, it } from 'vitest';
import { blogDescription, postDescription } from './blog-description';

it('本文から見出しや画像を除き、リンクは表示名だけを使う', () => {
  const markdown =
    '# 見出し\n\n<Image src="/cover.png" />\n\n![写真](photo.jpg)\n\n**短歌**の[本](https://example.com)。\n\n続き。';
  expect(postDescription({ markdown, private: false })).toBe(
    '短歌の本。 続き。',
  );
});

it('パスワード付きの記事と段落のない記事ではブログの説明文を使う', () => {
  expect(postDescription({ markdown: '秘密', private: true })).toBe(
    blogDescription,
  );
  expect(postDescription({ markdown: '# 見出し', private: false })).toBe(
    blogDescription,
  );
});

it('長い本文は絵文字の途中で切らずに省略する', () => {
  const prefix = 'あ'.repeat(118);
  expect(postDescription({ markdown: `${prefix}🌿続き`, private: false })).toBe(
    `${prefix}🌿…`,
  );
});
