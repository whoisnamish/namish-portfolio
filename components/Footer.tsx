'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { site } from '@/content/site';
import { KEYS, load } from '@/lib/storage';
import { goTo } from '@/lib/nav';
import { useApp } from './AppProvider';
import s from './Footer.module.css';

export default function Footer() {
  const { entered, setTerminalOpen } = useApp();
  const [best, setBest] = useState<string | null>(null);

  useEffect(() => {
    if (entered) setBest(load(KEYS.reaction));
  }, [entered]);

  const { email, socials } = site.contact;
  const hasEmail = !!email && !email.endsWith('@example.com');
  const links = [
    ...socials.filter((so) => so.href).map((so) => ({ label: so.label, href: so.href })),
    ...(hasEmail ? [{ label: 'Email', href: `mailto:${email}` }] : []),
  ];

  return (
    <footer className={s.footer}>
      <div className={`container ${s.inner}`}>
        <div className={s.top}>
          <div className={s.who}>
            <p className={s.name}>{site.name}</p>
            <p className={s.line}>{site.role}</p>
          </div>

          <nav className={s.links} aria-label="Footer">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                {...(l.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              >
                {l.label}
              </a>
            ))}
            <button type="button" onClick={() => goTo('top')}>
              Back to top <ArrowUp size={15} aria-hidden="true" />
            </button>
          </nav>
        </div>

        <div className={s.bottom}>
          <p>
            © {new Date().getFullYear()} {site.name}. Built in Nagoya, fuelled by ramen.
          </p>
          <p className={s.meta}>
            {best && <span>Your best launch: {best}ms</span>}
            <button type="button" className={s.term} onClick={() => setTerminalOpen(true)}>
              Press <kbd>/</kbd> for the terminal
            </button>
          </p>
        </div>
      </div>
    </footer>
  );
}
