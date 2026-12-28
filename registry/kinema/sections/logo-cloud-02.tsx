"use client";

import { ArrowDown } from "lucide-react";

import { CircularText } from "@/registry/kinema/ui/circular-text";

const NAMES = ["Northwind", "Lumen", "Acme", "Orbit", "Kestrel", "Halcyon", "Vertex", "Juniper"];

/** Social proof with a spinning circular badge you can grab and fling, beside a wordmark grid that brightens on hover. */
export function LogoCloud02() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid items-center gap-10 md:grid-cols-[auto_1fr]">
        <CircularText text="Trusted by 4,000 teams" size={170} className="mx-auto text-muted-foreground">
          <span className="grid size-14 place-items-center rounded-full bg-foreground text-background"><ArrowDown className="size-5" /></span>
        </CircularText>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-4">
          {NAMES.map((n, i) => (
            <li key={n} className="group grid h-24 place-items-center bg-card">
              <span className="flex items-center gap-2 text-lg font-semibold tracking-tight text-muted-foreground/60 transition-colors duration-300 group-hover:text-foreground">
                <span className="size-5 rounded-md bg-current opacity-80" style={{ borderRadius: i % 3 === 0 ? 999 : i % 3 === 1 ? 6 : 2 }} aria-hidden="true" />
                {n}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
