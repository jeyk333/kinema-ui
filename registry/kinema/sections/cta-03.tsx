"use client";

import * as React from "react";
import { motion } from "motion/react";

import { CopyButton } from "@/registry/kinema/ui/copy-button";
import { Terminal } from "@/registry/kinema/ui/terminal";
import { useReducedMotion } from "@/lib/motion";

const PMS = { npm: "npx shadcn@latest add @kinema/button", pnpm: "pnpm dlx shadcn@latest add @kinema/button", bun: "bunx --bun shadcn@latest add @kinema/button" } as const;

/** Developer call to action: a copyable install command with a package manager switch, and a terminal that plays the install. */
export function Cta03() {
  const reduce = useReducedMotion();
  const [pm, setPm] = React.useState<keyof typeof PMS>("npm");
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid items-center gap-10 rounded-3xl border bg-card p-6 sm:p-12 md:grid-cols-2">
        <div className="grid gap-6">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">One command and it&apos;s yours</h2>
          <p className="text-muted-foreground">The source lands in your project. Change anything; there&apos;s no package to fight.</p>
          <div className="grid gap-2">
            <div role="tablist" aria-label="Package manager" className="flex gap-1 text-sm">
              {(Object.keys(PMS) as (keyof typeof PMS)[]).map((k) => (
                <button key={k} type="button" role="tab" aria-selected={pm === k} onClick={() => setPm(k)} className="relative rounded-md px-3 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {pm === k && <motion.span layoutId="cta3-pm" className="absolute inset-0 rounded-md bg-muted" transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.25, bounce: 0.2 }} />}
                  <span className="relative">{k}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-xl border bg-muted/40 p-1.5 pl-4 font-mono text-sm">
              <span className="text-muted-foreground">$</span>
              <span className="flex-1 truncate">{PMS[pm]}</span>
              <CopyButton text={PMS[pm]} label="Copy" variant="solid" />
            </div>
          </div>
        </div>
        <Terminal key={pm} lines={[{ type: "cmd", text: PMS[pm] }, { type: "out", text: "✔ Checking registry.", tone: "ok" }, { type: "progress", text: "Installing dependencies" }, { type: "out", text: "✔ Created components/ui/button.tsx", tone: "ok" }, { type: "out", text: "Done. Import it and go.", tone: "dim" }]} />
      </div>
    </section>
  );
}
