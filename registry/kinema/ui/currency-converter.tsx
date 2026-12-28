"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpDown } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Currency = { code: string; name: string; flag: string; rate: number };

function Roll({ text, reduce }: { text: string; reduce: boolean | null }) {
  return (
    <span className="inline-flex" aria-hidden="true">
      {text.split("").map((ch, i) => (
        <span key={text.length - i} className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={ch} initial={reduce || !/\d/.test(ch) ? false : { y: "-80%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: "80%", opacity: 0 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.2 }}>{ch}</motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/** Sample rates per 1 USD. Pass your own from an API. */
const DEFAULT: Currency[] = [
  { code: "USD", name: "US dollar", flag: "🇺🇸", rate: 1 },
  { code: "EUR", name: "Euro", flag: "🇪🇺", rate: 0.92 },
  { code: "GBP", name: "British pound", flag: "🇬🇧", rate: 0.79 },
  { code: "INR", name: "Indian rupee", flag: "🇮🇳", rate: 83.2 },
  { code: "JPY", name: "Japanese yen", flag: "🇯🇵", rate: 151.4 },
  { code: "AUD", name: "Australian dollar", flag: "🇦🇺", rate: 1.52 },
];

/**
 * Type an amount and the result rolls to the new value digit by digit. The
 * swap button spins and the two rows trade places on a spring.
 */
function CurrencyConverter({ currencies = DEFAULT, defaultFrom = "USD", defaultTo = "EUR", defaultAmount = 100, className }: { currencies?: Currency[]; defaultFrom?: string; defaultTo?: string; defaultAmount?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [amount, setAmount] = React.useState(String(defaultAmount));
  const [pair, setPair] = React.useState<[string, string]>([defaultFrom, defaultTo]);
  const [turns, setTurns] = React.useState(0);
  const by = (c: string) => currencies.find((x) => x.code === c) ?? currencies[0];
  const from = by(pair[0]), to = by(pair[1]);
  const n = Number(amount.replace(/,/g, "")) || 0;
  const result = (n / from.rate) * to.rate;
  const decimals = to.rate > 50 ? 0 : 2;
  const fmtd = result.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.45, bounce: 0.25 };

  const Row = ({ which }: { which: 0 | 1 }) => {
    const c = which === 0 ? from : to;
    return (
      <motion.div layout transition={spring} className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
        <span className="text-2xl" aria-hidden="true">{c.flag}</span>
        <select aria-label={which === 0 ? "From currency" : "To currency"} value={c.code} onChange={(e) => setPair((p) => (which === 0 ? [e.target.value, p[1]] : [p[0], e.target.value]))} className="rounded-md bg-transparent text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {currencies.map((x) => <option key={x.code} value={x.code}>{x.code}</option>)}
        </select>
        {which === 0 ? (
          <input aria-label={`Amount in ${c.name}`} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))} className="ml-auto w-36 bg-transparent text-right text-2xl font-semibold tabular-nums outline-none" />
        ) : (
          <output aria-live="polite" className="ml-auto text-right text-2xl font-semibold tabular-nums">
            <span className="sr-only">{fmtd}</span><Roll text={fmtd} reduce={reduce} />
          </output>
        )}
      </motion.div>
    );
  };

  return (
    <div data-slot="currency-converter" className={cn("grid w-full max-w-sm gap-2 rounded-2xl border bg-card p-4", className)}>
      <div className="relative grid gap-2">
        {Row({ which: 0 })}
        <motion.button
          type="button"
          aria-label="Swap currencies"
          onClick={() => { setPair((p) => [p[1], p[0]]); setAmount(result.toFixed(decimals)); setTurns((t) => t + 1); }}
          animate={{ rotate: turns * 180 }}
          transition={spring}
          whileTap={{ scale: 0.9 }}
          className="absolute left-1/2 top-1/2 z-10 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-background shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowUpDown className="size-4" />
        </motion.button>
        {Row({ which: 1 })}
      </div>
      <p className="px-1 text-xs text-muted-foreground">1 {from.code} = {(to.rate / from.rate).toFixed(to.rate / from.rate > 50 ? 1 : 4)} {to.code} · sample rates</p>
    </div>
  );
}

export { CurrencyConverter };
