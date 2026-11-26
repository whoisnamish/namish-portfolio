import { useEffect, useRef, type RefObject } from 'react';

/**
 * Runs `frame(dtSeconds)` every animation frame while the element is on screen and the tab is
 * visible. `fpsCap` > 0 limits the rate (used for reduced motion). The latest `frame` is always used.
 */
export function useVisibleLoop(
  ref: RefObject<HTMLElement | null>,
  frame: (dt: number) => void,
  { fpsCap = 0 }: { fpsCap?: number } = {},
) {
  const frameRef = useRef(frame);
  frameRef.current = frame;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    const minGap = fpsCap > 0 ? 1000 / fpsCap : 0;

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!onScreen || document.hidden) {
        last = 0;
        return;
      }
      if (last && minGap && t - last < minGap) return;
      const dt = last ? Math.min((t - last) / 1000, 0.1) : 1 / 60;
      last = t;
      frameRef.current(dt);
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [ref, fpsCap]);
}
