"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { Input, Textarea } from "@/registry/kinema/ui/input";
import { TagInput } from "@/registry/kinema/ui/tag-input";
import { useReducedMotion } from "@/lib/motion";

const TOPICS = ["Sales", "Support", "Partnership", "Press"];

/** Contact form with topic chips, interest tags and a success state that replaces the form. */
export function Contact01() {
  const reduce = useReducedMotion();
  const [topic, setTopic] = React.useState("Sales");
  const [sent, setSent] = React.useState(false);
  return (
    <section className="mx-auto grid max-w-5xl gap-10 px-5 py-20 md:grid-cols-[1fr_1.3fr]">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Talk to us</h2>
        <p className="mt-3 text-muted-foreground">We reply within one working day. For urgent issues, use the in-app chat.</p>
        <dl className="mt-8 grid gap-4 text-sm">
          <div><dt className="text-muted-foreground">Email</dt><dd className="font-medium">hello@example.com</dd></div>
          <div><dt className="text-muted-foreground">Office</dt><dd className="font-medium">12 Harbour Street, Lisbon</dd></div>
        </dl>
      </div>
      <div className="relative min-h-[460px] rounded-3xl border bg-card p-6 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          {sent ? (
            <motion.div key="ok" role="status" initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="grid h-full min-h-[400px] place-items-center text-center">
              <div>
                <motion.span initial={reduce ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.5 }} className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-success text-white">
                  <Check className="size-7" />
                </motion.span>
                <h3 className="text-xl font-semibold">Message sent</h3>
                <p className="mt-1 text-sm text-muted-foreground">Thanks! We&apos;ll be in touch soon.</p>
                <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another</Button>
              </div>
            </motion.div>
          ) : (
            <motion.form key="form" exit={{ opacity: 0, y: -10 }} onSubmit={(e) => (e.preventDefault(), setSent(true))} className="grid gap-4">
              <fieldset>
                <legend className="mb-2 text-sm font-medium">What is it about?</legend>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <label key={t} className={`relative cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50 ${topic === t ? "border-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                      <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} className="sr-only" />
                      {topic === t && <motion.span layoutId="kinema-contact-topic" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.25 }} />}
                      <span className={`relative ${topic === t ? "text-background" : ""}`}>{t}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-medium">Name<Input required placeholder="Ada Lovelace" /></label>
                <label className="grid gap-1.5 text-sm font-medium">Work email<Input required type="email" placeholder="ada@company.com" /></label>
              </div>
              <div className="grid gap-1.5 text-sm font-medium">
                Interested in
                <TagInput aria-label="Interested in" suggestions={["Pro licence", "Team plan", "Custom work"]} placeholder="Type and press Enter" />
              </div>
              <label className="grid gap-1.5 text-sm font-medium">Message<Textarea required rows={4} placeholder="Tell us a little about your project" /></label>
              <Button type="submit" size="lg">Send message</Button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
