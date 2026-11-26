'use client';

import { about } from '@/content/about';
import { useCountUp, useInView } from '@/lib/hooks';
import SectionHeader from './SectionHeader';
import Avatar from './Avatar';
import s from './About.module.css';

function Stat({ value, suffix, label, run }: { value: number; suffix: string; label: string; run: boolean }) {
  const n = useCountUp(value, run, 1200);
  return (
    <div className={s.stat}>
      <dt className={s.statLabel}>{label}</dt>
      <dd className={s.statNum} aria-label={`${value}${suffix}`}>
        {n}
        {suffix}
      </dd>
    </div>
  );
}

export default function About() {
  const { ref, inView } = useInView<HTMLDListElement>();

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <SectionHeader sector="S1" kicker="About · driver profile" id="about-title" title={about.headline} />

        <div className={s.grid}>
          <div className={s.media} data-reveal>
            <div className={s.frame}>
              <Avatar className={s.avatar} />
              <span className={s.corner} aria-hidden="true">
                CAM 01 · ONBOARD
              </span>
            </div>
            <dl className={s.spec}>
              {about.spec.map((r) => (
                <div key={r.k}>
                  <dt>{r.k}</dt>
                  <dd>{r.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={s.copy}>
            {about.paragraphs.map((p, i) => (
              <p key={i} data-reveal style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
                {p}
              </p>
            ))}
            <div className={s.next} data-reveal>
              <p className={s.nextLabel}>{about.heading_next}</p>
              <p className={s.nextText}>{about.next}</p>
            </div>

            <dl className={s.stats} ref={ref}>
              {about.stats.map((st) => (
                <Stat key={st.label} {...st} run={inView} />
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
