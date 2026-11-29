'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { projects, RARITY } from '@/content/projects';
import { allEntries } from '@/content/experience';
import { PAGES, projectHref } from '@/lib/nav';
import TradingCard, { RarityMark } from '@/components/cards/TradingCard';
import { useLang } from '@/lib/i18n';
import s from './Project.module.css';

const STATS = [
  ['difficulty', 'Difficulty'],
  ['impact', 'Impact'],
  ['progress', 'Progress'],
] as const;

/** One project on its own page: the card, the story, what I did, and the next project. */
export default function ProjectPage({ id }: { id: string }) {
  const reduce = useReducedMotion();
  const { t } = useLang();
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
        <ArrowLeft size={16} aria-hidden="true" /> {t('All projects')}
      </Link>

      <div className={s.hero}>
        <motion.div className={s.card} {...rise(0)}>
          <TradingCard p={p} no={i + 1} total={total} />
        </motion.div>

        <motion.div className={s.intro} {...rise(0.12)}>
          <p className={s.rarity} data-rarity={p.rarity}>
            <RarityMark rarity={p.rarity} /> {t('{rarity} card', { rarity: t(RARITY[p.rarity].label) })}
          </p>
          <h1 className={s.title}>{t(p.title)}</h1>
          <p className={s.status}>
            {t(p.category)} · {t(p.statusLabel)}
          </p>
          <p className={s.lede}>{t(p.blurb)}</p>
          <ul className={s.tags}>
            {p.tags.map((tag) => (
              <li key={tag}>{t(tag)}</li>
            ))}
          </ul>
          {p.link && (
            <a className={s.open} href={p.link} target="_blank" rel="noopener noreferrer">
              {t('Open it')} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
          {p.repo && (
            <a className={s.open} href={p.repo} target="_blank" rel="noopener noreferrer">
              {t('See the code')} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </motion.div>
      </div>

      <div className={s.details}>
        {entry && (
          <section className={s.block} aria-labelledby="did">
            <h2 id="did" className={s.blockTitle}>
              {t("What I'm doing")}
            </h2>
            <p className={s.meta}>
              {t(entry.org)} · {t(entry.when)}
            </p>
            <ul className={s.points}>
              {entry.points.map((pt) => (
                <li key={pt}>{t(pt)}</li>
              ))}
            </ul>
            <Link className={s.inline} href={`${PAGES.experience}#${entry.id}`}>
              {t('See it on my experience')} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        )}

        <section className={s.block} aria-labelledby="stats">
          <h2 id="stats" className={s.blockTitle}>
            {t('On the card')}
          </h2>
          <p className={s.meta}>
            {t(p.move.name)}: {t(p.move.text)}
          </p>
          <dl className={s.stats}>
            {STATS.map(([key, label]) => (
              <div key={key}>
                <dt>{t(label)}</dt>
                <dd>
                  <span className={s.bar} aria-hidden="true">
                    <i style={{ width: `${p.stats[key] * 10}%` }} data-rarity={p.rarity} />
                  </span>
                  <span className={s.score}>{t('{n} of 10', { n: p.stats[key] })}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <nav className={s.pager} aria-label={t('More projects')}>
        <Link className={s.pagerLink} href={projectHref(prev.id)}>
          <span className={s.pagerHint}>
            <ArrowLeft size={15} aria-hidden="true" /> {t('Previous')}
          </span>
          <span className={s.pagerTitle}>{t(prev.title)}</span>
        </Link>
        <Link className={`${s.pagerLink} ${s.pagerNext}`} href={projectHref(next.id)}>
          <span className={s.pagerHint}>
            {t('Next')} <ArrowRight size={15} aria-hidden="true" />
          </span>
          <span className={s.pagerTitle}>{t(next.title)}</span>
        </Link>
      </nav>
    </article>
  );
}
