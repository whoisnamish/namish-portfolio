'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Radio } from 'lucide-react';
import { site } from '@/content/site';
import { useApp } from '../../AppProvider';
import { GitHubIcon, LinkedInIcon, LinktreeIcon, MailIcon } from '../../icons';
import s from './ContactScene.module.css';

type FormState = 'idle' | 'sending' | 'sent' | 'error';

const ICONS: Record<string, () => React.ReactElement> = {
  LinkedIn: () => <LinkedInIcon size={22} />,
  GitHub: () => <GitHubIcon size={22} />,
  Linktree: () => <LinktreeIcon size={22} />,
};

/** Contact as a radio console: pick a channel, or key the mic and send an email. */
export default function ContactScene() {
  const { sfx } = useApp();
  const { email, formspreeId, socials } = site.contact;
  const hasEmail = !!email && !email.endsWith('@example.com');
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const [form, setForm] = useState<FormState>('idle');
  const copyTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const mailTo = `mailto:${email}?subject=${encodeURIComponent('Hello from your site')}`;

  const onCopy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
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
      sfx('radio');
      el.reset();
    } catch {
      setForm('error');
      sfx('error');
    }
  };

  const channels = [
    { label: 'Email', href: hasEmail ? mailTo : '', handle: hasEmail ? email : 'Address coming soon', icon: () => <MailIcon size={22} /> },
    ...socials.map((so) => ({
      label: so.label,
      href: so.href,
      handle: so.href ? so.handle : 'Link coming soon',
      icon: ICONS[so.label] ?? (() => <MailIcon size={22} />),
    })),
  ];

  return (
    <div className={s.scene}>
      <section className={s.desk} aria-labelledby="contact-lead">
        <p className={s.k}>
          <span className={s.dot} aria-hidden="true" /> Pit wall listening
        </p>
        <h3 id="contact-lead" className={s.lead}>
          Radio in.
        </h3>
        <p className={s.sub}>
          Peers, founders, creatives, recruiters with taste. If you want to collab, chat F1 or argue about a case, key the
          mic.
        </p>

        <div className={s.ptt}>
          {hasEmail ? (
            <a className={s.talk} href={mailTo} onClick={() => sfx('radio')}>
              <Radio size={20} aria-hidden="true" />
              Transmit
            </a>
          ) : (
            <span className={s.talk} aria-disabled="true">
              <Radio size={20} aria-hidden="true" />
              Transmit soon
            </span>
          )}
          {hasEmail && (
            <button type="button" className={s.copy} onClick={onCopy} data-state={copied}>
              {copied === 'ok' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied === 'ok' ? 'Copied' : copied === 'fail' ? 'Copy failed' : 'Copy address'}
            </button>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {copied === 'ok' ? 'Email address copied to clipboard.' : ''}
        </p>

        {formspreeId && (
          <form className={s.form} onSubmit={onSubmit}>
            <label>
              <span>Callsign</span>
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              <span>Return channel (email)</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              <span>Message</span>
              <textarea name="message" rows={4} required />
            </label>
            <button className={s.copy} type="submit" disabled={form === 'sending'}>
              {form === 'sending' ? 'Transmitting' : 'Send transmission'}
            </button>
            <p className={s.status} aria-live="polite">
              {form === 'sent' && 'Copy. Message received.'}
              {form === 'error' && 'Signal lost. Try the email channel instead.'}
            </p>
          </form>
        )}
      </section>

      <section className={s.channels} aria-label="Channels">
        {channels.map((c, i) => {
          const body = (
            <>
              <span className={s.ch}>CH {String(i + 1).padStart(2, '0')}</span>
              <span className={s.icon}>
                <c.icon />
              </span>
              <span className={s.name}>
                {c.label}
                <small>{c.handle}</small>
              </span>
              <span className={s.state}>{c.href ? 'Open' : 'Soon'}</span>
              {c.href && <ArrowUpRight size={18} aria-hidden="true" className={s.arrow} />}
            </>
          );
          return c.href ? (
            <a
              key={c.label}
              className={s.chan}
              href={c.href}
              onClick={() => sfx('click')}
              {...(c.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
            >
              {body}
            </a>
          ) : (
            <span key={c.label} className={s.chan} data-soon="true">
              {body}
            </span>
          );
        })}
      </section>
    </div>
  );
}
