'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, X } from 'lucide-react';
import { useApp } from './AppProvider';
import { showGuide } from '@/lib/guide';
import { useRouter } from 'next/navigation';
import { goTo, PAGES, type SectionId } from '@/lib/nav';
import { useCoarsePointer } from '@/lib/hooks';
import { useLang, type Lang } from '@/lib/i18n';
import { HandoffBeam, createSimulatedVoice, type BeamPhase } from './ui/handoff-beam';
import { GlassButtonGroup, GlassButtonGroupItem } from './liquid-glass/glass-button-group';
import s from './Terminal.module.css';

type Kind = 'in' | 'out' | 'ok' | 'err' | 'sys' | 'help';
interface Line {
  id: number;
  kind: Kind;
  text: string;
  /** For help rows: the description next to the command. */
  note?: string;
  /** Values for {placeholders} in the text. */
  vars?: Record<string, string>;
}

const HELP: [string, string][] = [
  ['projects', "what I'm working on"],
  ['experience', 'where I have been so far'],
  ['about', 'who I am'],
  ['writing', 'my posts'],
  ['contact', 'get in touch'],
  ['trade', 'a 30 second trading game'],
  ['lights', 'replay the start lights'],
  ['theme', 'light or dark'],
  ['sound', 'sound effects on or off'],
  ['language', 'English or 日本語'],
  ['clear', 'clear the screen'],
  ['exit', 'close this'],
];

const SUGGEST = ['help', 'projects', 'experience', 'contact'];
const ALL = [...HELP.map(([c]) => c), 'help', 'whoami', 'ls', 'hire namish', 'cv', 'about me', 'blog', 'japanese', 'english'];

/** Words that switch the language. "language" on its own flips it. */
const TO_JA = ['japanese', 'ja', 'jp', '日本語', 'nihongo'];
const TO_EN = ['english', 'en', '英語'];
function languageTarget(cmd: string, current: Lang): Lang | null {
  const m = cmd.match(/^(?:language|lang)(?: (.+))?$/);
  const word = m ? (m[1] ?? '') : cmd;
  if (TO_JA.includes(word)) return 'ja';
  if (TO_EN.includes(word)) return 'en';
  if (m && !word) return current === 'ja' ? 'en' : 'ja';
  return null;
}

let uid = 0;
// Lines keep their English text and are translated as they're drawn, so switching language
// rewrites what's already on screen too. What the visitor typed ('in') is left alone.
const mk = (kind: Kind, text: string, note?: string, vars?: Record<string, string>): Line => ({
  id: ++uid,
  kind,
  text,
  note,
  vars,
});

const welcome = () => [mk('sys', 'Type a command, or try help. Esc closes.')];

/** How long the beam "thinks" before the reply starts, and the gap between reply lines. */
const THINK_MS = 380;
const LINE_MS = 70;

