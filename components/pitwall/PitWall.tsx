'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../AppProvider';
import { openPanel, panelInfo, type PanelId } from '@/lib/nav';
import { useVisible } from '@/lib/hooks';
import { corners } from '@/lib/track';
import { radio, type RadioMessage } from '@/content/radio';
import { now } from '@/content/now';
import { site } from '@/content/site';
import { projects } from '@/content/projects';
import TrackMap from './TrackMap';
import TradingCard from './TradingCard';
import s from './PitWall.module.css';

const jst = (d: Date) => d.toLocaleTimeString('en-GB', { hour12: false, timeZone: 'Asia/Tokyo' });

interface FeedItem {
  key: number;
  at: string;
  m: RadioMessage;
}

/** Rolling pit-to-car messages. A new one every few seconds while the feed is on screen. */
function RadioFeed() {
  const { sfx } = useApp();
  const reduce = useReducedMotion();
  const { ref, visible } = useVisible<HTMLElement>();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    let key = 0;
    let i = 4;
    const t = Date.now();
    setItems(
      radio
        .slice(0, 4)
        .map((m, j) => ({ key: key++, at: jst(new Date(t - (4 - j) * 53000)), m }))
        .reverse(),
    );
    const id = window.setInterval(() => {
      if (!visible.current || document.hidden || document.documentElement.classList.contains('panel-open')) return;
      const m = radio[i++ % radio.length];
      setItems((prev) => [{ key: key++, at: jst(new Date()), m }, ...prev].slice(0, 8));
      setPulse((n) => n + 1);
      sfx('radio');
    }, 4600);
    return () => window.clearInterval(id);
  }, [sfx, visible]);

  return (
    <section ref={ref} className={`${s.mon} ${s.radio}`} aria-labelledby="radio-title">
      <header className={s.monHead}>
        <span className={s.live} aria-hidden="true" />
        <h3 id="radio-title" className={s.monLabel}>
          Team radio
        </h3>
        <span className={s.monTitle}>CH 1 · JST</span>
        <span className={s.wave} key={pulse} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={{ '--i': i } as React.CSSProperties} />
          ))}
        </span>
      </header>
      <ol className={s.feed}>
        <AnimatePresence initial={false}>
          {items.map(({ key, at, m }) => (
            <motion.li
              key={key}
              layout={!reduce}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
            >
              <a
                href={`#${m.to}`}
                className={s.msg}
                data-from={m.from}
                onClick={(e) => {
                  e.preventDefault();
                  sfx('shift');
                  openPanel(m.to);
                }}
              >
                <time className={s.at}>{at}</time>
                <span className={s.from}>{m.from}</span>
                <span className={s.text}>{m.text}</span>
                <span className={s.to} aria-hidden="true">
                  {panelInfo(m.to).label} <ArrowUpRight size={13} />
                </span>
              </a>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}

/** One monitor on the wall. The whole thing is a link that opens the panel full screen. */
function Monitor({ id, className, children }: { id: PanelId; className?: string; children: React.ReactNode }) {
  const { sfx } = useApp();
  const info = panelInfo(id);
  return (
    <a
      href={`#${id}`}
      data-panel={id}
      className={`${s.mon} ${s.link} ${className ?? ''}`}
      onClick={(e) => {
        e.preventDefault();
        sfx('shift');
        openPanel(id);
      }}
    >
      <span className={s.monHead}>
        <span className={s.sec}>{info.sector}</span>
        <span className={s.monLabel}>{info.label}</span>
        <span className={s.monTitle}>{info.title}</span>
        <span className={s.open}>
          Open <ArrowUpRight size={14} aria-hidden="true" />
        </span>
      </span>
      <span className={s.monBody}>{children}</span>
    </a>
  );
}

function CareerPreview() {
  const reduce = useReducedMotion();
  const list = useMemo(corners, []);
  const lastRaced = [...list].reverse().find((c) => c.state !== 'upcoming');
  const [p, setP] = useState(lastRaced?.pos ?? 0);
  const { ref, visible } = useVisible<HTMLSpanElement>();

  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (visible.current && !document.documentElement.classList.contains('panel-open')) {
        acc += dt;
        // ~30 updates a second is plenty for a preview
        if (acc > 1 / 30) {
          setP((v) => (v + acc / 36) % 1);
          acc = 0;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce, visible]);

  const at = [...list].reverse().find((c) => c.pos <= p + 0.002) ?? list[0];
  return (
    <span ref={ref} className={s.careerPrev}>
      <TrackMap progress={p} corners={list} compact />
      <span className={s.readout}>
        <span>
          T{at.n} · {at.code}
        </span>
        <span>
          {list.length} corners · 3 sectors
        </span>
      </span>
    </span>
  );
}

function ProjectsPreview() {
  const picks = useMemo(() => {
    const order = ['legendary', 'rare', 'uncommon', 'common'];
    return [...projects]
      .map((p, i) => ({ p, no: i + 1 }))
      .sort((a, b) => order.indexOf(a.p.rarity) - order.indexOf(b.p.rarity))
      .slice(0, 3);
  }, []);
  return (
    <span className={s.fan}>
      {[picks[1], picks[0], picks[2]].map(({ p, no }, i) => (
        <span key={p.id} className={s.fanCard} style={{ '--i': i - 1 } as React.CSSProperties}>
          <TradingCard p={p} no={no} total={projects.length} tilt={false} />
        </span>
      ))}
    </span>
  );
}

function AboutPreview() {
  const rows: [string, string][] = [
    ['Driver', site.name],
    ['Nat', `${site.origin} → Japan`],
    ['Base', site.location],
    ['Team', site.exchange],
    ['Class', 'Global BBA · Finance'],
  ];
  return (
    <span className={s.licence}>
      <span className={s.mono} aria-hidden="true">
        NO
      </span>
      <span className={s.rows}>
        {rows.map(([k, v]) => (
          <span key={k} className={s.row}>
            <span className={s.k}>{k}</span>
            <span className={s.v}>{v}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

function NowPreview() {
  return (
    <span className={s.nowList}>
      {now.items.slice(0, 3).map((it, i) => (
        <span key={it.label} className={s.nowRow}>
          <span className={s.k}>L{String(i + 1).padStart(2, '0')}</span>
          <span className={s.v}>
            <b>{it.label}</b> {it.text}
          </span>
        </span>
      ))}
    </span>
  );
}

function ContactPreview() {
  return (
    <span className={s.console}>
      <span className={s.freq}>
        CH 01 <b>OPEN</b>
      </span>
      <span className={s.meter} aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ '--i': i } as React.CSSProperties} />
        ))}
      </span>
      <span className={s.v}>Email, LinkedIn, GitHub. Radio in any time.</span>
    </span>
  );
}

/** The home screen after the hero: a wall of live monitors, one per section. */
export default function PitWall() {
  return (
    <section id="pitwall" className={s.wall} aria-labelledby="pitwall-title">
      <h2 id="pitwall-title" className="sr-only">
        Pit wall
      </h2>
      <div className={s.grid}>
        <RadioFeed />
        <Monitor id="career" className={s.career}>
          <CareerPreview />
        </Monitor>
        <Monitor id="projects" className={s.projects}>
          <ProjectsPreview />
        </Monitor>
        <Monitor id="about" className={s.about}>
          <AboutPreview />
        </Monitor>
        <Monitor id="now" className={s.now}>
          <NowPreview />
        </Monitor>
        <Monitor id="contact" className={s.contact}>
          <ContactPreview />
        </Monitor>
      </div>
    </section>
  );
}
