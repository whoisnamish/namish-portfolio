import { useSyncExternalStore } from 'react';
import { prefersReducedMotion } from './hooks';

/** The pit wall panels. Each one opens full screen at /#<id>. */
export const PANELS = [
  { id: 'about', sector: 'S1', label: 'About', title: 'Driver profile' },
  { id: 'career', sector: 'S2', label: 'Career', title: 'Race replay' },
  { id: 'projects', sector: 'S3', label: 'Projects', title: 'Card collection' },
  { id: 'now', sector: 'S4', label: 'Now', title: 'Team radio' },
  { id: 'contact', sector: 'S5', label: 'Contact', title: 'Radio the pit wall' },
] as const;

export type PanelId = (typeof PANELS)[number]['id'];
/** 'cv' is kept as an alias for 'career' so old links and the terminal still work. */
export type SectionId = PanelId | 'cv' | 'top' | 'pitwall';

const IDS = new Set<string>(PANELS.map((p) => p.id));
export const isPanel = (id: string): id is PanelId => IDS.has(id);
export const panelInfo = (id: PanelId) => PANELS.find((p) => p.id === id)!;

function readHash(): PanelId | null {
  if (typeof window === 'undefined') return null;
  const h = decodeURIComponent(window.location.hash.slice(1));
  if (h === 'cv') return 'career';
  return isPanel(h) ? h : null;
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener('hashchange', fn);
  window.addEventListener('popstate', fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('hashchange', fn);
    window.removeEventListener('popstate', fn);
  };
}

/** The panel that is open right now, straight from the URL hash. */
export function usePanel(): PanelId | null {
  return useSyncExternalStore(subscribe, readHash, () => null);
}

/** Opens a panel and adds a history entry, so the back button closes it again. */
export function openPanel(id: PanelId): void {
  if (readHash() === id) return;
  history.pushState({ panel: id }, '', `#${id}`);
  emit();
}

/** Closes the open panel. Goes back when we opened it, otherwise just clears the hash. */
export function closePanel(): void {
  if (!readHash()) return;
  const st = history.state as { panel?: string } | null;
  if (st?.panel) {
    history.back();
  } else {
    history.replaceState(null, '', location.pathname + location.search);
    emit();
  }
}

/** Opens a panel, or scrolls to the hero or the pit wall. */
export function goTo(id: SectionId): void {
  if (id === 'cv') return openPanel('career');
  if (isPanel(id)) return openPanel(id);
  if (readHash()) closePanel();
  const smooth = prefersReducedMotion() ? 'auto' : 'smooth';
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: smooth });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: smooth, block: 'start' });
}
