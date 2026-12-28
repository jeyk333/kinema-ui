"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageSquare, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const FACES = [{ v: 1, e: "😣", l: "Hate it" }, { v: 2, e: "🙁", l: "Not great" }, { v: 3, e: "😐", l: "It's fine" }, { v: 4, e: "🙂", l: "Good" }, { v: 5, e: "🤩", l: "Love it" }];

/**
 * A "Feedback" pill that morphs into a small card: pick a face, add a note,
 * send. The card shrinks back into a thank-you and then the pill.
 */
function FeedbackWidget({ onSubmit, question = "How's the new editor?", position = "absolute", className }: { onSubmit?: (r: { rating: number; note: string }) => void | Promise<void>; question?: string; position?: "fixed" | "absolute" | "static"; className?: string }) {
  const reduce = useReducedMotion();
  const [stage, setStage] = React.useState<"closed" | "open" | "sent">("closed");
  const [rating, setRating] = React.useState<number | null>(null);
  const [note, setNote] = React.useState("");
  const send = async () => { if (!rating) return; await onSubmit?.({ rating, note }); setStage("sent"); setTimeout(() => { setStage("closed"); setRating(null); setNote(""); }, 1800); };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.2 };
  return (
    <div data-slot="feedback-widget" className={cn(position !== "static" && `${position} bottom-4 right-4 z-40`, className)} onKeyDown={(e) => e.key === "Escape" && setStage("closed")}>
      <motion.div layout transition={spring} className="overflow-hidden border bg-popover shadow-xl" style={{ borderRadius: stage === "closed" ? 999 : 20 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {stage === "closed" && (
            <motion.button key="pill" type="button" onClick={() => setStage("open")} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-10 items-center gap-2 px-4 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <MessageSquare className="size-4" />Feedback
            </motion.button>
          )}
          {stage === "open" && (
            <motion.div key="card" role="dialog" aria-label="Send feedback" initial={reduce ? false : { opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="grid w-72 gap-3 p-4">
              <div className="flex items-start justify-between gap-2"><p className="text-sm font-semibold">{question}</p><button type="button" aria-label="Close" onClick={() => setStage("closed")} className="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-accent"><X className="size-3.5" /></button></div>
              <div className="flex justify-between" role="radiogroup" aria-label="Rating">
                {FACES.map((f) => (
                  <motion.button key={f.v} type="button" role="radio" aria-checked={rating === f.v} aria-label={f.l} onClick={() => setRating(f.v)} whileHover={reduce ? undefined : { scale: 1.2, y: -2 }} animate={{ scale: rating === f.v ? 1.25 : 1, filter: rating && rating !== f.v ? "grayscale(1)" : "grayscale(0)", opacity: rating && rating !== f.v ? 0.5 : 1 }} className="grid size-10 place-items-center rounded-full text-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring">{f.e}</motion.button>
                ))}
              </div>
              <AnimatePresence>
                {rating && (
                  <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="grid gap-2 overflow-hidden">
                    <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Anything we should know? (optional)" aria-label="Note" className="resize-none rounded-lg border bg-background p-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
                    <button type="button" onClick={send} className="h-9 rounded-lg bg-primary text-sm font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">Send feedback</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
          {stage === "sent" && (
            <motion.div key="sent" role="status" initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="grid w-72 justify-items-center gap-1 p-6 text-center">
              <motion.span className="text-3xl" initial={reduce ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", bounce: 0.6 }}>💌</motion.span>
              <p className="text-sm font-semibold">Thanks, we read every note.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export { FeedbackWidget };
