'use client';

import { useEffect } from 'react';
import { useApp } from './AppProvider';
import { showGuide } from '@/lib/guide';
import { useLang } from '@/lib/i18n';

/** How long someone sits on the hero without doing anything before the guide offers a way in. */
const IDLE_MS = 8000;

// Once per visit.
let nudged = false;

/** Points at "See my work" when a visitor has been idle on the hero for a while. Renders nothing. */
export default function HeroNudge() {
  const { entered, terminalOpen, gameOpen } = useApp();
  const { t } = useLang();

  useEffect(() => {
    if (!entered || terminalOpen || gameOpen || nudged) return;
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const cta = document.querySelector<HTMLElement>('#top a[href="#cards"]');
        const busy = document.documentElement.classList.contains('panel-open') || document.hidden;
        // only while they're still looking at the hero
        if (!cta || busy || window.scrollY > 80 || nudged) return arm();
        nudged = true;
        showGuide({ target: cta, text: t('Start here. My projects are just below.'), at: [0.5, 0.55] });
        stop();
      }, IDLE_MS);
    };
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'] as const;
    const stop = () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, arm));
    };
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    arm();
    return stop;
  }, [entered, terminalOpen, gameOpen, t]);

  return null;
}
