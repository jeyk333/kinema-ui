"use client";

import { BackToTop } from "@/registry/kinema/ui/back-to-top";
import { Button } from "@/registry/kinema/ui/button";
import { ShareMenu } from "@/registry/kinema/ui/share-menu";

/** A footer with newsletter signup, link columns, a share menu and a back-to-top button. Free components only. */
export function Footer03() {
  const cols = { Product: ["Features", "Pricing", "Changelog", "Roadmap"], Company: ["About", "Careers", "Press"], Help: ["Docs", "Status", "Contact"] };
  return (
    <footer className="relative border-t bg-muted/30">
      <div className="h-24" />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="grid content-start gap-4">
          <p className="text-lg font-semibold">Fieldnotes</p>
          <p className="max-w-xs text-sm text-muted-foreground">One short email a week about building small, useful software.</p>
          <form className="flex max-w-sm gap-2" onSubmit={(e) => e.preventDefault()}><input type="email" required placeholder="you@example.com" aria-label="Email" className="h-10 min-w-0 flex-1 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring" /><Button type="submit">Subscribe</Button></form>
          <ShareMenu url="https://example.com" title="Fieldnotes newsletter" />
        </div>
        {Object.entries(cols).map(([h, ls]) => (
          <div key={h}><p className="text-sm font-semibold">{h}</p><ul className="mt-3 grid gap-2 text-sm text-muted-foreground">{ls.map((l) => <li key={l}><a href="#" className="hover:text-foreground">{l}</a></li>)}</ul></div>
        ))}
      </div>
      <div className="mx-auto flex max-w-6xl justify-between border-t px-5 py-6 text-xs text-muted-foreground"><span>© 2026 Fieldnotes</span><span>Made with care in Lisbon</span></div>
      <BackToTop threshold={0.05} />
    </footer>
  );
}
