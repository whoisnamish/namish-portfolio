'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import { AppProvider, useApp } from './AppProvider';
import Loader from './Loader';
import LogoIntro from './LogoIntro';
import Hud from './Hud';
import Terminal from './Terminal';
import RevealObserver from './RevealObserver';
import Footer from './Footer';
import GuideCursor from './GuideCursor';
import Dock from './Dock';
import NightSky from './NightSky';
import { LangProvider, useLang } from '@/lib/i18n';

// The mini-game is only downloaded when someone actually opens it.
const TradingGame = dynamic(() => import('./game/TradingGame'), { ssr: false });

function Inner({ children, hasWriting }: { children: React.ReactNode; hasWriting: boolean }) {
  const { entered, enter, loaderRun, gameOpen, setGameOpen } = useApp();
  const { t } = useLang();
  const mainRef = useRef<HTMLElement>(null);

  // Make the page inert while the loader covers it (set client-side so no-JS visitors are unaffected).
  useEffect(() => {
    if (mainRef.current) mainRef.current.inert = !entered;
  }, [entered]);

  return (
    <>
      <a href="#main" className="skip-link">
        {t('Skip to content')}
      </a>
      <NightSky />
      {!entered &&
        (loaderRun === 0 ? <LogoIntro onDone={enter} /> : <Loader key={loaderRun} onDone={enter} />)}
      <Hud />
      <main id="main" ref={mainRef} tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <Dock hasWriting={hasWriting} />
      <Terminal />
      <GuideCursor />
      {gameOpen && <TradingGame onClose={() => setGameOpen(false)} />}
      <RevealObserver />
    </>
  );
}

export default function AppShell({
  children,
  hasWriting = false,
}: {
  children: React.ReactNode;
  /** Show Writing in the dock (only once a post is published). */
  hasWriting?: boolean;
}) {
  return (
    <LangProvider>
      <AppProvider>
        <Inner hasWriting={hasWriting}>{children}</Inner>
      </AppProvider>
    </LangProvider>
  );
}
