// The trading card collection. One project = one card, in binder order.
//
// rarity: how far along it is.
//   'legendary' = shipped (gold foil), 'rare' = in progress (holo),
//   'uncommon' = early stage or proposal, 'common' = just an idea.
// move:   the card's ability line, a name and one short sentence.
// stats:  1 to 10 each. Rough self-ratings, change them whenever.

export type ProjectStatus = 'in-progress' | 'early' | 'development' | 'proposal' | 'ongoing' | 'review';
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
}

export const RARITY: Record<Rarity, { label: string; rank: number }> = {
  common: { label: 'Common', rank: 0 },
  uncommon: { label: 'Uncommon', rank: 1 },
  rare: { label: 'Rare', rank: 2 },
  legendary: { label: 'Legendary', rank: 3 },
};

export const projects: Project[] = [
  {
    id: 'ai-capex',
    title: 'AI Capex vs Consumer Demand',
    category: 'Research',
    status: 'in-progress',
    statusLabel: 'In progress',
    rarity: 'rare',
    move: { name: 'Data Crunch', text: 'Turns big tech spending numbers into a demand story.' },
    stats: { difficulty: 8, impact: 8, progress: 5 },
    blurb:
      'How big tech AI spending affects consumer demand. Co-authored with my brothers in the US. I run the finance and data side.',
    tags: ['Macro', 'Data', 'Co-authored'],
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
    id: 'analytics',
    title: 'Finance Thesis + Analytics Product',
    category: 'Build',
    status: 'development',
    statusLabel: 'In development',
    rarity: 'rare',
    move: { name: 'Ship It', text: 'A personal analytics tool that feels like a real product.' },
    stats: { difficulty: 9, impact: 8, progress: 3 },
    blurb:
      'A low-cost, personalised financial analytics tool that should look and feel like a real SaaS product. Deliberately not another Bloomberg clone or API summariser.',
    tags: ['Product', 'Fintech', 'Build'],
  },
  {
    id: 'case-sim',
    title: 'Case Sim Competition @ NUCB',
    category: 'Initiative',
    status: 'proposal',
    statusLabel: 'Proposal stage',
    rarity: 'uncommon',
    move: { name: 'Bracket Night', text: 'Three days, one bracket, one winning recommendation.' },
    stats: { difficulty: 6, impact: 7, progress: 2 },
    blurb:
      'A HackHarvard-style weekend for case simulations: warm-up sims Friday, group stages Saturday, bracket finals Sunday. Bringing student-run, inter-school competition culture to Japan.',
    tags: ['Events', 'Community', 'Apr to May 2027'],
  },
  {
    id: 'fin-lit',
    title: 'Financial Literacy Content',
    category: 'Writing',
    status: 'ongoing',
    statusLabel: 'Ongoing',
    rarity: 'rare',
    move: { name: 'True Cost', text: 'Shows what that EMI actually costs you.' },
    stats: { difficulty: 4, impact: 6, progress: 4 },
    blurb:
      'Blog posts and a planned survey and content series on credit cards, EMIs and loan culture, and why people ignore the true cost of borrowing.',
    tags: ['Writing', 'Consumer finance'],
  },
  {
    id: 'npsc',
    title: 'NPSC STEAM Conference Paper',
    category: 'Research',
    status: 'review',
    statusLabel: 'Submitted / in review',
    rarity: 'legendary',
    move: { name: 'Lesson Remix', text: 'Rebuilds three English lessons as one STEAM framework.' },
    stats: { difficulty: 6, impact: 6, progress: 9 },
    blurb:
      'Research paper and presentation turning three Class VIII English lesson plans into a STEAM teaching framework.',
    tags: ['Education', 'Conference'],
  },
];
