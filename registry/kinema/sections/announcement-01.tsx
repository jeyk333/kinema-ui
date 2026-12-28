"use client";

import * as React from "react";

import { AnnouncementBar } from "@/registry/kinema/ui/announcement-bar";
import { CookieConsent } from "@/registry/kinema/ui/cookie-consent";
import { ExpandingSearch } from "@/registry/kinema/ui/expanding-search";
import { toast } from "@/registry/kinema/ui/toast";

/** A site header kit: a rotating announcement bar, a nav with an expanding search, and a fair cookie banner. */
export function Announcement01() {
  return (
    <section className="relative min-h-[460px] overflow-hidden">
      <AnnouncementBar items={[{ id: "1", text: "Kinema 2.0 is out: 150+ components.", href: "#", cta: "See what's new" }, { id: "2", text: "Free shipping on all orders this week.", href: "#", cta: "Shop now" }, { id: "3", text: "We're hiring designers in Bengaluru and Lisbon.", href: "#", cta: "Open roles" }]} />
      <header className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-4">
        <span className="font-semibold">Northwind</span>
        <nav className="hidden gap-5 text-sm text-muted-foreground sm:flex" aria-label="Main"><a href="#" className="hover:text-foreground">Product</a><a href="#" className="hover:text-foreground">Pricing</a><a href="#" className="hover:text-foreground">Docs</a></nav>
        <ExpandingSearch className="ml-auto" width={240} recent={["pricing", "api keys", "webhooks", "sso setup"]} onSearch={(q) => toast(`Searching for “${q}”`)} />
      </header>
      <div className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="max-w-lg text-3xl font-semibold tracking-tight">Press / to search. Close the bar. Customise the cookies.</h2>
      </div>
      <CookieConsent position="absolute" onChoose={(c) => toast.success(c.analytics ? "Thanks, all cookies on" : "Only necessary cookies")} />
    </section>
  );
}
