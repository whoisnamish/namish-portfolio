'use client';

// Adapted from the Osmo parallax resource (osmo.supply), via 21st.dev.
// Changes from the original: props instead of hard-coded copy, GSAP work scoped to
// this component (the original killed every ScrollTrigger on the page), the Lenis
// ticker removed on unmount, and no parallax or smooth scrolling under reduced motion.

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { cn } from '@/lib/utils';

const DEFAULT_LAYERS = {
  back: 'https://cdn.21st.dev/assets/mirror/a4/a43f4eae3459c461345ee676f12d6e1ddca65e8a5279a5af00d475b17ff83aea.webp',
  middle: 'https://cdn.21st.dev/assets/mirror/50/50ca6a0d36d2780bfcb469d6db7eaec0be7e0d2961ba69a63d2a1473b040338d.webp',
  front: 'https://cdn.21st.dev/assets/mirror/e1/e1c8137b5f971c3b3ec1a0f9e79b9c17018767005f844a10082b890472afecfb.webp',
};


type Props = {
  title: string;
  eyebrow?: string;
  layers?: Partial<typeof DEFAULT_LAYERS>;
  className?: string;
  children?: React.ReactNode;
};

/**
 * Scroll-linked parallax for every `[data-parallax-depth]` element inside `rootRef`.
 * Each moves down by its depth (in % of its own height) while the root scrolls out of view.
 * Also turns on Lenis smooth scrolling while mounted. Does nothing under reduced motion.
 */
export function useParallax(
  rootRef: React.RefObject<HTMLElement | null>,
  { smooth = false, start = '0% 0%', end = '100% 0%' }: { smooth?: boolean; start?: string; end?: string } = {},
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root, start, end, scrub: 0 },
      });
      root.querySelectorAll<HTMLElement>('[data-parallax-depth]').forEach((el, i) => {
        tl.to(el, { yPercent: Number(el.dataset.parallaxDepth) || 0, ease: 'none' }, i === 0 ? undefined : '<');
      });
    }, root);

    if (!smooth) return () => ctx.revert();

    // Smooth wheel scrolling (one owner per page), kept out of dialogs so the terminal and game scroll natively.
    const lenis = new Lenis({ prevent: (node) => !!node.closest?.('dialog') });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      ctx.revert();
    };
  }, [rootRef, smooth, start, end]);
}

export function ParallaxComponent({ title, eyebrow, layers, className, children }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const img = { ...DEFAULT_LAYERS, ...layers };

  useParallax(rootRef, { smooth: true });

  const layerImg = 'pointer-events-none absolute left-0 top-[-17.5%] h-[117.5%] w-full max-w-none object-cover';

  return (
    <div ref={rootRef} className={cn('relative w-full overflow-hidden', className)}>
      <section className="relative z-[2] flex min-h-svh items-center justify-center" aria-label={title}>
        <div className="absolute left-0 top-0 h-[120%] w-full">
          <div className="absolute left-0 top-0 h-full w-full overflow-hidden">
            <img src={img.back} width={800} loading="eager" alt="" data-parallax-depth={70} className={layerImg} />
            <img src={img.middle} width={800} loading="eager" alt="" data-parallax-depth={55} className={layerImg} />
            <div
              data-parallax-depth={40}
              className="absolute left-0 top-0 flex h-svh w-full flex-col items-center justify-center px-4 text-center"
            >
              {eyebrow && (
                <p className="mb-3 text-[clamp(0.9375rem,1.4vw,1.1875rem)] font-semibold tracking-[-0.01em] text-white/80">
                  {eyebrow}
                </p>
              )}
              <h2 className="m-0 text-[clamp(4.5rem,17vw,13rem)] font-bold leading-none tracking-[-0.05em] text-white">
                {title}
              </h2>
            </div>
            <img src={img.front} width={800} loading="eager" alt="" data-parallax-depth={10} className={layerImg} />
          </div>
          {/* blends the last layer into the page below */}
          <div className="absolute bottom-0 left-0 z-30 h-1/5 w-full bg-gradient-to-b from-transparent to-[var(--bg)]" />
          <div className="absolute -bottom-px left-0 z-20 h-0.5 w-full bg-[var(--bg)]" />
        </div>
      </section>
      {children && <section className="relative flex min-h-svh items-center justify-center">{children}</section>}
    </div>
  );
}
