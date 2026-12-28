"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, FileText, Image as ImageIcon, Pause, Play, RotateCcw, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type UploadItem = { id: string; name: string; size: number; progress: number; status: "uploading" | "paused" | "done" | "error" };

const fmtSize = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1e3)} KB`);

/**
 * A list of uploads in flight. Bars fill on springs, finished rows flash and
 * tick, failed ones turn red with Retry, and you can pause, resume or cancel
 * each file. Drive it with your own progress, or use `simulate` for demos.
 */
function UploadQueue({ items: itemsProp, simulate = false, onRetry, onCancel, onPause, className }: { items: UploadItem[]; simulate?: boolean; onRetry?: (id: string) => void; onCancel?: (id: string) => void; onPause?: (id: string, paused: boolean) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [sim, setSim] = React.useState(itemsProp);
  const items = simulate ? sim : itemsProp;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.1 };

  React.useEffect(() => {
    if (!simulate) return;
    setSim((cur) => [...cur, ...itemsProp.filter((i) => !cur.some((c) => c.id === i.id))]);
  }, [itemsProp, simulate]);
  React.useEffect(() => {
    if (!simulate) return;
    let tick = 0;
    const t = setInterval(() => {
      tick++;
      setSim((list) =>
        list.map((it, i) => {
          if (it.status !== "uploading") return it;
          const step = 3 + ((i * 7 + tick * 3) % 9);
          const p = Math.min(100, it.progress + step);
          if (it.name.includes("fail") && p > 62) return { ...it, progress: 62, status: "error" };
          return { ...it, progress: p, status: p >= 100 ? "done" : "uploading" };
        })
      );
    }, 300);
    return () => { clearInterval(t); };
  }, [simulate]);

  const update = (id: string, f: (i: UploadItem) => UploadItem | null) => setSim((l) => l.flatMap((i) => (i.id === id ? (f(i) ? [f(i)!] : []) : [i])));
  const done = items.filter((i) => i.status === "done").length;
  const total = items.reduce((a, i) => a + i.size, 0);
  const sent = items.reduce((a, i) => a + (i.size * i.progress) / 100, 0);

  return (
    <div data-slot="upload-queue" className={cn("grid w-full max-w-md gap-3 rounded-2xl border bg-card p-4", className)}>
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-semibold">Uploading {items.length} files</p>
        <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">{done} of {items.length} done · {fmtSize(sent)} / {fmtSize(total)}</p>
      </div>
      <ul className="grid gap-2">
        <AnimatePresence initial={false}>
          {items.map((it) => {
            const isImg = /\.(png|jpe?g|gif|webp|svg)$/i.test(it.name);
            const Icon = isImg ? ImageIcon : FileText;
            const err = it.status === "error";
            const ok = it.status === "done";
            return (
              <motion.li key={it.id} layout initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0, x: 40 }} transition={spring} className="overflow-hidden">
                <motion.div animate={ok && !reduce ? { backgroundColor: ["oklch(0.9 0.1 155 / 0.5)", "oklch(0.9 0.1 155 / 0)"] } : undefined} transition={{ duration: 0.8 }} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl border p-3">
                  <span className={cn("grid size-9 place-items-center rounded-lg", err ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground")}><Icon className="size-4" /></span>
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-medium">{it.name}</p>
                      <p className={cn("shrink-0 text-xs tabular-nums", err ? "text-destructive" : "text-muted-foreground")}>{err ? "Failed" : ok ? fmtSize(it.size) : it.status === "paused" ? "Paused" : `${it.progress}%`}</p>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={it.name} aria-valuenow={it.progress} aria-valuemin={0} aria-valuemax={100}>
                      <motion.div className={cn("h-full origin-left rounded-full", err ? "bg-destructive" : ok ? "bg-emerald-500" : it.status === "paused" ? "bg-muted-foreground/50" : "bg-primary")} initial={false} animate={{ scaleX: it.progress / 100 }} transition={spring} />
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {ok ? (
                      <motion.span role="img" initial={reduce ? false : { scale: 0, rotate: -60 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", bounce: 0.5 }} className="grid size-7 place-items-center rounded-full bg-emerald-500 text-white" aria-label="Uploaded"><Check className="size-3.5" strokeWidth={3} /></motion.span>
                    ) : err ? (
                      <button type="button" aria-label={`Retry ${it.name}`} onClick={() => { onRetry?.(it.id); if (simulate) update(it.id, (i) => ({ ...i, name: i.name.replace("fail", "ok"), status: "uploading" })); }} className="grid size-7 place-items-center rounded-md outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"><RotateCcw className="size-3.5" /></button>
                    ) : (
                      <button type="button" aria-label={`${it.status === "paused" ? "Resume" : "Pause"} ${it.name}`} onClick={() => { const p = it.status !== "paused"; onPause?.(it.id, p); if (simulate) update(it.id, (i) => ({ ...i, status: p ? "paused" : "uploading" })); }} className="grid size-7 place-items-center rounded-md outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">{it.status === "paused" ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}</button>
                    )}
                    {!ok && <button type="button" aria-label={`Cancel ${it.name}`} onClick={() => { onCancel?.(it.id); if (simulate) update(it.id, () => null); }} className="grid size-7 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><X className="size-3.5" /></button>}
                  </div>
                </motion.div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export { UploadQueue };
