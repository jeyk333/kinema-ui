"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";

/** Full-width call to action on the primary colour with a slow moving glow. */
export function Cta01() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="relative isolate overflow-hidden rounded-3xl bg-primary px-6 py-16 text-center text-primary-foreground sm:px-16">
        <motion.div
          aria-hidden="true"
          className="absolute -top-24 left-1/2 -z-10 size-[28rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary-foreground)_22%,transparent),transparent_65%)]"
          animate={{ x: ["-60%", "-40%", "-60%"], y: [0, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Give your customers faster answers this week</h2>
        <p className="mx-auto mt-4 max-w-xl text-primary-foreground/75">Start free, invite your team, and connect your first inbox in under ten minutes.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" shape="pill" className="bg-primary-foreground text-primary hover:bg-primary-foreground/90" trailingIcon={<ArrowRight />}>
            Start free trial
          </Button>
          <Button size="lg" shape="pill" variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
            Talk to sales
          </Button>
        </div>
      </div>
    </section>
  );
}
