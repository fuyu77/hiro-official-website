import { describe, expect, it } from 'vitest';
import { siteTitle } from '../components/layout';
import { pageMetadata } from './metadata';

describe('pageMetadata', () => {
  it('記事を共有するとき、記事名とサイト名を組み合わせたタイトルと記事専用の画像を使う', () => {
    const article = {
      path: '/blog/reading',
      title: '春に読んだ歌集',
      description: '帰りの電車で読み始めた。',
      image: '/blog/reading/ogp',
    };
    const metadata = pageMetadata(article);
    const card = {
      title: `${article.title} - ${siteTitle}`,
      images: [article.image],
    };
    expect(metadata.openGraph).toMatchObject(card);
    expect(metadata.twitter).toMatchObject(card);
  });
  it('タイトルと画像の指定がないトップページにはサイト名と共通画像を使う', () => {
    const metadata = pageMetadata({
      path: '/',
      description: '歌人・榊原紘の公式サイト。',
    });
    expect(metadata.title).toBe(siteTitle);
    expect(metadata.openGraph?.images).toEqual(['/images/ogp.png']);
  });
});
