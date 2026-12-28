"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Check, Minus } from "lucide-react";
import { useReducedMotion } from "@/lib/motion";

const PLANS = ["Free", "Pro", "Team"] as const;
const ROWS: { group: string; items: { label: string; v: (boolean | string)[] }[] }[] = [
  { group: "Basics", items: [
    { label: "Projects", v: ["3", "Unlimited", "Unlimited"] },
    { label: "Members", v: ["1", "1", "Up to 50"] },
    { label: "File storage", v: ["1 GB", "100 GB", "1 TB"] },
  ] },
  { group: "Work", items: [
    { label: "Timelines", v: [false, true, true] },
    { label: "Automations", v: [false, true, true] },
    { label: "Custom fields", v: [false, true, true] },
  ] },
  { group: "Security", items: [
    { label: "Two-factor sign-in", v: [true, true, true] },
    { label: "Single sign-on", v: [false, false, true] },
    { label: "Audit log", v: [false, false, true] },
  ] },
];

/** Plan comparison table with a sticky header; hovering a plan lights its whole column. */
export function Comparison01() {
  const reduce = useReducedMotion();
  const [col, setCol] = React.useState<number | null>(1);
  return (
    <section className="mx-auto max-w-4xl px-5 py-20">
      <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight sm:text-4xl">Compare plans</h2>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[520px] text-sm" onPointerLeave={() => setCol(1)}>
          <thead className="sticky top-0 bg-card">
            <tr>
              <th className="w-2/5 p-4 text-left font-medium text-muted-foreground">Features</th>
              {PLANS.map((p, i) => (
                <th key={p} scope="col" onPointerEnter={() => setCol(i)} className="relative p-4 text-center font-semibold">
                  {col === i && <motion.span layoutId="kinema-cmp-col" className="absolute inset-x-1 top-1 -bottom-[2000px] -z-0 rounded-t-xl bg-accent/70" transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.15 }} />}
                  <span className="relative">{p}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="relative">
            {ROWS.map((g) => (
              <React.Fragment key={g.group}>
                <tr>
                  <th colSpan={4} scope="colgroup" className="relative bg-muted/60 px-4 py-2 text-left text-xs font-semibold text-muted-foreground">
                    {g.group}
                  </th>
                </tr>
                {g.items.map((r) => (
                  <tr key={r.label} className="border-t">
                    <th scope="row" className="p-4 text-left font-normal">{r.label}</th>
                    {r.v.map((v, i) => (
                      <td key={i} onPointerEnter={() => setCol(i)} className="relative p-4 text-center">
                        {v === true ? <Check aria-label="Included" className="mx-auto size-4 text-success" /> : v === false ? <Minus aria-label="Not included" className="mx-auto size-4 text-muted-foreground/50" /> : <span className="tabular-nums">{v}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
