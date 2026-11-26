import { prefersReducedMotion } from './hooks';

export const SECTIONS = [
  { id: 'about', sector: 'S1', label: 'About' },
  { id: 'cv', sector: 'S2', label: 'Career' },
  { id: 'projects', sector: 'S3', label: 'Projects' },
  { id: 'now', sector: 'S4', label: 'Now' },
  { id: 'contact', sector: 'S5', label: 'Contact' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'] | 'top';

/** Smooth-scrolls to a section and moves focus there for keyboard and screen reader users. */
export function goTo(id: SectionId): void {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  try {
    history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
  } catch {
    /* ignore */
  }
}
