"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const CUR: Record<string, { sym: string; locale: string; dec: number }> = {
  USD: { sym: "$", locale: "en-US", dec: 2 },
  EUR: { sym: "€", locale: "de-DE", dec: 2 },
  GBP: { sym: "£", locale: "en-GB", dec: 2 },
  INR: { sym: "₹", locale: "en-IN", dec: 2 },
  JPY: { sym: "¥", locale: "ja-JP", dec: 0 },
};

/**
 * An amount field that formats as you type (thousands separators in the
 * right style for the currency), with quick-amount chips and a currency
 * switch. Big numbers grow the text down so it always fits.
 */
function MoneyInput({ value: valueProp, defaultValue = 0, onValueChange, currency: curProp, defaultCurrency = "USD", onCurrencyChange, quick = [10, 50, 100, 500], label = "Amount", className }: { value?: number; defaultValue?: number; onValueChange?: (v: number) => void; currency?: string; defaultCurrency?: string; onCurrencyChange?: (c: string) => void; quick?: number[]; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultValue);
  const [curInner, setCurInner] = React.useState(defaultCurrency);
  const value = valueProp ?? inner;
  const currency = curProp ?? curInner;
  const c = CUR[currency] ?? CUR.USD;
  const [text, setText] = React.useState<string | null>(null);
  const set = (n: number) => { if (valueProp === undefined) setInner(n); onValueChange?.(n); };
  const fmt = (n: number) => n.toLocaleString(c.locale, { minimumFractionDigits: 0, maximumFractionDigits: c.dec });
  const shown = text ?? (value ? fmt(value) : "");
  const size = shown.length > 12 ? "text-2xl" : shown.length > 8 ? "text-3xl" : "text-4xl";

  const onChange = (raw: string) => {
    const dec = c.locale === "de-DE" ? "," : ".";
    const cleaned = raw.replace(new RegExp(`[^\\d${dec === "," ? "," : "."}]`, "g"), "");
    const [i = "", f] = cleaned.split(dec);
    const intN = Number(i || 0);
    const frac = c.dec && f !== undefined ? f.slice(0, c.dec) : undefined;
    const display = (i ? intN.toLocaleString(c.locale) : "") + (frac !== undefined ? dec + frac : "");
    setText(display);
    set(Number(`${intN}${frac ? "." + frac : ""}`));
  };

  return (
    <div data-slot="money-input" className={cn("grid w-full max-w-sm gap-3 rounded-2xl border bg-card p-4", className)}>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        <select aria-label="Currency" value={currency} onChange={(e) => { setCurInner(e.target.value); onCurrencyChange?.(e.target.value); setText(null); }} className="h-8 rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {Object.keys(CUR).map((k) => <option key={k}>{k}</option>)}
        </select>
      </div>
      <div className="flex items-baseline gap-1">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={currency} initial={reduce ? false : { y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} className={cn("font-semibold text-muted-foreground transition-[font-size]", size)}>{c.sym}</motion.span>
        </AnimatePresence>
        <input id={id} inputMode="decimal" placeholder="0" value={shown} onChange={(e) => onChange(e.target.value)} onBlur={() => setText(null)} className={cn("min-w-0 flex-1 bg-transparent font-semibold tabular-nums outline-none transition-[font-size] placeholder:text-muted-foreground/40", size)} />
      </div>
      <div className="flex flex-wrap gap-2">
        {quick.map((q) => (
          <motion.button key={q} type="button" whileTap={reduce ? undefined : { scale: 0.92 }} onClick={() => { setText(null); set(value + q); }} className="rounded-full border px-3 py-1 text-sm tabular-nums outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">+{c.sym}{fmt(q)}</motion.button>
        ))}
        {value > 0 && <button type="button" onClick={() => { setText(null); set(0); }} className="rounded-full px-3 py-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Clear</button>}
      </div>
    </div>
  );
}

export { MoneyInput };
