"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, Trash2 } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A profile photo picker: drop or choose an image, a progress ring runs round
 * the avatar while it "uploads", and the new photo blooms in. Initials show
 * when there's no photo. Hand `upload` a real uploader, or leave it simulated.
 */
function AvatarUpload({ name = "Jamie Rivera", defaultSrc, size = 96, upload, onChange, className }: { name?: string; defaultSrc?: string; size?: number; /** Resolve with the final URL. Simulated when missing. */ upload?: (file: File, onProgress: (p: number) => void) => Promise<string>; onChange?: (src: string | null) => void; className?: string }) {
  const reduce = useReducedMotion();
  const input = React.useRef<HTMLInputElement>(null);
  const [src, setSrc] = React.useState<string | null>(defaultSrc ?? null);
  const [progress, setProgress] = React.useState<number | null>(null);
  const [over, setOver] = React.useState(false);
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const take = async (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const local = URL.createObjectURL(file);
    setProgress(0);
    let url = local;
    if (upload) url = await upload(file, setProgress);
    else await new Promise<void>((done) => { let p = 0; const t = setInterval(() => { p += 0.07 + Math.random() * 0.08; setProgress(Math.min(1, p)); if (p >= 1) { clearInterval(t); done(); } }, 90); });
    setProgress(null); setSrc(url); onChange?.(url);
  };
  const r = size / 2 - 3, C = 2 * Math.PI * r;

  return (
    <div data-slot="avatar-upload" className={cn("inline-flex items-center gap-4", className)}>
      <button
        type="button"
        aria-label={src ? "Change photo" : "Add photo"}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
        className="group relative shrink-0 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/40"
        style={{ width: size, height: size }}
      >
        <motion.span animate={{ scale: over ? 1.08 : 1 }} className="absolute inset-[6px] grid place-items-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-400 to-fuchsia-500 text-xl font-semibold text-white">
          <AnimatePresence mode="popLayout" initial={false}>
            {src ? <motion.img key={src} src={src} alt="" className="size-full object-cover" initial={reduce ? false : { scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", visualDuration: 0.5, bounce: 0.3 }} /> : <motion.span key="i" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>{initials}</motion.span>}
          </AnimatePresence>
          <span className="absolute inset-0 grid place-items-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><Camera className="size-5" /></span>
        </motion.span>
        <svg className="absolute inset-0 -rotate-90" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3} className={cn("stroke-border transition-colors", over && "stroke-primary")} strokeDasharray={over ? "6 6" : undefined} />
          {progress !== null && <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={3} strokeLinecap="round" className="stroke-primary" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - progress) }} transition={{ duration: 0.15 }} />}
        </svg>
      </button>
      <div className="grid gap-1.5">
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-muted-foreground" aria-live="polite">{progress !== null ? `Uploading ${Math.round(progress * 100)}%` : "PNG or JPG, drop it on the circle"}</p>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => input.current?.click()} className="h-8 rounded-lg border px-3 text-xs font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">{src ? "Change" : "Upload"}</button>
          {src && <button type="button" aria-label="Remove photo" onClick={() => { setSrc(null); onChange?.(null); }} className="grid size-8 place-items-center rounded-lg border text-muted-foreground outline-none hover:bg-accent hover:text-red-600 focus-visible:ring-2 focus-visible:ring-ring"><Trash2 className="size-3.5" /></button>}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}

export { AvatarUpload };
