"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Star, ThumbsUp } from "lucide-react";

import { RatingBars } from "@/registry/kinema/ui/rating-bars";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const REVIEWS = [
  { id: "1", who: "Priya S.", stars: 5, title: "Best tee I own", body: "Heavy, soft, and it kept its shape after twenty washes.", helpful: 24 },
  { id: "2", who: "Tom W.", stars: 4, title: "Great, runs a bit big", body: "Order one size down if you like a closer fit.", helpful: 17 },
  { id: "3", who: "Ana M.", stars: 5, title: "Colour is perfect", body: "Moss is even nicer in person than in the photos.", helpful: 9 },
  { id: "4", who: "Kenji O.", stars: 3, title: "Good but pricey", body: "Quality is there. I'd wait for a sale.", helpful: 6 },
  { id: "5", who: "Lea B.", stars: 2, title: "Collar stretched", body: "Fine at first, but the collar lost its shape after a month.", helpful: 4 },
];

/** Product reviews: a rating summary whose bars filter the list, and helpful votes that pop. */
export function Reviews01() {
  const reduce = useReducedMotion();
  const [stars, setStars] = React.useState<number | null>(null);
  const [voted, setVoted] = React.useState<string[]>([]);
  const list = stars ? REVIEWS.filter((r) => r.stars === stars) : REVIEWS;
  return (
    <section className="mx-auto grid max-w-5xl gap-10 px-5 py-20 md:grid-cols-[22rem_1fr]">
      <div className="grid content-start gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Customer reviews</h2>
        <RatingBars counts={[812, 240, 61, 22, 15]} value={stars} onFilter={setStars} />
        <p className="text-xs text-muted-foreground">Click a bar to see only those reviews.</p>
      </div>
      <motion.ul layout className="grid content-start gap-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((r) => {
            const v = voted.includes(r.id);
            return (
              <motion.li key={r.id} layout initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} className="rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-1" role="img" aria-label={`${r.stars} stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} className={cn("size-4", i < r.stars ? "text-amber-400" : "text-muted-foreground/30")} fill="currentColor" strokeWidth={0} />)}</div>
                <p className="mt-2 font-semibold">{r.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{r.who} · Verified buyer</span>
                  <button type="button" aria-pressed={v} onClick={() => setVoted((x) => (v ? x.filter((y) => y !== r.id) : [...x, r.id]))} className={cn("flex items-center gap-1.5 rounded-full border px-2.5 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring", v ? "border-primary text-primary" : "hover:bg-accent")}>
                    <motion.span key={String(v)} animate={v && !reduce ? { rotate: [0, -20, 0], scale: [1, 1.3, 1] } : undefined}><ThumbsUp className={cn("size-3", v && "fill-current")} /></motion.span>
                    Helpful <span className="tabular-nums">{r.helpful + (v ? 1 : 0)}</span>
                  </button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
    </section>
  );
}
