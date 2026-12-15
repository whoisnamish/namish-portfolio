'use client';

import { site } from '@/content/site';
import { useLang } from '@/lib/i18n';
import { GitHubIcon, LinkedInIcon, LinktreeIcon, MailIcon } from './icons';
import { GlassButtonGroup, GlassButtonGroupItem } from './liquid-glass/glass-button-group';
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
      <div className={s.row} data-reveal>
        <GlassButtonGroup aria-label={t('Find me elsewhere')} size="lg">
          {items.map(({ label, href, icon: Icon }) =>
            href ? (
              <GlassButtonGroupItem key={label} asChild>
                <a href={href} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                  <Icon /> {t(label)}
                </a>
              </GlassButtonGroupItem>
            ) : (
              <GlassButtonGroupItem key={label} disabled aria-label={`${t(label)}${t(', link coming soon')}`}>
                <Icon /> {t(label)}
              </GlassButtonGroupItem>
            ),
          )}
        </GlassButtonGroup>
      </div>
    </nav>
  );
}
