import { describe, expect, it } from 'vitest';
import { shuffle } from './util';

describe('shuffle', () => {
  it('短歌の表示順を入れ替えても、どの歌も一度ずつ含まれる', () => {
    const poems = [
      '改札を抜けてあなたの手を探す春の切符を握ったままで',
      '夜の駅ひとりで待てば自販機の水の青さが海までつづく',
    ];
    const shuffled = shuffle([...poems]);
    expect(shuffled).toHaveLength(poems.length);
    expect(shuffled).toEqual(expect.arrayContaining(poems));
  });
});
