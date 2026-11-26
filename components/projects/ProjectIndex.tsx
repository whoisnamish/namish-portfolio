'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { projects } from '@/content/projects';
import { projectHref } from '@/lib/nav';
import TradingCard from '@/components/cards/TradingCard';
import SplitTitle from '@/components/ui/SplitTitle';
import { useLang } from '@/lib/i18n';
import s from './Project.module.css';

/** /projects: every card laid out flat in a grid, each opening its own page. */
export default function ProjectIndex() {
  const reduce = useReducedMotion();
  const { t } = useLang();
  return (
    <article className={s.page}>
      <header className={s.indexHead}>
        <h1 className={s.indexTitle}>
          <SplitTitle text={t('Projects')} />
        </h1>
        <p className={s.lede}>{t("Everything I'm building, researching or running, one card each.")}</p>
      </header>
      <ul className={s.grid}>
        {projects.map((p, i) => (
          <motion.li
            key={p.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.7, delay: reduce ? 0 : (i % 3) * 0.08 }}
          >
            <Link className={s.gridLink} href={projectHref(p.id)} aria-label={t('{title}. Open project', { title: t(p.title) })}>
              <TradingCard p={p} no={i + 1} total={projects.length} />
            </Link>
          </motion.li>
        ))}
      </ul>
    </article>
  );
}
