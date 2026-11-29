// The "Right now" board on the About page. Update whenever life changes, bump `updated`, done.

export interface NowLink {
  label: string;
  href: string;
}

export interface NowItem {
  /** Short label, shown small in caps. */
  label: string;
  /** Which icon to show. */
  icon: 'research' | 'study' | 'build';
  title: string;
  text: string;
  links?: NowLink[];
}

export const now = {
  /** YYYY-MM-DD */
  updated: '2026-11-29',
  location: 'Nisshin, Japan',
  items: [
    {
      label: 'Working on',
      icon: 'research',
      title: 'Two research papers',
      text: 'AI capex vs consumer demand, co-authored with my brothers in the US, and self-certified conflicts of interest in consulting.',
    },
    {
      label: 'Settling in',
      icon: 'study',
      title: 'Global BBA at NUCB',
      text: "First year in Japan as a JASSO MEXT Scholar, learning through NUCB's case-method classes.",
    },
    {
      label: 'Building',
      icon: 'build',
      title: 'Three live finance products',
      text: 'Shipping and improving the tools I use to learn quant research, strategy and personal finance.',
      links: [
        { label: 'Backtester', href: 'https://ma-crossover-backtester.vercel.app/?t=SPY&cost=us_retail' },
        { label: 'Rewind', href: 'https://rewind-lemon.vercel.app/' },
        { label: 'Folio', href: 'https://folio-ivory-six.vercel.app/' },
      ],
    },
  ] satisfies NowItem[],
};
