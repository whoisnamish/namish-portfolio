'use client';

import { useEffect, useRef, useState } from 'react';
import { useApp } from './AppProvider';
import { PANELS, goTo, openPanel, usePanel, type PanelId } from '@/lib/nav';
import { MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon, TerminalIcon } from './icons';
import { site } from '@/content/site';
import s from './Hud.module.css';

function fmtLap(ms: number): string {
  const m = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

/**
 * Top bar styled like a pit wall timing screen.
 * Sections are "sectors": purple = where you are now, green = already visited.
 */
export default function Hud() {
  const { entered, theme, toggleTheme, soundOn, toggleSound, setTerminalOpen, sfx } = useApp();
  const current = usePanel();
  const [visited, setVisited] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    if (current) setVisited((v) => (v.has(current) ? v : new Set(v).add(current)));
  }, [current]);
  const [scrolled, setScrolled] = useState(false);
  // On small screens the header tucks away while you scroll down and comes back the moment you scroll up.
  const [tucked, setTucked] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const lapRef = useRef<HTMLSpanElement>(null);

  // Lap timer: time on site, once a second. Writes straight to the DOM, no re-renders.
  useEffect(() => {
    if (!entered) return;
    const start = performance.now();
    const id = window.setInterval(() => {
      if (lapRef.current) lapRef.current.textContent = fmtLap(performance.now() - start);
    }, 1000);
    return () => window.clearInterval(id);
  }, [entered]);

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

  const nav = (id: PanelId) => (e: React.MouseEvent) => {
    e.preventDefault();
    sfx('shift');
    openPanel(id);
  };
  const toTop = (e: React.MouseEvent) => {
    e.preventDefault();
    goTo('top');
  };
  const change = ((site.stock.start - site.stock.open) / site.stock.open) * 100;
  const sym = '$' + site.ticker;

  return (
    <header
      ref={headerRef}
      className={`${s.hud} ${scrolled ? s.scrolled : ''}`}
      data-tucked={tucked}
      onFocus={() => setTucked(false)}
    >
      <div className={s.inner}>
        <a href="#top" className={s.logo} onClick={toTop} aria-label="Back to top">
          <span className={s.sym}>{site.name}</span>
        </a>

        <nav aria-label="Sections" className={s.nav}>
          <ol>
            {PANELS.map((x) => {
              const state = current === x.id ? 'current' : visited.has(x.id) ? 'visited' : 'idle';
              return (
                <li key={x.id}>
                  <a
                    href={`#${x.id}`}
                    onClick={nav(x.id)}
                    data-state={state}
                    aria-current={current === x.id ? 'true' : undefined}
                  >
                    <span className={s.sector}>{x.sector}</span>
                    <span className={s.label}>{x.label}</span>
                    <span className={s.bar} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className={s.tools}>
          <span className={s.tick} title="Purely for fun">
            <b>{sym}</b>
            <span>{site.stock.start.toFixed(2)}</span>
            <span className={s.up}>▲{change.toFixed(2)}%</span>
          </span>
          <span className={s.lap} aria-hidden="true">
            <small>LAP</small>
            <span ref={lapRef}>00:00</span>
          </span>
          <button
            type="button"
            className={s.icon}
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Mute sound effects' : 'Turn on sound effects'}
            title={soundOn ? 'Sound on' : 'Sound off'}
          >
            {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </button>
          <button
            type="button"
            className={s.icon}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Day session' : 'Night race'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            type="button"
            className={`${s.icon} ${s.term}`}
            onClick={() => setTerminalOpen(true)}
            aria-label="Open terminal"
            title="Terminal ( / )"
          >
            <TerminalIcon />
            <kbd aria-hidden="true">/</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
