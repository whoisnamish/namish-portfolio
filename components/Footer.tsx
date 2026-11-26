'use client';

import { useEffect, useState } from 'react';
import { site } from '@/content/site';
import { KEYS, load } from '@/lib/storage';
import { useApp } from './AppProvider';
import s from './Footer.module.css';

export default function Footer() {
  const { entered, setTerminalOpen } = useApp();
  const [best, setBest] = useState<string | null>(null);

  useEffect(() => {
    if (entered) setBest(load(KEYS.reaction));
  }, [entered]);

  return (
    <footer className={s.footer}>
      <div className={`container ${s.inner}`}>
        <p>
          © {new Date().getFullYear()} {site.name}. Built in Nagoya, fuelled by ramen.
        </p>
        <p className={s.meta}>
          {best && <span>Your best launch: {best}ms</span>}
          <button type="button" className={s.term} onClick={() => setTerminalOpen(true)}>
            Press <kbd>/</kbd> for the terminal
          </button>
        </p>
      </div>
    </footer>
  );
}
