'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { projects, RARITY } from '@/content/projects';
import { allEntries } from '@/content/experience';
import { PAGES, projectHref } from '@/lib/nav';
import TradingCard, { RarityMark } from '@/components/cards/TradingCard';
import s from './Project.module.css';

const STATS = [
  ['difficulty', 'Difficulty'],
  ['impact', 'Impact'],
  ['progress', 'Progress'],
] as const;

/** One project on its own page: the card, the story, what I did, and the next project. */
export default function ProjectPage({ id }: { id: string }) {
  const reduce = useReducedMotion();
  const i = projects.findIndex((x) => x.id === id);
  const p = projects[i];
  const total = projects.length;
  const prev = projects[(i - 1 + total) % total];
  const next = projects[(i + 1) % total];
  const entry = allEntries.find((e) => e.project === id);
  const rise = (delay = 0) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { type: 'spring' as const, bounce: 0, duration: 0.7, delay: reduce ? 0 : delay },
  });

  return (
    <article className={s.page}>
      <Link className={s.back} href="/#cards">
        <ArrowLeft size={16} aria-hidden="true" /> All projects
      </Link>

      <div className={s.hero}>
        <motion.div className={s.card} {...rise(0)}>
          <TradingCard p={p} no={i + 1} total={total} />
        </motion.div>

        <motion.div className={s.intro} {...rise(0.12)}>
          <p className={s.rarity} data-rarity={p.rarity}>
            <RarityMark rarity={p.rarity} /> {RARITY[p.rarity].label} card
          </p>
          <h1 className={s.title}>{p.title}</h1>
          <p className={s.status}>
            {p.category} · {p.statusLabel}
          </p>
          <p className={s.lede}>{p.blurb}</p>
          <ul className={s.tags}>
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {p.link && (
            <a className={s.open} href={p.link} target="_blank" rel="noopener noreferrer">
              Open it <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </motion.div>
      </div>

      <div className={s.details}>
        {entry && (
          <section className={s.block} aria-labelledby="did">
            <h2 id="did" className={s.blockTitle}>
              What I'm doing
            </h2>
            <p className={s.meta}>
              {entry.org} · {entry.when}
            </p>
            <ul className={s.points}>
              {entry.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <Link className={s.inline} href={`${PAGES.experience}#${entry.id}`}>
              See it on my experience <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        )}

        <section className={s.block} aria-labelledby="stats">
          <h2 id="stats" className={s.blockTitle}>
            On the card
          </h2>
          <p className={s.meta}>
            {p.move.name}: {p.move.text}
          </p>
          <dl className={s.stats}>
            {STATS.map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>
                  <span className={s.bar} aria-hidden="true">
                    <i style={{ width: `${p.stats[key] * 10}%` }} data-rarity={p.rarity} />
                  </span>
                  <span className={s.score}>{p.stats[key]} of 10</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <nav className={s.pager} aria-label="More projects">
        <Link className={s.pagerLink} href={projectHref(prev.id)}>
          <span className={s.pagerHint}>
            <ArrowLeft size={15} aria-hidden="true" /> Previous
          </span>
          <span className={s.pagerTitle}>{prev.title}</span>
        </Link>
        <Link className={`${s.pagerLink} ${s.pagerNext}`} href={projectHref(next.id)}>
          <span className={s.pagerHint}>
            Next <ArrowRight size={15} aria-hidden="true" />
          </span>
          <span className={s.pagerTitle}>{next.title}</span>
        </Link>
      </nav>
    </article>
  );
}
