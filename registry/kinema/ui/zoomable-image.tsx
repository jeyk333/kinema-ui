"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * An image in an article that zooms to fill the screen when clicked, like on
 * Medium: it grows from where it sits, the page fades behind it, and a
 * scroll, Escape or another click puts it back. Captions come along.
 */
function ZoomableImage({ src, background, alt, caption, aspect = "16/9", className }: { src?: string; background?: string; alt: string; caption?: string; aspect?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const id = React.useId();
  React.useEffect(() => { setMounted(true); }, []);
  React.useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", k);
    window.addEventListener("scroll", close, { once: true, passive: true });
    window.addEventListener("wheel", close, { once: true, passive: true });
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("scroll", close); window.removeEventListener("wheel", close); };
  }, [open]);
  const fill = src ? `center/cover url(${src})` : background;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.1 };

  return (
    <figure data-slot="zoomable-image" className={cn("grid gap-2", className)}>
      <motion.button type="button" layoutId={`${id}-img`} onClick={() => setOpen(true)} aria-label={`Zoom image: ${alt}`} transition={spring} className="w-full cursor-zoom-in overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ aspectRatio: aspect, background: fill, visibility: open ? "hidden" : "visible", borderRadius: 12 }} />
      {caption && <figcaption className="text-center text-sm text-muted-foreground">{caption}</figcaption>}
      {mounted && createPortal(
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-[100] grid cursor-zoom-out place-items-center p-4 sm:p-10" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label={alt}>
              <motion.div className="absolute inset-0 bg-background/90 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
              <div className="relative grid w-full max-w-6xl gap-3">
                <motion.div layoutId={`${id}-img`} transition={spring} className="w-full shadow-2xl" style={{ aspectRatio: aspect, background: fill, borderRadius: 4 }} role="img" aria-label={alt} />
                {caption && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-sm text-muted-foreground">{caption}</motion.p>}
              </div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </figure>
  );
}

export { ZoomableImage };
