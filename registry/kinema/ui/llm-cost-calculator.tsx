"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Prices are per million tokens, in your currency. */
type CostModel = { id: string; name: string; input: number; output: number };

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n);
const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

function Range({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format: (v: number) => string }) {
  const id = React.useId();
  return (
    <div className="grid gap-1">
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="text-muted-foreground">{label}</label>
        <output htmlFor={id} className="font-medium tabular-nums">{format(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-5 w-full cursor-pointer accent-[var(--primary)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40" />
    </div>
  );
}

/**
 * What a feature will cost to run on different models. Set the traffic and
 * the size of a typical request, and the bars resize and swap places as the
 * ranking changes. Bring your own prices: nothing here is looked up.
 */
function LlmCostCalculator({
  models,
  defaultRequests = 5000,
  defaultInputTokens = 1200,
  defaultOutputTokens = 400,
  className,
}: {
  models: CostModel[];
  /** Requests per day. */
  defaultRequests?: number;
  defaultInputTokens?: number;
  defaultOutputTokens?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [requests, setRequests] = React.useState(defaultRequests);
  const [input, setInput] = React.useState(defaultInputTokens);
  const [output, setOutput] = React.useState(defaultOutputTokens);

  const rows = models
    .map((m) => ({ ...m, monthly: (requests * 30 * (input * m.input + output * m.output)) / 1_000_000 }))
    .sort((a, b) => a.monthly - b.monthly);
  const top = Math.max(...rows.map((r) => r.monthly), 0.01);

  return (
    <div data-slot="llm-cost-calculator" className={cn("grid w-full max-w-md gap-5 rounded-xl border bg-card p-4", className)}>
      <div className="grid gap-3">
        <Range label="Requests a day" value={requests} min={100} max={100000} step={100} onChange={setRequests} format={compact} />
        <Range label="Input tokens per request" value={input} min={100} max={20000} step={100} onChange={setInput} format={compact} />
        <Range label="Output tokens per request" value={output} min={50} max={8000} step={50} onChange={setOutput} format={compact} />
      </div>
      <ul className="grid gap-2.5" aria-label="Estimated monthly cost by model">
        {rows.map((r, i) => (
          <motion.li key={r.id} layout={!reduce} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.15 }} className="grid gap-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex items-center gap-2 truncate font-medium">
                {r.name}
                {i === 0 && rows.length > 1 && <span className="rounded-full bg-success/12 px-1.5 text-[10px] font-medium text-success">Lowest</span>}
              </span>
              <span className="tabular-nums">
                {money(r.monthly)}
                <span className="text-muted-foreground"> / mo</span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.div
                className={cn("h-full rounded-full", i === 0 ? "bg-primary" : "bg-muted-foreground/45")}
                initial={false}
                animate={{ width: `${Math.max(2, (r.monthly / top) * 100)}%` }}
                transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.5, bounce: 0.15 }}
              />
            </div>
          </motion.li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        {compact(requests * 30)} requests and {compact(requests * 30 * (input + output))} tokens a month.
      </p>
    </div>
  );
}

export { LlmCostCalculator };
export type { CostModel };
