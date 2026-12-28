"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronDown } from "lucide-react";

import { UptimeBars, type UptimeDay } from "@/registry/kinema/ui/uptime-bars";
import { useReducedMotion } from "@/lib/motion";

function days(seed: number, incidents: Record<number, [number, string]>): UptimeDay[] {
  return Array.from({ length: 90 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 8, 16 + i));
    const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    const inc = incidents[i];
    const jitter = ((i * 37 + seed * 11) % 10) / 100;
    return inc ? { date, uptime: inc[0], note: inc[1] } : { date, uptime: Number((100 - jitter * (i % 7 === 3 ? 1 : 0)).toFixed(2)) };
  });
}
const SERVICES = [
  { name: "API", days: days(1, { 40: [98.2, "Elevated error rates for 26 minutes"], 77: [99.4, "Slow responses in eu-west"] }) },
  { name: "Dashboard", days: days(2, { 12: [94.1, "Login outage, 1h 25m"] }) },
  { name: "Webhooks", days: days(3, { 60: [99.6, "Delayed deliveries"] }) },
];

/** A status page block: overall state, 90 days of uptime per service, and recent incidents that fold open. */
export function Status01() {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState<string | null>("1");
  return (
    <section className="mx-auto grid max-w-3xl gap-8 px-5 py-20">
      <div className="flex items-center gap-3 rounded-2xl bg-emerald-700 px-5 py-4 text-white">
        <CheckCircle2 className="size-6" />
        <div><p className="font-semibold">All systems operational</p><p className="text-sm text-white/80">Checked 1 minute ago</p></div>
      </div>
      <div className="grid gap-8 rounded-2xl border bg-card p-6">
        {SERVICES.map((s) => <UptimeBars key={s.name} name={s.name} days={s.days} />)}
      </div>
      <div className="grid gap-2">
        <h3 className="font-semibold">Past incidents</h3>
        {[{ id: "1", t: "Elevated API error rates", d: "Oct 26", body: "A bad deploy raised 5xx errors to 4% for 26 minutes. We rolled back and added a canary step so this is caught before it reaches everyone." }, { id: "2", t: "Dashboard login outage", d: "Sep 28", body: "Our identity provider had an outage. Sign-ins failed for 1h 25m. Sessions already open kept working." }].map((inc) => (
          <div key={inc.id} className="rounded-xl border">
            <button type="button" aria-expanded={open === inc.id} onClick={() => setOpen(open === inc.id ? null : inc.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="size-2 rounded-full bg-amber-500" />
              <span className="flex-1 font-medium">{inc.t}</span>
              <span className="text-muted-foreground">{inc.d}</span>
              <ChevronDown className={`size-4 transition-transform ${open === inc.id ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {open === inc.id && (
                <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }} className="overflow-hidden">
                  <p className="px-4 pb-4 pl-9 text-sm text-muted-foreground">{inc.body}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}
