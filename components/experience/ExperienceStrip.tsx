'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { allEntries } from '@/content/experience';
import { PAGES } from '@/lib/nav';
import SplitTitle from '@/components/ui/SplitTitle';
import { useLang } from '@/lib/i18n';
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass/glass-button-group';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import s from './Experience.module.css';

/** The three latest entries on the home page, each linking to its place on the experience page. */
export default function ExperienceStrip() {
  const reduce = useReducedMotion();
  const { t } = useLang();
  const latest = [...allEntries].reverse().slice(0, 3);

  return (
    <section id="experience" className={s.strip} aria-labelledby="experience-title">
      <div className={s.stripHead}>
        <h2 id="experience-title" className={s.stripTitle}>
          <SplitTitle text={t('Experience')} />
        </h2>
        <GlassButtonGroup aria-label={t('See all')}>
          <GlassButtonGroupItem asChild>
            <Link href={PAGES.experience}>
              {t('See all')} <ArrowRight aria-hidden="true" />
            </Link>
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>

      <ul className={s.tiles}>
        {latest.map((e, i) => (
          <motion.li
            key={e.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.6, delay: reduce ? 0 : i * 0.08 }}
          >
            <GlassCard className="h-full rounded-[20px]">
            <Link className={s.tile} href={`${PAGES.experience}#${e.id}`}>
              <p className={s.when}>
                {t(e.when)}
                {e.current && <span className={s.now}>{t('Now')}</span>}
              </p>
              <h3 className={s.entryTitle}>{t(e.title)}</h3>
              <p className={s.org}>{t(e.org)}</p>
            </Link>
            </GlassCard>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
