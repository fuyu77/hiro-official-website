import { toString as extractText } from 'mdast-util-to-string';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import type { PostDetail } from './blog';

export const blogDescription =
  '短歌のこと、読んだ本のこと、日々考えていること。榊原紘のブログ。';

const parser = unified().use(remarkParse).use(remarkMdx);

export function postDescription(
  post: Pick<PostDetail, 'private' | 'markdown'>,
) {
  if (post.private) return blogDescription;
  const text = parser
    .parse(post.markdown)
    .children.filter((node) => node.type === 'paragraph')
    .map((node) => extractText(node, { includeImageAlt: false }))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return blogDescription;
  const characters = Array.from(text);
  return characters.length > 120
    ? `${characters.slice(0, 119).join('')}…`
    : text;
}
