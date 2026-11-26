import { projects, type Project, type ProjectStatus } from '@/content/projects';
import SectionHeader from './SectionHeader';
import { ArrowUpRight } from './icons';
import s from './Projects.module.css';

/** Each status gets a colour and a race-control / order-book style code. */
const STATUS: Record<ProjectStatus, { tone: string; code: string }> = {
  'in-progress': { tone: 'green', code: 'On track' },
  early: { tone: 'amber', code: 'Formation lap' },
  development: { tone: 'purple', code: 'In the garage' },
  proposal: { tone: 'amber', code: 'Order pending' },
  ongoing: { tone: 'green', code: 'Live' },
  review: { tone: 'blue', code: 'Stewards review' },
};

function Chip({ p }: { p: Project }) {
  return (
    <span className={s.chip}>
      <i aria-hidden="true" />
      {p.statusLabel}
    </span>
  );
}

export default function Projects() {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeader
          sector="S3"
          kicker="Projects + research · open positions"
          id="projects-title"
          title="What I'm building."
          aside="Research, builds and side quests. Some are halfway done, some are just a really good idea right now. Status chips are honest."
        />

        <ul className={s.grid}>
          {featured.map((p, i) => {
            const st = STATUS[p.status];
            return (
              <li
                key={p.id}
                className={s.card}
                data-tone={st.tone}
                data-lead={i === 0}
                data-reveal
                style={{ '--d': `${i * 70}ms` } as React.CSSProperties}
              >
                <div className={s.top}>
                  <span className={s.cat}>{p.category}</span>
                  <Chip p={p} />
                </div>
                <h3 className={s.title}>{p.title}</h3>
                <p className={s.blurb}>{p.blurb}</p>
                <ul className={s.tags} aria-label="Tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                {p.link && (
                  <a className={s.link} href={p.link} target="_blank" rel="noreferrer">
                    Read it <ArrowUpRight />
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        {rest.length > 0 && (
          <div className={s.book} data-reveal>
            <h3 className={s.bookTitle}>Also on the board</h3>
            <ul className={s.rows}>
              {rest.map((p) => {
                const st = STATUS[p.status];
                return (
                  <li key={p.id} className={s.row} data-tone={st.tone}>
                    <div className={s.rowMain}>
                      <p className={s.rowTitle}>
                        {p.link ? (
                          <a href={p.link} target="_blank" rel="noreferrer">
                            {p.title} <ArrowUpRight size={14} />
                          </a>
                        ) : (
                          p.title
                        )}
                      </p>
                      <p className={s.rowBlurb}>{p.blurb}</p>
                    </div>
                    <span className={s.rowCat}>{p.category}</span>
                    <span className={s.rowStatus}>
                      <Chip p={p} />
                      <span className={s.code} aria-hidden="true">
                        {st.code}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
