"use client";

import { TiltCard } from "@/registry/kinema/ui/tilt-card";

const PLACES = [["Kyoto", "Temples, tea and quiet lanes", 20, "From $1,240"], ["Reykjavik", "Hot springs under the aurora", 220, "From $980"], ["Oaxaca", "Markets, mezcal and colour", 50, "From $860"], ["Banff", "Lakes like glass", 190, "From $1,120"]] as const;

/** Trip cards that tilt toward your pointer with a soft glare. Free components only. */
export function Cards01() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="mb-8 text-3xl font-semibold tracking-tight">Where to next?</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PLACES.map(([city, line, h, price]) => (
          <TiltCard key={city} className="h-80">
            <div className="grid size-full content-end overflow-hidden rounded-2xl p-5 text-white shadow-xl" style={{ background: `linear-gradient(180deg, transparent 30%, rgb(0 0 0 / 0.55)), linear-gradient(150deg, oklch(0.75 0.13 ${h}), oklch(0.4 0.12 ${h + 40}))` }}>
              <p className="text-2xl font-semibold">{city}</p><p className="text-sm opacity-85">{line}</p><p className="mt-3 text-sm font-medium">{price}</p>
            </div>
          </TiltCard>
        ))}
      </div>
    </section>
  );
}
