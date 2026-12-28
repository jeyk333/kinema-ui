"use client";

import * as React from "react";

import { ScrollProgress } from "@/registry/kinema/ui/scroll-progress";
import { TextReveal } from "@/registry/kinema/ui/text-reveal";
import { AvatarStack } from "@/registry/kinema/ui/avatar-stack";

/** A long-read article: reading progress bar with a back-to-top ring, a statement that reveals word by word, and contributor avatars. */
export function Article01() {
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <section className="relative">
      <div ref={box} className="relative h-[640px] overflow-y-auto">
        <ScrollProgress container={box} />
        <article className="mx-auto grid max-w-2xl gap-6 px-5 py-16 text-[17px] leading-8">
          <p className="text-sm text-muted-foreground">Essay · 6 min read</p>
          <h2 className="text-4xl font-semibold tracking-tight text-balance">Why small animations make software feel trustworthy</h2>
          <div className="flex items-center gap-3 text-sm text-muted-foreground"><AvatarStack size={30} people={[{ id: "1", name: "Maya Chen" }, { id: "2", name: "Arjun Rao" }, { id: "3", name: "Lena Fox" }, { id: "4", name: "Noor Haddad" }, { id: "5", name: "Sam Lee" }, { id: "6", name: "Kai Ito" }]} max={4} />Written with five reviewers</div>
          <p>When you press a button and nothing moves, you wonder if it worked. When it dips, glows and settles, you know. Motion is how an interface answers you.</p>
          <p>But motion can also lie. A spinner that spins forever, a bounce that delays the thing you came for, a parallax that makes you seasick. The difference is purpose.</p>
          <TextReveal className="my-12" text="Good motion answers a question you just asked. Everything else is decoration." />
          <p>The best interfaces use motion to show where something came from and where it went. A card that grows into a page tells you the page is that card, opened. A row that slides out tells you it was removed, not hidden.</p>
          <p>Springs help because they behave like things in the real world. Nothing starts or stops instantly. A light touch moves a little; a fling moves a lot.</p>
          <p>And when someone asks their device for less motion, we listen: the meaning stays, the movement goes. Fades instead of slides. Instant instead of bouncy.</p>
          <p className="pb-24">That's the whole idea. Make every movement earn its place, and people will trust what they see.</p>
        </article>
      </div>
    </section>
  );
}
