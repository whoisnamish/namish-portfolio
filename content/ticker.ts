// Items for the scrolling ticker tape under the hero.
// change: a % number (positive = green, negative = red), or null for a neutral item.
// note: optional small text shown after the number.

export interface TickerItem {
  symbol: string;
  change: number | null;
  note?: string;
}

export const tickerItems: TickerItem[] = [
  { symbol: 'RAMEN', change: 4.2 },
  { symbol: 'DAL MAKHANI', change: null, note: 'import pending' },
  { symbol: 'F1', change: 12.0 },
  { symbol: 'TENNIS', change: -0.8, note: 'retired, still dangerous' },
  { symbol: 'CAPEX', change: 7.7 },
  { symbol: 'SLEEP', change: -6.9 },
  { symbol: 'NAGOYA', change: 3.1 },
  { symbol: 'CHANNEL ORANGE', change: 100 },
];
