"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Search } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Country = { code: string; name: string; dial: string; flag: string; mask: string };

/** `#` is a digit in the mask. */
const COUNTRIES: Country[] = [
  { code: "US", name: "United States", dial: "+1", flag: "🇺🇸", mask: "(###) ###-####" },
  { code: "GB", name: "United Kingdom", dial: "+44", flag: "🇬🇧", mask: "#### ######" },
  { code: "IN", name: "India", dial: "+91", flag: "🇮🇳", mask: "##### #####" },
  { code: "DE", name: "Germany", dial: "+49", flag: "🇩🇪", mask: "### ########" },
  { code: "FR", name: "France", dial: "+33", flag: "🇫🇷", mask: "# ## ## ## ##" },
  { code: "JP", name: "Japan", dial: "+81", flag: "🇯🇵", mask: "##-####-####" },
  { code: "AU", name: "Australia", dial: "+61", flag: "🇦🇺", mask: "### ### ###" },
  { code: "BR", name: "Brazil", dial: "+55", flag: "🇧🇷", mask: "(##) #####-####" },
  { code: "CA", name: "Canada", dial: "+1", flag: "🇨🇦", mask: "(###) ###-####" },
  { code: "SG", name: "Singapore", dial: "+65", flag: "🇸🇬", mask: "#### ####" },
];

const applyMask = (digits: string, mask: string) => {
  let out = "", i = 0;
  for (const ch of mask) {
    if (i >= digits.length) break;
    out += ch === "#" ? digits[i++] : ch;
  }
  return out;
};

/**
 * Phone number field with a searchable country list. The number formats as
 * you type for the chosen country, a tick pops in once it's complete, and the
 * flag flips when you change country.
 */
function PhoneInput({ countries = COUNTRIES, defaultCountry = "US", onValueChange, label = "Phone number", className }: { countries?: Country[]; defaultCountry?: string; onValueChange?: (v: { country: string; e164: string; complete: boolean }) => void; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const [country, setCountry] = React.useState(() => countries.find((c) => c.code === defaultCountry) ?? countries[0]);
  const [digits, setDigits] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [hi, setHi] = React.useState(0);
  const root = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const max = country.mask.split("#").length - 1;
  const complete = digits.length === max;
  const list = countries.filter((c) => (c.name + c.dial + c.code).toLowerCase().includes(q.toLowerCase()));

  React.useEffect(() => {
    onValueChange?.({ country: country.code, e164: country.dial + digits, complete });
  }, [country, digits, complete, onValueChange]);
  React.useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("pointerdown", off);
    return () => { window.removeEventListener("pointerdown", off); };
  }, [open]);

  const choose = (c: Country) => {
    setCountry(c);
    setDigits((d) => d.slice(0, c.mask.split("#").length - 1));
    setOpen(false);
    setQ("");
    requestAnimationFrame(() => input.current?.focus());
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.25 };

  return (
    <div ref={root} data-slot="phone-input" className={cn("relative grid w-full max-w-sm gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="flex h-11 items-center rounded-xl border bg-background focus-within:ring-2 focus-within:ring-ring">
        <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`Country: ${country.name}`} onClick={() => setOpen((o) => !o)} className="flex h-full items-center gap-1.5 rounded-l-xl border-r px-3 text-sm outline-none hover:bg-accent focus-visible:bg-accent">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={country.code} initial={reduce ? false : { rotateY: 90 }} animate={{ rotateY: 0 }} exit={{ rotateY: -90 }} transition={spring} className="text-lg">{country.flag}</motion.span>
          </AnimatePresence>
          <span className="tabular-nums text-muted-foreground">{country.dial}</span>
          <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform", open && "rotate-180")} />
        </button>
        <input
          ref={input}
          id={id}
          type="tel"
          autoComplete="tel-national"
          inputMode="tel"
          placeholder={country.mask.replace(/#/g, "0")}
          value={applyMask(digits, country.mask)}
          onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").slice(0, max))}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && e.currentTarget.selectionStart === e.currentTarget.value.length && /\D$/.test(e.currentTarget.value)) {
              e.preventDefault();
              setDigits((d) => d.slice(0, -1));
            }
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground/60"
        />
        <AnimatePresence>
          {complete && (
            <motion.span initial={reduce ? false : { scale: 0, rotate: -60 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={spring} className="mr-3 grid size-5 place-items-center rounded-full bg-emerald-500 text-white" aria-label="Number complete">
              <Check className="size-3" strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={reduce ? false : { opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={spring} className="absolute top-full z-50 mt-2 w-full origin-top rounded-xl border bg-popover p-1 shadow-lg">
            <div className="flex items-center gap-2 border-b px-2 pb-1">
              <Search className="size-4 text-muted-foreground" />
              <input
                autoFocus
                aria-label="Search countries"
                aria-controls={id + "-list"}
                aria-activedescendant={list[hi] ? `${id}-${list[hi].code}` : undefined}
                value={q}
                onChange={(e) => { setQ(e.target.value); setHi(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(list.length - 1, h + 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
                  if (e.key === "Enter" && list[hi]) { e.preventDefault(); choose(list[hi]); }
                  if (e.key === "Escape") setOpen(false);
                }}
                placeholder="Search"
                className="h-9 w-full bg-transparent text-sm outline-none"
              />
            </div>
            <ul id={id + "-list"} role="listbox" aria-label="Countries" className="max-h-56 overflow-auto py-1">
              {list.map((c, n) => (
                <li key={c.code} id={`${id}-${c.code}`} role="option" aria-selected={c.code === country.code} onPointerEnter={() => setHi(n)} onClick={() => choose(c)} className={cn("flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm", n === hi && "bg-accent")}>
                  <span className="text-lg">{c.flag}</span>
                  <span className="flex-1">{c.name}</span>
                  <span className="tabular-nums text-muted-foreground">{c.dial}</span>
                </li>
              ))}
              {!list.length && <li className="px-2 py-3 text-center text-sm text-muted-foreground">No countries match.</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { PhoneInput };