export default function Terminal() {
  const app = useApp();
  const { terminalOpen, setTerminalOpen, entered, gameOpen, sfx } = app;
  const router = useRouter();
  const { lang, setLang, t } = useLang();
  const coarse = useCoarsePointer();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>(welcome);
  const [value, setValue] = useState('');
  const [phase, setPhase] = useState<BeamPhase>('idle');
  const history = useRef<string[]>([]);
  const hIdx = useRef(-1);
  const timers = useRef<number[]>([]);
  const idleTimer = useRef(0);

  // Typing energy for the beam: each key adds a little, and it fades out on its own.
  const typing = useRef({ v: 0, t: 0 });
  const voice = useMemo(() => createSimulatedVoice(29), []);
  const phaseRef = useRef<BeamPhase>('idle');
  phaseRef.current = phase;
  const typingNow = () => typing.current.v * Math.exp(-(performance.now() - typing.current.t) / 350);
  const level = useCallback(
    (): number | [number, number, number] => (phaseRef.current === 'speaking' ? voice() : typingNow()),
    [voice],
  );

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  };

  const settle = (ms: number) => {
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setPhase('idle'), ms);
  };

  /** Shows the reply the way the beam tells it: a short think, then the lines one by one. */
  const say = useCallback((...ls: Line[]) => {
    setPhase('thinking');
    window.clearTimeout(idleTimer.current);
    later(() => {
      setPhase('speaking');
      ls.forEach((l, i) => later(() => setLines((prev) => [...prev, l].slice(-200)), i * LINE_MS));
      settle(ls.length * LINE_MS + 900);
    }, THINK_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Open with "/" (or "`" / "~") anywhere, unless typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!entered || gameOpen || terminalOpen) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === '/' || e.key === '`' || e.key === '~') {
        e.preventDefault();
        setTerminalOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entered, gameOpen, terminalOpen, setTerminalOpen]);

  // Sync <dialog> with state. showModal() gives focus trapping and Esc for free.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (terminalOpen && !d.open) {
      d.showModal();
      sfx('click');
      if (!coarse) window.setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!terminalOpen && d.open) {
      d.close();
    }
  }, [terminalOpen, sfx, coarse]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [lines]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(idleTimer.current);
    },
    [],
  );

  const close = () => setTerminalOpen(false);

  // Pending auto-close after a navigation command. Typing again cancels it.
  const pendingNav = useRef<number>(0);
  const cancelPendingNav = () => {
    if (!pendingNav.current) return;
    window.clearTimeout(pendingNav.current);
    pendingNav.current = 0;
  };
  const openPage = (href: string, msg: string) => {
    say(mk('ok', msg));
    sfx('shift');
    cancelPendingNav();
    pendingNav.current = later(() => {
      pendingNav.current = 0;
      close();
      router.push(href);
    }, THINK_MS + 600);
  };
  const navAndClose = (id: SectionId, msg: string, then?: () => void) => {
    say(mk('ok', msg));
    sfx('shift');
    cancelPendingNav();
    pendingNav.current = later(() => {
      pendingNav.current = 0;
      close();
      window.setTimeout(() => {
        // the section lives on the home page: go there first if we're somewhere else
        if (!goTo(id)) router.push(`/#${id}`);
      }, 60);
      // give the scroll (or the page change) time to settle before anything points at the page
      if (then) window.setTimeout(then, 60 + 1100);
    }, THINK_MS + 600);
  };

  const run = (raw: string) => {
    // a leading slash is fine too: "/language" works like "language"
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^\/+/, '');
    if (!cmd) return;
    setLines((prev) => [...prev, mk('in', raw.trim())].slice(-200));
    history.current = [raw.trim(), ...history.current.filter((h) => h !== raw.trim())].slice(0, 30);
    hIdx.current = -1;

    const target = languageTarget(cmd, lang);
    if (target) {
      if (target === lang) {
        say(mk('ok', target === 'ja' ? 'すでに日本語です。' : 'Already in English.'));
        return;
      }
      say(mk('ok', target === 'ja' ? '日本語に切り替えます。' : 'Switching to English.'));
      sfx('shift');
      cancelPendingNav();
      // close first, so the whole page is in view while it changes language
      pendingNav.current = later(() => {
        pendingNav.current = 0;
        close();
        window.setTimeout(() => setLang(target), 120);
      }, THINK_MS + 500);
      return;
    }

    switch (cmd) {
      case 'help':
      case '?':
        say(...HELP.map(([c, d]) => mk('help', c, d)));
        break;
      case 'projects':
      case 'cards':
        navAndClose('cards', 'Taking you to the cards.');
        break;
      case 'writing':
      case 'blog':
        openPage(PAGES.writing, 'Opening my writing.');
        break;
      case 'about':
      case 'about me':
        openPage(PAGES.about, 'Opening the about page.');
        break;
      case 'experience':
      case 'cv':
        openPage(PAGES.experience, 'Opening my experience.');
        break;
      case 'contact':
      case 'hire namish':
        navAndClose('socials', cmd === 'hire namish' ? 'Smart move. Here is how to reach me.' : 'Here is how to reach me.', () => {
          const link = document.querySelector<HTMLElement>('#socials a');
          if (link) showGuide({ target: link, text: t('This is my contact page. Click here to reach me.'), at: [0.5, 0.42] });
        });
        break;
      case 'theme':
        app.toggleTheme();
        say(mk('ok', app.theme === 'dark' ? 'Switched to light.' : 'Switched to dark.'));
        break;
      case 'sound':
        app.toggleSound();
        say(mk('ok', app.soundOn ? 'Sound off.' : 'Sound on.'));
        break;
      case 'trade':
      case 'game':
      case 'play':
        say(mk('ok', 'Opening the trading game. 30 seconds. Buy low, sell high.'));
        later(() => {
          close();
          app.setGameOpen(true);
        }, THINK_MS + 500);
        break;
      case 'lights':
        say(mk('ok', 'Back to the start lights.'));
        later(() => {
          close();
          window.scrollTo({ top: 0 });
          app.replayLoader();
        }, THINK_MS + 500);
        break;
      case 'whoami':
        say(mk('out', 'A guest. Probably a recruiter. Hi, welcome.'));
        break;
      case 'ls':
        say(mk('out', 'projects  experience  about  writing  contact  secrets.txt'));
        break;
      case 'cat secrets.txt':
        say(mk('err', 'Nice try.'));
        break;
      case 'clear':
        setLines([]);
        setPhase('idle');
        break;
      case 'exit':
      case 'quit':
      case 'q':
        close();
        break;
      default:
        if (cmd.startsWith('sudo')) {
          say(mk('err', 'Permission denied.'));
        } else {
          sfx('error');
          say(mk('err', 'No command called "{cmd}". Try help.', undefined, { cmd }));
        }
    }
  };

  const submit = () => {
    run(value);
    setValue('');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const i = Math.min(history.current.length - 1, hIdx.current + 1);
      if (i >= 0) {
        hIdx.current = i;
        setValue(history.current[i]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const i = hIdx.current - 1;
      hIdx.current = Math.max(-1, i);
      setValue(i >= 0 ? history.current[i] : '');
    } else if (e.key === 'Tab') {
      const v = value.trim().toLowerCase();
      if (!v) return;
      const hit = ALL.find((c) => c.startsWith(v));
      if (hit) {
        e.preventDefault();
        setValue(hit);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={s.term}
      aria-label={t('Command line')}
      onClose={() => setTerminalOpen(false)}
      onClick={(e) => {
        // a click on the faded page (not on text or the input) closes it
        if (e.target === e.currentTarget || e.target === logRef.current) close();
      }}
    >
      <GlassButtonGroup className={s.close} aria-label={t('Close')}>
        <GlassButtonGroupItem className="px-0" onClick={close} aria-label={t('Close')}>
          <X aria-hidden="true" />
        </GlassButtonGroupItem>
      </GlassButtonGroup>

      <div ref={logRef} className={s.log} role="log" aria-live="polite">
        <div className={s.lines}>
          {lines.map((l) => (
            <p key={l.id} className={s.line} data-kind={l.kind}>
              {l.kind === 'help' ? (
                <>
                  <button type="button" className={s.cmd} onClick={() => run(l.text)}>
                    {l.text}
                  </button>
                  <span className={s.note}>{l.note && t(l.note)}</span>
                </>
              ) : l.kind === 'in' ? (
                l.text
              ) : (
                t(l.text, l.vars)
              )}
            </p>
          ))}
        </div>
      </div>

      <div className={s.dock}>
        <GlassButtonGroup className={s.suggest} aria-label={t('Suggestions')} size="sm">
          {SUGGEST.map((c) => (
            <GlassButtonGroupItem key={c} onClick={() => run(c)}>
              {c}
            </GlassButtonGroupItem>
          ))}
        </GlassButtonGroup>

        <HandoffBeam
          phase={phase}
          level={level}
          radius={28}
          phaseLabels={{ idle: '', listening: '', thinking: '', speaking: '' }}
          className={s.beam}
        >
          <form
            className={s.composer}
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <span className={s.slash} aria-hidden="true">
              /
            </span>
            <input
              ref={inputRef}
              value={value}
              aria-label={t('Command')}
              onChange={(e) => {
                cancelPendingNav();
                setValue(e.target.value);
                typing.current = { v: Math.min(1, typingNow() + 0.35), t: performance.now() };
                setPhase('listening');
                settle(1400);
              }}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder={t('Type a command')}
            />
            <GlassButtonGroup className="bg-[var(--accent)] text-[var(--on-accent)]" aria-label={t('Run')}>
              <GlassButtonGroupItem type="submit" className="px-0" aria-label={t('Run')} disabled={!value.trim()}>
                <ArrowUp aria-hidden="true" />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          </form>
        </HandoffBeam>
      </div>
    </dialog>
  );
}
