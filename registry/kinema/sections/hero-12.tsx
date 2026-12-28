"use client";

import { AuroraBackground } from "@/registry/kinema/ui/aurora-background";
import { Button } from "@/registry/kinema/ui/button";
import { CountUp } from "@/registry/kinema/ui/count-up";
import { WordRotate } from "@/registry/kinema/ui/word-rotate";

/** A simple product hero with a rotating word and a counting social-proof line. Free components only. */
export function Hero12() {
  return (
    <AuroraBackground intensity={0.45} className="px-5 py-24 sm:py-32">
      <div className="mx-auto grid max-w-3xl justify-items-center text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Forms that feel <WordRotate words={["friendly", "fast", "obvious", "finished"]} className="text-primary" /></h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">Build a form in minutes, collect replies in one inbox, and reply without leaving it.</p>
        <div className="mt-8 flex gap-3"><Button size="lg">Create a form</Button><Button size="lg" variant="outline">See examples</Button></div>
        <p className="mt-8 text-sm text-muted-foreground"><CountUp to={1284302} className="font-semibold text-foreground" /> replies collected this month</p>
      </div>
    </AuroraBackground>
  );
}
