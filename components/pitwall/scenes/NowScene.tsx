'use client';

import { useEffect, useState } from 'react';
import { now } from '@/content/now';
import s from './NowScene.module.css';

function fmtDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** A live Nagoya clock, so the log reads like a feed that is still on air. */
function Clock() {
  const [t, setT] = useState('');
  useEffect(() => {
    const fmt = () => new Date().toLocaleTimeString('en-GB', { hour12: false, timeZone: 'Asia/Tokyo' });
    setT(fmt());
    const id = window.setInterval(() => setT(fmt()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={s.clock} aria-hidden="true">
      {t || '--:--:--'}
    </span>
  );
}

export default function NowScene() {
  return (
    <div className={s.scene}>
      <aside className={s.side}>
        <p className={s.k}>On air from</p>
        <p className={s.place}>{now.location}</p>
        <Clock />
        <p className={s.k}>JST</p>
        <div className={s.meta}>
          <p className={s.k}>Last transmission</p>
          <p>
            <time dateTime={now.updated}>{fmtDate(now.updated)}</time>
          </p>
        </div>
      </aside>

      <ol className={s.log} aria-label="Team radio log">
        {now.items.map((it, i) => (
          <li key={it.label} className={s.tx} style={{ '--d': `${i * 70}ms` } as React.CSSProperties}>
            <span className={s.lap}>L{String(i + 1).padStart(2, '0')}</span>
            <span className={s.from}>NAMISH</span>
            <span className={s.label}>{it.label}</span>
            <p className={s.text}>{it.text}</p>
          </li>
        ))}
        <li className={`${s.tx} ${s.pit}`} style={{ '--d': `${now.items.length * 70}ms` } as React.CSSProperties}>
          <span className={s.lap}>PIT</span>
          <span className={s.from}>PIT WALL</span>
          <span className={s.label}>Copy</span>
          <p className={s.text}>Understood. Keep it pinned, we will update when life changes.</p>
        </li>
      </ol>
    </div>
  );
}
