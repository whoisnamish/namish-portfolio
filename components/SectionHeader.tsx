import s from './SectionHeader.module.css';

interface Props {
  sector: string;
  kicker: string;
  title: React.ReactNode;
  id: string;
  aside?: React.ReactNode;
}

export default function SectionHeader({ sector, kicker, title, id, aside }: Props) {
  return (
    <div className={s.head} data-reveal>
      <p className={s.kicker}>
        <span className={s.sector}>{sector}</span>
        <span className={s.rule} aria-hidden="true" />
        {kicker}
      </p>
      <div className={s.row}>
        <h2 id={id} className={s.title}>
          {title}
        </h2>
        {aside && <div className={s.aside}>{aside}</div>}
      </div>
    </div>
  );
}
