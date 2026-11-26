import { site } from '@/content/site';
import { GitHubIcon, LinkedInIcon, LinktreeIcon, MailIcon } from './icons';
import s from './SocialDock.module.css';

const ICONS: Record<string, () => React.ReactElement> = {
  LinkedIn: () => <LinkedInIcon />,
  GitHub: () => <GitHubIcon />,
  Linktree: () => <LinktreeIcon />,
};

/** A small floating dock of liquid glass, right under the hero. */
export default function SocialDock() {
  const { email, socials } = site.contact;
  const hasEmail = !!email && !email.endsWith('@example.com');
  const items = [
    ...socials.map((so) => ({ label: so.label, href: so.href, icon: ICONS[so.label] ?? (() => <MailIcon size={20} />) })),
    { label: 'Email', href: hasEmail ? `mailto:${email}` : '', icon: () => <MailIcon size={20} /> },
  ];

  return (
    <nav className={s.wrap} aria-label="Find me elsewhere">
      <ul className={s.dock}>
        {items.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            {href ? (
              <a
                className={s.item}
                href={href}
                aria-label={label}
                {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              >
                <Icon />
                <span className={s.tip} aria-hidden="true">
                  {label}
                </span>
              </a>
            ) : (
              <span className={s.item} data-soon="true" aria-label={`${label}, link coming soon`} role="img">
                <Icon />
                <span className={s.tip} aria-hidden="true">
                  {label} soon
                </span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
