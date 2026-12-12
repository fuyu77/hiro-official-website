import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';

const font = readFile(
  join(
    process.cwd(),
    'node_modules/@fontsource/zen-old-mincho/files/zen-old-mincho-japanese-400-normal.woff',
  ),
);

export async function ogImage(children: ReactNode, { bookmark = false } = {}) {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: '#fafaf3',
        color: '#163f37',
        padding: '60px 86px',
        fontFamily: 'Zen Old Mincho',
      }}
    >
      <svg
        width="1200"
        height="630"
        viewBox="0 0 1200 630"
        style={{ position: 'absolute', left: 0, top: 0 }}
        aria-hidden="true"
      >
        <path fill="#d5f0da" d="M690 630 Q1070 600 1200 230 V630Z" />
        <path fill="#a9e0c4" d="M850 630 Q1050 480 1200 485 V630Z" />
        <path
          fill="none"
          stroke="#399770"
          strokeWidth="2"
          d="M730 630 Q1010 435 1200 445"
        />
        {bookmark && <path fill="#318464" d="M86 0h38v103l-19-14-19 14Z" />}
      </svg>
      {children}
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'Zen Old Mincho', data: await font }],
    },
  );
}
