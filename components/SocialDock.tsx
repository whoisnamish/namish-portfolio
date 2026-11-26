'use client';

import { site } from '@/content/site';
import { useLang } from '@/lib/i18n';
import { GitHubIcon, LinkedInIcon, LinktreeIcon, MailIcon } from './icons';
import s from './SocialDock.module.css';

const SIZE = 34;
const ICONS: Record<string, () => React.ReactElement> = {
  LinkedIn: () => <LinkedInIcon size={SIZE} />,
  GitHub: () => <GitHubIcon size={SIZE} />,
  Linktree: () => <LinktreeIcon size={SIZE} />,
};

/** A row of big social icons between the hero and About, spread left to right. */
export default function SocialDock() {
  const { t } = useLang();
  const { email, socials } = site.contact;
  const hasEmail = !!email && !email.endsWith('@example.com');
  const items = [
    ...socials.map((so) => ({ label: so.label, href: so.href, icon: ICONS[so.label] ?? (() => <MailIcon size={SIZE} />) })),
    { label: 'Email', href: hasEmail ? `mailto:${email}` : '', icon: () => <MailIcon size={SIZE} /> },
  ];

  return (
    <nav id="socials" className={s.wrap} aria-label={t('Find me elsewhere')}>
      <ul className={s.row} data-reveal>
        {items.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            {href ? (
              <a
                className={s.item}
                href={href}
                {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              >
                <span className={s.glass}>
                  <Icon />
                </span>
                <span className={s.label}>{t(label)}</span>
              </a>
            ) : (
              <span className={s.item} data-soon="true">
                <span className={s.glass}>
                  <Icon />
                </span>
                <span className={s.label}>{t(label)}</span>
                <span className="sr-only">{t(', link coming soon')}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
