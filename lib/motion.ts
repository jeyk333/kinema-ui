"use client";

import * as React from "react";
import { MotionConfig, type Transition, type Variants } from "motion/react";

/**
 * Kinema motion language. The core components pull their springs from here, so
 * they move the same way. Wrap your app in <KinemaMotion> to retune their speed
 * and bounce at once. Components with their own choreography keep their timing.
 */
const base = {
  /** Default: quick, settles with a hint of overshoot. */
  snappy: { visualDuration: 0.28, bounce: 0.25 },
  /** Larger surfaces: dialogs, sheets, panels. */
  gentle: { visualDuration: 0.42, bounce: 0.18 },
  /** Small indicators that travel: tab pills, menu highlights. */
  glide: { visualDuration: 0.32, bounce: 0.15 },
};

export type SpringName = keyof typeof base;
export type MotionPrefs = {
  /** 1 is default. 2 is twice as fast, 0.5 half as fast. */
  speed?: number;
  /** 1 is default. 0 removes overshoot, 2 doubles it. */
  bounce?: number;
};

const MotionPrefsContext = React.createContext<Required<MotionPrefs>>({ speed: 1, bounce: 1 });

function build(speed: number, bounce: number) {
  const out = {} as Record<SpringName, Transition>;
  for (const k of Object.keys(base) as SpringName[]) {
    out[k] = {
      type: "spring",
      visualDuration: base[k].visualDuration / Math.max(speed, 0.1),
      bounce: Math.min(0.8, Math.max(0, base[k].bounce * bounce)),
    };
  }
  return out;
}

/** Default springs, for use outside components. */
export const spring = build(1, 1);

/** The springs for the current <KinemaMotion> settings. */
export function useSprings() {
  const { speed, bounce } = React.useContext(MotionPrefsContext);
  return React.useMemo(() => build(speed, bounce), [speed, bounce]);
}

/** Set motion speed and bounce for the components inside that use these springs. Also honours Reduce Motion. */
export function KinemaMotion({ speed = 1, bounce = 1, children }: MotionPrefs & { children: React.ReactNode }) {
  const value = React.useMemo(() => ({ speed, bounce }), [speed, bounce]);
  return React.createElement(
    MotionPrefsContext.Provider,
    { value },
    React.createElement(MotionConfig, { reducedMotion: "user" }, children)
  );
}

export const pressScale = 0.97;

/** Rise in from slightly below with a soft blur. Used by popovers, menus, toasts. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 6, scale: 0.98, filter: "blur(4px)" },
  visible: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, y: 4, scale: 0.98, filter: "blur(2px)" },
};

export const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduce(cb: () => void) {
  const m = window.matchMedia(REDUCE_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

/**
 * Like motion's useReducedMotion, but safe for server rendering: it reports
 * false while hydrating (matching the server HTML) and the real preference
 * right after, so pages never hit a hydration mismatch.
 */
export function useReducedMotion(): boolean {
  return React.useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE_QUERY).matches, () => false);
}
