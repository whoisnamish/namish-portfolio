import type { SoundName } from './sfx';

export type { SoundName };

let mod: Promise<typeof import('./sfx')> | null = null;

/** Lazy-loads the synth on first use, then plays. Never throws. */
export function playSound(name: SoundName): void {
  if (typeof window === 'undefined') return;
  if (!mod) mod = import('./sfx');
  mod.then((m) => m.play(name)).catch(() => {});
}
