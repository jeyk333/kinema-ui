"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const GROUPS: { id: string; label: string; icon: string; items: [string, string][] }[] = [
  { id: "smile", label: "Smileys", icon: "😀", items: [["😀","grin"],["😃","smile"],["😄","laugh"],["😁","beam"],["😆","squint"],["😅","sweat"],["🤣","rofl"],["😂","joy"],["🙂","slight smile"],["😉","wink"],["😊","blush"],["😇","halo"],["🥰","love"],["😍","heart eyes"],["🤩","star struck"],["😘","kiss"],["😋","yum"],["😜","wink tongue"],["🤪","zany"],["🤗","hug"],["🤔","thinking"],["🤫","shush"],["😐","neutral"],["😏","smirk"],["😴","sleep"],["😎","cool"],["🤓","nerd"],["😮","wow"],["😢","cry"],["😭","sob"],["😡","angry"],["🥳","party"]] },
  { id: "hands", label: "Hands", icon: "👍", items: [["👍","thumbs up"],["👎","thumbs down"],["👏","clap"],["🙌","raise hands"],["👋","wave"],["🤝","handshake"],["🙏","pray thanks"],["✌️","peace"],["🤞","fingers crossed"],["👌","ok"],["🤘","rock"],["💪","strong"],["✍️","write"],["👀","eyes"],["🫶","heart hands"],["☝️","point up"]] },
  { id: "heart", label: "Hearts", icon: "❤️", items: [["❤️","red heart"],["🧡","orange heart"],["💛","yellow heart"],["💚","green heart"],["💙","blue heart"],["💜","purple heart"],["🖤","black heart"],["🤍","white heart"],["💖","sparkle heart"],["💔","broken heart"],["💯","hundred"],["✨","sparkles"],["🔥","fire"],["⭐","star"],["🎉","tada party"],["🚀","rocket ship"]] },
  { id: "things", label: "Things", icon: "☕", items: [["☕","coffee"],["🍕","pizza"],["🍔","burger"],["🍣","sushi"],["🍰","cake"],["🍺","beer"],["⚽","football"],["🎮","game"],["🎧","headphones"],["💻","laptop"],["📱","phone"],["📸","camera"],["📚","books"],["💡","idea bulb"],["🐛","bug"],["🛠️","tools"]] },
];

/**
 * A compact emoji picker. Search by name, jump between groups with the tabs
 * (the active one slides), pick with a pop, and recent picks float to the
 * top. Arrow keys move through the grid, Enter picks.
 */
function EmojiPicker({ onPick, className }: { onPick?: (emoji: string) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [q, setQ] = React.useState("");
  const [tab, setTab] = React.useState("smile");
  const [recent, setRecent] = React.useState<string[]>([]);
  const [hover, setHover] = React.useState<[string, string] | null>(null);
  const [active, setActive] = React.useState(0);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const all = GROUPS.flatMap((g) => g.items);
  const list = q ? all.filter(([, n]) => n.includes(q.toLowerCase())) : GROUPS.find((g) => g.id === tab)!.items;
  React.useEffect(() => setActive(0), [q, tab]);
  const pick = (e: string) => {
    setRecent((r) => [e, ...r.filter((x) => x !== e)].slice(0, 8));
    onPick?.(e);
  };
  const COLS = 8;
  return (
    <div data-slot="emoji-picker" className={cn("w-[300px] max-w-full overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg", className)}>
      <div className="p-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search emoji" aria-label="Search emoji" onKeyDown={(e) => e.key === "ArrowDown" && (e.preventDefault(), (gridRef.current?.querySelector("button") as HTMLElement)?.focus())} className="h-8 w-full rounded-md bg-muted px-2.5 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
      </div>
      {!q && (
        <div role="tablist" aria-label="Groups" className="flex gap-1 px-2">
          {GROUPS.map((g) => (
            <button key={g.id} role="tab" aria-selected={tab === g.id} aria-label={g.label} onClick={() => setTab(g.id)} className="relative grid size-8 place-items-center rounded-md text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              {tab === g.id && <motion.span layoutId="kinema-emoji-tab" className="absolute inset-0 rounded-md bg-accent" transition={{ type: "spring", visualDuration: 0.25, bounce: 0.2 }} />}
              <span className="relative">{g.icon}</span>
            </button>
          ))}
        </div>
      )}
      {!q && recent.length > 0 && (
        <div className="px-2 pt-2">
          <div className="mb-1 px-1 text-[11px] font-medium text-muted-foreground">Recent</div>
          <div className="flex gap-0.5">
            <AnimatePresence initial={false}>
              {recent.map((e) => (
                <motion.button key={e} layout initial={{ scale: 0 }} animate={{ scale: 1 }} type="button" onClick={() => pick(e)} aria-label={`Pick ${e}`} className="grid size-8 place-items-center rounded-md text-xl hover:bg-accent">{e}</motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
      <div
        ref={gridRef}
        role="group"
        aria-label="Emoji"
        className="grid h-48 content-start gap-0.5 overflow-y-auto p-2"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        onKeyDown={(e) => {
          const m: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS };
          if (m[e.key] === undefined) return;
          e.preventDefault();
          const n = Math.max(0, Math.min(list.length - 1, active + m[e.key]));
          setActive(n);
          (gridRef.current?.querySelectorAll("button")[n] as HTMLElement)?.focus();
        }}
      >
        {list.map(([e, n], i) => (
          <motion.button
            key={e}
            type="button"
                        tabIndex={i === active ? 0 : -1}
            aria-label={n}
            onClick={() => pick(e)}
            onFocus={() => (setActive(i), setHover([e, n]))}
            onPointerEnter={() => setHover([e, n])}
            whileHover={reduce ? undefined : { scale: 1.25 }}
            whileTap={reduce ? undefined : { scale: 0.85 }}
            transition={{ type: "spring", visualDuration: 0.2, bounce: 0.5 }}
            className="grid aspect-square place-items-center rounded-md text-xl outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {e}
          </motion.button>
        ))}
        {!list.length && <p className="col-span-full py-8 text-center text-sm text-muted-foreground">No emoji found</p>}
      </div>
      <div className="flex h-10 items-center gap-2 border-t px-3 text-sm">
        {hover ? <><span className="text-xl">{hover[0]}</span><span className="text-muted-foreground">:{hover[1].replace(/ /g, "_")}:</span></> : <span className="text-muted-foreground">Pick an emoji</span>}
      </div>
    </div>
  );
}

export { EmojiPicker };
