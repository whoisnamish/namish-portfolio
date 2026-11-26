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
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useApp } from "../AppProvider";
import { projects, RARITY, type Project } from "@/content/projects";
import TradingCard, { RarityMark } from "./TradingCard";
import { hideGuide, showGuide } from "@/lib/guide";
import s from "./Cards.module.css";

const total = projects.length;
// Critically damped: the pick, the return and the hover all settle without wobble.
const spring = { type: "spring", bounce: 0, duration: 0.55 } as const;
const lift = { type: "spring", bounce: 0, duration: 0.35 } as const;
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
  const p: Project = projects[index];
  const closeRef = useRef<HTMLButtonElement>(null);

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
      <button
        ref={closeRef}
        type="button"
        className={s.close}
        onClick={onClose}
        aria-label="Close"
      >
        <X size={20} aria-hidden="true" />
      </button>

      <div
        className={s.stage}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <button
          type="button"
          className={`${s.step} ${s.prev}`}
          onClick={() => onStep(-1)}
          aria-label="Previous card"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>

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
            <RarityMark rarity={p.rarity} /> {RARITY[p.rarity].label} ·{" "}
            {num(index)}
          </p>
          <h2 id="card-preview-title" className={s.title}>
            {p.title}
          </h2>
          <p className={s.status}>
            {p.category} · {p.statusLabel}
          </p>
          <p className={s.blurb}>{p.blurb}</p>
          <ul className={s.tags}>
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {p.link && (
            <a
              className={s.open}
              href={p.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open it <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </motion.div>

        <button
          type="button"
          className={`${s.step} ${s.next}`}
          onClick={() => onStep(1)}
          aria-label="Next card"
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}

/** Every project as a big collectible card, fanned out under the hero. Click one to see it full screen. */
export default function Cards() {
  const { sfx } = useApp();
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
      showGuide({ target: el, text: "Like this one? Click here to know more." });
    }, 5000);
    return () => {
      window.clearTimeout(timer);
      // moving off the card takes the hint with it
      const el = card();
      if (el) hideGuide(el);
    };
  }, [lifted, open]);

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
        aria-label="Projects"
        style={reduce ? undefined : { y: headY, scale: headScale, opacity: headFade }}
      >
        {"Projects".split("").map((ch, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className={s.letter}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: "0.6em", filter: "blur(10px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.6 }}
            transition={
              reduce
                ? { duration: 0.3 }
                : { type: "spring", bounce: 0, duration: 0.8, delay: i * 0.045 }
            }
          >
            {ch}
          </motion.span>
        ))}
      </motion.h2>
      <ol
        className={s.fan}
        data-lifted={lifted !== null || undefined}
        style={{ "--n": total } as React.CSSProperties}
        onPointerLeave={() => setLifted(null)}
      >
        {projects.map((p, i) => {
          const o = i - (total - 1) / 2;
          const up = lifted === i;
          // The tilt lives on the motion layer, so picking a card animates it upright instead of snapping.
          const pose = !fanned
            ? { rotate: 0, y: 0, scale: 1 }
            : up
              ? { rotate: 0, y: -36, scale: 1.06 }
              : { rotate: o * 6, y: o * o * 14, scale: 1 };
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
                style={fanned ? { rotate: `${o * 6}deg`, translate: `0 ${o * o * 14}px` } : undefined}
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
