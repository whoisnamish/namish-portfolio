// The trading card collection. One project = one card, in binder order.
//
// rarity: how far along it is.
//   'legendary' = shipped (gold foil), 'rare' = in progress (holo),
//   'uncommon' = early stage or proposal, 'common' = just an idea.
// move:   the card's ability line, a name and one short sentence.
// stats:  1 to 10 each. Rough self-ratings, change them whenever.

export type ProjectStatus = 'done' | 'live' | 'in-progress' | 'early' | 'development' | 'proposal' | 'ongoing' | 'review';
export type ProjectCategory = 'Research' | 'Build' | 'Initiative' | 'Writing';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export interface CardStats {
  difficulty: number;
  impact: number;
  progress: number;
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  /** Text on the status chip. */
  statusLabel: string;
  rarity: Rarity;
  move: { name: string; text: string };
  stats: CardStats;
  blurb: string;
  tags: string[];
  /** Optional link (paper, repo, post). */
  link?: string;
  /** Optional source code link. */
  repo?: string;
}

export const RARITY: Record<Rarity, { label: string; rank: number }> = {
  common: { label: 'Common', rank: 0 },
  uncommon: { label: 'Uncommon', rank: 1 },
  rare: { label: 'Rare', rank: 2 },
  legendary: { label: 'Legendary', rank: 3 },
};

