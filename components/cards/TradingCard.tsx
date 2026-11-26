"use client";

import { useRef } from "react";
import { Flag, FlaskConical, Hammer, PenLine } from "lucide-react";
import {
  RARITY,
  type Project,
  type ProjectCategory,
  type Rarity,
} from "@/content/projects";
import { useReducedMotion } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";
import s from "./TradingCard.module.css";

const TYPE_ICON: Record<ProjectCategory, typeof Flag> = {
  Research: FlaskConical,
  Build: Hammer,
  Initiative: Flag,
  Writing: PenLine,
};

/** Rarity marks, all original: dot, diamond, star, eight-point burst. */
export function RarityMark({
  rarity,
  size = 14,
}: {
  rarity: Rarity;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 20 20",
    "aria-hidden": true,
  } as const;
  switch (rarity) {
    case "common":
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="5" fill="currentColor" />
        </svg>
      );
    case "uncommon":
      return (
        <svg {...common}>
          <path d="M10 3 17 10 10 17 3 10Z" fill="currentColor" />
        </svg>
      );
    case "rare":
      return (
        <svg {...common}>
          <path
            d="M10 2.5 12.2 7.6 17.6 7.9 13.4 11.3 14.8 16.6 10 13.6 5.2 16.6 6.6 11.3 2.4 7.9 7.8 7.6Z"
            fill="currentColor"
          />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path
            d="M10 1 11.6 6.2 16.4 3.6 13.8 8.4 19 10 13.8 11.6 16.4 16.4 11.6 13.8 10 19 8.4 13.8 3.6 16.4 6.2 11.6 1 10 6.2 8.4 3.6 3.6 8.4 6.2Z"
            fill="currentColor"
          />
        </svg>
      );
  }
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++)
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Abstract art for the card window, drawn from the project id so each card is different but stable. */
function CardArt({ id, type }: { id: string; type: ProjectCategory }) {
  const r = rng(hash(id));
  const grid = (
    <g className={s.artGrid}>
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`v${i}`} x1={i * 25} y1={0} x2={i * 25} y2={120} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 25} x2={200} y2={i * 25} />
      ))}
    </g>
  );

  let body: React.ReactNode;
  if (type === "Research") {
    let y = 90 - r() * 10;
    const pts: string[] = [];
    for (let x = 0; x <= 200; x += 12.5) {
      y = Math.max(18, Math.min(104, y - (r() - 0.32) * 16));
      pts.push(`${x},${y.toFixed(1)}`);
    }
    body = (
      <>
        {Array.from({ length: 12 }, (_, i) => {
          const h = 8 + r() * 30;
          return (
            <rect
              key={i}
              className={s.artBar}
              x={6 + i * 16}
              y={120 - h}
              width={9}
              height={h}
              rx={1.5}
            />
          );
        })}
        <polyline className={s.artLineGlow} points={pts.join(" ")} />
        <polyline className={s.artLine} points={pts.join(" ")} />
      </>
    );
  } else if (type === "Build") {
    body = (
      <>
        {Array.from({ length: 14 }, (_, i) => {
          const w = 16 + Math.floor(r() * 3) * 14;
          const x = 10 + Math.floor(r() * 8) * 22;
          const y = 12 + Math.floor(r() * 4) * 24;
          return (
            <rect
              key={i}
              className={i % 4 === 0 ? s.artBlockHot : s.artBlock}
              x={x}
              y={y}
              width={w}
              height={18}
              rx={3}
            />
          );
        })}
      </>
    );
  } else if (type === "Initiative") {
    const rows = [16, 38, 60, 82, 104];
    body = (
      <>
        {rows.slice(0, 4).map((y, i) => (
          <path
            key={i}
            className={s.artLine}
            d={`M14 ${y} H54 V${y + 11} H90`}
          />
        ))}
        <path className={s.artLine} d="M90 27 H120 V49 H150 M90 71 H120 V49" />
        <path className={s.artLine} d="M150 49 H186" />
        <circle className={s.artBlockHot} cx={186} cy={49} r={7} />
        {rows.map((y, i) => (
          <circle key={i} className={s.artDot} cx={14} cy={y} r={3.5} />
        ))}
      </>
    );
  } else {
    body = (
      <>
        {Array.from({ length: 8 }, (_, i) => {
          const w = 60 + r() * 120;
          return (
            <rect
              key={i}
              className={i === 3 ? s.artBlockHot : s.artBlock}
              x={12}
              y={12 + i * 13}
              width={w}
              height={5}
              rx={2.5}
            />
          );
        })}
      </>
    );
  }

  return (
    <svg
      className={s.art}
      viewBox="0 0 200 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {grid}
      {body}
    </svg>
  );
}

