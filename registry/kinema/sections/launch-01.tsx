"use client";

import { ProgressButton } from "@/registry/kinema/ui/progress-button";
import { ShinyText } from "@/registry/kinema/ui/shiny-text";

/** A launch announcement with a shimmering badge and a download button that becomes its own progress bar. Free components only. */
export function Launch01() {
  return (
    <section className="mx-auto grid max-w-3xl justify-items-center gap-5 px-5 py-20 text-center">
      <span className="rounded-full border bg-card px-3 py-1 text-xs font-medium"><ShinyText>Version 3.0 is here</ShinyText></span>
      <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Faster, smaller, and it finally syncs</h2>
      <p className="max-w-lg text-muted-foreground">Half the size, twice the speed, and your notes now follow you between Mac, iPhone and the web.</p>
      <ProgressButton doneLabel="Downloaded">Download for Mac</ProgressButton>
      <p className="text-xs text-muted-foreground">macOS 13 or later · 18 MB</p>
    </section>
  );
}
