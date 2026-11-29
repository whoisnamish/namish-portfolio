// Your experience, oldest first: India, then the move, then Japan. Shown in full on /experience and as a short strip on the home page.
//
// Chapters group entries by where you were. Inside a chapter, list entries oldest first (by start date).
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
    id: 'india',
    name: 'India',
    years: 'Up to 2026',
    entries: [
      {
        id: 'byte-member',
        title: 'Member',
        org: 'Byte Club',
        when: 'Jan 2024 to May 2024',
        points: ['Joined the school technology club, where it all started.'],
      },
      {
        id: 'byte-ambassador',
        title: 'Club Ambassador',
        org: 'Byte Club',
        when: 'May 2024 to Jan 2025',
        points: [
          'Core team for the 6th edition of Byte.IT, the annual technology symposium.',
          'Head-in-Charge for several events, including Snap.IT and the international event Make.IT.',
          'The symposium brought together 700+ students from 75+ schools across 13+ countries.',
        ],
      },
      {
        id: 'interact',
        title: 'Director',
        org: 'Interact District 3012 · Hybrid',
        when: 'Jun 2024 to Jun 2025',
        points: [
          'Supported blood donation campaigns, building awareness and encouraging people to take part.',
          'Worked on social media campaigns and digital outreach.',
          'Planned and ran community initiatives with fellow members, promoting volunteering and civic responsibility.',
        ],
      },
      {
        id: 'airavat-head',
        title: 'Economics & Design Head, AIRAVAT',
        org: "NSS Gerard K. O'Neill Space Settlement Contest",
        when: 'Nov 2024 to Apr 2025',
        points: [
          'Built the economic framework for our eight-member team’s proposed space settlement.',
          'Covered resource allocation, trade systems and long-term financial viability.',
        ],
      },
      {
        id: 'byte-president',
        title: 'President',
        org: 'Byte Club',
        when: 'Jan 2025 to Apr 2026',
        points: [
          'Hosted the 7th edition of Byte.IT, which grew to 1,300+ participants from over 100 schools.',
          'Raised ₹1,00,000+ in scholarships, with DCB Bank as event sponsor and Unstop sponsoring every flagship event.',
          'Ran free summer workshops on video editing, graphic design, robotics and 3D design.',
          'The club won 50+ competitions over the year.',
        ],
      },
      {
        id: 'airavat',
        title: 'Team AIRAVAT: 3rd place worldwide',
        org: 'National Space Society',
        when: 'Apr 2025 to Apr 2026',
        points: [
          "Our team of eight placed 3rd out of 4,900 entries from 25+ countries in the NSS Gerard K. O'Neill Space Settlement Contest.",
          'Earned an invitation to the International Space Development Conference (ISDC) 2025 in Florida.',
        ],
      },
      {
        id: 'ylac',
        title: 'Research Student',
        org: 'Young Leaders for Active Citizenship (YLAC) · Remote internship',
        when: 'Jun 2025 to Jul 2025',
        points: [
          'Summer research programme on real-world social challenges, through structured research and critical analysis.',
          'Practised research methods, evidence-based thinking and weighing different perspectives.',
        ],
      },
      {
        id: 'tiv',
        title: 'Summer School Fellow',
        org: 'The Indian Vidyarthi · Remote internship',
        when: 'Jun 2025 to Jul 2025',
        points: [
          'Sessions on business, entrepreneurship and international affairs.',
          'Collaborative work with people from different backgrounds, and practice thinking past the obvious answer.',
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
        id: 'high-school',
        title: 'Finished high school',
        org: 'India',
        when: '2026',
        points: ['Wrapped up school in India.', 'A lot of those years were spent on a tennis court, competing seriously.'],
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
    id: 'japan',
    name: 'Japan',
    years: '2026 to now',
    entries: [
      {
        id: 'gbba',
        title: 'Global BBA, Finance major',
        org: 'NUCB (Nagoya University of Commerce and Business)',
        when: 'Fall 2026 to now',
        current: true,
        points: [
          'Global BBA, majoring in Finance, as a JASSO MEXT Scholar.',
          'Case method classes: Harvard-style discussions where you defend a call in front of everyone.',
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
        id: 'builds',
        title: 'Shipped three finance products',
        org: 'Independent projects',
        when: '2026',
        project: 'backtester',
        points: [
          'MA Crossover Backtester: a quant research tool for US and Japanese markets.',
          'Rewind: a strategy case simulator built on real business decisions.',
          'Folio: a personal finance app built on your own records.',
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
    ],
  },
];

/** Every entry, oldest first. */
export const allEntries: Entry[] = chapters.flatMap((c) => c.entries);
