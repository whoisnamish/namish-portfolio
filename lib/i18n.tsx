'use client';

/**
 * English and Japanese.
 *
 * The site is written in English. Japanese lives in content/ja.ts as a list of
 * "English sentence -> Japanese sentence" pairs, so a component only has to wrap a
 * string in t('...'). Anything without a Japanese line simply stays in English.
 *
 * The choice is saved per visitor. A first-time visitor whose browser is set to
 * Japanese gets Japanese straight away.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { ja } from '@/content/ja';
import { KEYS, load, save } from './storage';

export type Lang = 'en' | 'ja';
type Vars = Record<string, string | number>;

interface LangState {
  lang: Lang;
  /** Switches language with a soft blur crossfade. */
  setLang: (next: Lang) => void;
  /** The Japanese line for an English one (or the English itself). {name} placeholders are filled from vars. */
  t: (en: string, vars?: Vars) => string;
}

export function translate(lang: Lang, en: string, vars?: Vars): string {
  let out = lang === 'ja' ? (ja[en] ?? en) : en;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
  return out;
}

const Ctx = createContext<LangState>({
  lang: 'en',
  setLang: () => {},
  t: (en, vars) => translate('en', en, vars),
});

export const useLang = () => useContext(Ctx);

function apply(lang: Lang) {
  document.documentElement.lang = lang;
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  // Saved choice first, then the browser's language.
  useEffect(() => {
    const saved = load(KEYS.lang);
    const initial: Lang =
      saved === 'ja' || saved === 'en' ? saved : navigator.language?.toLowerCase().startsWith('ja') ? 'ja' : 'en';
    if (initial !== 'en') {
      apply(initial);
      setLangState(initial);
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    save(KEYS.lang, next);
    const root = document.documentElement;
    if (root.lang === next) return;
    const swap = () =>
      flushSync(() => {
        apply(next);
        setLangState(next);
      });

    // The old page blurs away while the new one comes into focus.
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (doc.startViewTransition) {
      root.classList.add('lang-switch');
      doc
        .startViewTransition(swap)
        .finished.catch(() => {})
        .finally(() => root.classList.remove('lang-switch'));
    } else {
      // Browsers without view transitions: swap, then let the page fade back in.
      swap();
      root.classList.remove('lang-in');
      void root.offsetWidth;
      root.classList.add('lang-in');
      window.setTimeout(() => root.classList.remove('lang-in'), 500);
    }
  }, []);

  const value = useMemo<LangState>(
    () => ({ lang, setLang, t: (en, vars) => translate(lang, en, vars) }),
    [lang, setLang],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** For server components: <T>English text</T> renders in the visitor's language. */
export function T({ children, vars }: { children: string; vars?: Vars }) {
  const { t } = useLang();
  return <>{t(children, vars)}</>;
}

/** A YYYY-MM-DD date written out the way each language writes it. */
export function formatDate(iso: string, lang: Lang): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return lang === 'ja'
    ? d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function LocalDate({ iso }: { iso: string }) {
  const { lang } = useLang();
  return <>{formatDate(iso, lang)}</>;
}
