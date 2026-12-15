'use client';

// Lazy-loaded mini-game: 30 seconds, buy low, sell high on a fake chart.
// Unlock: terminal `trade`, or click the hero chart three times quickly.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../AppProvider';
import { KEYS, load, save } from '@/lib/storage';
import { CloseIcon } from '../icons';
import { useLang } from '@/lib/i18n';
import { GlassButtonGroup, GlassButtonGroupItem } from '../liquid-glass/glass-button-group';
import s from './TradingGame.module.css';

const DURATION = 30;
const TICK_MS = 90;
const VISIBLE = 140;

type Status = 'ready' | 'running' | 'done';

function verdict(pnl: number): string {
  if (pnl >= 15) return 'Hedge fund called. They want you on the desk.';
  if (pnl >= 5) return 'Clean trading. Very green. Much wow.';
  if (pnl > 0) return 'Green is green. Take the W.';
  if (pnl === 0) return 'Flat. Very zen. Possibly asleep.';
  if (pnl > -5) return 'Small L. The market humbles everyone.';
  return 'Down bad. Classic retail move. Run it back?';
}

export default function TradingGame({ onClose }: { onClose: () => void }) {
  const { sfx } = useApp();
  const { lang, t } = useLang();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<Status>('ready');
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [pnl, setPnl] = useState(0);
  const [trades, setTrades] = useState(0);
  const [entry, setEntry] = useState<number | null>(null);
  const [price, setPrice] = useState(100);
  const [best, setBest] = useState<number | null>(null);
  const [newBest, setNewBest] = useState(false);

  const series = useRef<number[]>([]);
  const vel = useRef(0);
  const entryRef = useRef<number | null>(null);
  const pnlRef = useRef(0);
  const statusRef = useRef<Status>('ready');

  useEffect(() => {
    const b = load(KEYS.gameBest);
    if (b !== null && !Number.isNaN(Number(b))) setBest(Number(b));
    const d = dialogRef.current;
    if (d && !d.open) {
      d.showModal();
      d.querySelector<HTMLButtonElement>('[data-start]')?.focus();
    }
    // seed a calm chart
    let p = 100;
    series.current = Array.from({ length: VISIBLE }, () => (p += (Math.random() - 0.5) * 0.5));
    setPrice(p);
  }, []);

  const step = () => {
    const arr = series.current;
    const last = arr[arr.length - 1];
    // momentum + noise + mean reversion + occasional shock
    vel.current = vel.current * 0.86 + (Math.random() - 0.5) * 0.55 + (100 - last) * 0.004;
    if (Math.random() < 0.025) vel.current += (Math.random() - 0.5) * 4;
    const next = Math.max(20, last + vel.current);
    arr.push(next);
    if (arr.length > VISIBLE) arr.shift();
    setPrice(next);
  };

  const finish = useCallback(() => {
    statusRef.current = 'done';
    let total = pnlRef.current;
    if (entryRef.current !== null) {
      const last = series.current[series.current.length - 1];
      total += ((last - entryRef.current) / entryRef.current) * 100;
      entryRef.current = null;
      setEntry(null);
    }
    total = Math.round(total * 100) / 100;
    pnlRef.current = total;
    setPnl(total);
    setStatus('done');
    const prev = load(KEYS.gameBest);
    if (prev === null || total > Number(prev)) {
      save(KEYS.gameBest, String(total));
      setBest(total);
      setNewBest(true);
      sfx('cash');
    } else {
      sfx('blip');
    }
  }, [sfx]);

  // game loop
  useEffect(() => {
    if (status !== 'running') return;
    const started = performance.now();
    const tick = window.setInterval(step, TICK_MS);
    const clock = window.setInterval(() => {
      const left = Math.max(0, DURATION - (performance.now() - started) / 1000);
      setTimeLeft(left);
      if (left <= 0) {
        window.clearInterval(tick);
        window.clearInterval(clock);
        finish();
      }
    }, 100);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(clock);
    };
  }, [status, finish]);

  // draw
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const { width, height } = c.getBoundingClientRect();
    if (c.width !== Math.round(width * dpr)) {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(c);
    const green = css.getPropertyValue('--green').trim() || '#22e08a';
    const red = css.getPropertyValue('--red').trim() || '#ff3b30';
    const line = css.getPropertyValue('--line').trim() || 'rgba(255,255,255,.08)';
    const muted = css.getPropertyValue('--muted').trim() || '#999';

    const arr = series.current;
    const min = Math.min(...arr) - 1;
    const max = Math.max(...arr) + 1;
    const X = (i: number) => (i / (VISIBLE - 1)) * (width - 56);
    const Y = (v: number) => 10 + (1 - (v - min) / (max - min)) * (height - 20);

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);
    for (let i = 1; i < 4; i++) {
      const y = (height / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const last = arr[arr.length - 1];
    const up = entryRef.current === null ? last >= arr[0] : last >= entryRef.current;

    if (entryRef.current !== null) {
      ctx.strokeStyle = muted;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(0, Y(entryRef.current));
      ctx.lineTo(width, Y(entryRef.current));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = muted;
      ctx.font = '11px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('ENTRY', 6, Y(entryRef.current) - 6);
    }

    ctx.strokeStyle = up ? green : red;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    arr.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))));
    ctx.stroke();

    // price tag
    const ly = Y(last);
    ctx.fillStyle = up ? green : red;
    ctx.beginPath();
    ctx.arc(X(arr.length - 1), ly, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(width - 52, ly - 10, 52, 20);
    ctx.fillStyle = '#05140c';
    ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(last.toFixed(2), width - 48, ly + 4);
  }, [price, entry]);

  const start = () => {
    pnlRef.current = 0;
    entryRef.current = null;
    statusRef.current = 'running';
    setPnl(0);
    setTrades(0);
    setEntry(null);
    setNewBest(false);
    setTimeLeft(DURATION);
    setStatus('running');
    sfx('go');
  };

  const buy = useCallback(() => {
    if (statusRef.current !== 'running' || entryRef.current !== null) return;
    const p = series.current[series.current.length - 1];
    entryRef.current = p;
    setEntry(p);
    sfx('click');
  }, [sfx]);

  const sell = useCallback(() => {
    if (statusRef.current !== 'running' || entryRef.current === null) return;
    const p = series.current[series.current.length - 1];
    const r = ((p - entryRef.current) / entryRef.current) * 100;
    pnlRef.current += r;
    setPnl(Math.round(pnlRef.current * 100) / 100);
    setTrades((t) => t + 1);
    entryRef.current = null;
    setEntry(null);
    sfx(r >= 0 ? 'cash' : 'error');
  }, [sfx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (statusRef.current !== 'running') {
        if (k === 'enter' && (e.target as HTMLElement)?.tagName !== 'BUTTON') start();
        return;
      }
      if (k === 'b' || k === 'arrowup') {
        e.preventDefault();
        buy();
      } else if (k === 's' || k === 'arrowdown') {
        e.preventDefault();
        sell();
      } else if (k === ' ') {
        e.preventDefault();
        if (entryRef.current === null) buy();
        else sell();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buy, sell]);

  const open = entry !== null ? ((price - entry) / entry) * 100 : 0;
  const shownPnl = status === 'running' ? pnl + open : pnl;

  return (
    <dialog ref={dialogRef} className={`modal ${s.game}`} aria-labelledby="game-title" onClose={onClose}>
      <div className={s.head}>
        <div>
          <p className={s.kicker}>{t('Hidden level unlocked')}</p>
          <h2 id="game-title" className={s.title}>
            {t('Buy low, sell high')}
          </h2>
        </div>
        <GlassButtonGroup aria-label={t('Close game')}>
          <GlassButtonGroupItem className="px-0" onClick={() => dialogRef.current?.close()} aria-label={t('Close game')}>
            <CloseIcon />
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>

      <dl className={s.hud}>
        <div>
          <dt>{t('Time')}</dt>
          <dd>{timeLeft.toFixed(1)}s</dd>
        </div>
        <div>
          <dt>P&amp;L</dt>
          <dd className={shownPnl >= 0 ? 'up' : 'down'}>
            {shownPnl >= 0 ? '+' : ''}
            {shownPnl.toFixed(2)}%
          </dd>
        </div>
        <div>
          <dt>{t('Trades')}</dt>
          <dd>{trades}</dd>
        </div>
        <div>
          <dt>{t('Best')}</dt>
          <dd>{best === null ? '--' : `${best >= 0 ? '+' : ''}${best.toFixed(2)}%`}</dd>
        </div>
      </dl>

      <div className={s.chart}>
        <canvas ref={canvasRef} className={s.canvas} aria-label={t('Live price chart')} role="img" />
        {status !== 'running' && (
          <div className={s.overlay}>
            {status === 'ready' ? (
              <>
                <p className={s.rules}>
                  {lang === 'ja' ? (
                    <>
                      {t('30 seconds. One position at a time.')}{' '}
                      {t('Buy when it’s cheap, sell when it’s not. Open positions close at the bell.')}
                    </>
                  ) : (
                    <>
                      30 seconds. One position at a time. <b>Buy</b> when it&apos;s cheap, <b>sell</b> when it&apos;s
                      not. Open positions close at the bell.
                    </>
                  )}
                </p>
                <p className={s.keys}>
                  <kbd>B</kbd> {t('buy')} · <kbd>S</kbd> {t('sell')} · <kbd>Space</kbd> {t('toggle')}
                </p>
              </>
            ) : (
              <div className={s.result} aria-live="polite">
                <p className={`${s.big} ${pnl >= 0 ? 'up' : 'down'}`}>
                  {pnl >= 0 ? '+' : ''}
                  {pnl.toFixed(2)}%
                </p>
                <p>{t(verdict(pnl))}</p>
                {newBest && <p className={s.pb}>{t('New personal best, saved.')}</p>}
              </div>
            )}
            <GlassButtonGroup className="bg-[var(--accent)] text-[var(--on-accent)]" aria-label={t('Start')} size="lg">
              <GlassButtonGroupItem asChild>
                <button type="button" onClick={start} data-start>
                  {t(status === 'ready' ? 'Ring the bell' : 'Run it back')}
                </button>
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          </div>
        )}
      </div>

      <GlassButtonGroup className={s.controls} aria-label={t('Trade')} size="lg">
        <GlassButtonGroup className={`${s.side} bg-[#22c55e] text-[#04130b]`}>
          <GlassButtonGroupItem className={s.trade} onClick={buy} disabled={status !== 'running' || entry !== null}>
            {t('Buy')}
          </GlassButtonGroupItem>
        </GlassButtonGroup>
        <GlassButtonGroup className={`${s.side} bg-[#dc2626] text-white`}>
          <GlassButtonGroupItem className={s.trade} onClick={sell} disabled={status !== 'running' || entry === null}>
            {t('Sell')}
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </GlassButtonGroup>
    </dialog>
  );
}
