'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, X } from 'lucide-react';
import { useApp } from './AppProvider';
import { goTo, type SectionId } from '@/lib/nav';
import { useCoarsePointer } from '@/lib/hooks';
import { HandoffBeam, createSimulatedVoice, type BeamPhase } from './ui/handoff-beam';
import s from './Terminal.module.css';

type Kind = 'in' | 'out' | 'ok' | 'err' | 'sys' | 'help';
interface Line {
  id: number;
  kind: Kind;
  text: string;
  /** For help rows: the description next to the command. */
  note?: string;
}

const HELP: [string, string][] = [
  ['about', 'who I am'],
  ['cv', 'my story so far'],
  ['projects', "what I'm working on"],
  ['now', "what I'm up to"],
  ['contact', 'get in touch'],
  ['open pack', 'rip open a booster of my projects'],
  ['trade', 'a 30 second trading game'],
  ['lights', 'replay the start lights'],
  ['pitstop', 'box, box'],
  ['theme', 'light or dark'],
  ['sound', 'sound effects on or off'],
  ['clear', 'clear the screen'],
  ['exit', 'close this'],
];

const SUGGEST = ['help', 'about', 'cv', 'projects', 'contact', 'trade'];
const ALL = [...HELP.map(([c]) => c), 'help', 'whoami', 'ls', 'hire namish'];

let uid = 0;
const mk = (kind: Kind, text: string, note?: string): Line => ({ id: ++uid, kind, text, note });

const welcome = () => [mk('sys', 'Type a command, or try help. Esc closes.')];

/** How long the beam "thinks" before the reply starts, and the gap between reply lines. */
const THINK_MS = 380;
const LINE_MS = 70;

export default function Terminal() {
  const app = useApp();
  const { terminalOpen, setTerminalOpen, entered, gameOpen, sfx } = app;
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
  const navAndClose = (id: SectionId, msg: string) => {
    say(mk('ok', msg));
    sfx('shift');
    cancelPendingNav();
    pendingNav.current = later(() => {
      pendingNav.current = 0;
      close();
      window.setTimeout(() => goTo(id), 60);
    }, THINK_MS + 600);
  };

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!cmd) return;
    setLines((prev) => [...prev, mk('in', raw.trim())].slice(-200));
    history.current = [raw.trim(), ...history.current.filter((h) => h !== raw.trim())].slice(0, 30);
    hIdx.current = -1;

    switch (cmd) {
      case 'help':
      case '?':
        say(...HELP.map(([c, d]) => mk('help', c, d)));
        break;
      case 'about':
        navAndClose('about', 'Taking you to About.');
        break;
      case 'cv':
      case 'career':
      case 'experience':
        navAndClose('career', 'Loading the race replay.');
        break;
      case 'open pack':
      case 'pack':
        say(mk('ok', 'Tearing open a booster. Rarest card comes out last.'));
        sfx('shift');
        later(() => {
          close();
          app.openPack();
          window.setTimeout(() => goTo('projects'), 60);
        }, THINK_MS + 700);
        break;
      case 'projects':
        navAndClose('projects', 'Taking you to Projects.');
        break;
      case 'now':
        navAndClose('now', "Here's what I'm up to.");
        break;
      case 'contact':
      case 'hire namish':
        navAndClose('contact', cmd === 'hire namish' ? 'Smart move. Taking you to Contact.' : 'Taking you to Contact.');
        break;
      case 'pitstop':
      case 'box': {
        const steps = ['Box, box. Box this lap.', 'Car on jacks.', 'Wheels off.', 'Fresh mediums on.', 'Go, go, go.'];
        const time = (1.9 + Math.random() * 0.8).toFixed(2);
        say(...steps.map((t, i) => mk(i === steps.length - 1 ? 'ok' : 'out', t)), mk('sys', `Stationary for ${time}s.`));
        sfx('shift');
        break;
      }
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
        say(mk('out', 'about  career  projects  now  contact  secrets.txt'));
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
          say(mk('err', `No command called "${cmd}". Try help.`));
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
      aria-label="Command line"
      onClose={() => setTerminalOpen(false)}
      onClick={(e) => {
        // a click on the faded page (not on text or the input) closes it
        if (e.target === e.currentTarget || e.target === logRef.current) close();
      }}
    >
      <button type="button" className={s.close} onClick={close} aria-label="Close">
        <X size={18} aria-hidden="true" />
      </button>

      <div ref={logRef} className={s.log} role="log" aria-live="polite">
        <div className={s.lines}>
          {lines.map((l) => (
            <p key={l.id} className={s.line} data-kind={l.kind}>
              {l.kind === 'help' ? (
                <>
                  <button type="button" className={s.cmd} onClick={() => run(l.text)}>
                    {l.text}
                  </button>
                  <span className={s.note}>{l.note}</span>
                </>
              ) : (
                l.text
              )}
            </p>
          ))}
        </div>
      </div>

      <div className={s.dock}>
        <div className={s.suggest} aria-label="Suggestions">
          {SUGGEST.map((c) => (
            <button key={c} type="button" onClick={() => run(c)}>
              {c}
            </button>
          ))}
        </div>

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
              aria-label="Command"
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
              placeholder="Type a command"
            />
            <button type="submit" className={s.send} aria-label="Run" disabled={!value.trim()}>
              <ArrowUp size={18} aria-hidden="true" />
            </button>
          </form>
        </HandoffBeam>
      </div>
    </dialog>
  );
}
