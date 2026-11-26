import { now } from '@/content/now';
import SectionHeader from './SectionHeader';
import s from './Now.module.css';

function fmtDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export default function Now() {
  return (
    <section id="now" className="section" aria-labelledby="now-title">
      <div className="container">
        <SectionHeader
          sector="S4"
          kicker="Now · team radio log"
          id="now-title"
          title="Right now."
          aside={
            <>
              What I&apos;m up to at the moment. Last updated{' '}
              <time dateTime={now.updated}>{fmtDate(now.updated)}</time> from {now.location}.
            </>
          }
        />

        <ol className={s.log}>
          {now.items.map((it, i) => (
            <li key={it.label} className={s.row} data-reveal style={{ '--d': `${i * 50}ms` } as React.CSSProperties}>
              <span className={s.lap} aria-hidden="true">
                L{String(i + 1).padStart(2, '0')}
              </span>
              <span className={s.label}>{it.label}</span>
              <span className={s.text}>{it.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
