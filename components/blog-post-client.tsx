'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { FormattedDate } from './formatted-date';

interface Props {
  readonly title: string;
  readonly date: string;
  readonly isPrivate: boolean;
  readonly children: ReactNode;
}

export default function BlogPostClient({
  title,
  date,
  isPrivate,
  children,
}: Props) {
  const [verified, setVerified] = useState<boolean>(!isPrivate);
  const [speechButtonText, setSpeechButtonText] = useState<string>('音読する');
  const body = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
      }
    },
    [],
  );

  const changePassword = (event: React.ChangeEvent<HTMLInputElement>): void => {
    if (event.target.value === process.env.NEXT_PUBLIC_BLOG_PASSWORD) {
      setVerified(true);
    }
  };

  const speak: React.MouseEventHandler<HTMLButtonElement> = () => {
    const text = body.current?.textContent;
    if (!text) {
      return;
    }

    if (!speechSynthesis.speaking) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.addEventListener('end', () => setSpeechButtonText('音読する'));
      speechSynthesis.speak(utterance);
      setSpeechButtonText('停止する');
    } else if (speechSynthesis.paused) {
      speechSynthesis.resume();
      setSpeechButtonText('停止する');
    } else {
      speechSynthesis.pause();
      setSpeechButtonText('再開する');
    }
  };

  return (
    <div className="hero-body container is-max-desktop">
      <article className="content">
        {verified ? (
          <div>
            <FormattedDate dateString={date} />
            <h1>{title}</h1>
            <div>
              <button type="button" className="button" onClick={speak}>
                {speechButtonText}
              </button>
              <div ref={body}>
                <div />
                {children}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <label className="label" htmlFor="blog-password">
              パスワード
            </label>
            <div className="control">
              <input
                id="blog-password"
                className="input"
                type="text"
                placeholder="入力してください"
                onChange={changePassword}
              />
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
