'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight, FlaskConical, GraduationCap, Hammer, Mail } from 'lucide-react';
import { about } from '@/content/about';
import { now } from '@/content/now';
import { site } from '@/content/site';
import { PAGES } from '@/lib/nav';
import SplitTitle from '@/components/ui/SplitTitle';
import { formatDate, useLang } from '@/lib/i18n';
import s from './About.module.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const FACTS = [
  { label: 'Studying', value: 'Global BBA, Finance at NUCB' },
  { label: 'Based in', value: site.location },
  { label: 'Scholarship', value: 'JASSO MEXT Scholar' },
  { label: 'Focus', value: 'Quant research, AI and data' },
];

const NOW_ICONS = { research: FlaskConical, study: GraduationCap, build: Hammer };


/** Who I am: the summit photo, quick facts, the story, what I'm up to right now, and how to say hi. */
export default function AboutPage() {
  const reduce = useReducedMotion();
  const { lang, t } = useLang();
  const photoRef = useRef<HTMLDivElement>(null);
  // The photo has depth: the mountains drift slower than me as you scroll.
  const { scrollYProgress } = useScroll({ target: photoRef, offset: ['start end', 'end start'] });
  const backY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);
  const backScale = useTransform(scrollYProgress, [0, 1], [1.12, 1.04]);
  const frontY = useTransform(scrollYProgress, [0, 1], ['3%', '-3%']);

  const { email, socials } = site.contact;
  const linkedin = socials.find((x) => x.label === 'LinkedIn' && x.href);
  const rise = (delay = 0) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { type: 'spring' as const, bounce: 0, duration: 0.7, delay: reduce ? 0 : delay },
  });

  return (
    <article className={s.page}>
      <div className={s.hero}>
        <div className={s.copy}>
          <h1 className={s.title}>
            <SplitTitle text={t('About')} />
          </h1>
          <motion.p className={s.lede} {...rise(0.2)}>
            {t(about.paragraphs[0])}
          </motion.p>
        </div>

        <motion.div ref={photoRef} className={s.photo} {...rise(0.1)}>
          <motion.img
            className={s.back}
            src={`${basePath}/hero/summit.webp`}
            alt=""
            style={reduce ? undefined : { y: backY, scale: backScale }}
          />
          <motion.img
            className={s.front}
            src={`${basePath}/hero/summit-person.png`}
            alt={t('Namish standing on a mountain summit in a down jacket and ski goggles')}
            style={reduce ? undefined : { y: frontY }}
          />
        </motion.div>
      </div>

      <motion.dl className={s.facts} {...rise()}>
        {FACTS.map((f) => (
          <div key={f.label} className={s.fact}>
            <dt>{t(f.label)}</dt>
            <dd>{t(f.value)}</dd>
          </div>
        ))}
      </motion.dl>

      <section className={s.story} aria-label={t('My story')}>
        {about.paragraphs.slice(1).map((para) => (
          <motion.p key={para} {...rise()}>
            {t(para)}
          </motion.p>
        ))}
        <motion.p {...rise()}>{t(site.intro)}</motion.p>
        <motion.div className={s.storyLinks} {...rise()}>
          <Link className={s.pill} href={PAGES.experience}>
            {t('My experience')} <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link className={s.pill} href={PAGES.projects}>
            {t('My projects')} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </motion.div>
      </section>

      <section className={s.now} aria-labelledby="now-title">
        <div className={s.nowHead}>
          <h2 id="now-title" className={s.h2}>
            {t('Right now')}
          </h2>
          <p className={s.updated}>
            {t('{place} · updated {date}', { place: t(now.location), date: formatDate(now.updated, lang) })}
          </p>
        </div>
        <ul className={s.nowList}>
          {now.items.map((it, i) => {
            const Icon = NOW_ICONS[it.icon];
            const links = 'links' in it ? it.links : undefined;
            return (
              <motion.li key={it.label} className={s.nowCard} {...rise(reduce ? 0 : i * 0.06)}>
                <div className={s.nowTop}>
                  <span className={s.nowIcon} aria-hidden="true">
                    <Icon size={18} strokeWidth={1.8} />
                  </span>
                  <span className={s.nowLabel}>
                    <span className={s.nowDot} aria-hidden="true" />
                    {t(it.label)}
                  </span>
                </div>
                <h3 className={s.nowTitle}>{t(it.title)}</h3>
                <p className={s.nowText}>{t(it.text)}</p>
                {links && (
                  <ul className={s.nowLinks}>
                    {links.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noopener noreferrer">
                          {l.label} <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.li>
            );
          })}
        </ul>
      </section>

      <motion.section className={s.hello} aria-labelledby="hello-title" {...rise()}>
        <h2 id="hello-title" className={s.h2}>
          {t('Say hi')}
        </h2>
        <p className={s.helloText}>
          {t("Peers, founders, recruiters. If you want to collaborate, talk about a case or just compare ramen spots, I'm in.")}
        </p>
        <div className={s.helloLinks}>
          {email && (
            <a className={s.primary} href={`mailto:${email}`}>
              <Mail size={18} aria-hidden="true" /> {t('Email me')}
            </a>
          )}
          {linkedin && (
            <a className={s.pill} href={linkedin.href} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </motion.section>
    </article>
  );
}
