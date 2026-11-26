'use client';

import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownToLine } from 'lucide-react';
import { chapters } from '@/content/experience';
import { site } from '@/content/site';
import SplitTitle from '@/components/ui/SplitTitle';
import s from './Experience.module.css';

/** The full experience page: one chapter per place, a rail of entries, newest first. */
export default function ExperiencePage() {
  const reduce = useReducedMotion();

  return (
    <article className={s.page}>
      <header className={s.head}>
        <h1 className={s.title}>
          <SplitTitle text="Experience" />
        </h1>
        <p className={s.lede}>
          Finance student at NUCB in Japan. Everything I have done so far, newest first.
        </p>
        {site.cv && (
          <a className={s.cv} href={site.cv} download>
            <ArrowDownToLine size={18} aria-hidden="true" /> Download CV
          </a>
        )}
      </header>

      {chapters.map((ch) => (
        <section key={ch.id} className={s.chapter} aria-labelledby={`ch-${ch.id}`}>
          <div className={s.side}>
            <h2 id={`ch-${ch.id}`} className={s.chapterName}>
              {ch.name}
            </h2>
            <p className={s.years}>{ch.years}</p>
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
                <p className={s.when}>
                  {e.when}
                  {e.current && <span className={s.now}>Now</span>}
                </p>
                <h3 className={s.entryTitle}>{e.title}</h3>
                <p className={s.org}>{e.org}</p>
                <ul className={s.points}>
                  {e.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </motion.li>
            ))}
          </ol>
        </section>
      ))}
    </article>
  );
}
