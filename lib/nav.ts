import { prefersReducedMotion } from './hooks';

/** Places on the page you can jump to. */
export type SectionId = 'top' | 'cards' | 'socials';

/** Smooth-scrolls to the hero, the cards or the socials row. */
export function goTo(id: SectionId): void {
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'center' });
}
