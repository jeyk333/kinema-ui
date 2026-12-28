"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Reaction = { emoji: string; label: string; count: number; reacted?: boolean };

/**
 * Emoji reactions that feel good to press. Reacting bursts a ring of
 * particles, pops the emoji and rolls the counter up; un-reacting rolls it
 * back down. Each pill is a toggle button with a full label.
 */
function ReactionBar({
  reactions: reactionsProp,
  defaultReactions = [],
  onReactionsChange,
  className,
}: {
  reactions?: Reaction[];
  defaultReactions?: Reaction[];
  onReactionsChange?: (reactions: Reaction[]) => void;
  className?: string;
}) {
  const [inner, setInner] = React.useState(defaultReactions);
  const reactions = reactionsProp ?? inner;
  const toggle = (i: number) => {
    const next = reactions.map((r, n) => (n === i ? { ...r, reacted: !r.reacted, count: r.count + (r.reacted ? -1 : 1) } : r));
    if (!reactionsProp) setInner(next);
    onReactionsChange?.(next);
  };
  return (
    <div data-slot="reaction-bar" role="group" aria-label="Reactions" className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {reactions.map((r, i) => (
        <ReactionPill key={r.emoji} reaction={r} onToggle={() => toggle(i)} />
      ))}
    </div>
  );
}

function ReactionPill({ reaction: r, onToggle }: { reaction: Reaction; onToggle: () => void }) {
  const reduce = useReducedMotion();
  const [bursts, setBursts] = React.useState<number[]>([]);
  const prev = React.useRef(r.count);
  const dir = r.count >= prev.current ? 1 : -1;
  React.useEffect(() => {
    prev.current = r.count;
  }, [r.count]);

  return (
    <motion.button
      type="button"
      aria-pressed={!!r.reacted}
      aria-label={`${r.label}: ${r.count}`}
      data-slot="reaction-bar-item"
      data-state={r.reacted ? "on" : "off"}
      onClick={() => {
        if (!r.reacted && !reduce) setBursts((b) => [...b, Date.now()]);
        onToggle();
      }}
      whileTap={{ scale: 0.9 }}
      className={cn(
        "relative inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40",
        r.reacted ? "border-ring/40 bg-ring/10 text-foreground" : "bg-background text-muted-foreground hover:bg-accent"
      )}
    >
      <span className="relative grid place-items-center">
        <motion.span key={r.reacted ? "on" : "off"} className="text-base leading-none" initial={r.reacted && !reduce ? { scale: 0.4, rotate: -20 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.6 }}>
          {r.emoji}
        </motion.span>
        <AnimatePresence>
          {bursts.map((id) => (
            <Burst key={id} emoji={r.emoji} onDone={() => setBursts((b) => b.filter((x) => x !== id))} />
          ))}
        </AnimatePresence>
      </span>
      <span className="relative inline-flex h-5 min-w-[1ch] overflow-hidden font-medium tabular-nums">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.span
            key={r.count}
            custom={dir}
            variants={{ enter: (d: number) => ({ y: d > 0 ? "100%" : "-100%", opacity: 0 }), center: { y: 0, opacity: 1 }, exit: (d: number) => ({ y: d > 0 ? "-100%" : "100%", opacity: 0 }) }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.2 }}
            className="leading-5"
          >
            {r.count}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  );
}

function Burst({ emoji, onDone }: { emoji: string; onDone: () => void }) {
  const n = 8;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + 0.3;
        const d = 22 + (i % 3) * 6;
        const mini = i % 2 === 0;
        return (
          <motion.span
            key={i}
            className={cn("absolute", mini ? "text-[9px]" : "size-1.5 rounded-full bg-ring")}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
            animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d - 4, opacity: 0, scale: mini ? 1 : 0.4 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.3, 1] }}
            onAnimationComplete={i === 0 ? onDone : undefined}
          >
            {mini ? emoji : null}
          </motion.span>
        );
      })}
      <motion.span className="absolute size-7 rounded-full border-2 border-ring/60" initial={{ scale: 0.3, opacity: 1 }} animate={{ scale: 1.6, opacity: 0 }} transition={{ duration: 0.45, ease: "easeOut" }} />
    </span>
  );
}

export { ReactionBar };
export type { Reaction };
