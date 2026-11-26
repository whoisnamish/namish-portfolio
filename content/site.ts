// Basics, hero copy and contact details.
// Edit freely. Anything marked PLACEHOLDER still needs your real info.

export interface Social {
  label: string;
  /** Full URL. Leave empty to show it as "soon". */
  href: string;
  handle: string;
}

export const site = {
  name: 'Namish Oberoi',
  ticker: 'NAMISH',
  tickerSuffix: 'T',
  exchange: 'NUCB',
  location: 'Nisshin, Japan',
  origin: 'India',
  description:
    'Finance student at NUCB in Japan. Ex-competitive tennis player, F1 nerd, learning by building. A CV turned into a pit wall.',
  /** Quick facts under your name in the hero. Keep each one short. */
  facts: ['Global BBA, Finance @ NUCB', 'From India, living in Nisshin', 'Heading for consulting + data'],
  /** Small line above the name in the hero. */
  role: 'Finance student · NUCB, Japan',
  /** One sentence under the name in the hero. */
  tagline: 'Global BBA in Finance. Heading for consulting and data, building small tools along the way.',
  intro:
    'Ex-competitive tennis player and full-time F1 nerd. I like figuring out how people make decisions, then building stuff to test my theories.',

  /** Fake stock numbers for the hero. Purely for fun. */
  stock: {
    open: 2008.4,
    start: 2026.4,
    currency: '¥',
  },

  /**
   * Avatar image in /public (e.g. '/avatar.png').
   * Leave null to use the built-in illustrated SVG avatar.
   */
  avatar: null as string | null,

  /**
   * Your CV as a PDF in /public (e.g. '/namish-oberoi-cv.pdf').
   * Leave null and the Download CV buttons stay hidden.
   */
  cv: null as string | null,

  contact: {
    email: 'namishoberoi2008@gmail.com',
    /**
     * Optional. Create a free form at formspree.io and paste the form id
     * (the part after /f/). Leave empty to use mailto links only.
     */
    formspreeId: '',
    /** The floating dock under the hero and the Contact list. Empty href = shown greyed out. */
    socials: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/namishoberoi/', handle: 'namishoberoi' },
      { label: 'GitHub', href: 'https://github.com/whoisnamish', handle: 'whoisnamish' },
      { label: 'Linktree', href: '', handle: 'PLACEHOLDER' },
    ] satisfies Social[],
  },
};
