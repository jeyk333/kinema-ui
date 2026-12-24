"use client";

import { motion } from "motion/react";
import { FolderPlus, Upload } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";

/** Friendly empty state with a floating illustration and two actions. */
export function EmptyState01({ title = "No projects yet", body = "Projects keep conversations, files and people for one piece of work together." }: { title?: string; body?: string }) {
  return (
    <section className="grid justify-items-center gap-5 rounded-xl border border-dashed bg-card px-6 py-16 text-center">
      <div aria-hidden="true" className="relative h-24 w-32">
        {[{ r: -10, x: -26, d: 0 }, { r: 8, x: 26, d: 0.4 }, { r: 0, x: 0, d: 0.2 }].map((c, i) => (
          <motion.div
            key={i}
            className="absolute top-2 left-1/2 h-20 w-16 -translate-x-1/2 rounded-lg border bg-background shadow-sm"
            style={{ rotate: c.r, x: c.x }}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, delay: c.d, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="m-2 h-1.5 w-8 rounded bg-muted" />
            <div className="mx-2 h-1.5 w-6 rounded bg-muted" />
          </motion.div>
        ))}
        <span className="absolute -right-1 bottom-0 flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
          <FolderPlus className="size-4" />
        </span>
      </div>
      <div className="grid max-w-sm gap-1.5">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button><FolderPlus /> New project</Button>
        <Button variant="outline"><Upload /> Import</Button>
      </div>
    </section>
  );
}
