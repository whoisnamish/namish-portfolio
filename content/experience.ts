// Your experience, newest first. Shown in full on /experience and as a short strip on the home page.
//
// Chapters group entries by where you were. Inside a chapter, put the newest entry first.
// current: true marks something you're still doing (gets a "Now" tag).
// project: the id of a card in content/projects.ts, if this entry has one.

export interface Entry {
  id: string;
  title: string;
  org: string;
  when: string;
  points: string[];
  current?: boolean;
  project?: string;
}

export interface Chapter {
  id: string;
  name: string;
  years: string;
  entries: Entry[];
}

export const chapters: Chapter[] = [
  {
    id: 'japan',
    name: 'Japan',
    years: '2026 to now',
    entries: [
      {
        id: 'coi',
        title: 'Research: self-certified conflicts in consulting',
        org: 'Independent project',
        when: 'Nov 2026 to now',
        current: true,
        project: 'coi',
        points: [
          'What happens when consulting firms decide for themselves whether they have a conflict.',
          'McKinsey as the main case, Dentsu and Tokyo 2020 as the contrast.',
          'My own project, start to finish.',
        ],
      },
      {
        id: 'npsc',
        title: 'NPSC STEAM conference paper',
        org: 'NPSC National Conference on STEAM Education',
        when: 'Nov 2026',
        project: 'npsc',
        points: [
          'Research paper and presentation.',
          'Built a STEAM teaching framework out of three Class VIII English lesson plans.',
        ],
      },
      {
        id: 'case-sim',
        title: 'Pitched a case simulation competition',
        org: 'NUCB',
        when: 'Proposal, aiming for Apr to May 2027',
        current: true,
        project: 'case-sim',
        points: [
          'A HackHarvard-style weekend, but for case simulations.',
          'Warm-up sims Friday, group stages Saturday, bracket finals Sunday.',
          'Goal: student-run, inter-school competition culture in Japan.',
        ],
      },
      {
        id: 'ai-capex',
        title: 'Research: AI capex vs consumer demand',
        org: 'Co-authored with my brothers in the US',
        when: 'Oct 2026 to now',
        current: true,
        project: 'ai-capex',
        points: [
          'How big tech AI spending affects consumer demand.',
          'I run the finance and data side.',
          'About halfway done.',
        ],
      },
      {
        id: 'gbba',
        title: 'Global BBA, Finance major',
        org: 'NUCB (Nagoya University of Commerce and Business)',
        when: 'Fall 2026 to now',
        current: true,
        points: [
          'Global BBA, majoring in Finance.',
          'Case method classes: Harvard-style discussions where you defend a call in front of everyone.',
        ],
      },
    ],
  },
  {
    id: 'move',
    name: 'The move',
    years: 'Fall 2026',
    entries: [
      {
        id: 'move-japan',
        title: 'Moved from India to Japan',
        org: 'Nisshin, Aichi',
        when: 'Fall 2026',
        points: ['Packed up and relocated to Nisshin for university.', 'New country, new language, new everything.'],
      },
    ],
  },
  {
    id: 'india',
    name: 'India',
    years: 'Up to 2026',
    entries: [
      {
        id: 'blog',
        title: 'Started writing about money',
        org: 'Personal blog',
        when: '2026',
        project: 'fin-lit',
        points: [
          'Blog posts on financial literacy and practical economics tips.',
          'Writing makes me actually understand something before I explain it.',
        ],
      },
      {
        id: 'yel',
        title: 'Joined Youth Economic Lab',
        org: 'Youth Economic Lab (YEL)',
        when: '2026',
        points: ['General member.', 'A room full of people who also think economics is fun.'],
      },
      {
        id: 'high-school',
        title: 'Finished high school',
        org: 'India',
        when: '2026',
        points: ['Wrapped up school in India.', 'A lot of those years were spent on a tennis court, competing seriously.'],
      },
    ],
  },
];

/** Every entry, newest first. */
export const allEntries: Entry[] = chapters.flatMap((c) => c.entries);
