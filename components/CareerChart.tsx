'use client';

import { useMemo, useRef, useState } from 'react';
import { SHOW_PLACEHOLDERS, timeline, type Milestone } from '@/content/timeline';
import { useCoarsePointer, useInView } from '@/lib/hooks';
import { useApp } from './AppProvider';
import SectionHeader from './SectionHeader';
import s from './CareerChart.module.css';

interface Candle extends Milestone {
  open: number;
  close: number;
  high: number;
  low: number;
  ma: number | null;
}

const BASE = 100;

/** Plain-language read of the volume bar. */
function impactOf(volume: number): { level: number; label: string } {
  if (volume >= 85) return { level: 4, label: 'Life-changing' };
  if (volume >= 55) return { level: 3, label: 'Big' };
  if (volume >= 30) return { level: 2, label: 'Solid step' };
  return { level: 1, label: 'Small step' };
}

function buildCandles(items: Milestone[]): Candle[] {
  let close = BASE;
  const closes: number[] = [];
  return items.map((m, i) => {
    const open = close;
    close = open + (m.kind === 'lesson' ? -1 : 1) * m.delta;
    closes.push(close);
    const wick = Math.max(1.4, m.delta * 0.32);
    // deterministic "random" wick lengths so the chart looks organic but never changes
    const hi = Math.max(open, close) + wick * (0.5 + ((i * 37) % 10) / 18);
    const lo = Math.min(open, close) - wick * (0.4 + ((i * 53) % 10) / 20);
    const ma = i >= 2 ? (closes[i] + closes[i - 1] + closes[i - 2]) / 3 : null;
    return { ...m, open, close, high: hi, low: lo, ma };
  });
}

