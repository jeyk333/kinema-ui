"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { Countdown } from "@/registry/kinema/ui/countdown";
import { useReducedMotion } from "@/lib/motion";

/** Launch hero: a big countdown with draining rings and a waitlist form that turns into your place in line. */
export function Hero05() {
  const reduce = useReducedMotion();
  const [email, setEmail] = React.useState("");
  const [joined, setJoined] = React.useState<number | null>(null);
  const [err, setErr] = React.useState(false);
  return (
    <section className="relative overflow-hidden px-5 py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(60%_60%_at_50%_0%,oklch(0.62_0.17_265/0.18),transparent)]" />
      <div className="relative mx-auto grid max-w-3xl justify-items-center gap-8 text-center">
        <span className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">Doors open on 1 February</span>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">Something good is almost ready</h1>
        <p className="max-w-xl text-lg text-muted-foreground">Join the waitlist and we&apos;ll send you one email when it&apos;s live. No newsletter, no drip.</p>
        <Countdown target="2027-02-01T09:00:00Z" className="my-4" />
        <AnimatePresence mode="wait" initial={false}>
          {joined === null ? (
            <motion.form
              key="form"
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, filter: "blur(4px)" }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!/^\S+@\S+\.\S+$/.test(email)) { setErr(true); return; }
                let h = 0;
                for (const c of email) h = (h * 31 + c.charCodeAt(0)) % 900;
                setJoined(1200 + h);
              }}
              className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
              noValidate
            >
              <label className="sr-only" htmlFor="hero05-email">Email</label>
              <input id="hero05-email" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(false); }} placeholder="you@company.com" aria-invalid={err} aria-describedby={err ? "hero05-err" : undefined} className="h-11 flex-1 rounded-xl border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive" />
              <Button type="submit" size="lg" className="h-11">Join the waitlist</Button>
            </motion.form>
          ) : (
            <motion.div key="done" initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", bounce: 0.4 }} className="flex items-center gap-3 rounded-2xl border bg-card px-5 py-3 text-left" role="status">
              <span className="grid size-8 place-items-center rounded-full bg-emerald-500 text-white"><Check className="size-4" strokeWidth={3} /></span>
              <span><span className="block font-medium">You&apos;re on the list</span><span className="text-sm text-muted-foreground">You&apos;re number <strong className="tabular-nums text-foreground">{joined.toLocaleString("en-US")}</strong>. We&apos;ll email {email}.</span></span>
            </motion.div>
          )}
        </AnimatePresence>
        {err && <p id="hero05-err" className="-mt-5 text-sm text-destructive">Enter an email like name@company.com.</p>}
      </div>
    </section>
  );
}
