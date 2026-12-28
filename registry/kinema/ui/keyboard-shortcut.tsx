"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const SYMBOL: Record<string, string> = { mod: "⌘", cmd: "⌘", ctrl: "⌃", shift: "⇧", alt: "⌥", option: "⌥", enter: "↵", esc: "Esc", up: "↑", down: "↓", left: "←", right: "→", backspace: "⌫", tab: "⇥", space: "Space" };
const CODE: Record<string, string> = { mod: "Meta", cmd: "Meta", ctrl: "Control", shift: "Shift", alt: "Alt", option: "Alt", enter: "Enter", esc: "Escape", up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", backspace: "Backspace", tab: "Tab", space: " " };

/**
 * Keyboard keys that press down for real when you hold them on your keyboard,
 * and fire `onTrigger` when the whole combination is down. Great for teaching
 * shortcuts in docs and onboarding.
 */
function KeyboardShortcut({ keys, onTrigger, listen = true, size = "md", className }: { keys: string[]; onTrigger?: () => void; /** Watch the real keyboard. */ listen?: boolean; size?: "sm" | "md" | "lg"; className?: string }) {
  const reduce = useReducedMotion();
  const [down, setDown] = React.useState<Set<string>>(new Set());
  const [isMac, setIsMac] = React.useState(true);
  React.useEffect(() => { setIsMac(/Mac|iPhone|iPad/.test(navigator.platform)); }, []);
  const codeOf = React.useCallback((k: string) => (k.toLowerCase() === "mod" && !isMac ? "Control" : CODE[k.toLowerCase()] ?? k), [isMac]);
  React.useEffect(() => {
    if (!listen) return;
    const norm = (e: KeyboardEvent) => (e.key.length === 1 && e.key !== " " ? e.key.toLowerCase() : e.key);
    const dn = (e: KeyboardEvent) => setDown((s) => {
      const n = new Set(s).add(norm(e));
      if (keys.every((k) => n.has(codeOf(k).length === 1 ? codeOf(k).toLowerCase() : codeOf(k)))) onTrigger?.();
      return n;
    });
    const up = (e: KeyboardEvent) => setDown((s) => { const n = new Set(s); n.delete(norm(e)); if (e.key === "Meta") n.clear(); return n; });
    const blur = () => setDown(new Set());
    window.addEventListener("keydown", dn);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); };
  }, [listen, keys, onTrigger, codeOf]);

  const label = (k: string) => (k.toLowerCase() === "mod" ? (isMac ? "⌘" : "Ctrl") : SYMBOL[k.toLowerCase()] ?? k.toUpperCase());
  const sz = { sm: "h-6 min-w-6 text-[11px] px-1.5", md: "h-8 min-w-8 text-sm px-2", lg: "h-12 min-w-12 text-lg px-3" }[size];

  return (
    <kbd data-slot="keyboard-shortcut" role="img" className={cn("inline-flex items-center gap-1 font-sans", className)} aria-label={keys.map(label).join(" + ")}>
      {keys.map((k, i) => {
        const c = codeOf(k);
        const pressed = down.has(c.length === 1 ? c.toLowerCase() : c);
        return (
          <React.Fragment key={k + i}>
            {i > 0 && size !== "sm" && <span className="text-xs text-muted-foreground" aria-hidden="true">+</span>}
            <motion.span
              aria-hidden="true"
              className={cn("inline-grid place-items-center rounded-md border bg-card font-medium", sz)}
              animate={{ y: pressed ? 2 : 0, boxShadow: pressed ? "0 0 0 0 var(--border)" : "0 2px 0 0 var(--border)", backgroundColor: pressed ? "var(--accent)" : "var(--card)" }}
              transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.12, bounce: 0.3 }}
            >
              {label(k)}
            </motion.span>
          </React.Fragment>
        );
      })}
    </kbd>
  );
}

export { KeyboardShortcut };
