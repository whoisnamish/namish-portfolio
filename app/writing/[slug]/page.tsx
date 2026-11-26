import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getPost, getPosts } from '@/lib/posts';
import { LocalDate, T } from '@/lib/i18n';
import Markdown from '@/components/writing/Markdown';
import s from '@/components/writing/Writing.module.css';

export const dynamicParams = false;

// A static export needs at least one path, so with no posts yet a stand-in path renders the 404 page.
export function generateStaticParams() {
  const posts = getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: 'coming-soon' }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  return p ? { title: p.title, description: p.summary || undefined } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <article className={s.post}>
      <Link className={s.back} href="/writing/">
        <ArrowLeft size={16} aria-hidden="true" /> <T>All writing</T>
      </Link>
      <header className={s.postHead}>
        <p className={s.meta}>
          <time dateTime={post.date}>
            <LocalDate iso={post.date} />
          </time>{' '}
          · <T vars={{ n: post.minutes }}>{'{n} min read'}</T>
        </p>
        <h1 className={s.postTitle}>{post.title}</h1>
        {post.summary && <p className={s.lede}>{post.summary}</p>}
      </header>
      <div className={s.prose}>
        <Markdown source={post.body} />
      </div>
    </article>
  );
}
