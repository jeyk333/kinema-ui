"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Send } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { Input } from "@/registry/kinema/ui/input";
import { Label } from "@/registry/kinema/ui/label";

/** Ask for an email, then swap to a "check your inbox" state. */
export function ForgotPassword01() {
  const [sent, setSent] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  return (
    <div className="mx-auto grid w-full max-w-sm overflow-hidden rounded-2xl border bg-card p-7 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.3)]">
      <AnimatePresence mode="popLayout" initial={false}>
        {sent ? (
          <motion.div key="sent" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }} className="grid gap-5 text-center">
            <motion.span initial={{ x: -40, y: 20, rotate: -20, opacity: 0 }} animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }} transition={{ type: "spring", bounce: 0.4, delay: 0.1 }} className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Send className="size-5" />
            </motion.span>
            <div className="grid gap-1.5">
              <h1 className="text-xl font-semibold tracking-tight">Check your inbox</h1>
              <p className="text-sm text-muted-foreground">If an account exists for <span className="font-medium text-foreground">{sent}</span>, a reset link is on its way. It expires in 30 minutes.</p>
            </div>
            <Button variant="outline" onClick={() => setSent(null)}><ArrowLeft /> Use a different email</Button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }}
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              const email = String(new FormData(e.currentTarget).get("email"));
              setLoading(true);
              setTimeout(() => { setLoading(false); setSent(email); }, 900);
            }}
          >
            <div className="grid gap-1.5">
              <h1 className="text-xl font-semibold tracking-tight">Reset your password</h1>
              <p className="text-sm text-muted-foreground">Enter the email you signed up with and we&apos;ll send you a link.</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="fp-email">Email</Label>
              <Input id="fp-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
            </div>
            <Button type="submit" loading={loading} loadingText="Sending">Send reset link</Button>
            <a href="#sign-in" className="inline-flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" /> Back to sign in</a>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
