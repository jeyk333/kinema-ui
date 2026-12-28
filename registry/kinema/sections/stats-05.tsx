"use client";

import { CountUp } from "@/registry/kinema/ui/count-up";

/** A stats strip whose numbers count up as they scroll into view. Free components only. */
export function Stats05() {
  const stats = [{ to: 12400, suffix: "+", label: "Teams using it daily" }, { to: 99.98, decimals: 2, suffix: "%", label: "Uptime over 12 months" }, { to: 4.9, decimals: 1, suffix: "/5", label: "Average review" }, { to: 38, suffix: " ms", label: "Median response time" }];
  return (
    <section className="mx-auto max-w-5xl px-5 py-16">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="grid gap-1 bg-card p-6">
            <dd className="text-4xl font-semibold tracking-tight"><CountUp to={s.to} decimals={s.decimals} suffix={s.suffix} /></dd>
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
