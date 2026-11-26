'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from './AppProvider';
import { goTo, type SectionId } from '@/lib/nav';
import { formatPrice, market } from '@/lib/market';
import { useCoarsePointer } from '@/lib/hooks';
import { site } from '@/content/site';
import { CloseIcon } from './icons';
import s from './Terminal.module.css';

type Kind = 'in' | 'out' | 'ok' | 'err' | 'sys';
interface Line {
  id: number;
  kind: Kind;
  text: string;
}

const HELP: [string, string][] = [
  ['about', 'driver profile'],
  ['cv', 'the career candlestick chart'],
  ['projects', "what's on the grid"],
  ['now', 'what I am up to this lap'],
  ['contact', 'radio the pit wall'],
  ['buy namish', 'go long. great idea'],
  ['sell namish', 'go on, try it'],
  ['pitstop', 'box box'],
  ['drs', 'toggle overtake mode'],
  ['trade', 'play the 30s trading game'],
  ['lights', 'replay the race start'],
  ['theme', 'day session / night race'],
  ['sound', 'toggle sound effects'],
  ['clear', 'clear the screen'],
  ['exit', 'close the terminal'],
];

const QUICK = ['help', 'about', 'cv', 'projects', 'now', 'contact', 'buy namish', 'sell namish', 'pitstop', 'drs', 'trade', 'theme', 'exit'];
const ALL = [...HELP.map(([c]) => c), 'help', 'whoami', 'ls', 'hire namish'];

let uid = 0;
const mk = (kind: Kind, text: string): Line => ({ id: ++uid, kind, text });

const WELCOME = [
  mk('sys', `PIT WALL OS v26.11 · connected to $${site.ticker}.${site.tickerSuffix}`),
  mk('sys', "Type 'help' to see what you can do. Esc to close."),
];

