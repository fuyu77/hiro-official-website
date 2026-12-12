'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import styles from './layout.module.css';

const pages = ['Profile', 'News', 'Blog', 'Podcast', 'Contact'];

export default function SiteHeader({ activeTab }: { activeTab: string }) {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const closeOutside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);

  return (
    <header ref={header} className={styles.header}>
      <div className={styles.bar}>
        <Link href="/" onClick={() => setOpen(false)}>
          Hiro&apos;s Official Website
        </Link>
        <button
          type="button"
          ref={toggle}
          aria-expanded={open}
          aria-controls="navigation"
          aria-label={open ? 'メニューを閉じる' : 'メニューを開く'}
          onClick={() => setOpen(!open)}
        >
          <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              d={open ? 'M4 4l16 16M4 20L20 4' : 'M2 5h20M2 12h20M2 19h20'}
            />
          </svg>
        </button>
      </div>
      <nav
        id="navigation"
        aria-label="メインメニュー"
        className={open ? styles.open : undefined}
      >
        {pages.map((page) => (
          <Link
            key={page}
            href={`/${page.toLowerCase()}`}
            aria-current={activeTab === page ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            {page}
          </Link>
        ))}
      </nav>
    </header>
  );
}
