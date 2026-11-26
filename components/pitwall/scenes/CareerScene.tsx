'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useApp } from '../../AppProvider';
import { useMediaQuery, useReducedMotion } from '@/lib/hooks';
import { corners, type Corner } from '@/lib/track';
import { SECTOR_NAMES, type Sector } from '@/content/timeline';
import TrackMap from '../TrackMap';
import s from './CareerScene.module.css';

const LAP_MS = 20000;
const STATE_LABEL: Record<Corner['state'], string> = {
  win: 'Green sector · win',
  lesson: 'Red sector · lesson',
  live: 'Purple sector · still racing',
  upcoming: 'To be raced',
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function Detail({ c, total }: { c: Corner; total: number }) {
  const bars = Math.max(1, Math.round(c.impact / 10));
  return (
    <>
      <p className={s.dHead}>
        <span className={s.dCorner}>
          T{c.n}
          <small>/{total}</small>
        </span>
        <span className={s.dSector}>
          S{c.sector} · {SECTOR_NAMES[c.sector]}
        </span>
      </p>
      <h3 className={s.dTitle}>{c.title}</h3>
      <p className={s.dOrg}>
        {c.org}
        {c.org && ' · '}
        {c.when}
      </p>
      <ul className={s.dBullets}>
        {c.bullets.slice(0, 3).map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      {c.learned && (
        <p className={s.dLearned}>
          <b>What I learned</b> {c.learned}
        </p>
      )}
      <div className={s.dFoot}>
        <span className={s.dState}>{STATE_LABEL[c.state]}</span>
        <span className={s.impact} aria-label={`Impact ${c.impact} out of 100`}>
          <span className={s.impactBars} aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} data-on={i < bars || undefined} />
            ))}
          </span>
          <span aria-hidden="true">IMPACT {c.impact}</span>
        </span>
      </div>
    </>
  );
}

