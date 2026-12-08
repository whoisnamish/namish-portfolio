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
import s from './Hud.module.css';

/** Top bar: your name on the left, sound, theme and the terminal on the right. */
export default function Hud() {
  const { theme, toggleTheme, soundOn, toggleSound, setTerminalOpen } = useApp();
  const { t } = useLang();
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
          <button
            type="button"
            className={s.icon}
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={t(soundOn ? 'Mute sound effects' : 'Turn on sound effects')}
            title={t(soundOn ? 'Sound on' : 'Sound off')}
          >
            {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </button>
          <button
            type="button"
            className={s.icon}
            onClick={toggleTheme}
            aria-label={t(theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')}
            title={t(theme === 'dark' ? 'Light theme' : 'Dark theme')}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            type="button"
            className={`${s.icon} ${s.term}`}
            onClick={() => setTerminalOpen(true)}
            aria-label={t('Open terminal')}
            title={t('Terminal ( / )')}
          >
            <TerminalIcon />
            <kbd aria-hidden="true">/</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
