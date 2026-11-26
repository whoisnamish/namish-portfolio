'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from './AppProvider';
import { KEYS, load, save } from '@/lib/storage';
import { prefersReducedMotion, useCoarsePointer } from '@/lib/hooks';
import { site } from '@/content/site';
import s from './Loader.module.css';

type Phase = 'arming' | 'set' | 'go' | 'result' | 'exit';

interface Result {
  ms: number | null;
  jump: boolean;
  line: string;
  best: boolean;
}

const LIGHTS = 5;
/** Anything slower than this was not really a reaction, so it never counts as a best. */
const MAX_COUNTED_MS = 1000;

function verdict(ms: number): string {
  if (ms < 120) return 'Under 120ms? Either you are a bot or you guessed. Respect either way.';
  if (ms < 200) return 'Verstappen-level. Pole position is yours.';
  if (ms < 250) return 'Podium pace. Very tidy launch.';
  if (ms < 350) return 'Solid midfield start. Points on the board.';
  if (ms < 500) return 'Bit of wheelspin there. Still got away clean.';
  if (ms <= MAX_COUNTED_MS) return 'Still in the garage? Pit crew is waiting.';
  return 'Looked away for a second? No time set, no harm done.';
}

function windowLoaded(): Promise<void> {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((r) => window.addEventListener('load', () => r(), { once: true }));
}

export default function Loader({ onDone }: { onDone: () => void }) {
  const { sfx } = useApp();
  const [lit, setLit] = useState(0);
  const [phase, setPhase] = useState<Phase>('arming');
  const [result, setResult] = useState<Result | null>(null);
  const [returning, setReturning] = useState(false);
  const [status, setStatus] = useState('Warming up tyres');
  const coarse = useCoarsePointer();

  const phaseRef = useRef<Phase>('arming');
  const goAt = useRef(0);
  const timers = useRef<number[]>([]);
  const btnRef = useRef<HTMLButtonElement>(null);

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
    sfx('shift');
    later(onDone, prefersReducedMotion() ? 200 : 1050);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone, sfx]);

  const launch = useCallback(() => {
    const p = phaseRef.current;
    if (p === 'exit') return;
    if (p === 'result') {
      finish();
      return;
    }
    clearTimers();
    let r: Result;
    if (p === 'go') {
      const ms = Math.round(performance.now() - goAt.current);
      const prev = Number(load(KEYS.reaction) || 0);
      const counts = ms <= MAX_COUNTED_MS;
      const best = counts && (!prev || ms < prev);
      if (best) save(KEYS.reaction, String(ms));
      r = { ms, jump: false, line: verdict(ms), best };
      sfx('blip');
    } else {
      r = { ms: null, jump: true, line: 'JUMP START. 5 second penalty. Letting you in anyway.', best: false };
      sfx('error');
    }
    setLit(0);
    setResult(r);
    setP('result');
    later(finish, r.jump ? 2600 : 2400);
  }, [finish, sfx]);

  // Light sequence. The fifth light waits for fonts + page assets.
  useEffect(() => {
    setReturning(load(KEYS.visited) === '1');
    document.documentElement.classList.add('is-loading');
    const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready ?? Promise.resolve();
    let cancelled = false;
    const STEP = 520;

    const lightsOut = () => {
      if (cancelled || phaseRef.current !== 'set') return;
      setLit(0);
      setStatus('Lights out');
      goAt.current = performance.now();
      setP('go');
      sfx('go');
    };

    const step = (i: number) => {
      if (cancelled) return;
      setLit(i);
      sfx('light');
      if (i === 1) setStatus('Loading fonts');
      if (i === 3) setStatus('Loading assets');
      if (i < LIGHTS - 1) {
        later(() => step(i + 1), STEP);
      } else {
        Promise.all([fonts, windowLoaded()]).then(() => {
          later(() => {
            if (cancelled) return;
            setLit(LIGHTS);
            sfx('light');
            setStatus('All systems go. Wait for lights out');
            setP('set');
            later(lightsOut, 700 + Math.random() * 1700);
          }, STEP);
        });
      }
    };
    later(() => step(1), 450);

    return () => {
      cancelled = true;
      clearTimers();
      document.documentElement.classList.remove('is-loading');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    btnRef.current?.focus({ preventScroll: true });
  }, []);

  // Space / Enter = launch. Esc = skip, for everyone.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        launch();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [launch, finish]);

  const label =
    phase === 'result' ? 'Enter' : phase === 'exit' ? 'Away we go' : 'Launch';

  return (
    <div
      className={`loader-root ${s.root} ${phase === 'exit' ? s.exit : ''}`}
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label="Start lights. Press launch when the lights go out."
    >
      <div className={s.lines} aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} style={{ '--y': `${8 + i * 10.5}%`, '--d': `${(i % 4) * 45}ms` } as React.CSSProperties} />
        ))}
      </div>

      <div className={s.topbar}>
        <span className={s.brand}>
          <b>{site.name}</b>
          <span className={s.ticker}>${site.ticker}.{site.tickerSuffix}</span>
        </span>
        <span className={s.meta}>NUCB GP · Nisshin · Lap 01</span>
        {phase !== 'exit' && (
          <button type="button" className={s.skip} onClick={finish}>
            {returning ? 'Skip' : 'Skip intro'}
            {!coarse && <kbd>Esc</kbd>}
          </button>
        )}
      </div>

      <div className={s.stage}>
        <p className={s.kicker}>Race start procedure</p>

        <div className={s.gantry} aria-hidden="true">
          {Array.from({ length: LIGHTS }, (_, i) => (
            <div key={i} className={s.pod}>
              <span className={`${s.lamp} ${s.dim}`} />
              <span className={`${s.lamp} ${i < lit ? s.on : ''}`} />
              <span className={`${s.lamp} ${i < lit ? s.on : ''}`} />
            </div>
          ))}
        </div>

        <div className={s.readout} aria-live="polite">
          {phase !== 'result' && phase !== 'exit' && (
            <p className={s.status}>
              <span className={s.dot} data-go={phase === 'go'} />
              {status}
            </p>
          )}
          {result && (
            <div
              className={s.result}
              data-jump={result.jump}
              data-slow={!result.jump && (result.ms ?? 0) > MAX_COUNTED_MS}
            >
              <p className={s.ms}>
                {result.jump ? (
                  <>+5.000<small>s</small></>
                ) : (
                  <>
                    {result.ms}
                    <small>ms</small>
                  </>
                )}
              </p>
              <p className={s.line}>
                {result.line}
                {result.best && !result.jump && <span className={s.pb}> New personal best.</span>}
              </p>
            </div>
          )}
        </div>

        <button
          ref={btnRef}
          type="button"
          className={s.launch}
          data-phase={phase}
          onPointerDown={(e) => {
            if (e.button === 0) launch();
          }}
          onClick={(e) => {
            // keyboard / assistive tech activation (no pointer)
            if (e.detail === 0) launch();
          }}
        >
          <span>{label}</span>
        </button>
        <p className={s.hint}>
          {coarse ? (
            <>
              Tap Launch when the lights go <em>out</em>. Not before.
            </>
          ) : (
            <>
              Press <kbd>Space</kbd> when the lights go <em>out</em>. Not before.
            </>
          )}
        </p>
      </div>

      <div className={s.bottombar} aria-hidden="true">
        <span>Tyres: soft</span>
        <span>Fuel: ramen</span>
        <span>DRS: standby</span>
        <span>Track temp: 18°C</span>
      </div>
    </div>
  );
}
