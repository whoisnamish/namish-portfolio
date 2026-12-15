'use client';

import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownToLine } from 'lucide-react';
import { chapters } from '@/content/experience';
import { site } from '@/content/site';
import SplitTitle from '@/components/ui/SplitTitle';
import { useLang } from '@/lib/i18n';
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass/glass-button-group';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import s from './Experience.module.css';

/** The full experience page: one chapter per place, a rail of entries, from India to Japan. */
export default function ExperiencePage() {
  const reduce = useReducedMotion();
  const { t } = useLang();

  return (
    <article className={s.page}>
      <header className={s.head}>
        <h1 className={s.title}>
          <SplitTitle text={t('Experience')} />
        </h1>
        <p className={s.lede}>
          {t('Finance student at NUCB in Japan. Everything I have done so far, from India to Japan.')}
        </p>
        {site.cv && (
          <GlassButtonGroup className="bg-[var(--accent)] text-[var(--on-accent)]" aria-label={t('Download CV')} size="lg">
            <GlassButtonGroupItem asChild>
              <a href={site.cv} download>
                <ArrowDownToLine aria-hidden="true" /> {t('Download CV')}
              </a>
            </GlassButtonGroupItem>
          </GlassButtonGroup>
        )}
      </header>

      {chapters.map((ch) => (
        <section key={ch.id} className={s.chapter} aria-labelledby={`ch-${ch.id}`}>
          <div className={s.side}>
            <h2 id={`ch-${ch.id}`} className={s.chapterName}>
              {t(ch.name)}
            </h2>
            <p className={s.years}>{t(ch.years)}</p>
          </div>

          <ol className={s.rail}>
            {ch.entries.map((e) => (
              <motion.li
                key={e.id}
                id={e.id}
                className={s.entry}
                data-current={e.current || undefined}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.6 }}
              >
                <GlassCard className={`${s.entryCard} rounded-[20px]`}>
                  <p className={s.when}>
                    {t(e.when)}
                    {e.current && <span className={s.now}>{t('Now')}</span>}
                  </p>
                  <h3 className={s.entryTitle}>{t(e.title)}</h3>
                  <p className={s.org}>{t(e.org)}</p>
                  <ul className={s.points}>
                    {e.points.map((pt) => (
                      <li key={pt}>{t(pt)}</li>
                    ))}
                  </ul>
                </GlassCard>
              </motion.li>
            ))}
          </ol>
        </section>
      ))}
    </article>
  );
}
