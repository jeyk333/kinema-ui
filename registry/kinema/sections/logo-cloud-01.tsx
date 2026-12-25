"use client";

import { FlingMarquee } from "@/registry/kinema/ui/fling-marquee";

const LOGOS = ["Northwind", "Lumen", "Arcadia", "Polar", "Quanta", "Helix", "Orbit", "Vela", "Kestrel", "Monolith"];

function Mark({ name, i }: { name: string; i: number }) {
  const shapes = [
    <circle key="c" cx="10" cy="10" r="8" />,
    <rect key="r" x="2" y="2" width="16" height="16" rx="4" />,
    <path key="t" d="M10 2l8 16H2z" />,
    <path key="d" d="M10 1l9 9-9 9-9-9z" />,
  ];
  return (
    <span className="flex h-14 shrink-0 items-center gap-2 rounded-xl border bg-card px-5 text-muted-foreground transition-colors hover:text-foreground">
      <svg viewBox="0 0 20 20" className="size-5 fill-current" aria-hidden="true">
        {shapes[i % shapes.length]}
      </svg>
      <span className="text-base font-semibold tracking-tight">{name}</span>
    </span>
  );
}

/** Two rows of logos drifting in opposite directions. Grab a row and fling it. */
export function LogoCloud01() {
  return (
    <section className="py-16">
      <p className="mb-8 px-5 text-center text-sm text-muted-foreground">Trusted by product teams at fast-moving companies</p>
      <div className="grid gap-3">
        <FlingMarquee speed={32}>
          {LOGOS.map((l, i) => (
            <Mark key={l} name={l} i={i} />
          ))}
        </FlingMarquee>
        <FlingMarquee speed={24} reverse>
          {[...LOGOS].reverse().map((l, i) => (
            <Mark key={l} name={l} i={i + 1} />
          ))}
        </FlingMarquee>
      </div>
    </section>
  );
}
