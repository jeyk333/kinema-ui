"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Link2, Mail, Share2 } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const X = () => <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.48 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" /></svg>;
const In = () => <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.76-2.06 4.02 0 4.88 2.6 4.88 6v6.56h-4v-5.8c0-1.4-.03-3.2-1.95-3.2-1.95 0-2.25 1.52-2.25 3.1v5.9h-4v-11Z" /></svg>;

/**
 * A share button that fans out into X, LinkedIn, email and Copy link. Uses
 * the native share sheet on phones when `native` is on. Copying morphs the
 * link icon into a tick.
 */
function ShareMenu({ url, title = "", native = true, className }: { url: string; title?: string; native?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const enc = encodeURIComponent;
  const targets = [
    { id: "x", label: "Share on X", icon: <X />, href: `https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}` },
    { id: "in", label: "Share on LinkedIn", icon: <In />, href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { id: "mail", label: "Share by email", icon: <Mail className="size-4" />, href: `mailto:?subject=${enc(title)}&body=${enc(url)}` },
  ];
  const copy = async () => { try { await navigator.clipboard.writeText(url); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1600); };
  const btn = "grid size-10 place-items-center rounded-full border bg-background text-foreground shadow-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div data-slot="share-menu" className={cn("inline-flex items-center gap-2", className)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <motion.button type="button" aria-expanded={open} aria-label={open ? "Close share options" : "Share"} whileTap={reduce ? undefined : { scale: 0.92 }}
        onClick={async () => { const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> }; if (native && nav.share && matchMedia("(pointer: coarse)").matches) { try { await nav.share({ url, title }); } catch { /* cancelled */ } return; } setOpen((o) => !o); }}
        className="flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        <motion.span animate={{ rotate: open ? 90 : 0 }}><Share2 className="size-4" /></motion.span>Share
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.ul className="flex gap-2" initial="h" animate="s" exit="h" variants={{ s: { transition: { staggerChildren: reduce ? 0 : 0.05 } }, h: { transition: { staggerChildren: 0.03, staggerDirection: -1 } } }}>
            {targets.map((t) => (
              <motion.li key={t.id} variants={{ h: { opacity: 0, x: -12, scale: 0.6 }, s: { opacity: 1, x: 0, scale: 1 } }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.4 }}>
                <a href={t.href} target="_blank" rel="noreferrer" aria-label={t.label} className={btn}>{t.icon}</a>
              </motion.li>
            ))}
            <motion.li variants={{ h: { opacity: 0, x: -12, scale: 0.6 }, s: { opacity: 1, x: 0, scale: 1 } }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.4 }}>
              <button type="button" aria-label={copied ? "Link copied" : "Copy link"} onClick={copy} className={cn(btn, copied && "border-emerald-500 text-emerald-700")}>
                <AnimatePresence mode="popLayout" initial={false}><motion.span key={String(copied)} initial={reduce ? false : { scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>{copied ? <Check className="size-4" /> : <Link2 className="size-4" />}</motion.span></AnimatePresence>
              </button>
            </motion.li>
          </motion.ul>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">{copied ? "Link copied" : ""}</span>
    </div>
  );
}

export { ShareMenu };
