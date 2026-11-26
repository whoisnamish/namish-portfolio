'use client';

import { useEffect, useState } from 'react';
import { about } from '@/content/about';
import { site } from '@/content/site';
import { projects } from '@/content/projects';
import { corners } from '@/lib/track';
import { KEYS, load } from '@/lib/storage';
import AsciiTicker from '../../AsciiTicker';
import s from './AboutScene.module.css';

const FIELDS = ['Finance', 'Consulting', 'Data', 'Strategy'];

/** About as a driver's racing licence, with the notes and season stats beside it. */
export default function AboutScene() {
  const [best, setBest] = useState<string | null>(null);
  useEffect(() => setBest(load(KEYS.reaction)), []);
  const raced = corners().filter((c) => c.state !== 'upcoming').length;

  const rows: [string, string][] = [
    ['Name', site.name],
    ['Nationality', site.origin],
    ['Base', site.location],
    ['Team', 'NUCB'],
    ['Class', 'Global BBA · Finance'],
    ['Issued', '2026'],
  ];

  return (
    <div className={s.scene}>
      <div className={s.ascii} aria-hidden="true">
        <AsciiTicker className={s.canvas} />
      </div>

      <article className={s.licence} aria-label="Driver licence">
        <header className={s.lHead}>
          <span className={s.issuer}>Pit wall licence</span>
          <span className={s.no}>No. 01</span>
        </header>
        <div className={s.lBody}>
          <div className={s.portrait} aria-hidden="true">
            <span>NO</span>
          </div>
          <dl className={s.fields}>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={s.lines}>
          <span className={s.k}>Cleared for</span>
          <ul className={s.tags}>
            {FIELDS.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <p className={s.mrz} aria-hidden="true">
          P&lt;IND&lt;OBEROI&lt;&lt;NAMISH&lt;&lt;&lt;&lt;&lt;&lt;NUCB&lt;FIN&lt;2026&lt;&lt;&lt;
        </p>
      </article>

      <div className={s.notes}>
        <h3 className={s.title}>{about.title}</h3>
        {about.paragraphs.map((p, i) => (
          <p key={i} className={s.text}>
            {p}
          </p>
        ))}

        <dl className={s.stats}>
          <div>
            <dt>Corners raced</dt>
            <dd>{raced}</dd>
          </div>
          <div>
            <dt>Cards in binder</dt>
            <dd>{projects.length}</dd>
          </div>
          <div>
            <dt>Your best launch</dt>
            <dd>{best ? `${best}ms` : '--'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
