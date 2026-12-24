"use client";

import { motion } from "motion/react";
import { Bot, Clock, GitBranch, Lock, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

const cards = [
  { icon: Zap, title: "Replies in seconds", body: "Smart suggestions draft an answer from your past replies and help docs. You review, tweak and send.", span: "md:col-span-2", visual: "bars" },
  { icon: GitBranch, title: "Routing rules", body: "Send billing to finance and bugs to engineering, automatically.", span: "", visual: "flow" },
  { icon: Clock, title: "SLA timers", body: "See what is about to go overdue before it does.", span: "", visual: "ring" },
  { icon: Bot, title: "Assistant", body: "Summarise long threads and spot frustrated customers early.", span: "", visual: "" },
  { icon: Lock, title: "Private by default", body: "SSO, audit logs and data kept in your region.", span: "", visual: "" },
];

/** Bento grid of features with small animated visuals. */
export function Features01() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-5 py-20">
      <div className="mb-12 grid max-w-2xl gap-3">
        <p className="text-sm font-medium text-primary">Features</p>
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Everything your team needs, nothing it doesn&apos;t</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c, i) => (
          <motion.article
            key={c.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: i * 0.05, type: "spring", visualDuration: 0.5, bounce: 0.15 }}
            className={cn("group grid content-between gap-6 overflow-hidden rounded-2xl border bg-card p-6", c.span)}
          >
            {c.visual === "bars" && (
              <div aria-hidden="true" className="flex h-24 items-end gap-2">
                {[40, 65, 30, 80, 55, 92, 70].map((h, j) => (
                  <motion.span
                    key={j}
                    className="flex-1 rounded-t-md bg-primary/80"
                    initial={{ height: 0 }}
                    whileInView={{ height: `${h}%` }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + j * 0.05, type: "spring", bounce: 0.3 }}
                  />
                ))}
              </div>
            )}
            {c.visual === "flow" && (
              <div aria-hidden="true" className="grid gap-2 text-xs">
                {["Billing → Finance", "Bug → Engineering", "Other → Support"].map((r, j) => (
                  <motion.span
                    key={r}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + j * 0.1 }}
                    className="w-fit rounded-md border bg-background px-2 py-1 font-medium"
                  >
                    {r}
                  </motion.span>
                ))}
              </div>
            )}
            {c.visual === "ring" && (
              <svg viewBox="0 0 64 64" className="size-20" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" strokeWidth="6" className="stroke-muted" />
                <motion.circle
                  cx="32" cy="32" r="26" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-primary"
                  style={{ rotate: -90, transformOrigin: "center" }}
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 0.72 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
              </svg>
            )}
            <div className="grid gap-2">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                <c.icon className="size-4.5" />
              </span>
              <h3 className="font-semibold">{c.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{c.body}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