export const projects: Project[] = [
  {
    id: 'backtester',
    title: 'MA Crossover Backtester',
    category: 'Build',
    status: 'live',
    statusLabel: 'Live',
    rarity: 'rare',
    move: { name: 'No Lookahead', text: 'Tests a trend rule the honest way, costs and all.' },
    stats: { difficulty: 9, impact: 8, progress: 9 },
    blurb:
      'A backtester for the 50/200-day moving average crossover on US and Tokyo-listed stocks, ETFs and indices. Signals trade at the next open or close, with retail or institutional costs, cash earning the risk-free rate, and a deliberately wrong same-close mode that shows how lookahead bias inflates returns. A research page compares the S&P 500 and the Nikkei 225 over 60 years, with parameter sweeps, walk-forward tests and a skill-or-luck check. Data from Yahoo Finance and FRED.',
    tags: ['Quant research', 'Python', 'Next.js', 'yfinance', 'FRED'],
    link: 'https://ma-crossover-backtester.vercel.app/?t=SPY&cost=us_retail',
    repo: 'https://github.com/whoisnamish/ma-crossover-backtester',
  },
  {
    id: 'rewind',
    title: 'Rewind',
    category: 'Build',
    status: 'live',
    statusLabel: 'Live',
    rarity: 'rare',
    move: { name: 'No Hindsight', text: 'Make the call they made, then rewind the tape.' },
    stats: { difficulty: 8, impact: 7, progress: 8 },
    blurb:
      'A strategy case simulator built on real business decisions. You read dated evidence (some of it noise), pick a move, map who wins and set your confidence, then see what really happened. Reasoning and luck are scored apart, with calibration tracking and sources cited on every card. The first case is Blockbuster, 2005 to 2007.',
    tags: ['Strategy', 'Case study', 'Next.js', 'TypeScript'],
    link: 'https://rewind-lemon.vercel.app/',
    repo: 'https://github.com/whoisnamish/rewind',
  },
  {
    id: 'folio',
    title: 'Folio',
    category: 'Build',
    status: 'live',
    statusLabel: 'Live',
    rarity: 'rare',
    move: { name: 'Only Real Numbers', text: 'Every figure on screen comes from your own records.' },
    stats: { difficulty: 9, impact: 7, progress: 8 },
    blurb:
      'A personal finance app for spending, budgets, income and investments. It turns bank messages into categorised transactions, tracks scholarships as expected and received, and values stocks at market prices. Built with React and an Express API on Postgres; it installs to the Home Screen and sends push notifications.',
    tags: ['Personal finance', 'React', 'Express', 'Postgres'],
    link: 'https://folio-ivory-six.vercel.app/',
    repo: 'https://github.com/whoisnamish/folio',
  },
  {
    id: 'coi',
    title: 'Self-Certified Conflicts of Interest in Consulting',
    category: 'Research',
    status: 'early',
    statusLabel: 'Early stage',
    rarity: 'uncommon',
    move: { name: 'Cross Examine', text: 'Asks who checks the firm that checks itself.' },
    stats: { difficulty: 7, impact: 7, progress: 2 },
    blurb:
      'When consulting firms decide for themselves whether they have a conflict. McKinsey as the main case, Dentsu and Tokyo 2020 as the contrast.',
    tags: ['Governance', 'Case study', 'Solo'],
  },
  {
    id: 'airavat',
    title: 'Team AIRAVAT: Space Settlement',
    category: 'Research',
    status: 'done',
    statusLabel: '3rd place worldwide',
    rarity: 'legendary',
    move: { name: 'Orbital Economy', text: 'Makes a space settlement pay its own way.' },
    stats: { difficulty: 9, impact: 9, progress: 10 },
    blurb:
      "Our team of eight placed 3rd out of 4,900 entries from 25+ countries in the National Space Society's Gerard K. O'Neill Space Settlement Contest, and earned an invitation to the International Space Development Conference (ISDC) 2025 in Florida. As Economics & Design Head I built the settlement's economic framework: resource allocation, trade systems and long-term financial viability.",
    tags: ['NSS', 'Economics', 'Team of 8', 'ISDC 2025'],
    link: 'https://www.linkedin.com/posts/namishoberoi_airavat-spacesettlementdesign-nationalspacesociety-ugcPost-7332426738188070912-ru-C/',
  },
  {
    id: 'byte-club',
    title: 'Byte Club & Byte.IT',
    category: 'Initiative',
    status: 'done',
    statusLabel: 'President, 2025 to 2026',
    rarity: 'rare',
    move: { name: 'Scale Up', text: 'Took a school symposium past 1,300 participants.' },
    stats: { difficulty: 8, impact: 9, progress: 10 },
    blurb:
      'Member, then Club Ambassador, then President. As Ambassador I was on the core team for the 6th Byte.IT (700+ students, 75+ schools, 13+ countries) and led Snap.IT and the international event Make.IT. As President the 7th Byte.IT grew to 1,300+ participants from over 100 schools, we raised ₹1,00,000+ in scholarships with DCB Bank and Unstop as sponsors, ran free summer workshops on video editing, graphic design, robotics and 3D design, and the club won 50+ competitions.',
    tags: ['Leadership', 'Events', 'Sponsorships', 'Tech'],
  },
  {
    id: 'interact',
    title: 'Interact District 3012',
    category: 'Initiative',
    status: 'done',
    statusLabel: 'Director, 2024 to 2025',
    rarity: 'rare',
    move: { name: 'Show Up', text: 'Turns awareness into people actually taking part.' },
    stats: { difficulty: 5, impact: 7, progress: 10 },
    blurb:
      'As a Director in the district, I supported blood donation campaigns, worked on social media campaigns and digital outreach, and planned and ran community initiatives with fellow members to promote volunteering and civic responsibility.',
    tags: ['Community', 'Outreach', 'Hybrid'],
  },
  {
    id: 'ylac',
    title: 'YLAC Research Programme',
    category: 'Research',
    status: 'done',
    statusLabel: 'Summer 2025',
    rarity: 'uncommon',
    move: { name: 'Evidence First', text: 'Weighs every side before reaching a view.' },
    stats: { difficulty: 6, impact: 6, progress: 10 },
    blurb:
      "Research Student in Young Leaders for Active Citizenship's summer programme: exploring real-world social challenges through structured research and critical analysis, and practising research methods, evidence-based thinking and weighing different perspectives.",
    tags: ['Research methods', 'Policy', 'Remote'],
  },
  {
    id: 'tiv',
    title: 'The Indian Vidyarthi Summer School',
    category: 'Initiative',
    status: 'done',
    statusLabel: 'Summer 2025',
    rarity: 'uncommon',
    move: { name: 'Wide Lens', text: 'Business, startups and world affairs in one summer.' },
    stats: { difficulty: 5, impact: 6, progress: 10 },
    blurb:
      'Summer School Fellow: interactive sessions and collaborative work on business, entrepreneurship and international affairs, with people from different backgrounds, practising thinking past the obvious answer.',
    tags: ['Business', 'Entrepreneurship', 'Remote'],
  },
];
