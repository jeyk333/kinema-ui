"use client";

import * as React from "react";
import { motion, useInView } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Line = { type: "cmd"; text: string; delay?: number } | { type: "out"; text: string; tone?: "ok" | "warn" | "err" | "dim"; delay?: number } | { type: "progress"; text: string; delay?: number };

/**
 * A terminal that types itself. Commands are typed character by character,
 * output prints after, progress bars fill, and it starts when scrolled into
 * view. Replay or skip to the end. Perfect for install steps and READMEs.
 */
function Terminal({ lines, title = "zsh", speed = 28, loop = false, className }: { lines: Line[]; title?: string; /** ms per typed character */ speed?: number; loop?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-40px" });
  const [step, setStep] = React.useState(0);
  const [chars, setChars] = React.useState(0);
  const [run, setRun] = React.useState(0);
  const done = step >= lines.length;
  const body = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!seen) return;
    if (reduce) {
      setStep(lines.length);
      return;
    }
    if (done) {
      if (!loop) return;
      const t = setTimeout(() => (setStep(0), setChars(0)), 2500);
      return () => clearTimeout(t);
    }
    const l = lines[step];
    let t: ReturnType<typeof setTimeout>;
    if (l.type === "cmd" && chars < l.text.length) t = setTimeout(() => setChars((c) => c + 1), speed + Math.random() * speed);
    else if (l.type === "progress" && chars < 100) t = setTimeout(() => setChars((c) => Math.min(100, c + 4 + Math.random() * 9)), 40);
    else t = setTimeout(() => (setStep((s) => s + 1), setChars(0)), l.delay ?? (l.type === "cmd" ? 350 : 120));
    return () => clearTimeout(t);
  }, [seen, step, chars, done, lines, speed, reduce, loop, run]);
  React.useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [step, chars]);

  const tone = { ok: "text-[oklch(0.75_0.15_150)]", warn: "text-[oklch(0.82_0.13_85)]", err: "text-[oklch(0.7_0.18_25)]", dim: "text-white/45" };
  return (
    <div ref={ref} data-slot="terminal" className={cn("w-full overflow-hidden rounded-xl border border-white/10 bg-[oklch(0.17_0.01_260)] text-[13px] text-white/90 shadow-[0_20px_50px_-25px_rgb(0_0_0/0.6)]", className)}>
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
        <span className="flex gap-1.5" aria-hidden="true"><span className="size-3 rounded-full bg-[#ff5f57]" /><span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" /></span>
        <span className="flex-1 text-center text-xs text-white/50">{title}</span>
        <button type="button" onClick={() => (done ? (setStep(0), setChars(0), setRun((r) => r + 1)) : setStep(lines.length))} className="rounded px-1.5 text-[11px] text-white/50 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white/50">{done ? "Replay" : "Skip"}</button>
      </div>
      <div ref={body} className="h-64 overflow-y-auto p-4 font-mono leading-6" aria-live="off">
        {lines.slice(0, Math.min(step + 1, lines.length)).map((l, i) => {
          const current = i === step && !done;
          if (l.type === "cmd") return (
            <div key={i} className="whitespace-pre-wrap"><span className="text-[oklch(0.75_0.15_150)]">❯ </span>{current ? l.text.slice(0, chars) : l.text}{current && <motion.span className="ml-px inline-block h-4 w-2 translate-y-0.5 bg-white/80" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} />}</div>
          );
          if (l.type === "progress") {
            const p = current ? chars : 100;
            return <div key={i} className="whitespace-pre text-white/70">{l.text} <span className="text-[oklch(0.75_0.15_150)]">{"█".repeat(Math.round(p / 5))}</span><span className="text-white/20">{"░".repeat(20 - Math.round(p / 5))}</span> {Math.round(p)}%</div>;
          }
          return <motion.div key={i} initial={reduce ? false : { opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} className={cn("whitespace-pre-wrap", l.tone ? tone[l.tone] : "text-white/75")}>{l.text}</motion.div>;
        })}
        {done && <div><span className="text-[oklch(0.75_0.15_150)]">❯ </span><motion.span className="inline-block h-4 w-2 translate-y-0.5 bg-white/80" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} /></div>}
      </div>
      <span className="sr-only">{lines.map((l) => l.text).join(". ")}</span>
    </div>
  );
}

export { Terminal };
export type { Line as TerminalLine };
