'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Copy, FlaskConical, GraduationCap, Hammer, Mail } from 'lucide-react';
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button';
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator } from '@/components/liquid-glass/glass-button-group';
import { GlassCard } from '@/components/liquid-glass/glass-card';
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
/** Copies text, with the old selection trick for browsers that refuse the clipboard API. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('copy failed');
  }
}

export default function AboutPage() {
  const reduce = useReducedMotion();
  const { lang, t } = useLang();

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

        <motion.div className={s.photo} {...rise(0.1)}>
          <img
            className={s.back}
            src={`${basePath}/hero/summit.webp`}
            alt=""
          />
          <img
            className={s.front}
            src={`${basePath}/hero/summit-person.png`}
            alt={t('Namish standing on a mountain summit in a down jacket and ski goggles')}
          />
        </motion.div>
      </div>

      <motion.dl className={s.facts} {...rise()}>
        {FACTS.map((f) => (
          <GlassCard key={f.label} className={`${s.fact} rounded-[18px]`}>
            <dt>{t(f.label)}</dt>
            <dd>{t(f.value)}</dd>
          </GlassCard>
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
          <GlassButtonGroup aria-label={t('More about me')} size="lg">
            <GlassButtonGroupItem asChild>
              <Link href={PAGES.experience}>
                {t('My experience')} <ArrowRight aria-hidden="true" />
              </Link>
            </GlassButtonGroupItem>
            <GlassButtonGroupSeparator />
            <GlassButtonGroupItem asChild>
              <Link href={PAGES.projects}>
                {t('My projects')} <ArrowRight aria-hidden="true" />
              </Link>
            </GlassButtonGroupItem>
          </GlassButtonGroup>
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
              <motion.li key={it.label} className={s.nowItem} {...rise(reduce ? 0 : i * 0.06)}>
                <GlassCard className={`${s.nowCard} rounded-[22px]`}>
                <div className={s.nowTop}>
                  <span className={s.nowIcon} aria-hidden="true">
                    <Icon size={18} strokeWidth={1.8} />
                  </span>
                  <span className={s.nowLabel}>
                                        {t(it.label)}
                  </span>
                </div>
                <h3 className={s.nowTitle}>{t(it.title)}</h3>
                <p className={s.nowText}>{t(it.text)}</p>
                {links && (
                  <GlassButtonGroup className={s.nowLinks} aria-label={t('Live products')} size="sm">
                    {links.map((l) => (
                      <GlassButtonGroupItem key={l.href} asChild>
                        <a href={l.href} target="_blank" rel="noopener noreferrer">
                          {l.label} <ArrowUpRight aria-hidden="true" />
                        </a>
                      </GlassButtonGroupItem>
                    ))}
                  </GlassButtonGroup>
                )}
                </GlassCard>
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
          {t("Peers, founders, recruiters. If you want to collaborate, or talk about a case, I'm in.")}
        </p>
        <div className={s.helloLinks}>
          <GlassButtonGroup aria-label={t('Contact')} size="lg">
            {email && (
              <GlassButtonGroup className="bg-[var(--accent)] text-[var(--on-accent)]">
                <GlassButtonGroupItem asChild>
                  <a href={`mailto:${email}`}>
                    <Mail aria-hidden="true" /> {t('Email me')}
                  </a>
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            )}
            {linkedin && (
              <GlassButtonGroup>
                <GlassButtonGroupItem asChild>
                  <a href={linkedin.href} target="_blank" rel="noopener noreferrer">
                    LinkedIn <ArrowUpRight aria-hidden="true" />
                  </a>
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            )}
          </GlassButtonGroup>
          {email && (
            <GlassActionButton
              material="tinted"
              className="bg-white !text-neutral-900"
              size="lg"
              icon={<Copy aria-hidden="true" />}
              pendingLabel={t('Copying')}
              successLabel={t('Copied')}
              errorLabel={t('Could not copy. Press to try again')}
              resetAfter={2400}
              onAction={() => copyText(email)}
            >
              {t('Copy my email')}
            </GlassActionButton>
          )}
        </div>
      </motion.section>
    </article>
  );
}
