"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const CUR = { USD: { s: "$", r: 1 }, EUR: { s: "€", r: 0.92 }, GBP: { s: "£", r: 0.79 }, INR: { s: "₹", r: 83 } } as const;
type Cur = keyof typeof CUR;

function Price({ value, reduce }: { value: string; reduce: boolean | null }) {
  return (
    <span className="inline-flex text-5xl font-semibold tracking-tight tabular-nums" aria-hidden="true">
      {value.split("").map((ch, i) => (
        <span key={value.length - i} className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={ch} initial={reduce ? false : { y: "-70%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: "70%", opacity: 0 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.2 }}>{ch}</motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/** Usage-based pricing: drag for team size, switch currency and billing period, and the price rolls to match. */
export function Pricing04() {
  const reduce = useReducedMotion();
  const [seats, setSeats] = React.useState(10);
  const [yearly, setYearly] = React.useState(true);
  const [cur, setCur] = React.useState<Cur>("USD");
  const per = seats <= 10 ? 12 : seats <= 50 ? 10 : 8;
  const raw = per * seats * (yearly ? 0.8 : 1) * CUR[cur].r;
  const price = Math.round(raw).toLocaleString("en-US");
  const fill = ((seats - 1) / 99) * 100;
  return (
    <section className="mx-auto max-w-4xl px-5 py-20">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Pay for the seats you use</h2>
        <p className="mt-3 text-muted-foreground">The more people you add, the less each one costs.</p>
      </div>
      <div className="grid gap-8 rounded-3xl border bg-card p-6 sm:p-10 md:grid-cols-[1.2fr_1fr]">
        <div className="grid content-start gap-8">
          <div className="flex flex-wrap items-center gap-3">
            <div role="radiogroup" aria-label="Billing period" className="relative flex rounded-full bg-muted p-1 text-sm">
              {[["Monthly", false], ["Yearly", true]].map(([l, v]) => (
                <button key={String(l)} type="button" role="radio" aria-checked={yearly === v} onClick={() => setYearly(v as boolean)} className="relative rounded-full px-4 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {yearly === v && <motion.span layoutId="p4-period" className="absolute inset-0 rounded-full bg-background shadow-sm" transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.25 }} />}
                  <span className="relative">{l as string}</span>
                </button>
              ))}
            </div>
            <AnimatePresence>{yearly && <motion.span initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">2 months free</motion.span>}</AnimatePresence>
            <select aria-label="Currency" value={cur} onChange={(e) => setCur(e.target.value as Cur)} className="ml-auto h-9 rounded-lg border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {Object.keys(CUR).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid gap-3">
            <div className="flex items-baseline justify-between">
              <label htmlFor="p4-seats" className="text-sm font-medium">Team size</label>
              <span className="text-sm tabular-nums text-muted-foreground"><strong className="text-foreground">{seats}</strong> {seats === 1 ? "person" : "people"}</span>
            </div>
            <input id="p4-seats" type="range" min={1} max={100} value={seats} onChange={(e) => setSeats(Number(e.target.value))} className="h-2 w-full cursor-pointer appearance-none rounded-full outline-none [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-ring/40" style={{ background: `linear-gradient(90deg, var(--primary) ${fill}%, var(--muted) ${fill}%)` }} />
            <div className="flex justify-between text-xs text-muted-foreground"><span>1 to 10: {CUR[cur].s}{Math.round(12 * CUR[cur].r)}</span><span>11 to 50: {CUR[cur].s}{Math.round(10 * CUR[cur].r)}</span><span>51+: {CUR[cur].s}{Math.round(8 * CUR[cur].r)}</span></div>
          </div>
        </div>
        <div className="grid content-between gap-6 rounded-2xl bg-muted/50 p-6">
          <div>
            <p className="text-sm text-muted-foreground">Your price</p>
            <p className="mt-1 flex items-baseline gap-1"><span className="sr-only" aria-live="polite">{CUR[cur].s}{price} per month</span><span className="text-3xl font-semibold" aria-hidden="true">{CUR[cur].s}</span><Price value={price} reduce={reduce} /><span className="text-muted-foreground">/mo</span></p>
            <p className={cn("mt-1 text-xs text-muted-foreground", !yearly && "invisible")}>Billed yearly</p>
          </div>
          <ul className="grid gap-2 text-sm">{["Unlimited projects", "SSO and audit log", "Priority support"].map((f) => <li key={f} className="flex items-center gap-2"><Check className="size-4 text-emerald-700" />{f}</li>)}</ul>
          <Button size="lg">Start 14-day trial</Button>
        </div>
      </div>
    </section>
  );
}
