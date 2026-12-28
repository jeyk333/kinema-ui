"use client";

import * as React from "react";

import { AnimatedList } from "@/registry/kinema/ui/animated-list";
import { SkeletonLoader } from "@/registry/kinema/ui/skeleton-loader";

const EVENTS = [
  { id: "1", icon: "💳", title: "Payment received", body: "$240 from Acme Studio" },
  { id: "2", icon: "👤", title: "New signup", body: "maya@northwind.co" },
  { id: "3", icon: "⭐", title: "New review", body: "5 stars: “Exactly what we needed”" },
  { id: "4", icon: "📦", title: "Order shipped", body: "#10482 to Lisbon" },
  { id: "5", icon: "🔁", title: "Plan upgraded", body: "Ledgerly moved to Team" },
];

/** A dashboard that loads with skeletons, then shows a live activity feed. Free components only. */
export function Loading01() {
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => { const t = setTimeout(() => setLoading(false), 1600); return () => { clearTimeout(t); }; }, []);
  return (
    <section className="mx-auto grid max-w-4xl gap-4 px-5 py-12 md:grid-cols-2">
      <div className="rounded-3xl border bg-card p-5">
        <div className="mb-4 flex items-center justify-between"><p className="font-semibold">Profile</p><button type="button" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1600); }} className="text-xs text-muted-foreground underline">Reload</button></div>
        <SkeletonLoader loading={loading} shape="profile">
          <div className="grid justify-items-center gap-2 text-center"><span className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-indigo-400 to-fuchsia-500 text-2xl font-semibold text-white">JR</span><p className="font-semibold">Jamie Rivera</p><p className="text-sm text-muted-foreground">Product designer · Lisbon</p><div className="mt-2 flex gap-2"><span className="rounded-lg border px-3 py-2 text-sm">128 projects</span><span className="rounded-lg border px-3 py-2 text-sm">2.4k followers</span></div></div>
        </SkeletonLoader>
      </div>
      <div className="rounded-3xl border bg-card p-5">
        <p className="mb-4 font-semibold">Live activity</p>
        <SkeletonLoader loading={loading} shape="list" rows={4}>
          <AnimatedList demo max={4} interval={2200} items={EVENTS} render={(e) => <div className="flex items-center gap-3 rounded-xl border bg-background p-3"><span className="grid size-10 place-items-center rounded-full bg-muted text-lg">{e.icon}</span><span className="grid"><span className="text-sm font-medium">{e.title}</span><span className="text-xs text-muted-foreground">{e.body}</span></span></div>} />
        </SkeletonLoader>
      </div>
    </section>
  );
}
