"use client";

import { Check } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { FlipCard } from "@/registry/kinema/ui/flip-card";

const PLANS = [
  { name: "Starter", price: 0, blurb: "For trying things out", feats: ["3 projects", "1 member", "Community support"], why: "Perfect for side projects and getting a feel for the product. Upgrade any time, your work comes with you." },
  { name: "Pro", price: 24, blurb: "For growing teams", feats: ["Unlimited projects", "Up to 20 members", "Automations", "Priority support"], why: "Most teams land here. Automations alone usually save a few hours a week.", hot: true },
  { name: "Scale", price: 59, blurb: "For larger companies", feats: ["Everything in Pro", "Single sign-on", "Audit log", "Dedicated manager"], why: "Security reviews, procurement and invoices handled. We'll help you roll out." },
];

/** Pricing cards that flip over to explain who each plan is for. Click or press Enter on a card. */
export function Pricing03() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Simple plans</h2>
        <p className="mt-3 text-muted-foreground">Flip a card to see who it&apos;s for.</p>
      </div>
      <div className="grid justify-items-center gap-6 md:grid-cols-3">
        {PLANS.map((p) => (
          <FlipCard
            key={p.name}
            width={320}
            height={400}
            front={
              <div className={`flex h-full flex-col p-6 ${p.hot ? "bg-foreground text-background" : ""}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  {p.hot && <span className="rounded-full bg-background px-2 py-0.5 text-xs font-semibold text-foreground">Popular</span>}
                </div>
                <p className={`text-sm ${p.hot ? "text-background/70" : "text-muted-foreground"}`}>{p.blurb}</p>
                <p className="mt-6"><span className="text-5xl font-semibold tracking-tight">${p.price}</span><span className={p.hot ? "text-background/70" : "text-muted-foreground"}> /mo</span></p>
                <ul className="mt-6 grid gap-2 text-sm">
                  {p.feats.map((f) => <li key={f} className="flex items-center gap-2"><Check className="size-4" /> {f}</li>)}
                </ul>
                <span className={`mt-auto text-xs ${p.hot ? "text-background/60" : "text-muted-foreground"}`}>Tap to flip ↻</span>
              </div>
            }
            back={
              <div className="flex h-full flex-col p-6">
                <h3 className="text-lg font-semibold">Who is {p.name} for?</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.why}</p>
                <Button className="mt-auto w-full" onPointerDown={(e) => e.stopPropagation()}>Choose {p.name}</Button>
              </div>
            }
          />
        ))}
      </div>
    </section>
  );
}
