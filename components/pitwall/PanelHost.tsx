'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { useApp } from '../AppProvider';
import { PANELS, closePanel, openPanel, panelInfo, usePanel, type PanelId } from '@/lib/nav';
import AboutScene from './scenes/AboutScene';
import CareerScene from './scenes/CareerScene';
import ProjectsScene from './scenes/ProjectsScene';
import NowScene from './scenes/NowScene';
import ContactScene from './scenes/ContactScene';
import s from './PanelHost.module.css';

const SCENES: Record<PanelId, () => React.ReactElement> = {
  about: AboutScene,
  career: CareerScene,
  projects: ProjectsScene,
  now: NowScene,
  contact: ContactScene,
};

/** The clip shape the panel grows out of: the monitor on the pit wall, or a small box in the middle. */
function originClip(id: PanelId): string {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const el = document.querySelector<HTMLElement>(`[data-panel="${id}"]`);
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh && r.width > 0) {
      return `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 18px)`;
    }
  }
  return `inset(${vh * 0.32}px ${vw * 0.32}px ${vh * 0.32}px ${vw * 0.32}px round 18px)`;
}

function Frame({ id }: { id: PanelId }) {
  const reduce = useReducedMotion();
  const { sfx } = useApp();
  const [clip] = useState(() => originClip(id));
  const closeRef = useRef<HTMLButtonElement>(null);
  const info = panelInfo(id);
  const Scene = SCENES[id];

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  const full = 'inset(0px 0px 0px 0px round 0px)';
  return (
    <motion.div
      className={s.host}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`panel-${id}-title`}
      data-lenis-prevent
      initial={reduce ? { opacity: 0 } : { clipPath: clip }}
      animate={reduce ? { opacity: 1 } : { clipPath: full }}
      exit={reduce ? { opacity: 0 } : { clipPath: clip }}
      transition={{ type: 'spring', bounce: 0, duration: 0.55 }}
    >
      <header className={s.bar}>
        <span className={s.sector}>{info.sector}</span>
        <h2 id={`panel-${id}-title`} className={s.title}>
          {info.label}
          <span className={s.sub}> · {info.title}</span>
        </h2>
        <nav className={s.tabs} aria-label="Other panels">
          {PANELS.filter((p) => p.id !== id).map((p) => (
            <a
              key={p.id}
              href={`#${p.id}`}
              onClick={(e) => {
                e.preventDefault();
                sfx('shift');
                openPanel(p.id);
              }}
            >
              {p.label}
            </a>
          ))}
        </nav>
        <button ref={closeRef} type="button" className={s.close} onClick={closePanel} aria-label="Back to the pit wall">
          <kbd aria-hidden="true">Esc</kbd>
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <motion.div
        className={s.body}
        data-scroller
        layoutScroll
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.14, duration: 0.3 } }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
      >
        <Scene />
      </motion.div>
    </motion.div>
  );
}

/** Shows whichever panel the URL hash names, full screen, over the page. */
export default function PanelHost() {
  const { entered, terminalOpen, sfx } = useApp();
  const panel = usePanel();
  const open = entered ? panel : null;
  const last = useRef<PanelId | null>(null);

  // Lock the page behind, make it inert, and put focus back on the monitor afterwards.
  useEffect(() => {
    if (!open) {
      const prev = last.current;
      last.current = null;
      if (prev) document.querySelector<HTMLElement>(`[data-panel="${prev}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (!last.current) sfx('blip');
    last.current = open;
    const html = document.documentElement;
    const behind = Array.from(document.querySelectorAll<HTMLElement>('#main, body > header, body > footer'));
    html.classList.add('panel-open');
    behind.forEach((el) => (el.inert = true));
    return () => {
      html.classList.remove('panel-open');
      behind.forEach((el) => (el.inert = false));
    };
  }, [open, sfx]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || terminalOpen) return;
      e.preventDefault();
      closePanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, terminalOpen]);

  return <AnimatePresence>{open && <Frame key={open} id={open} />}</AnimatePresence>;
}
