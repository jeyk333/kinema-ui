"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type StackPerson = { id: string; name: string; color?: string; src?: string };

const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const HUES = [265, 160, 60, 20, 310, 200];

/**
 * Overlapping avatars that fan apart on hover so each face is visible, with
 * a name tooltip that follows. Extra people collapse into a "+N" chip that
 * opens the full list.
 */
function AvatarStack({ people, max = 5, size = 36, className }: { people: StackPerson[]; max?: number; size?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [hi, setHi] = React.useState<string | null>(null);
  const [more, setMore] = React.useState(false);
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.3 };
  const overlap = open ? 4 : -size * 0.35;

  return (
    <div data-slot="avatar-stack" className={cn("relative inline-flex items-center", className)} onPointerEnter={() => setOpen(true)} onPointerLeave={() => { setOpen(false); setHi(null); }} onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { setOpen(false); setMore(false); } }}>
      <ul className="flex items-center" aria-label={`${people.length} people`}>
        {shown.map((p, i) => (
          <motion.li key={p.id} layout animate={{ marginLeft: i === 0 ? 0 : overlap, y: hi === p.id ? -4 : 0, zIndex: hi === p.id ? 20 : shown.length - i }} transition={spring} className="relative">
            <button type="button" aria-label={p.name} onPointerEnter={() => setHi(p.id)} onFocus={() => setHi(p.id)} className="grid place-items-center rounded-full border-2 border-background text-xs font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ width: size, height: size, background: p.src ? `center/cover url(${p.src})` : p.color ?? `oklch(0.5 0.14 ${HUES[i % HUES.length]})` }}>
              {!p.src && initials(p.name)}
            </button>
            <AnimatePresence>
              {hi === p.id && (
                <motion.span role="tooltip" initial={reduce ? false : { opacity: 0, y: 4, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 2 }} transition={spring} className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background shadow">{p.name}</motion.span>
              )}
            </AnimatePresence>
          </motion.li>
        ))}
        {rest > 0 && (
          <motion.li layout animate={{ marginLeft: overlap }} transition={spring} className="relative z-0">
            <button type="button" aria-expanded={more} aria-label={`${rest} more people`} onClick={() => setMore((m) => !m)} className="grid place-items-center rounded-full border-2 border-background bg-muted text-xs font-semibold tabular-nums outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring" style={{ width: size, height: size }}>+{rest}</button>
          </motion.li>
        )}
      </ul>
      <AnimatePresence>
        {more && (
          <motion.ul initial={reduce ? false : { opacity: 0, y: -4, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={spring} className="absolute left-0 top-full z-30 mt-2 grid max-h-56 w-52 origin-top-left gap-0.5 overflow-auto rounded-xl border bg-popover p-1 shadow-lg">
            {people.slice(max).map((p, i) => (
              <li key={p.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm">
                <span className="grid size-6 place-items-center rounded-full text-[10px] font-semibold text-white" style={{ background: p.color ?? `oklch(0.5 0.14 ${HUES[(i + max) % HUES.length]})` }}>{initials(p.name)}</span>
                {p.name}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export { AvatarStack };