export default function CareerChart() {
  const { sfx } = useApp();
  const candles = useMemo(
    () => buildCandles(timeline.filter((m) => SHOW_PLACEHOLDERS || !m.placeholder)),
    [],
  );
  const defaultIdx = Math.max(0, candles.findIndex((c) => c.volume === Math.max(...candles.map((x) => x.volume))));
  const [sel, setSel] = useState(defaultIdx);
  // Hover only previews. Click, tap or keyboard focus pins a candle.
  const [preview, setPreview] = useState<number | null>(null);
  const coarse = useCoarsePointer();
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const { ref, inView } = useInView<HTMLDivElement>();

  const max = Math.max(...candles.map((c) => c.high)) + 4;
  const min = Math.min(...candles.map((c) => c.low)) - 4;
  const y = (v: number) => ((max - v) / (max - min)) * 100;
  const maxVol = Math.max(...candles.map((c) => c.volume));
  const ticks = Array.from({ length: 5 }, (_, i) => max - ((max - min) * (i + 0.5)) / 5);
  const lastReal = [...candles].reverse().find((c) => !c.placeholder) ?? candles[candles.length - 1];

  const maPath = candles
    .map((c, i) => (c.ma === null ? null : `${((i + 0.5) / candles.length) * 100},${y(c.ma)}`))
    .filter(Boolean)
    .join(' ');

  const choose = (i: number, focus = false) => {
    if (i !== sel) sfx('click');
    setSel(i);
    if (focus) btns.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key;
    let next = sel;
    if (k === 'ArrowRight' || k === 'ArrowDown') next = Math.min(candles.length - 1, sel + 1);
    else if (k === 'ArrowLeft' || k === 'ArrowUp') next = Math.max(0, sel - 1);
    else if (k === 'Home') next = 0;
    else if (k === 'End') next = candles.length - 1;
    else return;
    e.preventDefault();
    choose(next, true);
  };

  const shown = preview ?? sel;
  const c = candles[shown];
  const up = c.close >= c.open;
  const impact = impactOf(c.volume);

  return (
    <section id="cv" className="section" aria-labelledby="cv-title">
      <div className="container">
        <SectionHeader
          sector="S2"
          kicker="Career chart · 1 candle = 1 milestone"
          id="cv-title"
          title={
            <>
              The CV, <em>as a chart.</em>
            </>
          }
          aside={
            <>
              Each candle is one milestone, oldest on the left. Green is a win, red is a lesson, dashed is still in
              progress. The bar underneath shows how big a deal it was, and the orange line is the overall trend.
            </>
          }
        />

        <div className={s.wrap} data-reveal>
          <div className={s.panel}>
            <div className={s.toolbar}>
              <span>
                <b>NAMISH.T</b> · CAREER · ALL
              </span>
              <span className={s.legend} aria-hidden="true">
                <i className={s.lgWin} /> Win
                <i className={s.lgLoss} /> Lesson
                <i className={s.lgPend} /> Pending
                <i className={s.lgMa} /> Trend
              </span>
            </div>

            <div className={s.plot} ref={ref} data-in={inView}>
              {/* Axis numbers were arithmetic, not meaning. The column stays for spacing; gridlines carry the scale. */}
              <div className={s.yaxis} aria-hidden="true" />

              <div className={s.scroller}>
                <div
                  className={s.cols}
                  style={{ '--n': candles.length } as React.CSSProperties}
                  role="group"
                  aria-label="Career milestones, oldest to newest"
                  onKeyDown={onKeyDown}
                  onMouseLeave={() => setPreview(null)}
                >
                  <div className={s.priceArea} aria-hidden="true">
                    {ticks.map((t) => (
                      <span key={t} className={s.gridline} style={{ top: `${y(t)}%` }} />
                    ))}
                    <span className={s.lastLine} style={{ top: `${y(lastReal.close)}%` }}>
                      <b>Today</b>
                    </span>
                    <svg className={s.ma} viewBox="0 0 100 100" preserveAspectRatio="none">
                      <polyline points={maPath} vectorEffect="non-scaling-stroke" />
                    </svg>
                  </div>

                  {candles.map((cd, i) => {
                    const isUp = cd.close >= cd.open;
                    const top = y(Math.max(cd.open, cd.close));
                    const h = Math.max(1.2, Math.abs(y(cd.open) - y(cd.close)));
                    return (
                      <button
                        key={cd.id}
                        ref={(el) => {
                          btns.current[i] = el;
                        }}
                        type="button"
                        className={s.col}
                        data-up={isUp}
                        data-pending={!!cd.placeholder}
                        data-selected={i === sel}
                        data-preview={preview === i && i !== sel}
                        aria-pressed={i === sel}
                        aria-controls="candle-detail"
                        tabIndex={i === sel ? 0 : -1}
                        aria-label={`${cd.title}, ${cd.when}${cd.placeholder ? ', pending' : isUp ? ', win' : ', lesson'}`}
                        onMouseEnter={() => setPreview(i)}
                        onFocus={() => choose(i)}
                        onClick={() => {
                          choose(i);
                          setPreview(null);
                        }}
                        style={{ '--i': i } as React.CSSProperties}
                      >
                        <span className={s.price}>
                          {cd.annotation && (
                            <span className={s.note} style={{ top: `${y(cd.high)}%` }}>
                              {cd.annotation}
                            </span>
                          )}
                          <span
                            className={s.wick}
                            style={{ top: `${y(cd.high)}%`, height: `${y(cd.low) - y(cd.high)}%` }}
                          />
                          <span className={s.body} style={{ top: `${top}%`, height: `${h}%` }} />
                        </span>
                        <span className={s.volume}>
                          <span style={{ height: `${(cd.volume / maxVol) * 100}%` }} />
                        </span>
                        <span className={s.tick}>{cd.tick}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <p className={s.hint}>
            {coarse ? (
              <>Tap a candle to read the story. Swipe sideways for more.</>
            ) : (
              <>
                Hover to preview, click to pin. <kbd>←</kbd> <kbd>→</kbd> step through.
              </>
            )}
          </p>

          <aside
            id="candle-detail"
            className={s.detail}
            aria-live="polite"
            data-up={up}
            data-pending={!!c.placeholder}
            data-previewing={preview !== null && preview !== sel}
          >
            <div key={c.id} className={s.detailInner}>
              <div className={s.detailTop}>
                <span className={s.chip}>{c.placeholder ? 'Pending order' : up ? 'Win' : 'Lesson'}</span>
              </div>
              <h3 className={s.dTitle}>{c.title}</h3>
              {c.org && <p className={s.org}>{c.org}</p>}
              <ul className={s.bullets}>
                {c.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <dl className={s.facts}>
                <div>
                  <dt>Impact</dt>
                  <dd>
                    <span className={s.meter} aria-hidden="true">
                      {[1, 2, 3, 4].map((n) => (
                        <i key={n} data-on={n <= impact.level} />
                      ))}
                    </span>
                    {impact.label}
                  </dd>
                </div>
                <div>
                  <dt>When</dt>
                  <dd>{c.when}</dd>
                </div>
                {c.learned && (
                  <div className={s.wide}>
                    <dt>What I learned</dt>
                    <dd>{c.learned}</dd>
                  </div>
                )}
              </dl>
              <p className={s.count}>
                Milestone {shown + 1} of {candles.length}
                {preview !== null && preview !== sel && <span> · previewing</span>}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
