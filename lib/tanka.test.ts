import { describe, expect, it, vi } from 'vitest';
import { fetchMicroCms } from './micro-cms';
import { getTankasData } from './tanka';

vi.mock('./micro-cms', () => ({ fetchMicroCms: vi.fn() }));

describe('getTankasData', () => {
  it('短歌が複数登録されているとき、一首ごとに歌と出典を組にして取得する', async () => {
    const tankas = [
      {
        title: '改札を抜けてあなたの手を探す春の切符を握ったままで',
        source: '「春の切符」',
      },
      {
        title: '夜の駅ひとりで待てば自販機の水の青さが海までつづく',
        source: '「夜の駅」',
      },
    ];
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: tankas.map(({ title, source }) => ({
        markdown: `---\ntitle: ${title}\nsource: ${source}\n---`,
      })),
    });
    expect(await getTankasData()).toEqual(tankas);
  });
});
