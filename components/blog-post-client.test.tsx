import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BlogPostClient from './blog-post-client';

const title = '春の歌会を終えて';
const body = '帰りの電車で、今日の一首をもう一度読んだ。';

function openPost(isPrivate = false) {
  return render(
    <BlogPostClient title={title} date="2026-04-12" isPrivate={isPrivate}>
      <p>{body}</p>
    </BlogPostClient>,
  );
}

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

describe('BlogPostClient', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        constructor(readonly text: string) {}
      },
    );
    const speech = {
      speaking: false,
      paused: false,
      speak: vi.fn(() => {
        speech.speaking = true;
      }),
      pause: vi.fn(() => {
        speech.paused = true;
      }),
      resume: vi.fn(() => {
        speech.paused = false;
      }),
      cancel: vi.fn(),
    };
    vi.stubGlobal('speechSynthesis', speech);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('公開記事を開くとすぐにタイトルと本文を読める', () => {
    openPost();
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByText(body)).toBeInTheDocument();
  });

  it('パスワード付きの記事は、正しいパスワードを入力するまで本文を読めず音読もできない', () => {
    vi.stubEnv('NEXT_PUBLIC_BLOG_PASSWORD', 'utakai');
    openPost(true);
    expect(screen.queryByText(body)).not.toBeInTheDocument();
    const password = screen.getByLabelText('パスワード');
    fireEvent.change(password, { target: { value: 'uta' } });
    expect(screen.queryByText(body)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '音読する' }),
    ).not.toBeInTheDocument();

    fireEvent.change(password, { target: { value: 'utakai' } });
    expect(screen.getByText(body)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '音読する' }),
    ).toBeInTheDocument();
  });

  it('音読を始めると記事の本文だけを読み上げる', () => {
    openPost();
    click('音読する');
    expect(speechSynthesis.speak).toHaveBeenCalledWith(
      expect.objectContaining({ text: body }),
    );
  });

  it('音読を一時停止してから再開すると、続きから読み上げる', () => {
    openPost();
    click('音読する');
    click('停止する');
    expect(speechSynthesis.paused).toBe(true);
    click('再開する');
    expect(speechSynthesis.resume).toHaveBeenCalledOnce();
    expect(
      screen.getByRole('button', { name: '停止する' }),
    ).toBeInTheDocument();
  });

  it('音読中に記事を離れると読み上げを終了する', () => {
    const { unmount } = openPost();
    click('音読する');
    unmount();
    expect(speechSynthesis.cancel).toHaveBeenCalledOnce();
  });
});
