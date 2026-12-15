'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, type MotionValue } from 'motion/react';
import { useApp } from './AppProvider';
import { site } from '@/content/site';
import { goTo } from '@/lib/nav';
import { useReducedMotion } from '@/lib/hooks';
import { useLang } from '@/lib/i18n';
import { EncryptedText } from './ui/encrypted-text';
import { useParallax } from './ui/parallax-scrolling';
import { ArrowDown } from './icons';
import { GlassButtonGroup, GlassButtonGroupItem } from './liquid-glass/glass-button-group';
import s from './Hero.module.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** The name, written four ways. The cursors take turns switching between them. */
const SCRIPTS = [
  { id: 'en', lang: 'en', text: site.name, charset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' },
  { id: 'ja', lang: 'ja', text: 'ナミシュ・オベロイ', charset: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモラリルレロワン' },
  { id: 'hi', lang: 'hi', text: 'नमिश ओबेरॉय', charset: 'कखगघचजझटडणतथदधनपफबभमयरलवशसह' },
  { id: 'bin', lang: 'zxx', text: '01001110 01001111', charset: '01' },
] as const;

/**
 * Figma-style collaborators, named after the fields I work in. Each has its own corner of the
 * frame (fractions of the hero) so they stay spread out. Chip colours pass 4.5:1 with white text.
 */
const CURSORS = [
  { label: 'Finance', color: '#7c3aed', home: [0.05, 0.3, 0.16, 0.34] },
  { label: 'Consulting', color: '#c2410c', home: [0.68, 0.9, 0.14, 0.32] },
  { label: 'Data', color: '#1d4ed8', home: [0.06, 0.28, 0.5, 0.66] },
  { label: 'Strategy', color: '#15803d', home: [0.7, 0.9, 0.52, 0.7] },
] as const;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const spring = (duration: number) => ({ type: 'spring' as const, bounce: 0, duration });

function Cursor({
  x,
  y,
  label,
  color,
  pressed,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  label: string;
  color: string;
  pressed: boolean;
}) {
  return (
    <motion.div className={s.cursor} style={{ x, y }} animate={{ scale: pressed ? 0.82 : 1 }} transition={spring(0.18)}>
      <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
        <path d="M1.5 1.5 16 9.2l-6.6 1.7-3.1 6.6z" fill={color} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <span className={s.chip} style={{ background: color }}>
        {label}
      </span>
    </motion.div>
  );
}

export default function Hero() {
  const { entered, sfx } = useApp();
  const { lang, t } = useLang();
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const [script, setScript] = useState(0);
  const [selection, setSelection] = useState<number | null>(null);
  const [pressed, setPressed] = useState<number | null>(null);
  const [size, setSize] = useState('');
  const active = useRef(true);

  useParallax(stageRef, { smooth: true });

  const x0 = useMotionValue(-200), y0 = useMotionValue(-200);
  const x1 = useMotionValue(-200), y1 = useMotionValue(-200);
  const x2 = useMotionValue(-200), y2 = useMotionValue(-200);
  const x3 = useMotionValue(-200), y3 = useMotionValue(-200);
  const pos = useRef([
    [x0, y0],
    [x1, y1],
    [x2, y2],
    [x3, y3],
  ]).current;

  /** A random spot inside cursor i's own corner of the hero. */
  const homeSpot = useCallback((i: number): [number, number] => {
    const stage = stageRef.current;
    const W = stage?.clientWidth ?? 1200;
    const H = stage?.clientHeight ?? 800;
    const [x1f, x2f, y1f, y2f] = CURSORS[i].home;
    const px = W * (x1f + Math.random() * (x2f - x1f));
    const py = H * (y1f + Math.random() * (y2f - y1f));
    // leave room for the name chip on narrow screens
    return [Math.min(Math.max(px, 12), W - 120), Math.max(py, 84)];
  }, []);

  // Place everyone, then let them work.
  useEffect(() => {
    if (!entered) return;
    pos.forEach(([x, y], i) => {
      const [px, py] = homeSpot(i);
      x.set(px);
      y.set(py);
    });
    if (reduced) return;

    let cancelled = false;
    const busy = [false, false, false, false];
    const waitActive = async () => {
      while (!cancelled && !active.current) await sleep(300);
    };
    const moveTo = (i: number, [px, py]: [number, number], d: number) =>
      Promise.all([animate(pos[i][0], px, spring(d)), animate(pos[i][1], py, spring(d))]);

    // idle cursors wander around their own corner, like people reading
    const drift = async (i: number) => {
      await sleep(400 + i * 700);
      while (!cancelled) {
        await waitActive();
        if (!busy[i]) await moveTo(i, homeSpot(i), 1.8);
        await sleep(1600 + Math.random() * 2600);
      }
    };
    pos.forEach((_, i) => drift(i));

    // one at a time: walk to the name, click, swap the script, walk home
    const director = async () => {
      let turn = 0;
      await sleep(1600);
      while (!cancelled) {
        await waitActive();
        const i = turn % CURSORS.length;
        turn++;
        busy[i] = true;
        const stage = stageRef.current?.getBoundingClientRect();
        const name = nameRef.current?.getBoundingClientRect();
        if (stage && name) {
          // click on the side of the name this cursor lives on
          const left = CURSORS[i].home[0] < 0.5;
          const fx = left ? 0.08 + Math.random() * 0.22 : 0.62 + Math.random() * 0.22;
          const tx = name.left - stage.left + name.width * fx;
          const ty = name.top - stage.top + name.height * (0.3 + Math.random() * 0.3);
          await moveTo(i, [tx, ty], 1.1);
          if (cancelled) return;
          setPressed(i);
          setSelection(i);
          await sleep(160);
          setPressed(null);
          setScript((cur) => (cur + 1) % SCRIPTS.length);
          await sleep(1900);
          setSelection(null);
          await moveTo(i, homeSpot(i), 1.3);
        }
        busy[i] = false;
        await sleep(1400);
      }
    };
    director();

    return () => {
      cancelled = true;
    };
  }, [entered, reduced, pos, homeSpot]);

  // Pause the whole act off screen and in background tabs.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let onScreen = true;
    const sync = () => (active.current = onScreen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  // Figma shows the frame size under a selection.
  useEffect(() => {
    if (selection === null) return;
    const update = () => {
      const b = nameRef.current?.getBoundingClientRect();
      if (b) setSize(`${Math.round(b.width)} × ${Math.round(b.height)}`);
    };
    update();
    const t = window.setTimeout(update, 900);
    return () => window.clearTimeout(t);
  }, [selection, script]);

  // Visitors can play too: click the name to swap it yourself.
  const onNameClick = () => {
    const who = script % CURSORS.length;
    setScript((cur) => (cur + 1) % SCRIPTS.length);
    setSelection(who);
    sfx('shift');
    window.setTimeout(() => setSelection((cur) => (cur === who ? null : cur)), 1600);
  };

  const cur = SCRIPTS[script];
  const sel = selection === null ? null : CURSORS[selection];

  return (
    <section ref={stageRef} id="top" className={s.hero} aria-labelledby="hero-title" data-entered={entered}>
      {/* the photo and the cut-out of me move together, the name moves faster and slides behind */}
      <img
        className={s.photo}
        src={`${basePath}/hero/summit.webp`}
        alt=""
        width={2000}
        height={1116}
        fetchPriority="high"
        data-parallax-depth={10}
      />

      <div className={s.nameLayer} data-parallax-depth={45}>
        <h1 id="hero-title" className={s.title}>
          <span className="sr-only">{site.name}</span>
          <span
            ref={nameRef}
            className={s.name}
            data-script={cur.id}
            lang={cur.lang}
            onClick={onNameClick}
            aria-hidden="true"
          >
            {entered && !reduced ? (
              <EncryptedText
                text={cur.text}
                charset={cur.charset}
                revealDelayMs={45}
                flipDelayMs={40}
                encryptedClassName={s.scrambled}
              />
            ) : (
              cur.text
            )}
            {sel && (
              <span className={s.selection} style={{ '--sel': sel.color } as React.CSSProperties}>
                <i />
                <i />
                <i />
                <i />
                <span className={s.size}>{size}</span>
              </span>
            )}
          </span>
        </h1>
      </div>

      <img
        className={`${s.photo} ${s.cutout}`}
        src={`${basePath}/hero/summit-person.png`}
        alt=""
        width={2000}
        height={1116}
        data-parallax-depth={10}
      />

      <div className={s.shade} aria-hidden="true" />

      <div className={s.copy}>
        <p className={s.kicker}>{t(site.role)}</p>
        <p className={s.intro}>{t(site.tagline)}</p>
        <div className={s.ctas}>
          <GlassButtonGroup aria-label={t('See my work')} size="lg" className="bg-[var(--accent)] text-[var(--on-accent)]">
            <GlassButtonGroupItem asChild>
              <a
                href="#cards"
                onClick={(e) => {
                  e.preventDefault();
                  sfx('shift');
                  goTo('cards');
                }}
              >
                {t('See my work')} <ArrowDown />
              </a>
            </GlassButtonGroupItem>
          </GlassButtonGroup>
          <p className={s.hint}>
            {lang === 'ja' ? (
              <>
                <kbd>/</kbd> キーでターミナルも開けます
              </>
            ) : (
              <>
                or press <kbd>/</kbd> for the terminal
              </>
            )}
          </p>
        </div>
      </div>

      <div className={s.cursors} aria-hidden="true">
        {CURSORS.map((c, i) => (
          <Cursor key={c.label} x={pos[i][0]} y={pos[i][1]} label={c.label} color={c.color} pressed={pressed === i} />
        ))}
      </div>
    </section>
  );
}
