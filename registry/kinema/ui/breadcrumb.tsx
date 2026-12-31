"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/kinema/ui/dropdown-menu";

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Trail of links to the current page. Long trails collapse their middle into
 * a "…" menu so the first and last crumbs always fit.
 */
export function Breadcrumb({
  items,
  maxItems = 4,
  separator = "chevron",
  className,
}: {
  items: Crumb[];
  maxItems?: number;
  separator?: "chevron" | "slash";
  className?: string;
}) {
  const collapse = items.length > maxItems;
  const head = collapse ? items.slice(0, 1) : items.slice(0, -1);
  const hidden = collapse ? items.slice(1, items.length - (maxItems - 2)) : [];
  const tailStart = collapse ? items.length - (maxItems - 2) : items.length - 1;
  const tail = items.slice(tailStart, -1);
  const current = items[items.length - 1];

  const Sep = () =>
    separator === "slash" ? (
      <span aria-hidden="true" className="text-muted-foreground/60">/</span>
    ) : (
      <svg viewBox="0 0 16 16" className="size-3.5 text-muted-foreground/60" aria-hidden="true"><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    );
  const link = (c: Crumb) => (
    <a href={c.href ?? "#"} className="rounded-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30">
      {c.label}
    </a>
  );

  return (
    <nav data-slot="breadcrumb" aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {head.map((c) => (
          <li key={c.label} className="inline-flex items-center gap-1.5">{link(c)}<Sep /></li>
        ))}
        {collapse && (
          <li className="inline-flex items-center gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger aria-label={`Show ${hidden.length} more`} className="inline-flex h-6 w-7 items-center justify-center rounded-md text-muted-foreground outline-none transition hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30">
                …
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {hidden.map((c) => (
                  <DropdownMenuItem key={c.label} {...{ asChild: true }}><a href={c.href ?? "#"}>{c.label}</a></DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Sep />
          </li>
        )}
        {tail.map((c) => (
          <li key={c.label} className="inline-flex items-center gap-1.5">{link(c)}<Sep /></li>
        ))}
        <li><span aria-current="page" className={cn("font-medium text-foreground")}>{current?.label}</span></li>
      </ol>
    </nav>
  );
}
