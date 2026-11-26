'use client';

import { useEffect, useRef, useState } from 'react';
import { site } from '@/content/site';
import { useApp } from './AppProvider';
import SectionHeader from './SectionHeader';
import { ArrowUpRight, CheckIcon, CopyIcon, MailIcon } from './icons';
import s from './Contact.module.css';

type FormState = 'idle' | 'sending' | 'sent' | 'error';

export default function Contact() {
  const { sfx } = useApp();
  const { email, formspreeId, socials } = site.contact;
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const [form, setForm] = useState<FormState>('idle');
  const copyTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const mailTo = `mailto:${email}?subject=${encodeURIComponent('Hello from your site')}`;
  const mailPosition = `mailto:${email}?subject=${encodeURIComponent('Opening a position in $NAMISH')}&body=${encodeURIComponent(
    'Hi Namish,\n\nI would like to open a position. Here is the thesis:\n\n',
  )}`;

  const onCopy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      // Older browsers and some embedded views block the async clipboard. Fall back to a hidden textarea.
      try {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch {
        ok = false;
      }
    }
    setCopied(ok ? 'ok' : 'fail');
    if (ok) sfx('blip');
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied('idle'), 2200);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const el = e.currentTarget;
    setForm('sending');
    try {
      const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: 'POST',
        body: new FormData(el),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('failed');
      setForm('sent');
      sfx('cash');
      el.reset();
    } catch {
      setForm('error');
      sfx('error');
    }
  };

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <SectionHeader
          sector="S5"
          kicker="Contact · pit wall"
          id="contact-title"
          title="Get in touch."
          aside="Peers, founders, creatives, recruiters with taste. If you want to collab, chat F1 or argue about a case, I'm in."
        />

        <div className={s.grid}>
          <div className={s.console} data-reveal>
            <p className={s.label}>Primary channel</p>
            <a className={s.email} href={`mailto:${email}`}>
              {email}
            </a>

            <div className={s.actions}>
              <a className="btn btn-primary" href={mailTo} onClick={() => sfx('radio')}>
                <MailIcon /> Email me
              </a>
              <button type="button" className={`btn ${s.copy}`} onClick={onCopy} data-state={copied}>
                <span className={s.copyIcon} aria-hidden="true">
                  {copied === 'ok' ? <CheckIcon /> : <CopyIcon />}
                </span>
                {copied === 'ok' ? 'Copied' : copied === 'fail' ? 'Copy failed, select it above' : 'Copy address'}
              </button>
            </div>
            <p className="sr-only" aria-live="polite">
              {copied === 'ok' ? 'Email address copied to clipboard.' : ''}
            </p>

            <p className={s.position}>
              Feeling bullish?{' '}
              <a href={mailPosition} onClick={() => sfx('cash')}>
                Open a position in ${site.ticker}
              </a>
            </p>

            {formspreeId && (
              <form className={s.form} onSubmit={onSubmit}>
                <div className={s.row2}>
                  <label>
                    <span>Name</span>
                    <input name="name" required autoComplete="name" />
                  </label>
                  <label>
                    <span>Email</span>
                    <input name="email" type="email" required autoComplete="email" />
                  </label>
                </div>
                <label>
                  <span>Message</span>
                  <textarea name="message" rows={4} required />
                </label>
                <button className="btn" type="submit" disabled={form === 'sending'}>
                  {form === 'sending' ? 'Transmitting...' : 'Send transmission'}
                </button>
                <p className={s.formStatus} aria-live="polite">
                  {form === 'sent' && 'Order filled. Message received.'}
                  {form === 'error' && 'Signal lost. Try the email link instead.'}
                </p>
              </form>
            )}
          </div>

          <ul className={s.socials}>
            {socials.map((so, i) => (
              <li key={so.label} data-reveal style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
                {so.href ? (
                  <a href={so.href} target="_blank" rel="noreferrer" className={s.social} onClick={() => sfx('click')}>
                    <span className={s.sLabel}>{so.label}</span>
                    <span className={s.sHandle}>{so.handle}</span>
                    <ArrowUpRight />
                  </a>
                ) : (
                  <span className={`${s.social} ${s.soon}`} aria-disabled="true">
                    <span className={s.sLabel}>{so.label}</span>
                    <span className={s.sHandle}>Link coming soon</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
