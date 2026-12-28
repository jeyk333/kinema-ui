"use client";

import * as React from "react";

import { CopyButton } from "@/registry/kinema/ui/copy-button";
import { DayNightToggle } from "@/registry/kinema/ui/day-night-toggle";
import { MoodSlider } from "@/registry/kinema/ui/mood-slider";
import { ActivityRings } from "@/registry/kinema/ui/activity-rings";
import { cn } from "@/lib/utils";

/** A feature grid where every card is a working control, so visitors learn by playing instead of reading. */
export function Features04() {
  const [dark, setDark] = React.useState(false);
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="mb-10 max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Small details people notice</h2>
        <p className="mt-3 text-muted-foreground">Every card below is live. Go on, touch them.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className={cn("grid content-between gap-6 rounded-3xl border p-6 transition-colors duration-500", dark ? "bg-[#0f1733] text-white" : "bg-card")}>
          <DayNightToggle checked={dark} onCheckedChange={setDark} size={1.4} />
          <div><p className="font-semibold">Themes that feel physical</p><p className={cn("mt-1 text-sm", dark ? "text-white/60" : "text-muted-foreground")}>The switch is a little sky. Flip it and this card follows.</p></div>
        </div>
        <div className="grid content-between gap-6 rounded-3xl border bg-card p-6">
          <div className="flex items-center gap-2 rounded-xl border bg-muted/50 p-2 pl-3 font-mono text-sm"><span className="flex-1 truncate">npx shadcn add @kinema/copy-button</span><CopyButton text="npx shadcn add @kinema/copy-button" /></div>
          <div><p className="font-semibold">Feedback you can feel</p><p className="mt-1 text-sm text-muted-foreground">Copy it. The tick, the sparks and the label all say “done”.</p></div>
        </div>
        <div className="row-span-2 grid content-between gap-6 rounded-3xl border bg-card p-6">
          <MoodSlider label="How's your day?" className="mx-auto" />
          <div><p className="font-semibold">Inputs with a face</p><p className="mt-1 text-sm text-muted-foreground">A rating slider that smiles back. Five steps, keyboard friendly, and honest about what you picked.</p></div>
        </div>
        <div className="grid items-center gap-6 rounded-3xl border bg-card p-6 sm:grid-cols-[auto_1fr] md:col-span-2">
          <ActivityRings size={150} stroke={14} legend={false} rings={[{ id: "m", label: "Move", value: 520, goal: 600, color: "#fa114f" }, { id: "e", label: "Exercise", value: 42, goal: 30, color: "#a6ff00" }, { id: "s", label: "Stand", value: 9, goal: 12, color: "#00e0ff" }]} />
          <div><p className="font-semibold">Charts that wind up</p><p className="mt-1 text-sm text-muted-foreground">Rings draw in when you scroll to them and keep going past a full lap when you beat the goal. Hover one to focus it.</p></div>
        </div>
      </div>
    </section>
  );
}
