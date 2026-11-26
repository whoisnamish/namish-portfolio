// An original figure-8 circuit, loosely inspired by Suzuka: a smaller twisty lobe with esses,
// a bigger flowing lobe, and one crossover where the lap goes over itself.
// Built from a formula so the crossover is known exactly (it is always the centre point).

import { timeline, SHOW_PLACEHOLDERS, type Milestone } from '@/content/timeline';

export const TRACK_W = 1000;
export const TRACK_H = 560;
const N = 900;
const PAD = 54;
const TILT = (-11 * Math.PI) / 180;
/** Where the lap starts (the start/finish line), as an angle on the curve. */
const T0 = -0.72 * Math.PI;

function raw(t: number): [number, number] {
  const s = Math.sin(t);
  const c = Math.cos(t);
  const left = Math.min(0, s);
  const right = Math.max(0, s);
  // right lobe bigger, left lobe smaller
  const x = s * (1 + 0.16 * s);
  let y = s * c * (1 - 0.1 * s);
  // esses on the small lobe, a long sweeping bulge on the big one
  y += 0.06 * Math.sin(7 * t) * left * left;
  y += 0.05 * Math.sin(2 * t) * right * right;
  return [x * Math.cos(TILT) - y * Math.sin(TILT), x * Math.sin(TILT) + y * Math.cos(TILT)];
}

export interface TrackPoint {
  x: number;
  y: number;
  /** heading in degrees */
  angle: number;
}

function build() {
  const pts: [number, number][] = [];
  let crossA = 0;
  let crossB = 0;
  for (let i = 0; i <= N; i++) {
    const t = T0 + (i / N) * Math.PI * 2;
    pts.push(raw(t));
    // the two passes through the centre: t = 0 and t = π
    if (Math.abs(t) < Math.abs(T0 + (crossA / N) * Math.PI * 2)) crossA = i;
    if (Math.abs(t - Math.PI) < Math.abs(T0 + (crossB / N) * Math.PI * 2 - Math.PI)) crossB = i;
  }
  // fit into the viewBox
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const k = Math.min((TRACK_W - PAD * 2) / (maxX - minX), (TRACK_H - PAD * 2) / (maxY - minY));
  const ox = (TRACK_W - (maxX - minX) * k) / 2 - minX * k;
  const oy = (TRACK_H - (maxY - minY) * k) / 2 - minY * k;
  const P = pts.map(([x, y]) => [x * k + ox, y * k + oy] as [number, number]);

  const cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const total = cum[cum.length - 1];
  const r = (n: number) => Math.round(n * 10) / 10;
  const d = 'M' + P.map(([x, y]) => `${r(x)},${r(y)}`).join('L') + 'Z';

  const seg = (from: number, to: number) =>
    'M' + P.slice(from, to + 1).map(([x, y]) => `${r(x)},${r(y)}`).join('L');

  function at(p: number): TrackPoint {
    const target = (((p % 1) + 1) % 1) * total;
    let lo = 0,
      hi = cum.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= target) lo = mid;
      else hi = mid;
    }
    const f = (target - cum[lo]) / (cum[hi] - cum[lo] || 1);
    const [x0, y0] = P[lo];
    const [x1, y1] = P[hi];
    return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, angle: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI };
  }

  const span = 14; // points either side of the second pass that form the bridge
  return {
    d,
    at,
    total,
    /** Fraction of the lap where the first pass crosses the centre: the move to Japan. */
    cross: cum[crossA] / total,
    /** The bit of track that goes over the top at the second pass. */
    bridge: seg(crossB - span, crossB + span),
    /** Where the bridge starts and ends on the lap, as fractions. */
    bridgeFrom: cum[crossB - span] / total,
    bridgeTo: cum[crossB + span] / total,
    center: P[crossA],
  };
}

export const track = build();

export interface Corner extends Milestone {
  /** 1-based corner number */
  n: number;
  pos: number;
  state: 'win' | 'lesson' | 'live' | 'upcoming';
}

/** Lays the milestones out around the lap: sector 1 before the crossover, the move on it, sector 3 after. */
export function corners(): Corner[] {
  const list = timeline.filter((m) => SHOW_PLACEHOLDERS || !m.placeholder);
  const s1 = list.filter((m) => m.sector === 1);
  const s3 = list.filter((m) => m.sector === 3);
  const x = track.cross;
  const end = 0.965;
  const pos = new Map<string, number>();
  s1.forEach((m, i) => pos.set(m.id, m.pos ?? (i / s1.length) * x * 0.94));
  list.filter((m) => m.sector === 2).forEach((m) => pos.set(m.id, m.pos ?? x));
  s3.forEach((m, i) => pos.set(m.id, m.pos ?? x + ((i + 1) / s3.length) * (end - x)));
  return list
    .map((m, i) => ({
      ...m,
      n: i + 1,
      pos: pos.get(m.id)!,
      state: m.placeholder
        ? ('upcoming' as const)
        : m.kind === 'lesson'
          ? ('lesson' as const)
          : m.live
            ? ('live' as const)
            : ('win' as const),
    }))
    .sort((a, b) => a.pos - b.pos)
    .map((c, i) => ({ ...c, n: i + 1 }));
}
