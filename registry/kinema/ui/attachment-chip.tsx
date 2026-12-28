"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileCode, FileImage, FileSpreadsheet, FileText, Music, Video, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Attachment = { id: string; name: string; size: number; progress?: number; preview?: string };

const KIND = [
  [/\.(png|jpe?g|gif|webp|svg|heic)$/i, FileImage, "oklch(0.62 0.17 265)"],
  [/\.(csv|xlsx?|numbers)$/i, FileSpreadsheet, "oklch(0.62 0.15 155)"],
  [/\.(mp4|mov|webm)$/i, Video, "oklch(0.63 0.2 20)"],
  [/\.(mp3|wav|m4a)$/i, Music, "oklch(0.6 0.15 310)"],
  [/\.(js|ts|tsx|py|json|md|css|html)$/i, FileCode, "oklch(0.55 0.05 250)"],
] as const;
const kindOf = (n: string) => KIND.find(([r]) => r.test(n)) ?? [null, FileText, "oklch(0.7 0.13 60)"];
const fmt = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

/**
 * File chips for chat inputs and composers. Each chip shows a typed icon or a
 * thumbnail, a progress ring while uploading, and a remove button; chips pop
 * in and the row closes the gap when one is removed.
 */
function AttachmentChips({ files, onRemove, className }: { files: Attachment[]; onRemove?: (id: string) => void; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <ul data-slot="attachment-chips" className={cn("flex flex-wrap gap-2", className)} aria-label="Attachments">
      <AnimatePresence initial={false} mode="popLayout">
        {files.map((f) => {
          const [, Icon, color] = kindOf(f.name);
          const uploading = f.progress !== undefined && f.progress < 1;
          return (
            <motion.li key={f.id} layout initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.25 }} className="group flex h-12 max-w-56 items-center gap-2.5 rounded-xl border bg-card py-1.5 pl-1.5 pr-2">
              <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg text-white" style={{ background: f.preview ? `center/cover url(${f.preview})` : color }}>
                {!f.preview && <Icon className="size-4" />}
                {uploading && (
                  <span className="absolute inset-0 grid place-items-center bg-black/40">
                    <svg viewBox="0 0 20 20" className="size-6 -rotate-90"><circle cx="10" cy="10" r="7" fill="none" stroke="white" strokeOpacity={0.3} strokeWidth="2.5" /><motion.circle cx="10" cy="10" r="7" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" animate={{ pathLength: f.progress }} /></svg>
                  </span>
                )}
              </span>
              <span className="grid min-w-0">
                <span className="truncate text-sm font-medium">{f.name}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{uploading ? `Uploading ${Math.round((f.progress ?? 0) * 100)}%` : fmt(f.size)}</span>
              </span>
              {onRemove && <button type="button" aria-label={`Remove ${f.name}`} onClick={() => onRemove(f.id)} className="grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground opacity-60 outline-none hover:bg-accent hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover:opacity-100"><X className="size-3.5" /></button>}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

export { AttachmentChips };
