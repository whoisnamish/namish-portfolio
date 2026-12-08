'use client';

/**
 * The first-visit intro: the logo, large on black, with a light sweeping across it.
 * Then the camera flies into the logo and the page pans in behind it with a motion blur.
 *
 * Everything that moves is transform, opacity or filter, so it runs on the compositor at 60 fps.
 * Click, tap or any key skips straight to the fly-in. Reduced motion gets a plain fade.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/hooks';
import Logo from './Logo';
import s from './LogoIntro.module.css';

type Phase = 'shine' | 'fly';

/** Logo fades in, then the light sweeps once. */
const SHINE_MS = 1900;
/** The fly-in and page reveal. */
const FLY_MS = 950;

function windowLoaded(): Promise<void> {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((r) => window.addEventListener('load', () => r(), { once: true }));
}

export default function LogoIntro({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>('shine');
  const flying = useRef(false);
  const timers = useRef<number[]>([]);

  const fly = useCallback(() => {
    if (flying.current) return;
    flying.current = true;
    const root = document.documentElement;
    const reduce = prefersReducedMotion();
    setPhase('fly');
    root.classList.add(reduce ? 'intro-fade' : 'intro-reveal');
    root.classList.remove('is-loading');
    timers.current.push(
      window.setTimeout(() => {
        root.classList.remove('intro-reveal', 'intro-fade');
        onDone();
      }, reduce ? 350 : FLY_MS),
    );
  }, [onDone]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('is-loading');
    const start = performance.now();
    let alive = true;
    const minShow = prefersReducedMotion() ? 700 : SHINE_MS;
    // Wait for the page's assets, but never less than one full shimmer.
    windowLoaded().then(() => {
      if (!alive) return;
      const left = Math.max(0, minShow - (performance.now() - start));
      timers.current.push(window.setTimeout(fly, left));
    });
    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && ['Tab', 'Shift', 'Meta', 'Control', 'Alt'].includes(e.key)) return;
      fly();
    };
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      alive = false;
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
      root.classList.remove('is-loading', 'intro-reveal', 'intro-fade');
    };
  }, [fly]);

  return (
    <div className={s.intro} data-phase={phase} role="presentation" aria-hidden="true">
      <div className={s.stage}>
        <Logo className={s.logo} />
        {/* a band of light that brightens only the strokes it passes over */}
        <div className={s.shine} />
      </div>
    </div>
  );
}
