import s from './SectionHeader.module.css';

interface Props {
  /** Kept so existing callers still compile. No longer shown: headings stand on their own. */
  sector?: string;
  kicker?: string;
  title: React.ReactNode;
  id: string;
  aside?: React.ReactNode;
}

export default function SectionHeader({ title, id, aside }: Props) {
  return (
    <div className={s.head} data-reveal>
      <div className={s.row}>
        <h2 id={id} className={s.title}>
          {title}
        </h2>
        {aside && <div className={s.aside}>{aside}</div>}
      </div>
    </div>
  );
}
