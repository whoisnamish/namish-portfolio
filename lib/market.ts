// A tiny shared store for the fake $NAMISH price, so the hero and the terminal agree.
import { site } from '@/content/site';

type Listener = (price: number) => void;

let price = site.stock.start;
const listeners = new Set<Listener>();

export const market = {
  get: () => price,
  set(next: number) {
    price = Math.max(1, Math.round(next * 100) / 100);
    listeners.forEach((l) => l(price));
  },
  move(pct: number) {
    market.set(price * (1 + pct));
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function formatPrice(p: number): string {
  return p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
