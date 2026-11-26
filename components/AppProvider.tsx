'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { KEYS, load, save } from '@/lib/storage';
import { playSound, type SoundName } from '@/lib/sound';

export type Theme = 'light' | 'dark';

interface AppState {
  theme: Theme;
  toggleTheme: () => void;
  soundOn: boolean;
  toggleSound: () => void;
  sfx: (name: SoundName) => void;
  terminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
  gameOpen: boolean;
  setGameOpen: (open: boolean) => void;
  drs: boolean;
  setDrs: (on: boolean) => void;
  /** False while the start-lights loader is on screen. */
  entered: boolean;
  enter: () => void;
  loaderRun: number;
  replayLoader: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside <AppProvider>');
  return v;
}

function applyTheme(t: Theme) {
  const root = document.documentElement;
  root.classList.add('theme-anim');
  root.dataset.theme = t;
  window.setTimeout(() => root.classList.toggle('theme-anim', false), 450);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [soundOn, setSoundOn] = useState(false);
  const soundRef = useRef(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [drs, setDrs] = useState(false);
  const [entered, setEntered] = useState(false);
  const [loaderRun, setLoaderRun] = useState(0);

  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    if (t === 'light' || t === 'dark') setTheme(t);
    const s = load(KEYS.sound) === '1';
    soundRef.current = s;
    setSoundOn(s);

    // Follow the system theme until the visitor picks one themselves.
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = (e: MediaQueryListEvent) => {
      if (load(KEYS.theme)) return;
      const next: Theme = e.matches ? 'light' : 'dark';
      applyTheme(next);
      setTheme(next);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const sfx = useCallback((name: SoundName) => {
    if (soundRef.current) playSound(name);
  }, []);

  const toggleTheme = useCallback(() => {
    const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    const next: Theme = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    save(KEYS.theme, next);
    setTheme(next);
    sfx('click');
  }, [sfx]);

  const toggleSound = useCallback(() => {
    const next = !soundRef.current;
    soundRef.current = next;
    setSoundOn(next);
    save(KEYS.sound, next ? '1' : '0');
    if (next) playSound('blip');
  }, []);

  const enter = useCallback(() => setEntered(true), []);
  const replayLoader = useCallback(() => {
    setEntered(false);
    setLoaderRun((n) => n + 1);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      theme,
      toggleTheme,
      soundOn,
      toggleSound,
      sfx,
      terminalOpen,
      setTerminalOpen,
      gameOpen,
      setGameOpen,
      drs,
      setDrs,
      entered,
      enter,
      loaderRun,
      replayLoader,
    }),
    [theme, toggleTheme, soundOn, toggleSound, sfx, terminalOpen, gameOpen, drs, entered, enter, loaderRun, replayLoader],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
