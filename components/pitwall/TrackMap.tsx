'use client';

import { TRACK_H, TRACK_W, track, type Corner } from '@/lib/track';
import s from './TrackMap.module.css';

interface Props {
  /** 0 to 1, where the car is on the lap */
  progress: number;
  corners: Corner[];
  /** index of the corner the car is at */
  active?: number;
  onCorner?: (i: number) => void;
  /** smaller labels and markers, for the pit wall preview */
  compact?: boolean;
  className?: string;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** The figure-8 circuit drawn like a telemetry map, with corners, a driven trail and the car. */
export default function TrackMap({ progress, corners, active = -1, onCorner, compact, className }: Props) {
  const car = track.at(progress);
  const start = track.at(0);
  const bridgeDone = clamp((progress - track.bridgeFrom) / (track.bridgeTo - track.bridgeFrom));

  return (
    <svg
      className={`${s.map} ${compact ? s.compact : ''} ${className ?? ''}`}
      viewBox={`0 0 ${TRACK_W} ${TRACK_H}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id="trk-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <path className={s.asphalt} d={track.d} />
      <path className={s.glow} d={track.d} filter="url(#trk-glow)" />
      <path className={s.line} d={track.d} />
      <path className={s.driven} d={track.d} pathLength={1} strokeDasharray={`${progress} 2`} />

      {/* the crossover: the second pass runs over a bridge */}
      <path className={s.cut} d={track.bridge} />
      <path className={s.asphalt} d={track.bridge} />
      <path className={s.glow} d={track.bridge} filter="url(#trk-glow)" />
      <path className={s.line} d={track.bridge} />
      <path className={s.driven} d={track.bridge} pathLength={1} strokeDasharray={`${bridgeDone} 2`} />

      {/* start / finish */}
      <g transform={`translate(${start.x} ${start.y}) rotate(${start.angle + 90})`}>
        <rect className={s.finish} x={-16} y={-3} width={32} height={6} />
      </g>

      {corners.map((c, i) => {
        const p = track.at(c.pos);
        const isActive = i === active;
        return (
          <g
            key={c.id}
            className={s.corner}
            data-state={c.state}
            data-active={isActive || undefined}
            data-passed={c.pos <= progress + 0.002 || undefined}
            transform={`translate(${p.x} ${p.y})`}
            onClick={onCorner ? () => onCorner(i) : undefined}
          >
            {isActive && <circle className={s.ring} r={compact ? 16 : 20} />}
            <circle className={s.dot} r={compact ? 7 : c.sector === 2 ? 11 : 8} />
            {!compact && (
              <text className={s.label} y={-18} textAnchor="middle">
                T{c.n} {c.code}
              </text>
            )}
          </g>
        );
      })}

      <g className={s.car} transform={`translate(${car.x} ${car.y}) rotate(${car.angle})`}>
        <circle className={s.carGlow} r={compact ? 14 : 18} />
        <path className={s.carBody} d={compact ? 'M9,0 L-6,-6 L-3,0 L-6,6Z' : 'M12,0 L-8,-8 L-4,0 L-8,8Z'} />
      </g>
    </svg>
  );
}
