"use client";

import { motion } from "motion/react";
import { ArrowRight, BarChart3, CheckCircle2, Inbox, LayoutDashboard, Settings, Users } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { Badge } from "@/registry/kinema/ui/badge";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { delay, type: "spring" as const, visualDuration: 0.6, bounce: 0.15 },
});

/** Centred headline, two actions and a product window that rises into view. */
export function Hero01() {
  return (
    <section id="product" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        style={{ backgroundImage: "radial-gradient(color-mix(in oklch, var(--primary) 18%, transparent) 1px, transparent 1px)", backgroundSize: "22px 22px" }}
      />
      <div className="relative mx-auto grid max-w-4xl justify-items-center gap-6 px-5 pt-20 pb-14 text-center sm:pt-28">
        <motion.div {...rise(0)}>
          <Badge variant="secondary" className="gap-2 py-1 pl-1">
            <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] text-primary-foreground">New</span>
            Automations are here
          </Badge>
        </motion.div>
        <motion.h1 {...rise(0.06)} className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          The calm way to run your support inbox
        </motion.h1>
        <motion.p {...rise(0.12)} className="max-w-2xl text-lg text-pretty text-muted-foreground">
          Every conversation in one place, answered faster with smart replies and routing. Set up in an afternoon.
        </motion.p>
        <motion.div {...rise(0.18)} className="flex flex-wrap justify-center gap-3">
          <Button size="lg" shape="pill" variant="shine" trailingIcon={<ArrowRight />}>Start free trial</Button>
          <Button size="lg" shape="pill" variant="outline">Book a demo</Button>
        </motion.div>
        <motion.p {...rise(0.22)} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CheckCircle2 className="size-3.5 text-success" /> 14-day trial, no card needed
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 60, rotateX: 18 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ delay: 0.25, type: "spring", visualDuration: 0.9, bounce: 0.1 }}
        style={{ transformPerspective: 1200 }}
        className="relative mx-auto max-w-5xl px-5 pb-20"
      >
        <div className="overflow-hidden rounded-2xl border bg-card shadow-[0_40px_80px_-30px_rgb(0_0_0/0.35)]">
          <div className="flex items-center gap-1.5 border-b px-4 py-3">
            {[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-muted-foreground/25" />)}
          </div>
          <div className="flex min-h-80 text-left text-sm">
            <aside className="hidden w-48 shrink-0 border-r p-3 sm:block">
              {[
                [Inbox, "Inbox", "24"],
                [LayoutDashboard, "Overview", ""],
                [Users, "Customers", ""],
                [BarChart3, "Reports", ""],
                [Settings, "Settings", ""],
              ].map(([Icon, label, count], i) => {
                const I = Icon as typeof Inbox;
                return (
                  <div key={label as string} className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${i === 0 ? "bg-accent font-medium" : "text-muted-foreground"}`}>
                    <I className="size-4" /> {label as string}
                    {count && <span className="ml-auto text-xs">{count as string}</span>}
                  </div>
                );
              })}
            </aside>
            <div className="grid flex-1 content-start">
              {[
                ["Priya N.", "Can't find my invoice for March", "2m", true],
                ["Daniel K.", "Feature request: export to CSV", "18m", true],
                ["Sara M.", "Thanks, that fixed it!", "1h", false],
                ["Leo T.", "How do I add a teammate?", "3h", false],
              ].map(([name, subject, time, unread]) => (
                <div key={name as string} className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">{(name as string)[0]}</span>
                  <div className="grid min-w-0 flex-1">
                    <span className={unread ? "font-medium" : "text-muted-foreground"}>{name as string}</span>
                    <span className="truncate text-muted-foreground">{subject as string}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{time as string}</span>
                  {unread && <span className="size-2 rounded-full bg-primary" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
