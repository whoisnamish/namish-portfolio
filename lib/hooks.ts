'use client';

import { useEffect, useRef, useState } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
export const useCoarsePointer = () => useMediaQuery('(pointer: coarse)');

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** True once the element has scrolled into view (stays true). */
export function useInView<T extends Element>(rootMargin = '0px 0px -15% 0px') {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, rootMargin]);
  return { ref, inView };
}

/**
 * Animates a number from 0 to `target` once `run` is true.
 * If the target changes mid-animation, it continues from the value currently shown (no jump back to 0).
 */
export function useCountUp(target: number, run: boolean, duration = 1100, decimals = 0): number {
  const [value, setValue] = useState(0);
  const current = useRef(0);
  const done = useRef(false);
  useEffect(() => {
    if (!run) return;
    if (done.current || prefersReducedMotion()) {
      done.current = true;
      current.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const from = current.current;
    const f = 10 ** decimals;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      const v = Math.round((from + (target - from) * eased) * f) / f;
      current.current = v;
      setValue(v);
      if (p < 1) raf = requestAnimationFrame(tick);
      else done.current = true;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, target, duration, decimals]);
  return value;
}

/** Live visibility: true while the element is on screen, false when it leaves. For pausing loops. */
export function useVisible<T extends Element>(rootMargin = '0px') {
  const ref = useRef<T | null>(null);
  const visible = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      visible.current = true;
      return;
    }
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return { ref, visible };
}
