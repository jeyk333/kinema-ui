"use client";

import { MasonryGrid } from "@/registry/kinema/ui/masonry-grid";
import { ZoomableImage } from "@/registry/kinema/ui/zoomable-image";

const SHOTS = Array.from({ length: 12 }, (_, i) => ({ id: String(i), height: 160 + ((i * 67) % 150), hue: (i * 41) % 360, title: ["Harbour at dawn", "Old town", "Fog line", "Market", "Tram stop", "Rooftops", "Cliff path", "Lighthouse", "Night bus", "Garden", "Rain", "Bridge"][i] }));

/** A photo portfolio in a masonry grid; each photo opens in a zoomable lightbox. Free components only. */
export function Gallery03() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-3xl font-semibold tracking-tight">Lisbon, winter roll</h2>
      <p className="mb-8 mt-1 text-muted-foreground">Click any photo to open it, then scroll or pinch to zoom.</p>
      <MasonryGrid minColumn={220} items={SHOTS} render={(s) => <ZoomableImage className="size-full [&_img]:size-full" background={`linear-gradient(160deg, oklch(0.75 0.1 ${s.hue}), oklch(0.4 0.1 ${s.hue + 40}))`} alt={s.title} caption={s.title} aspect="auto" />} />
    </section>
  );
}
