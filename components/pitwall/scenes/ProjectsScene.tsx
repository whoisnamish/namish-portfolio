'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import { useApp } from '../../AppProvider';
import { projects, RARITY, type Project } from '@/content/projects';
import TradingCard, { RarityMark } from '../TradingCard';
import s from './ProjectsScene.module.css';

/** The last pack run this binder has played, so reopening the panel does not replay it. */
let lastPack = 0;

const spring = { type: 'spring', bounce: 0.18, duration: 0.7 } as const;
const total = projects.length;
const numOf = (p: Project) => projects.indexOf(p) + 1;
const label = (n: number) => `${String(n).padStart(3, '0')}/${String(total).padStart(3, '0')}`;

function Inspect({ p, onClose }: { p: Project; onClose: () => void }) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    // Esc closes the card before it closes the whole panel.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <motion.div
      className={s.inspect}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={s.inspectInner} role="dialog" aria-modal="true" aria-labelledby={`card-${p.id}-title`}>
        <motion.div layoutId={reduce ? undefined : `card-${p.id}`} transition={spring} className={s.bigCard}>
          <TradingCard p={p} no={numOf(p)} total={total} />
        </motion.div>
        <motion.div
          className={s.info}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0, transition: { delay: reduce ? 0 : 0.15, duration: 0.35 } }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
        >
          <p className={s.rarityLine} data-rarity={p.rarity}>
            <RarityMark rarity={p.rarity} /> {RARITY[p.rarity].label} · {label(numOf(p))}
          </p>
          <h3 id={`card-${p.id}-title`} className={s.infoTitle}>
            {p.title}
          </h3>
          <p className={s.infoStatus}>
            {p.category} · {p.statusLabel}
          </p>
          <p className={s.infoBlurb}>{p.blurb}</p>
          <p className={s.infoMove}>
            <b>{p.move.name}</b> {p.move.text}
          </p>
          <dl className={s.infoStats}>
            <div>
              <dt>Difficulty</dt>
              <dd>{p.stats.difficulty}/10</dd>
            </div>
            <div>
              <dt>Impact</dt>
              <dd>{p.stats.impact}/10</dd>
            </div>
            <div>
              <dt>Progress</dt>
              <dd>{p.stats.progress}/10</dd>
            </div>
          </dl>
          <ul className={s.tags}>
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className={s.infoActions}>
            {p.link && (
              <a className={s.linkBtn} href={p.link} target="_blank" rel="noopener noreferrer">
                Open it <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
            <button ref={closeRef} type="button" className={s.closeBtn} onClick={onClose}>
              <X size={16} aria-hidden="true" /> Back to binder
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/** Projects as a binder of collectible cards. The terminal's `open pack` deals them in from a booster. */
export default function ProjectsScene() {
  const { packRun, sfx } = useApp();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<string | null>(null);
  const [pack, setPack] = useState<null | 'sealed' | 'torn' | 'dealing'>(null);
  const [dealt, setDealt] = useState<Set<string>>(() => new Set(projects.map((p) => p.id)));
  const [burst, setBurst] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const close = useCallback(() => {
    const id = open;
    setOpen(null);
    window.setTimeout(() => document.querySelector<HTMLElement>(`[data-card="${id}"] button`)?.focus({ preventScroll: true }), 40);
  }, [open]);

  // The easter egg: a booster pack tears open and the cards fly into their pockets, rarest last.
  useEffect(() => {
    if (packRun <= lastPack) return;
    lastPack = packRun;
    if (reduce) return;
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    const order = [...projects].sort((a, b) => RARITY[a.rarity].rank - RARITY[b.rarity].rank);
    setOpen(null);
    setDealt(new Set());
    setPack('sealed');
    later(() => {
      setPack('torn');
      sfx('shift');
    }, 1000);
    later(() => setPack('dealing'), 1700);
    let t = 2100;
    order.forEach((p, i) => {
      const last = i === order.length - 1;
      if (last) t += 650;
      later(() => {
        setDealt((d) => new Set(d).add(p.id));
        sfx(last ? 'cash' : 'click');
        if (last) setBurst(p.id);
      }, t);
      t += 480;
    });
    later(() => setPack(null), t + 700);
    later(() => setBurst(null), t + 1800);
  }, [packRun, reduce, sfx]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const undealt = [...projects]
    .sort((a, b) => RARITY[a.rarity].rank - RARITY[b.rarity].rank)
    .filter((p) => !dealt.has(p.id));
  const openProject = projects.find((p) => p.id === open);
  const counts = (['legendary', 'rare', 'uncommon', 'common'] as const).map((r) => ({
    r,
    n: projects.filter((p) => p.rarity === r).length,
  }));

  return (
    <div className={s.scene}>
      <header className={s.intro}>
        <p className={s.k}>
          Season 2026 · {total} cards collected
        </p>
        <ul className={s.key} aria-label="Rarity key">
          {counts.map(({ r, n }) => (
            <li key={r} data-rarity={r}>
              <RarityMark rarity={r} /> {RARITY[r].label} <span>{n}</span>
            </li>
          ))}
        </ul>
      </header>

      <div className={s.binder}>
        <span className={s.rings} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <ol className={s.pockets}>
          {projects.map((p, i) => (
            <li key={p.id} className={s.pocket} data-card={p.id}>
              {dealt.has(p.id) && open !== p.id ? (
                <motion.div layoutId={reduce ? undefined : `card-${p.id}`} transition={spring} className={s.slotCard}>
                  <TradingCard p={p} no={i + 1} total={total} onOpen={() => {
                      sfx('click');
                      setOpen(p.id);
                    }} />
                  {burst === p.id && <span className={s.burst} aria-hidden="true" />}
                </motion.div>
              ) : (
                <span className={s.empty} aria-hidden="true">
                  {label(i + 1)}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>

      {pack && (
        <div className={s.packLayer} data-state={pack} aria-hidden="true">
          <div className={s.stack}>
            {undealt.map((p, i) => (
              <motion.div
                key={p.id}
                layoutId={`card-${p.id}`}
                transition={spring}
                className={s.stackCard}
              >
                <span className={s.fanned} style={{ '--i': i - (undealt.length - 1) / 2 } as React.CSSProperties}>
                  <TradingCard p={p} no={numOf(p)} total={total} tilt={false} />
                </span>
              </motion.div>
            ))}
          </div>
          <div className={s.pack}>
            <span className={s.packTop} />
            <span className={s.packBody}>
              <span className={s.packMark}>
                <RarityMark rarity="legendary" size={34} />
              </span>
              <span className={s.packName}>Pit Wall</span>
              <span className={s.packSub}>Booster · Season 2026</span>
            </span>
          </div>
        </div>
      )}

      <AnimatePresence>{openProject && <Inspect key={openProject.id} p={openProject} onClose={close} />}</AnimatePresence>
    </div>
  );
}
