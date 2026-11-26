/**
 * The guide cursor: a blue cursor that glides over to something on the page,
 * types a short hint next to it, then leaves after a few seconds.
 *
 * Call showGuide() from anywhere; <GuideCursor /> (mounted once in AppShell) draws it.
 */

export interface GuideRequest {
  /** The element to point at. */
  target: HTMLElement;
  /** One or two short lines. */
  text: string;
  /** How long it stays on screen in total, in ms. Defaults to 5000. */
  duration?: number;
  /** Where on the target the tip lands, as fractions of its width and height. Defaults to 0.62, 0.58. */
  at?: [number, number];
}

const SHOW = 'guide:show';
const HIDE = 'guide:hide';

export function showGuide(req: GuideRequest): void {
  window.dispatchEvent(new CustomEvent<GuideRequest>(SHOW, { detail: req }));
}

/** Hides the guide. Pass a target to hide it only if it is pointing at that element. */
export function hideGuide(target?: HTMLElement): void {
  window.dispatchEvent(new CustomEvent<HTMLElement | undefined>(HIDE, { detail: target }));
}

export const GUIDE_EVENTS = { SHOW, HIDE } as const;
