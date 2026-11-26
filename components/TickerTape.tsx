'use client';

import { tickerItems } from '@/content/ticker';
import { useApp } from './AppProvider';
import s from './TickerTape.module.css';

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className={s.row} aria-hidden={hidden || undefined}>
      {tickerItems.map((t) => {
        const tone = t.change === null ? 'flat' : t.change >= 0 ? 'up' : 'down';
        return (
          <li key={t.symbol} className={s.item} data-tone={tone}>
            <span className={s.sym}>{t.symbol}</span>
            {t.change !== null && (
              <span className={s.chg}>
                {t.change >= 0 ? '▲ +' : '▼ '}
                {t.change.toFixed(1)}%
              </span>
            )}
            {t.note && <span className={s.note}>({t.note})</span>}
          </li>
        );
      })}
    </ul>
  );
}

export default function TickerTape() {
  const { drs } = useApp();
  return (
    <div className={s.tape} data-drs={drs} role="region" aria-label="Ticker tape">
      {drs && <span className={s.drs}>DRS</span>}
      <div className={s.track}>
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
