"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarCheck, Clock, Video } from "lucide-react";

import { BookingSlots, type Slot } from "@/registry/kinema/ui/booking-slots";
import { useReducedMotion } from "@/lib/motion";

const TIMES = ["9:00", "9:30", "10:00", "11:00", "13:30", "14:00", "15:00", "16:30", "17:00"];
const slotsFor = (iso: string): Slot[] => {
  const d = new Date(iso + "T00:00:00");
  const wk = d.getDay();
  if (wk === 0 || wk === 6) return TIMES.map((time) => ({ time, taken: true }));
  const seed = d.getDate();
  return TIMES.map((time, i) => ({ time, taken: (seed * 7 + i * 3) % 5 === 0 }));
};

/** A booking page block: host card on the left, day strip and time slots on the right, and a confirmation that slides in. */
export function Booking01() {
  const reduce = useReducedMotion();
  const [done, setDone] = React.useState<{ iso: string; time: string } | null>(null);
  return (
    <section className="mx-auto max-w-4xl px-5 py-20">
      <div className="grid overflow-hidden rounded-3xl border bg-card md:grid-cols-[1fr_1.3fr]">
        <div className="grid content-start gap-4 border-b p-6 md:border-b-0 md:border-r">
          <span className="grid size-12 place-items-center rounded-full bg-[linear-gradient(135deg,oklch(0.7_0.15_165),oklch(0.5_0.12_200))] text-lg font-semibold text-white">MC</span>
          <div><p className="text-sm text-muted-foreground">Maya Chen</p><h2 className="text-2xl font-semibold tracking-tight">Intro call</h2></div>
          <ul className="grid gap-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Clock className="size-4" /> 30 minutes</li>
            <li className="flex items-center gap-2"><Video className="size-4" /> Video call, link after booking</li>
          </ul>
          <p className="text-sm text-muted-foreground">A quick chat to see if we&apos;re a good fit. Bring questions; no slides needed.</p>
        </div>
        <div className="relative p-4 sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <motion.div key="done" initial={reduce ? false : { opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="grid min-h-80 place-items-center content-center gap-3 text-center" role="status">
                <motion.span initial={reduce ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", bounce: 0.5, delay: 0.1 }} className="grid size-14 place-items-center rounded-full bg-emerald-500 text-white"><CalendarCheck className="size-6" /></motion.span>
                <p className="text-xl font-semibold">You&apos;re booked</p>
                <p className="text-sm text-muted-foreground">{new Date(done.iso + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} at {done.time}. A calendar invite is on its way.</p>
                <button type="button" onClick={() => setDone(null)} className="mt-2 text-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">Pick another time</button>
              </motion.div>
            ) : (
              <motion.div key="pick" initial={reduce ? false : { opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
                <BookingSlots start="2026-12-14" days={14} slotsFor={slotsFor} onConfirm={(iso, time) => setDone({ iso, time })} className="max-w-none border-0 p-0" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
