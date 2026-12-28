"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Mail } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { Input } from "@/registry/kinema/ui/input";
import { OtpInput } from "@/registry/kinema/ui/otp-input";
import { useReducedMotion } from "@/lib/motion";

/** Passwordless sign-in: email, then a 6-digit code, with the card resizing smoothly between steps. Codes starting 123 pass. */
export function SignIn02() {
  const reduce = useReducedMotion();
  const [step, setStep] = React.useState<"email" | "code" | "done">("email");
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState(false);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.15 };
  return (
    <section className="grid min-h-[560px] place-items-center px-5 py-16">
      <motion.div layout transition={spring} className="w-full max-w-sm overflow-hidden rounded-3xl border bg-card p-8 shadow-sm">
        <AnimatePresence mode="popLayout" initial={false}>
          {step === "email" && (
            <motion.form key="e" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={spring} onSubmit={(e) => { e.preventDefault(); setStep("code"); }} className="grid gap-4">
              <span className="grid size-11 place-items-center rounded-2xl bg-foreground text-background"><Mail className="size-5" /></span>
              <div><h1 className="text-xl font-semibold">Sign in</h1><p className="text-sm text-muted-foreground">We&apos;ll email you a code. No password needed.</p></div>
              <label className="grid gap-1.5 text-sm font-medium">Email<Input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" /></label>
              <Button type="submit" size="lg">Send code</Button>
              <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
              <Button type="button" variant="outline" size="lg">Continue with Google</Button>
            </motion.form>
          )}
          {step === "code" && (
            <motion.div key="c" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={spring} className="grid gap-5">
              <button type="button" onClick={() => setStep("email")} className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Back</button>
              <div><h1 className="text-xl font-semibold">Check your inbox</h1><p className="text-sm text-muted-foreground">Enter the code we sent to <span className="font-medium text-foreground">{email}</span>.</p></div>
              <OtpInput length={6} autoFocus onComplete={(v: string) => (v.startsWith("123") ? setStep("done") : setError(true))} onChange={() => setError(false)} />
              {error && <p className="text-sm text-destructive" role="alert">That code didn&apos;t work. Try again.</p>}
              <button type="button" className="text-sm text-muted-foreground underline-offset-4 hover:underline">Resend code</button>
            </motion.div>
          )}
          {step === "done" && (
            <motion.div key="d" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="grid justify-items-center gap-3 py-6 text-center" role="status">
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5, delay: 0.1 }} className="grid size-14 place-items-center rounded-full bg-success text-2xl text-white">✓</motion.span>
              <h1 className="text-xl font-semibold">You&apos;re in</h1>
              <p className="text-sm text-muted-foreground">Taking you to your workspace…</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
