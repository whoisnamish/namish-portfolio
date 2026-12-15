'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BriefcaseBusiness, House, LayoutGrid, PenLine, UserRound, type LucideIcon } from 'lucide-react';
import { goTo, PAGES } from '@/lib/nav';
import { useLang } from '@/lib/i18n';
import { GlassButtonGroup, GlassButtonGroupItem } from './liquid-glass/glass-button-group';
import s from './Dock.module.css';

interface Item {
  label: string;
  href: string;
  icon: LucideIcon;
  /** A section of the home page instead of a page of its own. */
  section?: 'cards';
}

// Add a page here and it shows up in the dock.
const ITEMS: Item[] = [
  { label: 'Home', href: PAGES.home, icon: House },
  { label: 'Projects', href: '/#cards', icon: LayoutGrid, section: 'cards' },
  { label: 'Experience', href: PAGES.experience, icon: BriefcaseBusiness },
  { label: 'About', href: PAGES.about, icon: UserRound },
  { label: 'Writing', href: PAGES.writing, icon: PenLine },
];

/** A glass dock floating at the bottom of every page, one icon per page. */
export default function Dock({ hasWriting = false }: { hasWriting?: boolean }) {
  const pathname = usePathname();
  const { t } = useLang();

  const isActive = (item: Item) =>
    item.section
      ? pathname.startsWith('/projects')
      : item.href === '/'
        ? pathname === '/'
        : pathname.startsWith(item.href.replace(/\/$/, ''));

  return (
    <nav className={s.wrap} aria-label={t('Pages')}>
      <GlassButtonGroup aria-label={t('Pages')} size="lg">
        {ITEMS.filter((item) => hasWriting || item.href !== PAGES.writing).map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <GlassButtonGroupItem key={item.label} asChild className={`px-0 [&_svg]:size-5 ${s.item}`}>
              <Link
                href={item.href}
                aria-label={t(item.label)}
                title={t(item.label)}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => {
                  if (item.section && goTo(item.section)) e.preventDefault();
                }}
              >
                <Icon aria-hidden="true" strokeWidth={1.9} />
              </Link>
            </GlassButtonGroupItem>
          );
        })}
      </GlassButtonGroup>
    </nav>
  );
}
