'use client';

import { useEffect, useRef, useState } from 'react';
import { useApp } from './AppProvider';
import { SECTIONS, goTo, type SectionId } from '@/lib/nav';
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
  const [current, setCurrent] = useState<string | null>(null);
  const [visited, setVisited] = useState<Set<string>>(() => new Set());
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

    // The hero ('top') is watched too: while it holds the middle of the screen, no sector is lit.
    const els = ['top', ...SECTIONS.map((x) => x.id)]
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = e.target.id;
          if (id === 'top') {
            setCurrent(null);
            continue;
          }
          setCurrent(id);
          setVisited((v) => (v.has(id) ? v : new Set(v).add(id)));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const nav = (id: SectionId) => (e: React.MouseEvent) => {
    e.preventDefault();
    sfx('shift');
    goTo(id);
  };

  return (
    <header
      ref={headerRef}
      className={`${s.hud} ${scrolled ? s.scrolled : ''}`}
      data-tucked={tucked}
      onFocus={() => setTucked(false)}
    >
      <div className={s.inner}>
        <a href="#top" className={s.logo} onClick={nav('top')} aria-label="Back to top">
          <span className={s.sym}>{site.name}</span>
        </a>

        <nav aria-label="Sections" className={s.nav}>
          <ol>
            {SECTIONS.map((x) => {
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
