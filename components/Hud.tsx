'use client';

import Logo from './Logo';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './AppProvider';
import { goTo } from '@/lib/nav';
import { MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon, TerminalIcon } from './icons';
import { site } from '@/content/site';
import { useLang } from '@/lib/i18n';
import { ChartCandlestick, Ellipsis, Languages } from 'lucide-react';
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator } from './liquid-glass/glass-button-group';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from './liquid-glass/glass-dropdown-menu';
import s from './Hud.module.css';

/** Top bar: your name on the left, sound, theme and the terminal on the right. */
export default function Hud() {
  const { theme, toggleTheme, soundOn, toggleSound, setTerminalOpen, setGameOpen } = useApp();
  const { t, lang, setLang } = useLang();
  const onHome = usePathname() === '/';
  const [scrolled, setScrolled] = useState(false);
  // On small screens the header tucks away while you scroll down and comes back the moment you scroll up.
  const [tucked, setTucked] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const dy = y - lastY;
      if (Math.abs(dy) < 6) return;
      const focusInside = headerRef.current?.contains(document.activeElement);
      setTucked(y > 160 && dy > 0 && !focusInside);
      lastY = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className={`${s.hud} ${scrolled ? s.scrolled : ''}`}
      data-tucked={tucked}
      data-over-photo={onHome || undefined}
      onFocus={() => setTucked(false)}
    >
      <div className={s.inner}>
        <Link
          href="/"
          className={s.logo}
          onClick={(e) => {
            if (!onHome) return;
            e.preventDefault();
            goTo('top');
          }}
          aria-label={t(onHome ? 'Back to top' : 'Home')}
        >
          <Logo className={s.brandMark} />
          <span className={s.sym}>{site.name}</span>
        </Link>

        <div className={s.tools}>
          <GlassDropdownMenu>
            <GlassButtonGroup aria-label={t('Site controls')} size="md">
              <GlassButtonGroupItem
                onClick={toggleSound}
                aria-pressed={soundOn}
                reveal={t(soundOn ? 'Sound on' : 'Sound off')}
              >
                {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
              </GlassButtonGroupItem>
              <GlassButtonGroupItem
                onClick={toggleTheme}
                reveal={t(theme === 'dark' ? 'Light theme' : 'Dark theme')}
              >
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassDropdownMenuTrigger asChild>
                <GlassButtonGroupItem aria-label={t('More')} className="px-0">
                  <Ellipsis size={18} aria-hidden="true" />
                </GlassButtonGroupItem>
              </GlassDropdownMenuTrigger>
            </GlassButtonGroup>
            <GlassDropdownMenuContent align="end">
              <GlassDropdownMenuItem onSelect={() => setTerminalOpen(true)}>
                <TerminalIcon /> {t('Open terminal')}
              </GlassDropdownMenuItem>
              <GlassDropdownMenuItem onSelect={() => setGameOpen(true)}>
                <ChartCandlestick size={16} aria-hidden="true" /> {t('Play the trading game')}
              </GlassDropdownMenuItem>
              <GlassDropdownMenuSeparator />
              <GlassDropdownMenuItem onSelect={() => setLang(lang === 'ja' ? 'en' : 'ja')}>
                <Languages size={16} aria-hidden="true" /> {lang === 'ja' ? 'English' : '日本語'}
              </GlassDropdownMenuItem>
            </GlassDropdownMenuContent>
          </GlassDropdownMenu>
        </div>
      </div>
    </header>
  );
}
