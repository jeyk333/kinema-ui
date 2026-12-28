"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CheckCheck, SmilePlus } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const QUICK = ["❤️", "😂", "👍", "😮", "😢", "🙏"];

/**
 * A chat bubble with the details people expect: a tail, a reaction picker on
 * long-press or hover, reactions that pop onto the corner, and read receipts
 * that turn from one tick to two blue ticks.
 */
function MessageBubble({ text, mine = false, time, status, reactions: reactionsProp = [], onReact, className }: { text: React.ReactNode; mine?: boolean; time?: string; status?: "sent" | "delivered" | "read"; reactions?: string[]; onReact?: (emoji: string) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [picker, setPicker] = React.useState(false);
  const [reactions, setReactions] = React.useState(reactionsProp);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const root = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!picker) return;
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setPicker(false); };
    window.addEventListener("pointerdown", off);
    return () => { window.removeEventListener("pointerdown", off); };
  }, [picker]);
  const react = (e: string) => {
    setReactions((r) => (r.includes(e) ? r.filter((x) => x !== e) : [...r, e]));
    onReact?.(e);
    setPicker(false);
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.45 };

  return (
    <div ref={root} data-slot="message-bubble" className={cn("group relative flex w-full", mine ? "justify-end" : "justify-start", className)}>
      <div className={cn("relative max-w-[80%]", reactions.length && "mb-3")}>
        <AnimatePresence>
          {picker && (
            <motion.div role="menu" aria-label="React" initial={reduce ? false : { opacity: 0, y: 8, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.9 }} transition={spring} className={cn("absolute bottom-full z-20 mb-2 flex gap-0.5 rounded-full border bg-popover p-1 shadow-lg", mine ? "right-0 origin-bottom-right" : "left-0 origin-bottom-left")}>
              {QUICK.map((e, i) => (
                <motion.button key={e} role="menuitem" type="button" aria-label={`React ${e}`} onClick={() => react(e)} initial={reduce ? false : { scale: 0, y: 6 }} animate={{ scale: 1, y: 0 }} transition={{ ...spring, delay: reduce ? 0 : i * 0.03 }} whileHover={reduce ? undefined : { scale: 1.35, y: -4 }} className="grid size-8 place-items-center rounded-full text-lg outline-none focus-visible:bg-accent">{e}</motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <div
          className={cn("relative rounded-2xl px-3.5 py-2 text-sm leading-snug", mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted")}
          onPointerDown={(e) => { if (e.pointerType !== "mouse") timer.current = setTimeout(() => setPicker(true), 400); }}
          onPointerUp={() => clearTimeout(timer.current)}
          onPointerLeave={() => clearTimeout(timer.current)}
          onDoubleClick={() => react("❤️")}
        >
          {text}
          {(time || status) && (
            <span className={cn("ml-2 inline-flex translate-y-0.5 items-center gap-0.5 align-baseline text-[10px]", mine ? "text-primary-foreground/70" : "text-muted-foreground")}>
              {time}
              {mine && status && (
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={status} initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring} role="img" aria-label={status} className={cn(status === "read" && "text-sky-300")}>
                    {status === "sent" ? <Check className="size-3" /> : <CheckCheck className="size-3" />}
                  </motion.span>
                </AnimatePresence>
              )}
            </span>
          )}
        </div>
        <AnimatePresence>
          {reactions.length > 0 && (
            <motion.div initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} className={cn("absolute -bottom-3 flex items-center gap-0.5 rounded-full border bg-background px-1.5 py-0.5 text-xs shadow-sm", mine ? "left-2" : "right-2")}>
              <AnimatePresence initial={false}>
                {reactions.map((r) => <motion.button key={r} type="button" aria-label={`Remove ${r}`} onClick={() => react(r)} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0, width: 0 }} transition={spring}>{r}</motion.button>)}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <button type="button" aria-label="Add reaction" aria-expanded={picker} onClick={() => setPicker((p) => !p)} className={cn("self-center rounded-full p-1.5 text-muted-foreground opacity-0 outline-none transition-opacity hover:bg-accent focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover:opacity-100", mine ? "order-first mr-1" : "ml-1")}>
        <SmilePlus className="size-4" />
      </button>
    </div>
  );
}

export { MessageBubble };
