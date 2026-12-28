"use client";

import * as React from "react";
import { motion } from "motion/react";
import { UploadCloud } from "lucide-react";

import { UploadQueue, type UploadItem } from "@/registry/kinema/ui/upload-queue";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const START: UploadItem[] = [
  { id: "1", name: "brand-guide.pdf", size: 4_200_000, progress: 12, status: "uploading" },
  { id: "2", name: "hero-photo.jpg", size: 2_800_000, progress: 40, status: "uploading" },
  { id: "3", name: "fail-contract.docx", size: 380_000, progress: 5, status: "uploading" },
  { id: "4", name: "logo.svg", size: 24_000, progress: 70, status: "uploading" },
];

/** Upload area: a drop zone that leans toward the file you drag in, with a live queue that pauses, retries and finishes. */
export function Upload01() {
  const reduce = useReducedMotion();
  const [over, setOver] = React.useState(false);
  const [batch, setBatch] = React.useState(0);
  const [items, setItems] = React.useState(START);
  const add = (files: FileList | null) => {
    if (!files?.length) return;
    setItems((l) => [...l, ...Array.from(files).map((f, i) => ({ id: `u${batch}-${i}`, name: f.name, size: f.size || 100_000, progress: 0, status: "uploading" as const }))]);
    setBatch((b) => b + 1);
  };
  return (
    <section className="mx-auto grid max-w-4xl gap-6 px-5 py-16 md:grid-cols-2">
      <motion.label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        animate={{ scale: over ? 1.03 : 1 }}
        transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.4 }}
        className={cn("grid min-h-72 cursor-pointer place-items-center content-center gap-3 rounded-3xl border-2 border-dashed p-8 text-center transition-colors focus-within:ring-2 focus-within:ring-ring", over ? "border-primary bg-primary/5" : "hover:bg-muted/40")}
      >
        <motion.span animate={over && !reduce ? { y: [0, -8, 0] } : { y: 0 }} transition={{ repeat: over ? Infinity : 0, duration: 0.8 }} className="grid size-14 place-items-center rounded-2xl bg-muted"><UploadCloud className="size-6" /></motion.span>
        <span className="font-medium">{over ? "Drop to upload" : "Drag files here"}</span>
        <span className="text-sm text-muted-foreground">or <span className="underline underline-offset-4">browse</span>. Up to 50 MB each.</span>
        <input type="file" multiple className="sr-only" onChange={(e) => add(e.target.files)} />
      </motion.label>
      <UploadQueue items={items} simulate className="max-w-none" />
    </section>
  );
}
