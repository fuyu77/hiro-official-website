import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { fetchMicroCms } from '../lib/micro-cms';
import HomePage from './page';

vi.mock('../lib/micro-cms', () => ({ fetchMicroCms: vi.fn() }));

describe('HomePage', () => {
  it('登録された短歌が一首なら、トップページにその歌と出典を表示する', async () => {
    const title = '改札を抜けてあなたの手を探す春の切符を握ったままで';
    vi.mocked(fetchMicroCms).mockResolvedValueOnce({
      contents: [
        { markdown: `---\ntitle: ${title}\nsource: 「春の切符」\n---` },
      ],
    });
    render(await HomePage());
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText('「春の切符」')).toBeInTheDocument();
  });
});
