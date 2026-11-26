import type { Metadata } from 'next';
import Link from 'next/link';
import { formatDate, getPosts } from '@/lib/posts';
import SplitTitle from '@/components/ui/SplitTitle';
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
          <SplitTitle text="Writing" />
        </h1>
        <p className={s.lede}>Short notes on money, markets and what I learn from cases.</p>
      </header>

      {posts.length === 0 ? (
        <p className={s.empty}>The first post is on its way.</p>
      ) : (
        <ol className={s.list}>
          {posts.map((p) => (
            <li key={p.slug}>
              <Link className={s.item} href={`/writing/${p.slug}/`}>
                <span className={s.meta}>
                  {formatDate(p.date)} · {p.minutes} min read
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
