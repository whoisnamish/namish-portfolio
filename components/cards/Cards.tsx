"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useApp } from "../AppProvider";
import { projects, RARITY, type Project } from "@/content/projects";
import TradingCard, { RarityMark } from "./TradingCard";
import { hideGuide, showGuide } from "@/lib/guide";
import { projectHref } from "@/lib/nav";
import SplitTitle from "@/components/ui/SplitTitle";
import { useLang } from "@/lib/i18n";
import { useCoarsePointer } from "@/lib/hooks";
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator } from '../liquid-glass/glass-button-group';
import s from "./Cards.module.css";

const total = projects.length;
// Critically damped: the pick, the return and the hover all settle without wobble.
const spring = { type: "spring", bounce: 0, duration: 0.55 } as const;
const lift = { type: "spring", bounce: 0, duration: 0.35 } as const;
// The arrows get pointed out the first time a preview opens in a visit.
let pointedAtArrows = false;

const num = (i: number) =>
  `${String(i + 1).padStart(3, "0")}/${String(total).padStart(3, "0")}`;

function Preview({
  index,
  morph,
  onClose,
  onStep,
}: {
  index: number;
  /** Only the card that was clicked morphs out of the fan; cards you flip to just fade in. */
  morph: boolean;
  onClose: () => void;
  onStep: (d: 1 | -1) => void;
}) {
  const reduce = useReducedMotion();
  const { t } = useLang();
  const coarse = useCoarsePointer();
  const p: Project = projects[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Once the card has landed, show how to flip through the rest.
  useEffect(() => {
    if (pointedAtArrows) return;
    const el = nextRef.current;
    const timer = window.setTimeout(() => {
      if (!el || pointedAtArrows) return;
      pointedAtArrows = true;
      showGuide({
        target: el,
        text: t(coarse ? "Use these arrows to flip through." : "Use these or ← → to flip through."),
        at: [0.5, 0.5],
      });
    }, 1400);
    return () => {
      window.clearTimeout(timer);
      if (el) hideGuide(el);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock the page behind and keep focus inside while the preview is open.
  useEffect(() => {
    const html = document.documentElement;
    const behind = Array.from(
      document.querySelectorAll<HTMLElement>(
        "#main, body > header, body > footer",
      ),
    );
    html.classList.add("panel-open");
    behind.forEach((el) => (el.inert = true));
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      html.classList.remove("panel-open");
      behind.forEach((el) => (el.inert = false));
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onStep]);

  return (
    <motion.div
      className={s.preview}
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-preview-title"
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <GlassButtonGroup className={s.close} aria-label={t("Close")} size="lg">
        <GlassButtonGroupItem asChild className="px-0">
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t("Close")}>
            <X aria-hidden="true" />
          </button>
        </GlassButtonGroupItem>
      </GlassButtonGroup>

      <div
        className={s.stage}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <GlassButtonGroup className={`${s.step} ${s.prev}`} aria-label={t("Previous card")} size="lg">
          <GlassButtonGroupItem className="px-0" onClick={() => onStep(-1)} aria-label={t("Previous card")}>
            <ChevronLeft aria-hidden="true" />
          </GlassButtonGroupItem>
        </GlassButtonGroup>

        <motion.div
          key={p.id}
          layoutId={reduce || !morph ? undefined : `card-${p.id}`}
          initial={morph ? undefined : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={spring}
          className={s.big}
        >
          <TradingCard p={p} no={index + 1} total={total} />
        </motion.div>

        <motion.div
          key={`info-${p.id}`}
          className={s.info}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{
            opacity: 1,
            x: 0,
            transition: { delay: reduce ? 0 : 0.18, duration: 0.35 },
          }}
        >
          <p className={s.rarity} data-rarity={p.rarity}>
            <RarityMark rarity={p.rarity} /> {t(RARITY[p.rarity].label)} ·{" "}
            {num(index)}
          </p>
          <h2 id="card-preview-title" className={s.title}>
            {t(p.title)}
          </h2>
          <p className={s.status}>
            {t(p.category)} · {t(p.statusLabel)}
          </p>
          <p className={s.blurb}>{t(p.blurb)}</p>
          <ul className={s.tags}>
            {p.tags.map((tag) => (
              <li key={tag}>{t(tag)}</li>
            ))}
          </ul>
          <GlassButtonGroup className={s.actions} aria-label={t("Project links")} size="lg">
            <GlassButtonGroup className="bg-[var(--accent)] text-[var(--on-accent)]">
              <GlassButtonGroupItem asChild>
                <Link href={projectHref(p.id)}>
                  {t("Read the full story")} <ArrowRight aria-hidden="true" />
                </Link>
              </GlassButtonGroupItem>
            </GlassButtonGroup>
            {(p.link || p.repo) && (
              <GlassButtonGroup>
                {p.link && (
                  <GlassButtonGroupItem asChild>
                    <a href={p.link} target="_blank" rel="noopener noreferrer">
                      {t("Open it")} <ArrowUpRight aria-hidden="true" />
                    </a>
                  </GlassButtonGroupItem>
                )}
                {p.link && p.repo && <GlassButtonGroupSeparator />}
                {p.repo && (
                  <GlassButtonGroupItem asChild>
                    <a href={p.repo} target="_blank" rel="noopener noreferrer">
                      {t("See the code")} <ArrowUpRight aria-hidden="true" />
                    </a>
                  </GlassButtonGroupItem>
                )}
              </GlassButtonGroup>
            )}
          </GlassButtonGroup>
        </motion.div>

        <GlassButtonGroup className={`${s.step} ${s.next}`} aria-label={t("Next card")} size="lg">
          <GlassButtonGroupItem asChild className="px-0">
            <button ref={nextRef} type="button" onClick={() => onStep(1)} aria-label={t("Next card")}>
              <ChevronRight aria-hidden="true" />
            </button>
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>
    </motion.div>
  );
}

/** Every project as a big collectible card, fanned out under the hero. Click one to see it full screen. */
export default function Cards() {
  const { sfx } = useApp();
  const { t } = useLang();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const [origin, setOrigin] = useState<number | null>(null);
  const [lifted, setLifted] = useState<number | null>(null);
  // A card hovered with the mouse for five steady seconds gets the guide cursor, once per card.
  const byMouse = useRef(false);
  const hinted = useRef(new Set<number>());
  // As the section scrolls up, the heading sinks and the cards slide over it.
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const headY = useTransform(scrollYProgress, [0.25, 0.65], [0, 260], { clamp: true });
  const headScale = useTransform(scrollYProgress, [0.25, 0.65], [1, 0.9], { clamp: true });
  const headFade = useTransform(scrollYProgress, [0.3, 0.7], [1, 0.4], { clamp: true });
  const [mounted, setMounted] = useState(false);
  // Wide screens fan the cards out; narrow ones get a flat swipe row (matches the CSS breakpoint).
  const [fanned, setFanned] = useState(true);
  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 901px)");
    const sync = () => setFanned(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (lifted === null || open !== null || !byMouse.current || hinted.current.has(lifted)) return;
    const i = lifted;
    const card = () =>
      document.querySelector<HTMLElement>(`[data-card="${projects[i].id}"]`);
    const timer = window.setTimeout(() => {
      const el = card();
      if (!el) return;
      hinted.current.add(i);
      showGuide({ target: el, text: t("Like this one? Click here to know more.") });
    }, 5000);
    return () => {
      window.clearTimeout(timer);
      // moving off the card takes the hint with it
      const el = card();
      if (el) hideGuide(el);
    };
  }, [lifted, open, t]);

  const close = useCallback(() => {
    const i = origin;
    setOpen(null);
    setOrigin(null);
    if (i !== null) {
      window.setTimeout(
        () =>
          document
            .querySelector<HTMLElement>(
              `[data-card="${projects[i].id}"] button`,
            )
            ?.focus({ preventScroll: true }),
        60,
      );
    }
  }, [origin]);

  const step = useCallback(
    (d: 1 | -1) => {
      sfx("click");
      setOpen((i) => (i === null ? i : (i + d + total) % total));
    },
    [sfx],
  );

  return (
    <section
      ref={sectionRef}
      id="cards"
      className={s.section}
      aria-labelledby="projects-title"
    >
      <motion.h2
        id="projects-title"
        className={s.heading}
        style={reduce ? undefined : { y: headY, scale: headScale, opacity: headFade }}
      >
        <SplitTitle text={t("Projects")} />
      </motion.h2>
      <ol
        className={s.fan}
        data-lifted={lifted !== null || undefined}
        style={{ "--n": total } as React.CSSProperties}
        onPointerLeave={() => setLifted(null)}
      >
        {projects.map((p, i) => {
          const o = i - (total - 1) / 2;
          // Same overall fan however many cards: the outer ones tilt 15deg and drop about 88px.
          const edge = Math.max(1, (total - 1) / 2);
          const tilt = (o / edge) * 15;
          const drop = (o / edge) ** 2 * 87.5;
          const up = lifted === i;
          // The tilt lives on the motion layer, so picking a card animates it upright instead of snapping.
          const pose = !fanned
            ? { rotate: 0, y: 0, scale: 1 }
            : up
              ? { rotate: 0, y: -36, scale: 1.06 }
              : { rotate: tilt, y: drop, scale: 1 };
          return (
          <li
            key={p.id}
            className={s.slot}
            data-card={p.id}
            data-up={up || undefined}
            style={{ "--o": o } as React.CSSProperties}
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              byMouse.current = true;
              setLifted(i);
            }}
            onFocus={() => {
              byMouse.current = false;
              setLifted(i);
            }}
            onBlur={() => setLifted((l) => (l === i ? null : l))}
          >
            {origin !== i ? (
              <motion.div
                layoutId={reduce ? undefined : `card-${p.id}`}
                initial={false}
                animate={pose}
                transition={reduce ? { duration: 0 } : up ? lift : spring}
                className={s.cardWrap}
              >
                <TradingCard
                  p={p}
                  no={i + 1}
                  total={total}
                  onOpen={() => {
                    sfx("click");
                    setLifted(null);
                    setOrigin(i);
                    setOpen(i);
                  }}
                />
                <span className={s.dim} aria-hidden="true" />
              </motion.div>
            ) : (
              <span
                className={s.ghost}
                aria-hidden="true"
                style={fanned ? { rotate: `${tilt}deg`, translate: `0 ${drop}px` } : undefined}
              />
            )}
          </li>
          );
        })}
      </ol>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open !== null && (
              <Preview
                index={open}
                morph={open === origin}
                onClose={close}
                onStep={step}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
