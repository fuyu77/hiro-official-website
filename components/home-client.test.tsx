import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomeClient from './home-client';

describe('HomeClient', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('短歌が複数あるとき、一首ずつ出典と一緒に切り替わる', async () => {
    vi.useFakeTimers();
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
    render(<HomeClient tankasData={tankas} />);
    const [first, second] = screen.queryByText(tankas[0].title)
      ? tankas
      : [...tankas].reverse();
    expect(screen.getByText(first.title)).toBeInTheDocument();
    expect(screen.getByText(first.source)).toBeInTheDocument();
    expect(screen.queryByText(second.title)).not.toBeInTheDocument();

    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText(second.title)).toBeInTheDocument();
    expect(screen.getByText(second.source)).toBeInTheDocument();
    expect(screen.queryByText(first.title)).not.toBeInTheDocument();
    expect(screen.queryByText(first.source)).not.toBeInTheDocument();
  });
});
