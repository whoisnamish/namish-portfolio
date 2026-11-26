export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}
export interface SpringState {
  x: number;
  v: number;
}

/** Advances a damped spring towards `target` by `dt` seconds (semi-implicit Euler, fixed substeps). */
export function stepSpring(s: SpringState, target: number, cfg: SpringConfig, dt: number) {
  if (dt <= 0) return;
  const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const force = -cfg.stiffness * (s.x - target) - cfg.damping * s.v;
    s.v += (force / cfg.mass) * h;
    s.x += s.v * h;
  }
}
