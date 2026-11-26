// The race replay. One entry = one corner on the track, in order around the lap.
//
// sector:  1 = India, 2 = the move (sits on the crossover of the figure 8), 3 = Japan.
// kind:    'win' = green sector, 'lesson' = red sector (honest lessons learned).
// live:    true = still racing it (purple sector, personal best pace).
// placeholder: true = "to be raced", drawn dashed and grey. Swap in real content later.
// impact:  1 to 100, shown as the impact rating. Use 100 for the biggest moments.
// pos:     optional spot on the lap, 0 to 1. Leave it out and corners are spaced evenly in their sector.
// code:    short label on the track (keep it to ~5 characters).
// learned: optional one-liner shown as "What I learned". Only write real ones.

export type MilestoneKind = 'win' | 'lesson';
export type Sector = 1 | 2 | 3;

export interface Milestone {
  id: string;
  code: string;
  title: string;
  org?: string;
  when: string;
  sector: Sector;
  kind: MilestoneKind;
  impact: number;
  bullets: string[];
  live?: boolean;
  learned?: string;
  placeholder?: boolean;
  pos?: number;
}

/** Set to false to hide the dashed "to be raced" corners before you share the site. */
export const SHOW_PLACEHOLDERS = true;

export const SECTOR_NAMES: Record<Sector, string> = {
  1: 'India',
  2: 'The move',
  3: 'Japan',
};

export const timeline: Milestone[] = [
  {
    id: 'high-school',
    code: 'HS',
    title: 'Finished high school',
    org: 'India',
    when: '2026',
    sector: 1,
    kind: 'win',
    impact: 30,
    pos: 0,
    bullets: [
      'Wrapped up school in India.',
      'A lot of those years were spent on a tennis court, competing seriously.',
    ],
  },
  {
    id: 'yel',
    code: 'YEL',
    title: 'Joined Youth Economic Lab',
    org: 'Youth Economic Lab (YEL)',
    when: '2026',
    sector: 1,
    kind: 'win',
    impact: 22,
    bullets: ['General member.', 'A room full of people who also think economics is fun.'],
  },
  {
    id: 'blog',
    code: 'BLOG',
    title: 'Started writing about money',
    org: 'Personal blog',
    when: '2026',
    sector: 1,
    kind: 'win',
    impact: 26,
    bullets: [
      'Blog posts on financial literacy and practical economics tips.',
      'Writing makes me actually understand something before I explain it.',
    ],
  },
  {
    id: 'move-japan',
    code: 'JPN',
    title: 'Moved from India to Japan',
    org: 'Nisshin, Aichi',
    when: 'Fall 2026',
    sector: 2,
    kind: 'win',
    impact: 100,
    bullets: [
      'Packed up and relocated to Nisshin for university.',
      'New country, new language, new everything.',
      'The crossover: the lap goes over itself here and never looks the same again.',
    ],
  },
  {
    id: 'gbba',
    code: 'GBBA',
    title: 'Started the Global BBA, Finance major',
    org: 'NUCB (Nagoya University of Commerce and Business)',
    when: 'Fall 2026',
    sector: 3,
    kind: 'win',
    impact: 72,
    live: true,
    bullets: [
      'Global BBA, majoring in Finance.',
      'Case method classes: Harvard-style discussions where you defend a call in front of everyone.',
    ],
  },
  {
    id: 'ai-capex',
    code: 'CAPEX',
    title: 'Research: AI capex vs consumer demand',
    org: 'Co-authored with my brothers in the US',
    when: 'Oct 2026 to present',
    sector: 3,
    kind: 'win',
    impact: 56,
    live: true,
    bullets: [
      'How big tech AI spending affects consumer demand.',
      'I run the finance and data side.',
      'About halfway done.',
    ],
  },
  {
    id: 'coi',
    code: 'COI',
    title: 'Research: self-certified conflicts in consulting',
    org: 'Independent project',
    when: 'Nov 2026 to present',
    sector: 3,
    kind: 'win',
    impact: 40,
    live: true,
    bullets: [
      'What happens when consulting firms decide for themselves whether they have a conflict.',
      'McKinsey as the main case, Dentsu and Tokyo 2020 as the contrast.',
      'My own project, start to finish.',
    ],
  },
  {
    id: 'npsc',
    code: 'NPSC',
    title: 'NPSC STEAM conference paper',
    org: 'NPSC National Conference on STEAM Education',
    when: 'Nov 2026',
    sector: 3,
    kind: 'win',
    impact: 46,
    bullets: [
      'Research paper and presentation.',
      'Built a STEAM teaching framework out of three Class VIII English lesson plans.',
    ],
  },
  {
    id: 'case-sim',
    code: 'CASE',
    title: 'Pitched a case sim competition',
    org: 'NUCB',
    when: 'Proposal, targeting Apr to May 2027',
    sector: 3,
    kind: 'win',
    impact: 34,
    live: true,
    bullets: [
      'A HackHarvard-style weekend, but for case simulations.',
      'Warm-up sims Friday, group stages Saturday, bracket finals Sunday.',
      'Goal: student-run, inter-school competition culture in Japan.',
    ],
  },

  // ---------- PLACEHOLDERS (dashed "to be raced" corners) ----------
  {
    id: 'cert',
    code: 'CERT',
    title: 'Certification loading',
    org: 'e.g. Bloomberg Market Concepts',
    when: 'Soon',
    sector: 3,
    kind: 'win',
    impact: 18,
    placeholder: true,
    bullets: ['On the grid, waiting for the lights.'],
  },
  {
    id: 'lesson',
    code: 'L',
    title: 'An honest red sector',
    org: 'Lesson learned',
    when: 'TBA',
    sector: 3,
    kind: 'lesson',
    impact: 24,
    placeholder: true,
    bullets: ['Every real lap has a few. This one gets filled in properly soon.'],
  },
  {
    id: 'next',
    code: 'NEXT',
    title: 'Internships, competitions, scholarships',
    org: 'Results pending',
    when: '2027',
    sector: 3,
    kind: 'win',
    impact: 20,
    placeholder: true,
    bullets: ['Applications out. Watch this space.'],
  },
];
