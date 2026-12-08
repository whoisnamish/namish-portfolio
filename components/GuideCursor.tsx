'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { GUIDE_EVENTS, type GuideRequest } from '@/lib/guide';
import s from './GuideCursor.module.css';

/** The site's one accent. */
const BLUE = 'var(--accent)';
/** Time per typed character. */
const TYPE_MS = 26;
/** How long the glide over to the target takes, in seconds. */
const FLY = 0.9;
/** Room the bubble needs on the right before it flips to the left. */
const BUBBLE_ROOM = 300;

type Active = GuideRequest & { key: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * A blue guide cursor that glides from wherever your pointer is to the thing it wants to show you,
 * types a short hint, then fades out. Triggered with showGuide() from lib/guide.
 */
export default function GuideCursor() {
  const reduce = useReducedMotion();
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const [active, setActive] = useState<Active | null>(null);
  const [landed, setLanded] = useState(false);
  const [typed, setTyped] = useState(0);
  const [flip, setFlip] = useState(false);
  // Sideways nudge that keeps the bubble inside the screen on narrow viewports.
  const [shift, setShift] = useState(0);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<[number, number] | null>(null);
  const count = useRef(0);

  // Remember where the visitor's pointer is, so the guide can start from there.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointer.current = [e.clientX, e.clientY];
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const onShow = (e: Event) => {
      const req = (e as CustomEvent<GuideRequest>).detail;
      if (!req?.target?.isConnected) return;
      count.current += 1;
      setActive({ ...req, key: count.current });
    };
    const onHide = (e: Event) => {
      const target = (e as CustomEvent<HTMLElement | undefined>).detail;
      setActive((a) => (!target || a?.target === target ? null : a));
    };
    window.addEventListener(GUIDE_EVENTS.SHOW, onShow);
    window.addEventListener(GUIDE_EVENTS.HIDE, onHide);
    return () => {
      window.removeEventListener(GUIDE_EVENTS.SHOW, onShow);
      window.removeEventListener(GUIDE_EVENTS.HIDE, onHide);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const { target, text, duration = 5000, at = [0.62, 0.58] } = active;
    const key = active.key;
    const point = (): [number, number] => {
      const r = target.getBoundingClientRect();
      return [
        clamp(r.left + r.width * at[0], 12, window.innerWidth - 12),
        clamp(r.top + r.height * at[1], 12, window.innerHeight - 12),
      ];
    };
    const end = () => setActive((a) => (a?.key === key ? null : a));

    const [tx, ty] = point();
    // open towards whichever side has more room; the shift below handles the rest
    setFlip(tx > window.innerWidth - BUBBLE_ROOM && tx > window.innerWidth / 2);
    setShift(0);
    setLanded(false);
    setTyped(0);

    let raf = 0;
    let typeTimer = 0;
    let arrived = false;
    let cancelled = false;
    const stops: Array<() => void> = [];

    // Type the hint one character at a time once the cursor has arrived.
    const land = () => {
      arrived = true;
      setLanded(true);
      if (reduce) {
        setTyped(text.length);
        return;
      }
      let n = 0;
      typeTimer = window.setInterval(() => {
        n += 1;
        setTyped(n);
        if (n >= text.length) window.clearInterval(typeTimer);
      }, TYPE_MS);
    };

    if (reduce) {
      x.jump(tx);
      y.jump(ty);
      land();
    } else {
      // Start a little off the visitor's own pointer, or from the bottom right if we don't know it.
      const [sx, sy] = pointer.current
        ? [pointer.current[0] + 28, pointer.current[1] + 22]
        : [window.innerWidth - 60, window.innerHeight + 30];
      x.jump(sx);
      y.jump(sy);
      const opts = { type: 'spring', bounce: 0, duration: FLY } as const;
      const ax = animate(x, tx, opts);
      const ay = animate(y, ty, opts);
      stops.push(() => ax.stop(), () => ay.stop());
      ay.then(() => {
        if (!cancelled) land();
      });
    }

    // Stay pinned to the target while the page scrolls under it.
    const follow = () => {
      if (cancelled) return;
      if (!target.isConnected) return end();
      if (arrived) {
        const [px, py] = point();
        x.set(px);
        y.set(py);
      }
      raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);

    const timeout = window.setTimeout(end, duration);
    // Any click or Escape dismisses it early.
    const dismiss = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return;
      end();
    };
    window.addEventListener('pointerdown', dismiss, true);
    window.addEventListener('keydown', dismiss, true);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearInterval(typeTimer);
      window.clearTimeout(timeout);
      stops.forEach((stop) => stop());
      window.removeEventListener('pointerdown', dismiss, true);
      window.removeEventListener('keydown', dismiss, true);
    };
  }, [active, reduce, x, y]);

  // Once the bubble exists (at its final size, thanks to the ghost text), slide it back on screen if it pokes out.
  useLayoutEffect(() => {
    const el = bubbleRef.current;
    if (!landed || !el) return;
    const EDGE = 8;
    const left = x.get() + el.offsetLeft;
    const right = left + el.offsetWidth;
    let d = 0;
    if (right > window.innerWidth - EDGE) d = window.innerWidth - EDGE - right;
    if (left + d < EDGE) d = EDGE - left;
    setShift(Math.round(d));
  }, [landed, flip, x]);

  const text = active?.text ?? '';

  return (
    <>
      <AnimatePresence>
        {active && (
          <motion.div
            key={active.key}
            className={s.guide}
            data-flip={flip || undefined}
            style={{ x, y }}
            aria-hidden="true"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.9, transition: { duration: 0.3 } }}
            transition={{ duration: 0.25 }}
          >
            <svg className={s.arrow} width="22" height="24" viewBox="0 0 18 20">
              <path d="M1.5 1.5 16 9.2l-6.6 1.7-3.1 6.6z" fill={BLUE} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            <AnimatePresence>
              {landed && (
                <motion.div
                  ref={bubbleRef}
                  className={s.bubble}
                  style={{ background: BLUE, translate: `${shift}px 0` }}
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
                >
                  <span className={s.text}>
                    {/* the full hint, invisible, so the bubble is its final size from the start */}
                    <span className={s.ghost}>{text}</span>
                    <span className={s.typed}>
                      {text.slice(0, typed)}
                      {typed < text.length && <i className={s.caret} />}
                    </span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {active ? text : ''}
      </p>
    </>
  );
}
