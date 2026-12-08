# Guide cursor handoff

The blue “clicky” cursor that flies across the page, points at something and types a short hint in a speech bubble.

| File | Role |
| --- | --- |
| `lib/guide.ts` | Public API: `showGuide()`, `hideGuide()`, event names |
| `components/GuideCursor.tsx` | The renderer. Mounted once in `components/AppShell.tsx` |
| `components/GuideCursor.module.css` | Arrow, bubble, caret styles |
| `components/HeroNudge.tsx`, `components/cards/Cards.tsx`, `components/Footer.tsx` | The three places that trigger it |

## API

```ts
import { showGuide, hideGuide } from '@/lib/guide';

showGuide({
  target: el,              // HTMLElement to point at (must be in the DOM)
  text: 'Use these arrows to flip through.',
  duration: 5000,          // optional, total ms on screen (default 5000)
  at: [0.62, 0.58],        // optional, where the tip lands as fractions of the target's width/height
});

hideGuide();      // hide whatever is showing
hideGuide(el);    // hide only if it is pointing at el
```

It is a window event bus (`guide:show` / `guide:hide` CustomEvents), so any component can call it without props or context. A new `showGuide` replaces the current one (each request gets an incrementing `key`, which restarts the animation via `AnimatePresence`).

## Look

- **Arrow:** 22×24 SVG pointer, fill `#2563eb`, 1.5px white stroke, `drop-shadow(0 2px 6px rgb(0 0 0 / .35))`. The tip is the element's top-left, so `transform-origin: 2px 2px`.
- **Bubble:** same blue, white 15px semibold text, `padding: 9px 13px`, radius `4px 14px 14px 14px` (the sharp corner points back at the arrow), inset 1px white hairline at 18%, blue glow shadow `0 10px 30px -8px rgb(37 99 235 / .6)`. Sits 16px right and 22px below the tip. Max width `min(260px, 100vw - 24px)`.
- Layer: `position: fixed`, `z-index: 90`, `pointer-events: none` (it never blocks clicks). `aria-hidden`, with the text mirrored into a `polite` live region for screen readers.

## Animation timeline

1. **Appear (0 ms):** the cursor jumps to a start point and fades/scales in: opacity 0 → 1, scale 0.6 → 1 over 250 ms.
   - Start point: 28px right and 22px below the visitor's own mouse (last `pointermove` with `pointerType === 'mouse'`), so it looks like it peels off your cursor. On touch or before any mouse move, it starts just off the bottom-right corner (`innerWidth - 60, innerHeight + 30`).
2. **Glide (0 → 900 ms):** x and y are two separate Motion values, each animated with a critically damped spring (`type: 'spring', bounce: 0, duration: 0.9`). Separate axes keep the path natural when the distances differ.
3. **Land:** when the y spring finishes, the bubble pops in: opacity 0 → 1, scale 0.6 → 1, spring `bounce: 0, duration: 0.35`, growing from its top-left corner (top-right when flipped).
4. **Type:** the hint types one character every **26 ms**, with a 2px blinking caret (`0.9s steps(1)`) until done. An invisible full copy of the text (`.ghost`) sizes the bubble up front, so it never grows or reflows while typing.
5. **Hold:** stays until `duration` (default 5 s from the start) runs out.
6. **Exit:** fades to opacity 0 and scale 0.9 over 300 ms.

## Behaviour

- **Follows the target:** after landing, a `requestAnimationFrame` loop re-reads the target's rect every frame and pins the cursor to it, so it stays put while the page scrolls. If the target leaves the DOM, the guide ends.
- **Dismiss early:** any `pointerdown` anywhere or the `Escape` key (both listened in the capture phase).
- **Edges:** the landing point is clamped 12px inside the viewport. If the target sits in the right 300px *and* the right half of the screen, the bubble flips to the left of the arrow (`data-flip`). After it renders, a layout effect measures it and slides it sideways (via the CSS `translate` property) so it stays 8px inside the screen on narrow phones.
- **Reduced motion:** no glide, no scale. It appears in place at the target and the full text shows at once.
- **Cleanup:** every request cancels its springs, rAF loop, typing interval, timeout and listeners when it ends or is replaced.

## Where it fires (each once per visit, using module-level flags)

| Trigger | File | Target | Text |
| --- | --- | --- | --- |
| 8 s idle on the hero (scrollY ≤ 80) | `HeroNudge.tsx` | “See my work” button | Start here. My projects are just below. |
| 1.4 s after the first card preview opens | `cards/Cards.tsx` | Next arrow | Use these or ← → to flip through. (touch: “Use these arrows to flip through.”) |
| Footer 60% visible, after scrolling ≥ 300px | `Footer.tsx` | Email link | Made it to the end? Say hi here. |

The footer trigger retries every 800 ms while the loader, terminal or a preview panel is open, so it never shows on top of them. All texts go through `t()` and have Japanese versions in `content/ja.ts`.

## Tuning knobs

In `GuideCursor.tsx`: `BLUE`, `TYPE_MS` (26), `FLY` (0.9 s), `BUBBLE_ROOM` (300 px), the default `duration` (5000) and `at` ([0.62, 0.58]).
