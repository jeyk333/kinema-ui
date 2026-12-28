"use client";

import * as React from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { useReducedMotion } from "@/lib/motion";

const STEPS = [
  { t: "Connect your repo", d: "Pick a GitHub repository. We read the code, never write to it." },
  { t: "Choose what to watch", d: "Folders, branches or labels. Rules you can read in one sentence." },
  { t: "Get a daily summary", d: "One message each morning: what changed, what broke, who to thank." },
  { t: "Act from the summary", d: "Approve, assign or snooze straight from the email or Slack." },
];

/** How it works: steps along a line that fills as you scroll, each dot lighting up as the line reaches it. */
export function Steps01() {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  const [reached, setReached] = React.useState(reduce ? STEPS.length : 0);
  React.useEffect(() => {
    if (reduce) return;
    const unsub = scrollYProgress.on("change", (v) => setReached(Math.min(STEPS.length, Math.floor(v * STEPS.length + 0.35))));
    return () => { unsub(); };
  }, [scrollYProgress, reduce]);
  return (
    <section className="mx-auto max-w-3xl px-5 py-20">
      <h2 className="mb-12 text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
      <ol ref={ref} className="relative grid gap-12 pl-12">
        <span aria-hidden="true" className="absolute bottom-2 left-[15px] top-2 w-0.5 rounded bg-muted" />
        <motion.span aria-hidden="true" className="absolute bottom-2 left-[15px] top-2 w-0.5 origin-top rounded bg-primary" style={{ scaleY: reduce ? 1 : fill }} />
        {STEPS.map((s, i) => {
          const on = i < reached;
          return (
            <li key={s.t} className="relative">
              <motion.span aria-hidden="true" className="absolute -left-12 top-0 grid size-8 place-items-center rounded-full border-2 bg-background text-sm font-semibold" animate={{ borderColor: on ? "var(--primary)" : "var(--border)", color: on ? "var(--primary-foreground)" : "var(--muted-foreground)", backgroundColor: on ? "var(--primary)" : "var(--background)", scale: on ? 1 : 0.9 }} transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.5, visualDuration: 0.3 }}>{i + 1}</motion.span>
              <motion.div animate={{ opacity: on ? 1 : 0.45, x: on ? 0 : 6 }} transition={reduce ? { duration: 0 } : { duration: 0.3 }}>
                <h3 className="text-lg font-semibold">{s.t}</h3>
                <p className="mt-1 text-muted-foreground">{s.d}</p>
              </motion.div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
