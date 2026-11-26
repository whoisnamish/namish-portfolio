'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from './AppProvider';
import { KEYS, load, save } from '@/lib/storage';
import { prefersReducedMotion } from '@/lib/hooks';
import { useLang } from '@/lib/i18n';
import s from './Loader.module.css';

type Phase = 'arming' | 'out' | 'result' | 'exit';
type Result = { ms: number | null; best: boolean };

const LIGHTS = 5;
const STEP = 420;
/** Anything slower than this was not really a reaction, so it never counts as a best. */
const MAX_COUNTED_MS = 1000;
/** No tap after lights out? The site opens on its own after this long. */
const WAIT_MS = 2600;

function windowLoaded(): Promise<void> {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((r) => window.addEventListener('load', () => r(), { once: true }));
}

/**
 * Five start lights in liquid glass. They come on one by one (the fifth waits for fonts and
 * assets) and go out together. Tap or press any key the moment they go out: a small timer
 * shows your reaction time. Esc skips.
 */
export default function Loader({ onDone }: { onDone: () => void }) {
  const { sfx } = useApp();
  const { t } = useLang();
  const [lit, setLit] = useState(0);
  const [phase, setPhase] = useState<Phase>('arming');
  const [result, setResult] = useState<Result | null>(null);
  const phaseRef = useRef<Phase>('arming');
  const goAt = useRef(0);
  const timers = useRef<number[]>([]);
  const timerRef = useRef<HTMLSpanElement>(null);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const setP = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  const finish = useCallback(() => {
    if (phaseRef.current === 'exit') return;
    clearTimers();
    save(KEYS.visited, '1');
    setP('exit');
    later(onDone, prefersReducedMotion() ? 200 : 900);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone]);

  /** A tap, click or key press. Before lights out it is a jump start. */
  const react = useCallback(() => {
    const p = phaseRef.current;
    if (p === 'exit') return;
    if (p === 'result') return finish();
    clearTimers();
    if (p === 'out') {
      const ms = Math.round(performance.now() - goAt.current);
      const prev = Number(load(KEYS.reaction) || 0);
      const best = ms <= MAX_COUNTED_MS && (!prev || ms < prev);
      if (best) save(KEYS.reaction, String(ms));
      setResult({ ms, best });
      sfx('blip');
    } else {
      setResult({ ms: null, best: false });
      sfx('error');
    }
    setLit(0);
    setP('result');
    later(finish, 1700);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finish, sfx]);

  // Light sequence.
  useEffect(() => {
    document.documentElement.classList.add('is-loading');
    const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready ?? Promise.resolve();
    let cancelled = false;

    const lightsOut = () => {
      if (cancelled || phaseRef.current !== 'arming') return;
      setLit(0);
      goAt.current = performance.now();
      setP('out');
      sfx('go');
      later(finish, WAIT_MS);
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
            later(lightsOut, 600 + Math.random() * 1400);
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

  // Live timer while waiting for the tap. Written straight to the DOM, no re-renders.
  useEffect(() => {
    if (phase !== 'out') return;
    let raf = 0;
    const tick = () => {
      if (timerRef.current) timerRef.current.textContent = String(Math.round(performance.now() - goAt.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // Any key reacts. Esc skips, for everyone.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return;
      // let the hidden skip button work for keyboard users
      if (e.key !== 'Escape' && (e.target as Element | null)?.closest?.('button')) return;
      e.preventDefault();
      if (e.key === 'Escape') finish();
      else react();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [react, finish]);

  const showTimer = phase === 'out' || phase === 'result' || (phase === 'exit' && result);
  const jump = result?.ms === null;

  return (
    <div
      className={`loader-root ${s.root} ${phase === 'exit' ? s.exit : ''}`}
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label={t('Start lights. Tap when they go out.')}
      onPointerDown={(e) => {
        if (e.button === 0) react();
      }}
    >
      {/* the glow the lights cast, so the glass has something to refract */}
      <div className={s.glow} style={{ '--lit': lit / LIGHTS } as React.CSSProperties} aria-hidden="true" />

      <div className={s.stage}>
        <div className={s.gantry} aria-hidden="true">
          {Array.from({ length: LIGHTS }, (_, i) => (
            <span key={i} className={s.pod} data-on={i < lit}>
              <span className={s.lamp} />
              <span className={s.lamp} />
            </span>
          ))}
        </div>

        <p className={s.timer} data-show={!!showTimer} data-jump={jump} data-best={!!result?.best} aria-live="polite">
          {phase === 'out' ? (
            <>
              <span ref={timerRef}>0</span>
              <small> ms</small>
            </>
          ) : result ? (
            jump ? (
              t('Jump start')
            ) : (
              <>
                {result.ms}
                <small> ms</small>
                {result.best && <span className={s.best}>{t('Best')}</span>}
              </>
            )
          ) : null}
        </p>
      </div>

      {/* no visible text: this exists for keyboard and screen reader users only */}
      <button
        type="button"
        className={`sr-only ${s.skip}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={finish}
      >
        {t('Skip intro')}
      </button>
    </div>
  );
}
