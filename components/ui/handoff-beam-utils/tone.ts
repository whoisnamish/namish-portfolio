import { useSyncExternalStore } from 'react';
import type { BjorkTone } from './palette';

// Follows the site's theme switch (data-theme on <html>), falling back to the system setting.
function read(): BjorkTone {
  const t = document.documentElement.dataset.theme;
  if (t === 'light' || t === 'dark') return t;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  mq.addEventListener('change', cb);
  return () => {
    mo.disconnect();
    mq.removeEventListener('change', cb);
  };
}

export function useBjorkTone(tone?: BjorkTone): BjorkTone {
  const live = useSyncExternalStore(subscribe, read, () => 'dark' as BjorkTone);
  return tone ?? live;
}
