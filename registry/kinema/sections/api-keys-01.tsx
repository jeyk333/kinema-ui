"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Copy, Eye, EyeOff, KeyRound, Plus } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { HoldToConfirm } from "@/registry/kinema/ui/hold-to-confirm";
import { toast } from "@/registry/kinema/ui/toast";
import { useReducedMotion } from "@/lib/motion";

type Key = { id: string; name: string; secret: string; created: string; used: string };
const mk = (n: number) => {
  let s = n * 7919 + 13;
  let out = "kin_live_";
  for (let i = 0; i < 24; i++) out += "abcdefghjkmnpqrstuvwxyz23456789"[(s = (s * 16807) % 2147483647) % 31];
  return out;
};

/** API keys: create a key (shown once, with copy), reveal or hide secrets, and hold to revoke. Demo keys only. */
export function ApiKeys01() {
  const reduce = useReducedMotion();
  const [keys, setKeys] = React.useState<Key[]>([
    { id: "1", name: "Production server", secret: mk(1), created: "Nov 2", used: "2 minutes ago" },
    { id: "2", name: "CI pipeline", secret: mk(2), created: "Oct 18", used: "Yesterday" },
  ]);
  const [shown, setShown] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<string | null>(null);
  const create = () => {
    const id = String(Date.now());
    setKeys((k) => [{ id, name: "New key", secret: mk(keys.length + 3), created: "Just now", used: "Never" }, ...k]);
    setFresh(id);
    setShown(id);
  };
  const mask = (s: string) => `${s.slice(0, 9)}${"•".repeat(16)}${s.slice(-4)}`;
  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-10">
      <div className="rounded-2xl border bg-card">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div><h2 className="font-semibold">API keys</h2><p className="text-sm text-muted-foreground">Keys let your servers talk to the API. Keep them secret.</p></div>
          <Button onClick={create}><Plus className="size-4" /> New key</Button>
        </header>
        <ul className="divide-y">
          <AnimatePresence initial={false}>
            {keys.map((k) => (
              <motion.li key={k.id} layout initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0, x: 40 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0 }} className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <span className="grid size-9 place-items-center rounded-lg bg-muted"><KeyRound className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{k.name}</p>
                    <p className="text-xs text-muted-foreground">Created {k.created} · Last used {k.used}</p>
                  </div>
                  <HoldToConfirm onConfirm={() => { setKeys((l) => l.filter((x) => x.id !== k.id)); toast("Key revoked"); }}>Hold to revoke</HoldToConfirm>
                </div>
                <div className="mx-5 mb-4 flex items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2 font-mono text-xs">
                  <span className="min-w-0 flex-1 truncate">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={String(shown === k.id)} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }} className="block truncate">{shown === k.id ? k.secret : mask(k.secret)}</motion.span>
                    </AnimatePresence>
                  </span>
                  <button type="button" aria-label={shown === k.id ? "Hide key" : "Show key"} onClick={() => setShown(shown === k.id ? null : k.id)} className="rounded p-1 text-muted-foreground hover:text-foreground">{shown === k.id ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}</button>
                  <button type="button" aria-label="Copy key" onClick={() => { navigator.clipboard?.writeText(k.secret); toast.success("Copied"); }} className="rounded p-1 text-muted-foreground hover:text-foreground"><Copy className="size-3.5" /></button>
                </div>
                {fresh === k.id && <p className="mx-5 mb-4 rounded-lg bg-warning/15 px-3 py-2 text-xs text-warning" role="status">Copy this key now. For your security you won&apos;t see it again after you leave.</p>}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}