function Pips({ value }: { value: number }) {
  return (
    <span className={s.pips} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} data-on={i < value || undefined} />
      ))}
    </span>
  );
}

interface Props {
  p: Project;
  no: number;
  total: number;
  /** Turns the card into a button that opens it. */
  onOpen?: () => void;
  /** Follow the pointer with a 3D tilt and a light sheen. */
  tilt?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function TradingCard({
  p,
  no,
  total,
  onOpen,
  tilt = true,
  className,
  style,
}: Props) {
  const reduce = useReducedMotion();
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const Icon = TYPE_ICON[p.category];
  const num = `${String(no).padStart(3, "0")}/${String(total).padStart(3, "0")}`;
  const canTilt = tilt && !reduce;

  // One style write per frame, however fast the pointer events arrive.
  const frame = useRef(0);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || !canTilt || e.pointerType === "touch") return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
      el.style.setProperty("--rx", `${((0.5 - y) * 14).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((x - 0.5) * 18).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      el.dataset.hover = "true";
    });
  };
  const leave = () => {
    const el = ref.current;
    cancelAnimationFrame(frame.current);
    if (!el) return;
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
    delete el.dataset.hover;
  };
  // On touch: a quick shine sweep instead of the tilt.
  const tap = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || reduce || e.pointerType !== "touch") return;
    el.dataset.flash = "false";
    void el.offsetWidth;
    el.dataset.flash = "true";
  };

  const face = (
    <div className={s.shell}>
      <div
        ref={ref}
        className={`${s.card} ${className ?? ""}`}
        data-rarity={p.rarity}
        style={style}
        onPointerMove={move}
        onPointerLeave={leave}
        onPointerDown={tap}
      >
        <div className={s.frame}>
          <header className={s.head}>
            <span className={s.type} title={t(p.category)}>
              <Icon aria-hidden="true" />
            </span>
            <h3 className={s.name}>{t(p.title)}</h3>
            <span className={s.rarity} title={t(RARITY[p.rarity].label)}>
              <RarityMark rarity={p.rarity} />
            </span>
          </header>
          <div className={s.window}>
            <CardArt id={p.id} type={p.category} />
          </div>
          <p className={s.typeLine}>
            {t(p.category)} · {t(p.statusLabel)}
          </p>
          <p className={s.move}>
            <b>{t(p.move.name)}</b> {t(p.move.text)}
          </p>
          <dl className={s.stats}>
            <div>
              <dt>{t("Difficulty")}</dt>
              <dd>
                <Pips value={p.stats.difficulty} />
                <span className="sr-only">{t("{n} of 10", { n: p.stats.difficulty })}</span>
              </dd>
            </div>
            <div>
              <dt>{t("Impact")}</dt>
              <dd>
                <Pips value={p.stats.impact} />
                <span className="sr-only">{t("{n} of 10", { n: p.stats.impact })}</span>
              </dd>
            </div>
            <div>
              <dt>{t("Progress")}</dt>
              <dd>
                <Pips value={p.stats.progress} />
                <span className="sr-only">{t("{n} of 10", { n: p.stats.progress })}</span>
              </dd>
            </div>
          </dl>
          <footer className={s.foot}>
            <span>{num}</span>
            <span>{t(RARITY[p.rarity].label)}</span>
          </footer>
        </div>
        <span className={s.foil} aria-hidden="true" />
        <span className={s.sheen} aria-hidden="true" />
      </div>
    </div>
  );

  if (!onOpen) return face;
  return (
    <button
      type="button"
      className={s.btn}
      onClick={onOpen}
      aria-label={t("{title}. {rarity} card, {num}. Open details", { title: t(p.title), rarity: t(RARITY[p.rarity].label), num })}
    >
      {face}
    </button>
  );
}
