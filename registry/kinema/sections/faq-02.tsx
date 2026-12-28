"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search } from "lucide-react";
import { useReducedMotion } from "@/lib/motion";

const FAQ = [
  { cat: "Billing", q: "Can I change plans later?", a: "Yes. Upgrades apply straight away and we prorate the difference. Downgrades start at your next billing date." },
  { cat: "Billing", q: "Do you offer refunds?", a: "If it isn't right for you, email us within 14 days for a full refund. No forms." },
  { cat: "Product", q: "Does it work offline?", a: "The desktop app keeps working offline and syncs as soon as you're back online." },
  { cat: "Product", q: "Can I import from other tools?", a: "We import from CSV and the most popular project tools in a couple of clicks." },
  { cat: "Security", q: "Where is my data stored?", a: "In the EU or the US, your choice, encrypted at rest and in transit." },
  { cat: "Security", q: "Do you support single sign-on?", a: "Yes, SAML and OIDC are included on the Scale plan." },
];

/** Searchable FAQ: filter by category, matches are highlighted, and answers fold open. */
export function Faq02() {
  const reduce = useReducedMotion();
  const [q, setQ] = React.useState("");
  const [cat, setCat] = React.useState("All");
  const [open, setOpen] = React.useState<string | null>(FAQ[0].q);
  const list = FAQ.filter((f) => (cat === "All" || f.cat === cat) && `${f.q} ${f.a}`.toLowerCase().includes(q.toLowerCase()));
  const mark = (t: string) => {
    if (!q) return t;
    const i = t.toLowerCase().indexOf(q.toLowerCase());
    return i < 0 ? t : <>{t.slice(0, i)}<mark className="rounded bg-warning/30 text-inherit">{t.slice(i, i + q.length)}</mark>{t.slice(i + q.length)}</>;
  };
  return (
    <section className="mx-auto max-w-3xl px-5 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">Questions, answered</h2>
      <label className="mx-auto mt-8 flex h-12 max-w-lg items-center gap-3 rounded-full border bg-card px-5 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25">
        <Search className="size-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions" aria-label="Search questions" className="h-full flex-1 bg-transparent text-sm outline-none" />
      </label>
      <div className="mt-4 flex justify-center gap-1" role="tablist" aria-label="Category">
        {["All", "Billing", "Product", "Security"].map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className="relative rounded-full px-3 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
            {cat === c && <motion.span layoutId="kinema-faq2-cat" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", visualDuration: 0.25, bounce: 0.2 }} />}
            <span className={`relative ${cat === c ? "font-medium" : "text-muted-foreground"}`}>{c}</span>
          </button>
        ))}
      </div>
      <ul className="mt-8 divide-y rounded-2xl border bg-card">
        <AnimatePresence initial={false}>
          {list.map((f) => {
            const isOpen = open === f.q || (!!q && list.length <= 2);
            return (
              <motion.li key={f.q} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : f.q)} className="flex w-full items-center gap-3 px-5 py-4 text-left font-medium outline-none focus-visible:bg-accent">
                  <span className="flex-1">{mark(f.q)}</span>
                  <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="text-xl text-muted-foreground" aria-hidden="true">+</motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }} className="overflow-hidden">
                      <p className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground">{mark(f.a)}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </AnimatePresence>
        {!list.length && <li className="px-5 py-10 text-center text-sm text-muted-foreground">No matches. <a href="#" className="underline">Ask us directly</a>.</li>}
      </ul>
    </section>
  );
}
