'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from './AppProvider';
import { KEYS, save } from '@/lib/storage';
import { prefersReducedMotion } from '@/lib/hooks';
import s from './Loader.module.css';

type Phase = 'arming' | 'out' | 'exit';

const LIGHTS = 5;
const STEP = 420;

function windowLoaded(): Promise<void> {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((r) => window.addEventListener('load', () => r(), { once: true }));
}

/**
 * Five start lights in liquid glass. They come on one by one (the fifth waits for fonts and
 * assets), go out together, and the site opens. No text. Esc or a click skips.
 */
export default function Loader({ onDone }: { onDone: () => void }) {
  const { sfx } = useApp();
  const [lit, setLit] = useState(0);
  const [phase, setPhase] = useState<Phase>('arming');
  const phaseRef = useRef<Phase>('arming');
  const timers = useRef<number[]>([]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const finish = useCallback(() => {
    if (phaseRef.current === 'exit') return;
    clearTimers();
    save(KEYS.visited, '1');
    phaseRef.current = 'exit';
    setPhase('exit');
    later(onDone, prefersReducedMotion() ? 200 : 900);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone]);

  useEffect(() => {
    document.documentElement.classList.add('is-loading');
    const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready ?? Promise.resolve();
    let cancelled = false;

    const lightsOut = () => {
      if (cancelled || phaseRef.current !== 'arming') return;
      setLit(0);
      phaseRef.current = 'out';
      setPhase('out');
      sfx('go');
      later(finish, 650);
    };

    const step = (i: number) => {
      if (cancelled) return;
      setLit(i);
      sfx('light');
      if (i < LIGHTS - 1) {
        later(() => step(i + 1), STEP);
      } else {
        Promise.all([fonts, windowLoaded()]).then(() => {
          later(() => {
            if (cancelled) return;
            setLit(LIGHTS);
            sfx('light');
            later(lightsOut, 700);
          }, STEP);
        });
      }
    };
    later(() => step(1), 380);

    return () => {
      cancelled = true;
      clearTimers();
      document.documentElement.classList.remove('is-loading');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Esc skips, for everyone.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  return (
    <div
      className={`loader-root ${s.root} ${phase === 'exit' ? s.exit : ''}`}
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label="Loading"
      onClick={finish}
    >
      {/* the glow the lights cast, so the glass has something to refract */}
      <div className={s.glow} style={{ '--lit': lit / LIGHTS } as React.CSSProperties} aria-hidden="true" />

      <div className={s.gantry} aria-hidden="true">
        {Array.from({ length: LIGHTS }, (_, i) => (
          <span key={i} className={s.pod} data-on={i < lit}>
            <span className={s.lamp} />
          </span>
        ))}
      </div>

      {/* no visible text: this exists for keyboard and screen reader users only */}
      <button type="button" className={`sr-only ${s.skip}`} onClick={finish} autoFocus>
        Skip intro
      </button>
    </div>
  );
}
