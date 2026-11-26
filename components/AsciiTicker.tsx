'use client';

import { useEffect, useRef } from 'react';
import { useApp } from './AppProvider';
import { useReducedMotion } from '@/lib/hooks';

/**
 * Endless ASCII candlestick chart drifting behind the hero.
 * Canvas, ~30fps, paused while off screen or in a hidden tab, one still frame under reduced motion.
 */

type Candle = { o: number; c: number; h: number; l: number; v: number };

const FONT_PX = 13;
const SPACING = 3; // cells between candle centres
const SPEED = 14; // px per second
const VOL = ' ▁▂▃▄▅▆▇█';

function makeRng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function nextCandle(prev: number, rand: () => number): Candle {
  const o = prev;
  // mild upward drift with real red candles mixed in
  const c = o + (rand() - 0.47) * 6;
  const h = Math.max(o, c) + rand() * 2.6;
  const l = Math.min(o, c) - rand() * 2.6;
  return { o, c, h, l, v: 0.2 + rand() * 0.8 };
}

export default function AsciiTicker({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useApp();
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const col = {
      up: css.getPropertyValue('--green').trim() || '#22e08a',
      down: css.getPropertyValue('--red').trim() || '#ff3b30',
      faint: css.getPropertyValue('--faint').trim() || '#7d8590',
    };
    const font = css.getPropertyValue('--font-m').trim() || 'monospace';

    const rand = makeRng(11);
    let candles: Candle[] = [];
    let w = 0;
    let h = 0;
    let cw = 8;
    let offset = 0;
    let lo = 0;
    let hi = 1;

    const fill = () => {
      const need = Math.ceil(w / (cw * SPACING)) + 3;
      if (!candles.length) candles.push(nextCandle(100, rand));
      while (candles.length < need) candles.push(nextCandle(candles[candles.length - 1].c, rand));
      if (candles.length > need) candles = candles.slice(candles.length - need);
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${FONT_PX}px ${font}`;
      ctx.textBaseline = 'top';
      cw = ctx.measureText('M').width || 8;
      fill();
    };

    const draw = (snap: boolean) => {
      ctx.clearRect(0, 0, w, h);
      const rows = Math.floor(h / FONT_PX);
      const top = Math.floor(rows * 0.16);
      const bottom = Math.floor(rows * 0.74);
      const volTop = bottom + 3;

      let mn = Infinity;
      let mx = -Infinity;
      for (const k of candles) {
        mn = Math.min(mn, k.l);
        mx = Math.max(mx, k.h);
      }
      // ease the price scale so the chart never jumps when a new candle arrives
      if (snap) {
        lo = mn;
        hi = mx;
      } else {
        lo += (mn - lo) * 0.04;
        hi += (mx - hi) * 0.04;
      }
      const span = hi - lo || 1;
      const rowOf = (p: number) => Math.round(top + (1 - (p - lo) / span) * (bottom - top));

      // faint dotted price grid
      ctx.fillStyle = col.faint;
      ctx.globalAlpha = 0.35;
      for (let r = top; r <= bottom; r += 6) {
        for (let x = 0; x < w; x += cw * 4) ctx.fillText('·', x, r * FONT_PX);
      }

      candles.forEach((k, i) => {
        const x = Math.round(i * SPACING * cw - offset);
        if (x < -cw || x > w) return;
        const up = k.c >= k.o;
        ctx.fillStyle = up ? col.up : col.down;
        ctx.globalAlpha = 0.9;
        const hiR = rowOf(k.h);
        const loR = rowOf(k.l);
        const bTop = rowOf(Math.max(k.o, k.c));
        const bBot = rowOf(Math.min(k.o, k.c));
        for (let r = hiR; r <= loR; r++) {
          const body = r >= bTop && r <= bBot;
          ctx.fillText(body ? (up ? '█' : '▓') : '│', x, r * FONT_PX);
        }
        // volume
        ctx.globalAlpha = 0.45;
        const steps = Math.round(k.v * 16);
        const full = Math.floor(steps / 8);
        for (let j = 0; j < full; j++) ctx.fillText('█', x, (volTop + 1 - j) * FONT_PX);
        if (steps % 8) ctx.fillText(VOL[steps % 8], x, (volTop + 1 - full) * FONT_PX);
      });
      ctx.globalAlpha = 1;
    };

    resize();
    draw(true);
    const ro = new ResizeObserver(() => {
      resize();
      draw(true);
    });
    ro.observe(canvas);
    if (reduced) return () => ro.disconnect();

    let raf = 0;
    let last = 0;
    let onScreen = true;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!onScreen || document.hidden) {
        last = 0;
        return;
      }
      if (last && t - last < 33) return;
      const dt = last ? Math.min((t - last) / 1000, 0.1) : 0;
      last = t;
      offset += SPEED * dt;
      const step = SPACING * cw;
      while (offset >= step) {
        offset -= step;
        candles.shift();
        fill();
      }
      draw(false);
    };
    raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [theme, reduced]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
