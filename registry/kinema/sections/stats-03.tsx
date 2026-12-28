"use client";

import { ActivityRings } from "@/registry/kinema/ui/activity-rings";

/** Weekly goals as watch-style rings next to plain-language numbers. */
export function Stats03() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-20">
      <div className="grid items-center gap-10 rounded-3xl border bg-card p-8 sm:p-12 md:grid-cols-[auto_1fr]">
        <ActivityRings
          size={240}
          stroke={22}
          legend={false}
          rings={[
            { id: "r", label: "Revenue", value: 118, goal: 100, color: "oklch(0.65 0.2 20)", unit: "k" },
            { id: "a", label: "Activation", value: 64, goal: 80, color: "oklch(0.75 0.18 140)", unit: "%" },
            { id: "n", label: "NPS", value: 52, goal: 60, color: "oklch(0.72 0.14 220)" },
          ]}
        />
        <div className="grid gap-8">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">This quarter, so far</h2>
            <p className="mt-2 text-muted-foreground">Updated every morning from the warehouse. Rings past a full lap mean we beat the goal.</p>
          </div>
          <dl className="grid gap-6 sm:grid-cols-3">
            {[["Revenue", "$118k", "of $100k goal", "oklch(0.65 0.2 20)"], ["Activation", "64%", "of 80% goal", "oklch(0.75 0.18 140)"], ["NPS", "52", "of 60 goal", "oklch(0.72 0.14 220)"]].map(([k, v, s, c]) => (
              <div key={k} className="border-l-2 pl-4" style={{ borderColor: c }}>
                <dt className="text-sm text-muted-foreground">{k}</dt>
                <dd className="text-3xl font-semibold tabular-nums">{v}</dd>
                <dd className="text-xs text-muted-foreground">{s}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
