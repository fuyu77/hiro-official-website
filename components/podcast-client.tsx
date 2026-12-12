'use client';

import { useRef, useState } from 'react';
import {
  appleShow,
  type Episode,
  episodeId,
  spotifyShow,
} from '../lib/podcast';
import { FormattedDate } from './formatted-date';
import styles from './podcast.module.css';

export default function PodcastClient({ episodes }: { episodes: Episode[] }) {
  const [selected, setSelected] = useState(episodes[0]);
  const [query, setQuery] = useState('');
  const player = useRef<HTMLDivElement>(null);
  const matches = episodes.filter(({ title }) =>
    title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className={styles.page}>
      <div className={styles.feature} ref={player} tabIndex={-1}>
        <span className={styles.label}>
          <svg
            aria-hidden="true"
            width="30"
            height="22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M2 9v4m5-8v12M12 2v18m5-13v8m5-11v14m5-9v4" />
          </svg>
          Podcast
        </span>
        <h1>榊原紘のプレゼン</h1>
        {selected ? (
          <>
            <iframe
              title={`「${selected.title}」を聴く`}
              src={`https://embed.podcasts.apple.com/jp/podcast/id1896752143?i=${episodeId(selected.appleUrl)}`}
              allow="encrypted-media; fullscreen"
            />
            {selected.description && <p>{selected.description}</p>}
          </>
        ) : (
          <p>次回の配信をお待ちください。</p>
        )}
        <div className={styles.links}>
          <a
            href={selected?.appleUrl ?? appleShow}
            target="_blank"
            rel="noreferrer"
          >
            Apple Podcasts ↗
          </a>
          <a href={spotifyShow} target="_blank" rel="noreferrer">
            Spotify ↗
          </a>
        </div>
      </div>
      {episodes.length > 0 && (
        <>
          <div className={styles.tools}>
            <h2>エピソード</h2>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="タイトルで検索"
              aria-label="タイトルで検索"
            />
          </div>
          {matches.length === 0 && <p>該当する回はありません。</p>}
          <ul>
            {matches.map((episode) => (
              <li key={episode.appleUrl}>
                <button
                  type="button"
                  aria-pressed={episode === selected}
                  onClick={() => {
                    setSelected(episode);
                    player.current?.focus({ preventScroll: true });
                    player.current?.scrollIntoView({ block: 'start' });
                  }}
                >
                  <FormattedDate dateString={episode.date} />
                  <span>{episode.title}</span>
                  <svg
                    aria-hidden="true"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    stroke="currentColor"
                    fill={episode === selected ? 'currentColor' : 'none'}
                  >
                    <path d="M5 3L16 10L5 17Z" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
