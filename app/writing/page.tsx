import type { Metadata } from 'next';
import Link from 'next/link';
import { getPosts } from '@/lib/posts';
import { LocalDate, T } from '@/lib/i18n';
import WritingTitle from '@/components/writing/WritingTitle';
import s from '@/components/writing/Writing.module.css';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Short posts by Namish Oberoi on money, markets and case competitions.',
};

export default function Page() {
  const posts = getPosts();
  return (
    <article className={s.page}>
      <header className={s.head}>
        <h1 className={s.title}>
          <WritingTitle />
        </h1>
        <p className={s.lede}>
          <T>Short notes on money, markets and what I learn from cases.</T>
        </p>
      </header>

      {posts.length === 0 ? (
        <p className={s.empty}>
          <T>The first post is on its way.</T>
        </p>
      ) : (
        <ol className={s.list}>
          {posts.map((p) => (
            <li key={p.slug}>
              <Link className={s.item} href={`/writing/${p.slug}/`}>
                <span className={s.meta}>
                  <LocalDate iso={p.date} /> · <T vars={{ n: p.minutes }}>{'{n} min read'}</T>
                </span>
                <span className={s.itemTitle}>{p.title}</span>
                {p.summary && <span className={s.summary}>{p.summary}</span>}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
