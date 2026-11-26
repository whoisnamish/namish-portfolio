'use client';

import { useRef } from 'react';
import { about } from '@/content/about';
import { useParallax } from './ui/parallax-scrolling';
import AsciiTicker from './AsciiTicker';
import s from './About.module.css';

export default function About() {
  const ref = useRef<HTMLElement>(null);
  // The ASCII drifts down as the section scrolls past, like the name in the hero.
  useParallax(ref, { start: 'top bottom', end: 'bottom top' });

  return (
    <section ref={ref} id="about" className={s.about} aria-labelledby="about-title">
      <div className={s.ascii} data-parallax-depth={24} aria-hidden="true">
        <AsciiTicker className={s.canvas} />
      </div>

      <div className={s.copy}>
        <h2 id="about-title" className={s.title} data-reveal>
          {about.title}
        </h2>
        {about.paragraphs.map((p, i) => (
          <p key={i} className={s.text} data-reveal style={{ '--d': `${80 + i * 70}ms` } as React.CSSProperties}>
            {p}
          </p>
        ))}
      </div>
    </section>
  );
}
