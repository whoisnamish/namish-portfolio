// A small Markdown renderer for posts. It builds React elements directly (no raw HTML),
// so nothing in a post can inject scripts. Supports:
//   ## and ### headings, paragraphs, - and 1. lists, > quotes, --- dividers,
//   **bold**, *italic*, `code` and [links](https://...).

import type { ReactNode } from 'react';

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function inline(text: string, key: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    const k = `${key}-${i}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={k}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={k}>{part.slice(1, -1)}</code>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={k}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const href = link[2];
      // only web, mail and on-site links
      if (!/^(https?:|mailto:|\/|#)/.test(href)) return link[1];
      const external = /^https?:/.test(href);
      return (
        <a key={k} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {link[1]}
        </a>
      );
    }
    return part;
  });
}

export default function Markdown({ source }: { source: string }) {
  const blocks = source.split(/\r?\n\s*\r?\n/);
  const out: ReactNode[] = [];

  blocks.forEach((block, b) => {
    const lines = block.split(/\r?\n/).filter((l) => l.trim() !== '');
    if (!lines.length) return;
    const first = lines[0];
    const key = `b${b}`;

    if (/^---+$/.test(first.trim())) {
      out.push(<hr key={key} />);
    } else if (first.startsWith('### ')) {
      out.push(<h3 key={key}>{inline(first.slice(4), key)}</h3>);
    } else if (first.startsWith('## ')) {
      out.push(<h2 key={key}>{inline(first.slice(3), key)}</h2>);
    } else if (lines.every((l) => /^\s*[-*] /.test(l))) {
      out.push(
        <ul key={key}>
          {lines.map((l, i) => (
            <li key={i}>{inline(l.replace(/^\s*[-*] /, ''), `${key}-${i}`)}</li>
          ))}
        </ul>,
      );
    } else if (lines.every((l) => /^\s*\d+[.)] /.test(l))) {
      out.push(
        <ol key={key}>
          {lines.map((l, i) => (
            <li key={i}>{inline(l.replace(/^\s*\d+[.)] /, ''), `${key}-${i}`)}</li>
          ))}
        </ol>,
      );
    } else if (lines.every((l) => l.startsWith('>'))) {
      out.push(
        <blockquote key={key}>
          <p>{inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '), key)}</p>
        </blockquote>,
      );
    } else {
      out.push(<p key={key}>{inline(lines.join(' '), key)}</p>);
    }
  });

  return <>{out}</>;
}
