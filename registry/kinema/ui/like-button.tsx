"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The heart, done properly. Tap and it squashes, pops with a ring and a spray
 * of dots, and the count rolls up. Hold it down to send a stream of little
 * hearts floating up. Tap again to unlike.
 */
function LikeButton({
  liked: likedProp,
  defaultLiked = false,
  onLikedChange,
  count,
  color = "oklch(0.64 0.22 15)",
  size = "md",
  className,
}: {
  liked?: boolean;
  defaultLiked?: boolean;
  onLikedChange?: (liked: boolean) => void;
  /** Count before this user's like. */
  count?: number;
  color?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultLiked);
  const liked = likedProp ?? inner;
  const [burst, setBurst] = React.useState(0);
  const [floaters, setFloaters] = React.useState<{ id: number; x: number; r: number }[]>([]);
  const hold = React.useRef<ReturnType<typeof setInterval>>(undefined);
  const held = React.useRef(false);
  const px = { sm: 16, md: 22, lg: 30 }[size];

  const toggle = () => {
    const next = !liked;
    if (likedProp === undefined) setInner(next);
    onLikedChange?.(next);
    if (next) setBurst((b) => b + 1);
  };
  const startHold = () => {
    if (reduce) return;
    held.current = false;
    hold.current = setInterval(() => {
      held.current = true;
      if (!liked && likedProp === undefined) setInner(true);
      const id = Math.random();
      setFloaters((f) => [...f.slice(-14), { id, x: (Math.random() - 0.5) * 40, r: (Math.random() - 0.5) * 40 }]);
      setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 1200);
    }, 110);
  };
  const endHold = () => clearInterval(hold.current);
  React.useEffect(() => () => clearInterval(hold.current), []);

  const n = count !== undefined ? count + (liked ? 1 : 0) : undefined;

  return (
    <button
      type="button"
      data-slot="like-button"
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      onPointerDown={startHold}
      onPointerUp={endHold}
      onPointerLeave={endHold}
      onClick={() => {
        if (held.current) {
          held.current = false;
          if (!liked) onLikedChange?.(true);
          return;
        }
        toggle();
      }}
      className={cn("group relative inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/50", className)}
      style={{ color: liked ? color : undefined }}
    >
      <span className="relative grid place-items-center" style={{ width: px, height: px }}>
        <motion.svg
          key={burst}
          viewBox="0 0 24 24"
          width={px}
          height={px}
          initial={burst && !reduce ? { scale: 0.2 } : false}
          animate={{ scale: 1 }}
          whileTap={reduce ? undefined : { scale: 0.8 }}
          transition={{ type: "spring", visualDuration: 0.35, bounce: 0.6 }}
          aria-hidden="true"
          className={cn(!liked && "text-muted-foreground group-hover:text-foreground")}
        >
          <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.7 3.9 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.2 4.4 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" fill={liked ? color : "none"} stroke="currentColor" strokeWidth={liked ? 0 : 1.8} strokeLinejoin="round" />
        </motion.svg>
        <AnimatePresence>
          {burst > 0 && liked && !reduce && (
            <motion.span key={burst} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
              <motion.span className="absolute inset-0 rounded-full border-2" style={{ borderColor: color }} initial={{ scale: 0.3, opacity: 1 }} animate={{ scale: 1.9, opacity: 0, borderWidth: 0 }} transition={{ duration: 0.45 }} />
              {Array.from({ length: 8 }, (_, k) => {
                const a = (k / 8) * Math.PI * 2;
                return (
                  <motion.span
                    key={k}
                    className="absolute top-1/2 left-1/2 -mt-[2px] -ml-[2px] size-1 rounded-full"
                    style={{ background: k % 2 ? color : "oklch(0.8 0.16 80)" }}
                    initial={{ x: 0, y: 0, scale: 1 }}
                    animate={{ x: Math.cos(a) * px * 1.1, y: Math.sin(a) * px * 1.1, scale: 0 }}
                    transition={{ duration: 0.55, ease: "easeOut", delay: 0.05 }}
                  />
                );
              })}
            </motion.span>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {floaters.map((f) => (
            <motion.svg
              key={f.id}
              viewBox="0 0 24 24"
              width={px * 0.7}
              height={px * 0.7}
              className="pointer-events-none absolute"
              initial={{ y: 0, x: 0, opacity: 1, scale: 0.6, rotate: 0 }}
              animate={{ y: -px * 4, x: f.x, opacity: 0, scale: 1, rotate: f.r }}
              transition={{ duration: 1.1, ease: "easeOut" }}
              aria-hidden="true"
            >
              <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.7 3.9 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.2 4.4 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" fill={color} />
            </motion.svg>
          ))}
        </AnimatePresence>
      </span>
      {n !== undefined && (
        <span className="relative inline-flex h-5 overflow-hidden tabular-nums">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={n} initial={{ y: liked ? 14 : -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: liked ? -14 : 14, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }}>
              {n.toLocaleString("en-US")}
            </motion.span>
          </AnimatePresence>
        </span>
      )}
    </button>
  );
}

export { LikeButton };
