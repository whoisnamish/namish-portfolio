// Project and research cards.
// status controls the chip colour and the little race/order code next to it.
// featured: true puts the project in the big cards up top (keep it to 2 or 3). The rest go in the list below.

export type ProjectStatus = 'in-progress' | 'early' | 'development' | 'proposal' | 'ongoing' | 'review';
export type ProjectCategory = 'Research' | 'Build' | 'Initiative' | 'Writing';

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  /** Text on the chip. */
  statusLabel: string;
  blurb: string;
  tags: string[];
  /** Optional link (paper, repo, post). */
  link?: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    id: 'ai-capex',
    featured: true,
    title: 'AI Capex vs Consumer Demand',
    category: 'Research',
    status: 'in-progress',
    statusLabel: 'In progress',
    blurb:
      'How big tech AI spending affects consumer demand. Co-authored with my brothers in the US. I run the finance and data side.',
    tags: ['Macro', 'Data', 'Co-authored'],
  },
  {
    id: 'coi',
    featured: true,
    title: 'Self-Certified Conflicts of Interest in Consulting',
    category: 'Research',
    status: 'early',
    statusLabel: 'Early stage',
    blurb:
      'When consulting firms decide for themselves whether they have a conflict. McKinsey as the main case, Dentsu and Tokyo 2020 as the contrast.',
    tags: ['Governance', 'Case study', 'Solo'],
  },
  {
    id: 'analytics',
    featured: true,
    title: 'Finance Thesis + Analytics Product',
    category: 'Build',
    status: 'development',
    statusLabel: 'In development',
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
    blurb:
      'Research paper and presentation turning three Class VIII English lesson plans into a STEAM teaching framework.',
    tags: ['Education', 'Conference'],
  },
];
