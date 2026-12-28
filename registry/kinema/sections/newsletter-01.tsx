"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Mail } from "lucide-react";
import { useReducedMotion } from "@/lib/motion";

/** Newsletter sign-up where the field turns into an envelope that flies off when you subscribe. */
export function Newsletter01() {
  const reduce = useReducedMotion();
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "done">("idle");
  const valid = /^\S+@\S+\.\S+$/.test(email);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setState("sending");
    setTimeout(() => setState("done"), reduce ? 0 : 900);
  };
  return (
    <section className="mx-auto max-w-xl px-5 py-20 text-center">
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">One good email a month</h2>
      <p className="mt-3 text-muted-foreground">New components, small essays on interface craft, no spam.</p>
      <div className="relative mt-8 h-14">
        <AnimatePresence mode="popLayout" initial={false}>
          {state === "done" ? (
            <motion.p key="done" role="status" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex h-14 items-center justify-center gap-2 font-medium">
              <span className="grid size-7 place-items-center rounded-full bg-success text-white">
                <Check className="size-4" />
              </span>
              You&apos;re in. Check your inbox to confirm.
            </motion.p>
          ) : (
            <motion.form
              key="form"
              onSubmit={submit}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -60, scale: 0.4, rotate: -8, transition: { duration: 0.45, ease: [0.5, 0, 0.75, 0] } }}
              className="flex h-14 items-center gap-2 rounded-full border bg-card p-1.5 pl-5 shadow-sm focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25"
            >
              <Mail className="size-4 shrink-0 text-muted-foreground" />
              <label htmlFor="nl-email" className="sr-only">
                Email address
              </label>
              <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
              <motion.button type="submit" disabled={!valid || state === "sending"} whileTap={reduce ? undefined : { scale: 0.95 }} className="inline-flex h-full items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-medium text-background outline-none transition-opacity focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-40">
                {state === "sending" ? <span className="size-4 animate-spin rounded-full border-2 border-background/30 border-t-background" /> : <>Subscribe <ArrowRight className="size-4" /></>}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Unsubscribe with one click, any time.</p>
    </section>
  );
}
