'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { site } from '@/content/site';
import { KEYS, load } from '@/lib/storage';
import { goTo } from '@/lib/nav';
import { showGuide } from '@/lib/guide';
import { useLang } from '@/lib/i18n';
import { useApp } from './AppProvider';
import Logo from './Logo';
import s from './Footer.module.css';

// Once per visit (survives moving between pages, resets on reload).
let pointedAtContact = false;

export default function Footer() {
  const { entered, terminalOpen, setTerminalOpen } = useApp();
  const { lang, setLang, t } = useLang();
  const [best, setBest] = useState<string | null>(null);
  const footerRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLAnchorElement>(null);
  const busy = useRef(false);
  busy.current = !entered || terminalOpen;

  useEffect(() => {
    if (entered) setBest(load(KEYS.reaction));
  }, [entered]);

  // Reaching the bottom of a page after scrolling: the guide points at how to get in touch.
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer || pointedAtContact) return;
    let timer = 0;
    const tryPoint = () => {
      const target = contactRef.current;
      const panelOpen = document.documentElement.classList.contains('panel-open');
      // only after a real scroll, so short pages don't greet people with it on arrival
      if (!target || window.scrollY < 300) return;
      // something else is on screen (a preview closing, the terminal): try again in a moment
      if (busy.current || panelOpen) {
        timer = window.setTimeout(tryPoint, 800);
        return;
      }
      pointedAtContact = true;
      showGuide({ target, text: t('Made it to the end? Say hi here.'), at: [0.5, 0.5] });
      io.disconnect();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        window.clearTimeout(timer);
        if (!e.isIntersecting || pointedAtContact) return;
        timer = window.setTimeout(tryPoint, 700);
      },
      { threshold: 0.6 },
    );
    io.observe(footer);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [t]);

  const { email, socials } = site.contact;
  const hasEmail = !!email && !email.endsWith('@example.com');
  const links = [
    ...socials.filter((so) => so.href).map((so) => ({ label: so.label, href: so.href })),
    ...(hasEmail ? [{ label: 'Email', href: `mailto:${email}` }] : []),
  ];
  const contactLabel = hasEmail ? 'Email' : links[0]?.label;

  return (
    <footer ref={footerRef} className={s.footer}>
      <div className={`container ${s.inner}`}>
        <div className={s.top}>
          <div className={s.who}>
            <p className={s.name}>
              <Logo className={s.mark} />
              {site.name}
            </p>
            <p className={s.line}>{t(site.role)}</p>
          </div>

          <nav className={s.links} aria-label={t('Footer')}>
            {links.map((l) => (
              <a
                key={l.label}
                ref={l.label === contactLabel ? contactRef : undefined}
                href={l.href}
                {...(l.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              >
                {t(l.label)}
              </a>
            ))}
            <button type="button" onClick={() => goTo('top')}>
              {t('Back to top')} <ArrowUp size={15} aria-hidden="true" />
            </button>
          </nav>
        </div>

        <div className={s.bottom}>
          <p>
            © {new Date().getFullYear()} {site.name}. {t('Built in Nagoya, fuelled by ramen.')}
          </p>
          <p className={s.meta}>
            {best && <span>{t('Your best launch: {ms}ms', { ms: best })}</span>}
            <button
              type="button"
              className={s.lang}
              onClick={() => setLang(lang === 'ja' ? 'en' : 'ja')}
              lang={lang === 'ja' ? 'en' : 'ja'}
            >
              {lang === 'ja' ? 'English' : '日本語'}
            </button>
            <button type="button" className={s.term} onClick={() => setTerminalOpen(true)}>
              {lang === 'ja' ? (
                <>
                  <kbd>/</kbd> キーでターミナル
                </>
              ) : (
                <>
                  Press <kbd>/</kbd> for the terminal
                </>
              )}
            </button>
          </p>
        </div>
      </div>
    </footer>
  );
}
