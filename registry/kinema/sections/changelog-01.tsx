"use client";

import * as React from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";

const ENTRIES = [
  { v: "2.4", date: "Dec 18", tag: "New", title: "Timelines you can drag", body: "Move whole projects by dragging their bar. Dependencies follow along." },
  { v: "2.3", date: "Dec 4", tag: "Improved", title: "Search that reads your mind", body: "Results now rank by what you open most, and typos are forgiven." },
  { v: "2.2", date: "Nov 20", tag: "New", title: "Guest access", body: "Invite clients to a single project without giving them the whole workspace." },
  { v: "2.1", date: "Nov 6", tag: "Fixed", title: "Faster on big boards", body: "Boards with thousands of cards now scroll at 60fps." },
];
const TONE: Record<string, string> = { New: "bg-success/12 text-success", Improved: "bg-[oklch(0.62_0.17_265/0.12)] text-[oklch(0.55_0.17_265)] dark:text-[oklch(0.78_0.12_265)]", Fixed: "bg-warning/15 text-warning" };

/** Changelog timeline; the line fills as you scroll and each entry's dot pops when it reaches it. */
export function Changelog01() {
  const reduce = useReducedMotion();
  return (
    <section className="mx-auto max-w-3xl px-5 py-20">
      <h2 className="mb-12 text-3xl font-semibold tracking-tight sm:text-4xl">What&apos;s new</h2>
      <ol className="relative grid gap-12 border-l pl-8">
        {ENTRIES.map((e, i) => (
          <motion.li key={e.v} className="relative" initial={reduce ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ type: "spring", visualDuration: 0.5, bounce: 0.15, delay: i * 0.04 }}>
            <motion.span aria-hidden="true" className="absolute top-1.5 -left-[39px] size-3.5 rounded-full border-2 border-background bg-foreground" initial={reduce ? false : { scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.5, delay: 0.1 }} />
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold tabular-nums">v{e.v}</span>
              <span className="text-muted-foreground">{e.date}</span>
              <span className={`rounded-full px-2 py-0.5 font-medium ${TONE[e.tag]}`}>{e.tag}</span>
            </div>
            <h3 className="text-lg font-semibold">{e.title}</h3>
            <p className="mt-1 text-muted-foreground">{e.body}</p>
            <div className="mt-4 h-32 overflow-hidden rounded-xl border bg-[repeating-linear-gradient(135deg,var(--muted)_0_10px,transparent_10px_20px)]" aria-hidden="true" />
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