/** The CV as a race replay: the car drives the lap, each milestone is a corner. */
export default function CareerScene() {
  const { sfx, terminalOpen } = useApp();
  const list = useMemo(corners, []);
  const wide = useMediaQuery('(min-width: 900px)');
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const pRef = useRef(0);
  pRef.current = p;
  const [playing, setPlaying] = useState(false);
  const anim = useRef(0);

  const scroller = useCallback(() => rootRef.current?.closest<HTMLElement>('[data-scroller]') ?? null, []);

  const active = useMemo(() => {
    let i = 0;
    list.forEach((c, j) => {
      if (c.pos <= p + 0.004) i = j;
    });
    return i;
  }, [list, p]);
  const current = list[active];

  // Desktop: the scroll position is the car's position.
  useEffect(() => {
    if (!wide) return;
    const sc = scroller();
    if (!sc) return;
    const onScroll = () => {
      const max = sc.scrollHeight - sc.clientHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, sc.scrollTop / max)) : 0);
    };
    onScroll();
    sc.addEventListener('scroll', onScroll, { passive: true });
    return () => sc.removeEventListener('scroll', onScroll);
  }, [wide, scroller]);

  /** Moves the car: on desktop by scrolling, on phones by animating it directly. */
  const place = useCallback(
    (v: number) => {
      const sc = scroller();
      if (wide && sc) sc.scrollTop = v * (sc.scrollHeight - sc.clientHeight);
      else setP(v);
    },
    [wide, scroller],
  );

  const stop = useCallback(() => {
    cancelAnimationFrame(anim.current);
    anim.current = 0;
    setPlaying(false);
  }, []);

  const jumpTo = useCallback(
    (target: number) => {
      stop();
      const from = pRef.current;
      if (reduce || Math.abs(target - from) < 0.0005) {
        place(target);
        return;
      }
      const dur = Math.min(1100, 380 + Math.abs(target - from) * 1600);
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        place(from + (target - from) * ease(k));
        if (k < 1) anim.current = requestAnimationFrame(step);
        else anim.current = 0;
      };
      anim.current = requestAnimationFrame(step);
    },
    [place, reduce, stop],
  );

  const play = useCallback(() => {
    if (playing) return stop();
    cancelAnimationFrame(anim.current);
    const from = pRef.current >= 0.995 ? 0 : pRef.current;
    const t0 = performance.now() - from * LAP_MS;
    setPlaying(true);
    sfx('go');
    const step = (t: number) => {
      const v = Math.min(1, (t - t0) / LAP_MS);
      place(v);
      if (v < 1) anim.current = requestAnimationFrame(step);
      else stop();
    };
    anim.current = requestAnimationFrame(step);
  }, [place, playing, sfx, stop]);

  const stepCorner = useCallback(
    (dir: 1 | -1) => {
      const at = pRef.current;
      const next =
        dir > 0 ? list.find((c) => c.pos > at + 0.004) : [...list].reverse().find((c) => c.pos < at - 0.004);
      if (next) jumpTo(next.pos);
      else if (dir > 0) jumpTo(1);
      else jumpTo(0);
    },
    [jumpTo, list],
  );

  // Arrow keys: corner to corner.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (terminalOpen || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepCorner(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepCorner(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepCorner, terminalOpen]);

  // Grabbing the wheel or the screen takes control back from the replay.
  useEffect(() => {
    if (!playing) return;
    const sc = scroller();
    const take = () => stop();
    sc?.addEventListener('wheel', take, { passive: true });
    sc?.addEventListener('touchstart', take, { passive: true });
    return () => {
      sc?.removeEventListener('wheel', take);
      sc?.removeEventListener('touchstart', take);
    };
  }, [playing, scroller, stop]);

  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  // A little gear-shift click as the car arrives at each corner.
  const lastActive = useRef(active);
  useEffect(() => {
    if (lastActive.current !== active) sfx('click');
    lastActive.current = active;
  }, [active, sfx]);

  const sectors = ([1, 2, 3] as Sector[]).map((sec) => ({ sec, items: list.filter((c) => c.sector === sec) }));

  return (
    <div ref={rootRef} className={s.root} data-wide={wide || undefined}>
      <div className={s.stage}>
        <div className={s.trackArea}>
          <div className={s.mapWrap}>
            <TrackMap progress={p} corners={list} active={active} onCorner={(i) => jumpTo(list[i].pos)} />
          </div>

          <div className={s.controls}>
            <button type="button" className={s.ctl} onClick={() => stepCorner(-1)} aria-label="Previous corner">
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" className={`${s.ctl} ${s.play}`} onClick={play} aria-pressed={playing}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              {playing ? 'Pause' : 'Replay'}
            </button>
            <button type="button" className={s.ctl} onClick={() => stepCorner(1)} aria-label="Next corner">
              <ChevronRight size={18} aria-hidden="true" />
            </button>
            <span className={s.readout} aria-hidden="true">
              LAP <b>{Math.round(p * 100)}%</b>
            </span>
            <span className={s.hint}>{wide ? 'Scroll to drive · ← → corner to corner' : 'Tap a corner to jump'}</span>
          </div>

          <div className={s.detailWrap} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                className={s.detail}
                data-state={current.state}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 28, filter: 'blur(6px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -16, filter: 'blur(4px)' }}
                transition={{ type: 'spring', bounce: 0, duration: 0.38 }}
              >
                <Detail c={current} total={list.length} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <nav className={s.board} aria-label="Corners by sector">
          {sectors.map(({ sec, items }) => (
            <div key={sec} className={s.sector}>
              <p className={s.secHead}>
                <span>S{sec}</span> {SECTOR_NAMES[sec]}
              </p>
              <ol>
                {items.map((c) => {
                  const i = list.indexOf(c);
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        className={s.row}
                        data-state={c.state}
                        aria-current={i === active ? 'step' : undefined}
                        onClick={() => jumpTo(c.pos)}
                      >
                        <span className={s.rN}>T{c.n}</span>
                        <span className={s.rName}>{c.title}</span>
                        <span className={s.rWhen}>{c.when}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <ul className={s.legend} aria-label="Colour key">
            <li data-state="win">Win</li>
            <li data-state="live">Still racing</li>
            <li data-state="lesson">Lesson</li>
            <li data-state="upcoming">To be raced</li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