export default function Terminal() {
  const app = useApp();
  const { terminalOpen, setTerminalOpen, entered, gameOpen, sfx } = app;
  const coarse = useCoarsePointer();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>(WELCOME);
  const [value, setValue] = useState('');
  const history = useRef<string[]>([]);
  const hIdx = useRef(-1);
  const timers = useRef<number[]>([]);

  const print = useCallback((...ls: Line[]) => setLines((prev) => [...prev, ...ls].slice(-200)), []);

  // Open with "/" or "`" or "~" anywhere (unless typing in a field).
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

  // Sync <dialog> with state. showModal() gives us focus trapping + Esc for free.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (terminalOpen && !d.open) {
      d.showModal();
      sfx('click');
      // On touch devices, don't pop the keyboard; the quick-command buttons are the main input.
      if (!coarse) window.setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!terminalOpen && d.open) {
      d.close();
    }
  }, [terminalOpen, sfx, coarse]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const close = () => setTerminalOpen(false);
  // Pending auto-close after a navigation command. Typing again cancels it, so nothing you type is lost.
  const pendingNav = useRef<number>(0);
  const cancelPendingNav = () => {
    if (!pendingNav.current) return;
    window.clearTimeout(pendingNav.current);
    pendingNav.current = 0;
  };
  const navAndClose = (id: SectionId, msg: string) => {
    print(mk('ok', msg));
    sfx('shift');
    cancelPendingNav();
    pendingNav.current = window.setTimeout(() => {
      pendingNav.current = 0;
      close();
      window.setTimeout(() => goTo(id), 60);
    }, 450);
    timers.current.push(pendingNav.current);
  };

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    print(mk('in', raw.trim() || ' '));
    if (!cmd) return;
    history.current = [raw.trim(), ...history.current.filter((h) => h !== raw.trim())].slice(0, 30);
    hIdx.current = -1;

    switch (cmd) {
      case 'help':
      case '?':
        print(...HELP.map(([c, d]) => mk('out', `${c.padEnd(13)} ${d}`)));
        print(mk('sys', 'psst: the hero chart has a secret. Try clicking it a few times.'));
        break;
      case 'about':
        navAndClose('about', 'Opening S1 · About.');
        break;
      case 'cv':
      case 'experience':
        navAndClose('cv', 'Loading the career chart. Candles incoming.');
        break;
      case 'projects':
        navAndClose('projects', 'Heading to the grid.');
        break;
      case 'now':
        navAndClose('now', 'Patching you into team radio.');
        break;
      case 'contact':
      case 'hire namish':
        navAndClose('contact', cmd === 'hire namish' ? 'Smart move. Routing you to the pit wall.' : 'Radio channel open.');
        break;
      case 'buy namish':
      case 'buy': {
        market.move(0.031);
        sfx('cash');
        print(
          mk('ok', `ORDER FILLED · BUY 1 $${site.ticker} @ ¥${formatPrice(market.get())}`),
          mk('out', 'Excellent long-term thinking. Price up 3.1% on the news.'),
        );
        break;
      }
      case 'sell namish':
      case 'sell':
        market.move(-0.012);
        sfx('error');
        print(
          mk('err', 'ORDER REJECTED · reason: insufficient conviction.'),
          mk('out', "Your attempt still spooked the market (-1.2%). Happy now? Try 'buy namish'."),
        );
        break;
      case 'pitstop':
      case 'box': {
        const steps = ['Box, box. Box this lap.', 'Car on jacks...', 'Wheels off...', 'Fresh mediums on...', 'GO GO GO'];
        steps.forEach((t, i) =>
          timers.current.push(
            window.setTimeout(() => {
              print(mk(i === steps.length - 1 ? 'ok' : 'out', t));
              sfx(i === steps.length - 1 ? 'blip' : 'shift');
            }, i * 380),
          ),
        );
        const time = (1.9 + Math.random() * 0.8).toFixed(2);
        timers.current.push(window.setTimeout(() => print(mk('sys', `Stationary time: ${time}s. Rejoined in clean air.`)), steps.length * 380));
        break;
      }
      case 'drs':
        app.setDrs(!app.drs);
        sfx('blip');
        print(mk('ok', app.drs ? 'DRS closed. Back to normal speed.' : 'DRS ENABLED. Ticker tape at 3x. Overtake mode.'));
        break;
      case 'theme':
        app.toggleTheme();
        print(mk('ok', app.theme === 'dark' ? 'Switched to the day session.' : 'Switched to the night race.'));
        break;
      case 'sound':
        app.toggleSound();
        print(mk('ok', app.soundOn ? 'Sound off. Silent running.' : 'Sound on. Engines warm.'));
        break;
      case 'trade':
      case 'game':
      case 'play':
        print(mk('ok', 'Opening the trading floor. 30 seconds. Buy low, sell high.'));
        timers.current.push(
          window.setTimeout(() => {
            close();
            app.setGameOpen(true);
          }, 400),
        );
        break;
      case 'lights':
        print(mk('ok', 'Back to the grid. Lights in 3, 2...'));
        timers.current.push(
          window.setTimeout(() => {
            close();
            window.scrollTo({ top: 0 });
            app.replayLoader();
          }, 450),
        );
        break;
      case 'whoami':
        print(mk('out', 'guest@pitwall. Probably a recruiter. Hi, welcome.'));
        break;
      case 'ls':
        print(mk('out', 'about  cv  projects  now  contact  secrets.txt'));
        break;
      case 'cat secrets.txt':
        print(mk('err', 'Nice try. Secrets are under NDA.'));
        break;
      case 'clear':
        setLines([]);
        break;
      case 'exit':
      case 'quit':
      case 'q':
        close();
        break;
      default:
        if (cmd.startsWith('sudo')) {
          print(mk('err', 'Permission denied. This is a meritocracy.'));
        } else {
          sfx('error');
          print(mk('err', `command not found: ${cmd}. Type 'help'.`));
        }
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(value);
      setValue('');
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
      className={`modal ${s.term}`}
      aria-labelledby="term-title"
      onClose={() => setTerminalOpen(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={s.bar}>
        <span className={s.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <h2 id="term-title" className={s.title}>
          pitwall · zsh
        </h2>
        <button type="button" className={s.close} onClick={close} aria-label="Close terminal">
          <CloseIcon />
        </button>
      </div>

      <div ref={logRef} className={s.log} role="log" aria-live="polite" onClick={() => inputRef.current?.focus()}>
        {lines.map((l) => (
          <p key={l.id} className={s.line} data-kind={l.kind}>
            {l.kind === 'in' && <span className={s.prompt}>guest@pitwall ~ %</span>}
            {l.text}
          </p>
        ))}
      </div>

      {coarse && (
        <div className={s.quick} aria-label="Quick commands">
          {QUICK.map((c) => (
            <button key={c} type="button" onClick={() => run(c)}>
              {c}
            </button>
          ))}
        </div>
      )}

      <form
        className={s.inputRow}
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        <label htmlFor="term-input" className={s.prompt}>
          guest@pitwall ~ %
        </label>
        <input
          id="term-input"
          ref={inputRef}
          value={value}
          onChange={(e) => {
            cancelPendingNav();
            setValue(e.target.value);
          }}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder={coarse ? 'or type here' : "try 'help'"}
        />
      </form>
    </dialog>
  );
}
