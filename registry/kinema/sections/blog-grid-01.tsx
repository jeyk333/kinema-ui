"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";

const POSTS = [
  { id: 1, cat: "Craft", title: "Springs, not durations", excerpt: "Why every animation in a good interface should be interruptible.", date: "Dec 20", min: 6, tone: "oklch(0.5 0.17 265)" },
  { id: 2, cat: "Engineering", title: "Hydration without tears", excerpt: "Locale formats, random numbers and other ways to break SSR.", date: "Dec 12", min: 8, tone: "oklch(0.5 0.15 165)" },
  { id: 3, cat: "Craft", title: "The case for tiny details", excerpt: "A focus ring, a caret, a 2px shadow. Small things people feel.", date: "Dec 2", min: 4, tone: "oklch(0.5 0.14 70)" },
  { id: 4, cat: "Product", title: "Shipping a design system alone", excerpt: "What I kept, what I cut, and what I would do again.", date: "Nov 24", min: 7, tone: "oklch(0.5 0.19 20)" },
  { id: 5, cat: "Engineering", title: "Physics in 60 lines", excerpt: "A tiny box collider for tags that fall and stack.", date: "Nov 15", min: 5, tone: "oklch(0.5 0.13 220)" },
  { id: 6, cat: "Product", title: "Pricing a component library", excerpt: "One-time or yearly? What the numbers said.", date: "Nov 3", min: 6, tone: "oklch(0.5 0.12 310)" },
];
const CATS = ["All", "Craft", "Engineering", "Product"];

/** Blog index with category filter; cards re-flow on springs and covers zoom on hover. */
export function BlogGrid01() {
  const reduce = useReducedMotion();
  const [cat, setCat] = React.useState("All");
  const list = POSTS.filter((p) => cat === "All" || p.cat === cat);
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">From the blog</h2>
        <div role="tablist" aria-label="Category" className="flex gap-1 rounded-full bg-muted p-1">
          {CATS.map((c) => (
            <button key={c} role="tab" aria-selected={c === cat} onClick={() => setCat(c)} className="relative rounded-full px-3 py-1 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              {c === cat && <motion.span layoutId="kinema-blog-cat" className="absolute inset-0 rounded-full bg-background shadow-sm" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }} />}
              <span className={`relative ${c === cat ? "" : "text-muted-foreground"}`}>{c}</span>
            </button>
          ))}
        </div>
      </div>
      <motion.ul layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p) => (
            <motion.li key={p.id} layout initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.15 }}>
              <a href="#" className="group block overflow-hidden rounded-2xl border bg-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <div className="absolute inset-0 transition-transform duration-500 ease-kinema group-hover:scale-110" style={{ background: `radial-gradient(80% 90% at 20% 10%, color-mix(in oklch, ${p.tone} 70%, white), ${p.tone})` }} />
                  <span className="absolute top-3 left-3 rounded-full bg-black/40 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">{p.cat}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-balance group-hover:underline group-hover:underline-offset-4">{p.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{p.excerpt}</p>
                  <p className="mt-4 text-xs text-muted-foreground">{p.date} · {p.min} min read</p>
                </div>
              </a>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  );
}
