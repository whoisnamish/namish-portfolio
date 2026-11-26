// The Now page. Update this file whenever life changes, bump `updated`, done.

export interface NowItem {
  /** Short channel label, shown in caps. */
  label: string;
  text: string;
}

export const now = {
  /** YYYY-MM-DD */
  updated: '2026-11-26',
  location: 'Nisshin, Japan',
  items: [
    { label: 'Working on', text: 'The AI capex paper and the consulting conflicts paper.' },
    { label: 'Settling in', text: "Life in Nagoya and NUCB's case-method classes." },
    { label: 'Building', text: 'This portfolio, and the finance analytics project.' },
    { label: 'Listening to', text: 'Channel Orange, Frank Ocean.' },
    { label: 'Eating', text: 'Way too much ramen. Missing dal makhani.' },
    { label: 'Watching', text: 'F1, obviously.' },
  ] satisfies NowItem[],
};
