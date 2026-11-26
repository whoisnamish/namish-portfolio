// The candlestick career chart. One entry = one candle, in order (left to right).
//
// kind:    'win' = green candle, 'lesson' = red candle (honest lessons learned)
// delta:   how big the candle is (roughly 2 to 20)
// volume:  1 to 100, the bar under the candle. Use 100 for the biggest moments.
// tick:    short label under the candle (keep it to ~5 characters)
// annotation: optional callout above the candle for big moments
// placeholder: true renders a dashed "pending order" candle. Swap in real content later.
// learned: optional one-liner shown as "What I learned" in the detail card. Only write real ones.

export type CandleKind = 'win' | 'lesson';

export interface Milestone {
  id: string;
  tick: string;
  title: string;
  org?: string;
  when: string;
  kind: CandleKind;
  delta: number;
  volume: number;
  annotation?: string;
  bullets: string[];
  learned?: string;
  placeholder?: boolean;
}

/** Set to false to hide the dashed placeholder candles before you share the site. */
export const SHOW_PLACEHOLDERS = true;

export const timeline: Milestone[] = [
  {
    id: 'high-school',
    tick: 'HS',
    title: 'Finished high school',
    org: 'India',
    when: '2026',
    kind: 'win',
    delta: 6,
    volume: 30,
    bullets: [
      'Wrapped up school in India.',
      'A lot of those years were spent on a tennis court, competing seriously.',
    ],
  },
  {
    id: 'yel',
    tick: 'YEL',
    title: 'Joined Youth Economic Lab',
    org: 'Youth Economic Lab (YEL)',
    when: '2026',
    kind: 'win',
    delta: 4,
    volume: 22,
    bullets: ['General member.', 'A room full of people who also think economics is fun.'],
  },
  {
    id: 'blog',
    tick: 'BLOG',
    title: 'Started writing about money',
    org: 'Personal blog',
    when: '2026',
    kind: 'win',
    delta: 5,
    volume: 26,
    bullets: [
      'Blog posts on financial literacy and practical economics tips.',
      'Writing makes me actually understand something before I explain it.',
    ],
  },
  {
    id: 'move-japan',
    tick: 'JPN',
    title: 'Moved from India to Japan',
    org: 'Nisshin, Aichi',
    when: 'Fall 2026',
    kind: 'win',
    delta: 18,
    volume: 100,
    annotation: 'IND → JPN',
    bullets: [
      'Packed up and relocated to Nisshin for university.',
      'New country, new language, new everything.',
      'Highest volume session on the chart, by a mile.',
    ],
  },
  {
    id: 'gbba',
    tick: 'GBBA',
    title: 'Started the Global BBA, Finance major',
    org: 'NUCB (Nagoya University of Commerce and Business)',
    when: 'Fall 2026',
    kind: 'win',
    delta: 10,
    volume: 72,
    bullets: [
      'Global BBA, majoring in Finance.',
      'Case method classes: Harvard-style discussions where you defend a call in front of everyone.',
    ],
  },
  {
    id: 'ai-capex',
    tick: 'CAPEX',
    title: 'Research: AI capex vs consumer demand',
    org: 'Co-authored with my brothers in the US',
    when: 'Oct 2026 to present',
    kind: 'win',
    delta: 8,
    volume: 56,
    bullets: [
      'How big tech AI spending affects consumer demand.',
      'I run the finance and data side.',
      'About halfway done.',
    ],
  },
  {
    id: 'coi',
    tick: 'COI',
    title: 'Research: self-certified conflicts in consulting',
    org: 'Independent project',
    when: 'Nov 2026 to present',
    kind: 'win',
    delta: 6,
    volume: 40,
    bullets: [
      'What happens when consulting firms decide for themselves whether they have a conflict.',
      'McKinsey as the main case, Dentsu and Tokyo 2020 as the contrast.',
      'My own project, start to finish.',
    ],
  },
  {
    id: 'npsc',
    tick: 'NPSC',
    title: 'NPSC STEAM conference paper',
    org: 'NPSC National Conference on STEAM Education',
    when: 'Nov 2026',
    kind: 'win',
    delta: 7,
    volume: 46,
    bullets: [
      'Research paper and presentation.',
      'Built a STEAM teaching framework out of three Class VIII English lesson plans.',
    ],
  },
  {
    id: 'case-sim',
    tick: 'CASE',
    title: 'Pitched a case sim competition',
    org: 'NUCB',
    when: 'Proposal, targeting Apr to May 2027',
    kind: 'win',
    delta: 5,
    volume: 34,
    annotation: 'PROPOSAL',
    bullets: [
      'A HackHarvard-style weekend, but for case simulations.',
      'Warm-up sims Friday, group stages Saturday, bracket finals Sunday.',
      'Goal: student-run, inter-school competition culture in Japan.',
    ],
  },

  // ---------- PLACEHOLDERS (dashed "pending order" candles) ----------
  {
    id: 'cert',
    tick: 'CERT',
    title: 'Certification loading',
    org: 'e.g. Bloomberg Market Concepts',
    when: 'Soon',
    kind: 'win',
    delta: 4,
    volume: 18,
    placeholder: true,
    bullets: ['Order placed, waiting for the fill.'],
  },
  {
    id: 'lesson',
    tick: 'L',
    title: 'An honest red candle',
    org: 'Lesson learned',
    when: 'TBA',
    kind: 'lesson',
    delta: 5,
    volume: 24,
    placeholder: true,
    bullets: ['Every real chart has a few. This one gets filled in properly soon.'],
  },
  {
    id: 'next',
    tick: 'NEXT',
    title: 'Internships, competitions, scholarships',
    org: 'Results pending',
    when: '2027',
    kind: 'win',
    delta: 6,
    volume: 20,
    placeholder: true,
    bullets: ['Applications out. Watch this space.'],
  },
];
