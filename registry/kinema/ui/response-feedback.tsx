"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ThumbsDown, ThumbsUp } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Feedback = { rating: "up" | "down"; reasons: string[]; note: string };

const REASONS = ["Not accurate", "Too long", "Didn't answer the question", "Out of date", "Unsafe"];

/**
 * Thumbs for an AI answer. Up pops and says thanks. Down opens a small form
 * that asks why: tap a few reasons, add a note if you like, and send. It
 * folds away once sent so it never sits in the way of the conversation.
 */
function ResponseFeedback({ reasons = REASONS, onSubmit, className }: { reasons?: string[]; onSubmit?: (feedback: Feedback) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [rating, setRating] = React.useState<"up" | "down" | null>(null);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [note, setNote] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const formOpen = rating === "down" && !sent;

  const rate = (r: "up" | "down") => {
    const next = rating === r ? null : r;
    setRating(next);
    setSent(false);
    if (next === "up") {
      onSubmit?.({ rating: "up", reasons: [], note: "" });
      setSent(true);
    }
  };

  return (
    <div data-slot="response-feedback" className={cn("w-full max-w-md", className)}>
      <div className="flex items-center gap-1">
        {(["up", "down"] as const).map((r) => {
          const Icon = r === "up" ? ThumbsUp : ThumbsDown;
          const on = rating === r;
          return (
            <motion.button
              key={r}
              type="button"
              aria-label={r === "up" ? "Good answer" : "Bad answer"}
              aria-pressed={on}
              onClick={() => rate(r)}
              whileTap={reduce ? undefined : { scale: 0.85 }}
              animate={on && !reduce ? { rotate: r === "up" ? [0, -18, 0] : [0, 18, 0], y: r === "up" ? [0, -4, 0] : [0, 4, 0] } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.4 }}
              className={cn(
                "grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 [&_svg]:size-4",
                on && (r === "up" ? "bg-success/12 text-success hover:bg-success/15 hover:text-success" : "bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive")
              )}
            >
              <Icon fill={on ? "currentColor" : "none"} fillOpacity={0.2} />
            </motion.button>
          );
        })}
        <AnimatePresence mode="wait" initial={false}>
          {sent && (
            <motion.span key={rating} role="status" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="ml-1 text-sm text-muted-foreground">
              {rating === "up" ? "Glad that helped." : "Thanks, that's been sent."}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false}>
        {formOpen && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", visualDuration: 0.35, bounce: 0 }}
            className="overflow-hidden"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit?.({ rating: "down", reasons: picked, note });
              setSent(true);
            }}
          >
            <div className="mt-2 grid gap-3 rounded-xl border bg-card p-3">
              <p className="text-sm font-medium">What went wrong?</p>
              <div className="flex flex-wrap gap-1.5">
                {reasons.map((reason, i) => {
                  const on = picked.includes(reason);
                  return (
                    <motion.button
                      key={reason}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setPicked((p) => (on ? p.filter((x) => x !== reason) : [...p, reason]))}
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduce ? 0 : 0.05 + i * 0.03 }}
                      whileTap={reduce ? undefined : { scale: 0.94 }}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40",
                        on ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      {reason}
                    </motion.button>
                  );
                })}
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                aria-label="Anything else?"
                placeholder="Anything else? (optional)"
                className="w-full resize-none rounded-lg border bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setRating(null)} className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40">
                  Cancel
                </button>
                <button type="submit" disabled={!picked.length && !note.trim()} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground outline-none transition-opacity focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-40">
                  Send feedback
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export { ResponseFeedback };
export type { Feedback };
