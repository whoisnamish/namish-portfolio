'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { BriefcaseBusiness, House, LayoutGrid, PenLine, UserRound, type LucideIcon } from 'lucide-react';
import { goTo, PAGES } from '@/lib/nav';
import { useMediaQuery } from '@/lib/hooks';
import { useLang } from '@/lib/i18n';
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

const BASE = 44;
const PEAK = 62;

function DockIcon({
  item,
  active,
  mouseX,
  magnify,
}: {
  item: Item;
  active: boolean;
  mouseX: MotionValue<number>;
  magnify: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  // Icons swell as the pointer gets close, like the macOS Dock.
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - (r.left + r.width / 2) : Infinity;
  });
  const target = useTransform(distance, [-130, 0, 130], [BASE, PEAK, BASE], { clamp: true });
  const size = useSpring(target, { stiffness: 380, damping: 30, mass: 0.4 });
  const Icon = item.icon;
  const { t } = useLang();

  return (
    <Link
      ref={ref}
      href={item.href}
      className={s.item}
      aria-current={active ? 'page' : undefined}
      onClick={(e) => {
        // already on the home page: just glide down to the section
        if (item.section && goTo(item.section)) e.preventDefault();
      }}
    >
      <motion.span className={s.tile} style={magnify ? { width: size, height: size } : undefined}>
        <Icon className={s.icon} aria-hidden="true" strokeWidth={1.75} />
      </motion.span>
      <span className={s.label}>{t(item.label)}</span>
    </Link>
  );
}

/** A small glass dock floating at the bottom of every page, one icon per page. */
export default function Dock({ hasWriting = false }: { hasWriting?: boolean }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const mouseX = useMotionValue(Infinity);
  const magnify = fine && !reduce;
  const { t } = useLang();

  const isActive = (item: Item) =>
    item.section
      ? pathname.startsWith('/projects')
      : item.href === '/'
        ? pathname === '/'
        : pathname.startsWith(item.href.replace(/\/$/, ''));

  return (
    <nav className={s.wrap} aria-label={t('Pages')}>
      <motion.ul
        className={s.dock}
        onPointerMove={(e) => magnify && mouseX.set(e.clientX)}
        onPointerLeave={() => mouseX.set(Infinity)}
      >
        {ITEMS.filter((item) => hasWriting || item.href !== PAGES.writing).map((item) => (
          <li key={item.label}>
            <DockIcon item={item} active={isActive(item)} mouseX={mouseX} magnify={magnify} />
          </li>
        ))}
      </motion.ul>
    </nav>
  );
}
