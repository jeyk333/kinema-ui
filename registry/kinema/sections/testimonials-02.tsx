"use client";

import { FlingMarquee } from "@/registry/kinema/ui/fling-marquee";
import { StarRating } from "@/registry/kinema/ui/star-rating";

const Q = [
  ["Mira S.", "Finally a tool my whole team opens without being asked."],
  ["Jon O.", "We shipped our redesign two weeks early."],
  ["Ava T.", "The keyboard shortcuts are addictive."],
  ["Ravi P.", "Onboarding took ten minutes. Ten."],
  ["Lena F.", "It feels fast in a way web apps usually don't."],
  ["Omar H.", "Support replied in four minutes on a Sunday."],
  ["Zoe L.", "Replaced three subscriptions with one."],
  ["Ken S.", "Our standups got shorter. Everyone noticed."],
];

/** A wall of short quotes in three marquee rows moving at different speeds. Placeholder people. */
export function Testimonials02() {
  const card = ([n, t]: string[], i: number) => (
    <figure key={n + i} className="w-72 shrink-0 rounded-2xl border bg-card p-5">
      <StarRating defaultValue={5} readOnly size={14} labels={[]} />
      <blockquote className="mt-3 text-sm leading-relaxed">&ldquo;{t}&rdquo;</blockquote>
      <figcaption className="mt-3 text-xs font-medium text-muted-foreground">{n}</figcaption>
    </figure>
  );
  return (
    <section className="py-20">
      <h2 className="mb-10 px-5 text-center text-3xl font-semibold tracking-tight sm:text-4xl">Loved by busy teams</h2>
      <div className="grid gap-4">
        <FlingMarquee speed={30}>{Q.map(card)}</FlingMarquee>
        <FlingMarquee speed={22} reverse>{[...Q].reverse().map(card)}</FlingMarquee>
        <FlingMarquee speed={36}>{[...Q.slice(4), ...Q.slice(0, 4)].map(card)}</FlingMarquee>
      </div>
    </section>
  );
}
