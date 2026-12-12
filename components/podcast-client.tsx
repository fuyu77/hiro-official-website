'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import { appleShow, spotifyShow } from '../lib/podcast';
import type { AudioEpisode } from '../lib/podcast-audio';
import { FormattedDate } from './formatted-date';
import Image from './image';
import styles from './podcast.module.css';

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d={playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 3.5v17l14-8.5z'} />
    </svg>
  );
}

function Progress({
  audio,
  src,
  duration,
}: {
  audio: RefObject<HTMLAudioElement | null>;
  src: string;
  duration: number;
}) {
  const [position, setPosition] = useState(0);
  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    const update = () => setPosition(player.currentTime);
    player.addEventListener('timeupdate', update);
    return () => player.removeEventListener('timeupdate', update);
  }, [audio]);
  return (
    <div className={styles.progress}>
      <span>{clock(position)}</span>
      <input
        type="range"
        aria-label="再生位置"
        min="0"
        max={duration}
        value={position}
        step="0.1"
        style={{
          backgroundSize: `${duration ? (position / duration) * 100 : 0}% 4px, 100% 4px`,
        }}
        aria-valuetext={clock(position)}
        onChange={(event) => {
          const player = audio.current;
          if (!player) return;
          if (!player.src) player.src = src;
          player.currentTime = event.target.valueAsNumber;
          setPosition(player.currentTime);
        }}
      />
      <span>{clock(duration)}</span>
    </div>
  );
}

export default function PodcastClient({
  episodes,
}: {
  episodes: AudioEpisode[];
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const playable = episodes.filter((episode) => episode.audioUrl);
  const [selected, setSelected] = useState(playable[0] ?? episodes[0]);
  const [playing, setPlaying] = useState(false);
  const [continuous, setContinuous] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [duration, setDuration] = useState(selected?.duration ?? 0);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const matches = episodes.filter(({ title }) =>
    title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const index = playable.indexOf(selected);
  const next = playable[index + 1];
  const previous = playable[index - 1];

  async function play(episode: AudioEpisode) {
    const player = audio.current;
    if (!player || !episode.audioUrl) return;
    setError('');
    if (episode !== selected) {
      setSelected(episode);
      setDuration(episode.duration);
    }
    if (player.src !== episode.audioUrl || player.error) {
      player.src = episode.audioUrl;
    }
    player.playbackRate = speed;
    try {
      await player.play();
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === 'AbortError')
        return;
      setPlaying(false);
      setError(
        reason instanceof DOMException && reason.name === 'NotAllowedError'
          ? '再生ボタンを押して続きを聴いてください。'
          : '音声を再生できません。Apple Podcastsでも聴けます。',
      );
    }
  }

  function toggle(episode: AudioEpisode) {
    if (episode === selected && playing) {
      audio.current?.pause();
    } else {
      void play(episode);
    }
  }

  return (
    <section className={styles.page}>
      <div className={styles.feature}>
        <div className={styles.show}>
          {selected?.artwork && (
            <Image
              src={selected.artwork}
              width={80}
              height={80}
              unoptimized
              alt=""
            />
          )}
          <div>
            <span className={styles.label}>Podcast</span>
            <h1>榊原紘のプレゼン</h1>
          </div>
        </div>
        {selected ? (
          <>
            <div className={styles.current} aria-live="polite">
              <FormattedDate dateString={selected.date} />
              <h2>{selected.title}</h2>
            </div>
            {/* biome-ignore lint/a11y/useMediaCaption: 配信元に字幕トラックがないため */}
            <audio
              ref={audio}
              preload="none"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onDurationChange={(event) => {
                if (Number.isFinite(event.currentTarget.duration))
                  setDuration(event.currentTarget.duration);
              }}
              onEnded={() => {
                setPlaying(false);
                if (continuous && next) void play(next);
              }}
            />
            {selected.audioUrl ? (
              <>
                <Progress
                  audio={audio}
                  src={selected.audioUrl}
                  duration={duration}
                  key={selected.appleUrl}
                />
                <div className={styles.controls}>
                  <button
                    type="button"
                    aria-label="前の回"
                    disabled={!previous}
                    onClick={() => void play(previous)}
                  >
                    <svg
                      aria-hidden="true"
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M4 4h3v16H4zm16 0v16L8 12z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={styles.play}
                    aria-label={playing ? '一時停止' : '再生'}
                    onClick={() => toggle(selected)}
                  >
                    <PlayIcon playing={playing} />
                  </button>
                  <button
                    type="button"
                    aria-label="次の回"
                    disabled={!next}
                    onClick={() => void play(next)}
                  >
                    <svg
                      aria-hidden="true"
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M17 4h3v16h-3zM4 4v16l12-8z" />
                    </svg>
                  </button>
                </div>
                <div className={styles.settings}>
                  <label className={styles.speed}>
                    再生速度
                    <span aria-hidden="true">
                      {speed}×
                      <svg
                        aria-hidden="true"
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M2 4l4 4 4-4" />
                      </svg>
                    </span>
                    <select
                      aria-label="再生速度"
                      value={speed}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setSpeed(value);
                        if (audio.current) audio.current.playbackRate = value;
                      }}
                    >
                      {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                        <option value={rate} key={rate}>
                          {rate}×
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className={styles.auto}
                    aria-pressed={continuous}
                    onClick={() => setContinuous(!continuous)}
                  >
                    連続再生
                    <span aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <p>この回はApple Podcastsで聴けます。</p>
            )}
            {error && <p role="alert">{error}</p>}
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
          <ul className={styles.list}>
            {matches.map((episode) => {
              const active = episode === selected && playing;
              return (
                <li key={episode.appleUrl}>
                  {episode.audioUrl ? (
                    <button
                      type="button"
                      aria-current={episode === selected ? 'true' : undefined}
                      aria-label={`${episode.title}を${active ? '一時停止' : '再生'}`}
                      onClick={() => toggle(episode)}
                    >
                      <FormattedDate dateString={episode.date} />
                      <span>{episode.title}</span>
                      <small>{clock(episode.duration)}</small>
                      <PlayIcon playing={active} />
                    </button>
                  ) : (
                    <a href={episode.appleUrl} target="_blank" rel="noreferrer">
                      <FormattedDate dateString={episode.date} />
                      <span>{episode.title}</span>
                      <small>Apple Podcasts ↗</small>
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
