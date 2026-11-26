import { prefersReducedMotion } from './hooks';

/** Places on the page you can jump to. */
export type SectionId = 'top' | 'cards' | 'socials';

/**
 * Smooth-scrolls to the hero, the cards or the socials row.
 * Returns false when that section isn't on this page (you're on another page), so the caller can navigate home.
 */
export function goTo(id: SectionId): boolean {
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior });
    return true;
  }
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior, block: 'center' });
  return true;
}

/** The pages of the site, in dock order. Hrefs end in a slash because the export uses trailing slashes. */
export const PAGES = {
  home: '/',
  experience: '/experience/',
  about: '/about/',
  writing: '/writing/',
  projects: '/projects/',
} as const;

/** The page for one project card. */
export const projectHref = (id: string) => `/projects/${id}/`;
