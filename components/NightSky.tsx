'use client';

/**
 * The sky behind every page: a moon, twinkling stars and the odd shooting star.
 *
 * Drawn on one fixed canvas under the content. It pauses while the tab is hidden,
 * and with reduced motion the stars hold still and nothing shoots across.
 */

import { useEffect, useRef } from 'react';
import s from './NightSky.module.css';

interface Star {
  x: number;
  y: number;
  r: number;
  base: number;
  speed: number;
  phase: number;
}

interface Shooter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export default function NightSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stars: Star[] = [];
    let shooters: Shooter[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let nextShot = performance.now() + rand(2500, 6000);
    let rgb = '255,255,255';
    let strength = 1;

    const readTheme = () => {
      const light = getComputedStyle(root).getPropertyValue('--bg').trim().toLowerCase().startsWith('#f');
      rgb = light ? '40,44,58' : '255,255,255';
      strength = light ? 0.45 : 1;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(260, Math.round((w * h) / 7000));
      stars = Array.from({ length: count }, () => {
        const big = Math.random() < 0.08;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: big ? rand(1.1, 1.6) : rand(0.35, 0.95),
          base: big ? rand(0.6, 0.9) : rand(0.25, 0.6),
          speed: rand(0.4, 1.6),
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const shoot = () => {
      // from the upper part of the sky, falling left or right at a shallow angle
      const dir = Math.random() < 0.5 ? -1 : 1;
      const angle = rand(0.25, 0.55);
      const speed = rand(9, 14);
      shooters.push({
        x: dir === 1 ? rand(-0.1, 0.6) * w : rand(0.4, 1.1) * w,
        y: rand(-0.05, 0.4) * h,
        vx: Math.cos(angle) * speed * dir,
        vy: Math.sin(angle) * speed,
        life: 0,
        max: rand(55, 85),
      });
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = time / 1000;
      const still = reduce.matches;

      for (const st of stars) {
        const tw = still ? 1 : 0.65 + 0.35 * Math.sin(t * st.speed + st.phase);
        ctx.globalAlpha = st.base * tw * strength;
        ctx.fillStyle = `rgb(${rgb})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
        if (st.r > 1.05) {
          // a soft halo on the brightest ones
          ctx.globalAlpha = st.base * tw * strength * 0.18;
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!still) {
        if (time > nextShot) {
          shoot();
          nextShot = time + rand(4500, 12000);
        }
        shooters = shooters.filter((sh) => sh.life < sh.max);
        for (const sh of shooters) {
          sh.life += 1;
          sh.x += sh.vx;
          sh.y += sh.vy;
          // fade in quickly, fade out slowly
          const p = sh.life / sh.max;
          const a = (p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85) * strength;
          const tail = 14;
          const g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * tail, sh.y - sh.vy * tail);
          g.addColorStop(0, `rgba(${rgb},${0.95 * a})`);
          g.addColorStop(1, `rgba(${rgb},0)`);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sh.x, sh.y);
          ctx.lineTo(sh.x - sh.vx * tail, sh.y - sh.vy * tail);
          ctx.stroke();
          ctx.fillStyle = `rgba(${rgb},${a})`;
          ctx.beginPath();
          ctx.arc(sh.x, sh.y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      draw(time);
      raf = reduce.matches ? 0 : requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (document.hidden) return;
      raf = requestAnimationFrame(loop);
    };

    readTheme();
    resize();
    start();

    const onResize = () => {
      resize();
      if (reduce.matches) draw(performance.now());
    };
    const themeObs = new MutationObserver(() => {
      readTheme();
      if (reduce.matches) draw(performance.now());
    });
    themeObs.observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', start);
    reduce.addEventListener('change', start);

    return () => {
      cancelAnimationFrame(raf);
      themeObs.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', start);
      reduce.removeEventListener('change', start);
    };
  }, []);

  return (
    <div className={s.sky} aria-hidden="true">
      <canvas ref={canvasRef} className={s.stars} />
      <div className={s.moon}>
        <span className={s.glow} />
        <span className={s.disc} />
      </div>
    </div>
  );
}
