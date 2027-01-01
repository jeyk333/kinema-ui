"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pencil, Search, Trash2 } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Conversation = { id: string; title: string; group: string };

/**
 * The list of past conversations in an AI app's sidebar. Grouped by when
 * they happened, searchable, with a highlight that glides to the open chat.
 * Rename in place, or delete and watch the row fold away.
 */
function ChatHistory({
  defaultItems,
  defaultValue,
  onValueChange,
  onRename,
  onDelete,
  className,
}: {
  /** Conversations in display order. `group` is the heading, such as "Today". */
  defaultItems: Conversation[];
  /** The open conversation's id. */
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  onRename?: (id: string, title: string) => void;
  onDelete?: (id: string) => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [items, setItems] = React.useState(defaultItems);
  const [value, setValue] = React.useState(defaultValue ?? defaultItems[0]?.id);
  const [query, setQuery] = React.useState("");
  const [editing, setEditing] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");

  const q = query.trim().toLowerCase();
  const shown = items.filter((i) => !q || i.title.toLowerCase().includes(q));
  const groups = [...new Set(shown.map((i) => i.group))];

  const save = (id: string) => {
    const title = draft.trim();
    if (title) {
      setItems((list) => list.map((i) => (i.id === id ? { ...i, title } : i)));
      onRename?.(id, title);
    }
    setEditing(null);
  };

  return (
    <div data-slot="chat-history" className={cn("flex w-full max-w-xs flex-col gap-2 rounded-xl border bg-card p-2", className)}>
      <label className="flex items-center gap-2 rounded-lg border bg-background px-2.5 focus-within:ring-[3px] focus-within:ring-ring/40">
        <Search aria-hidden="true" className="size-4 text-muted-foreground" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search conversations" placeholder="Search conversations" className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
      </label>
      <div className="max-h-80 overflow-y-auto">
        {groups.map((g) => (
          <div key={g} role="group" aria-label={g} className="grid">
            <p className="px-2 pt-2.5 pb-1 text-xs font-medium text-muted-foreground">{g}</p>
            <ul className="grid">
              <AnimatePresence initial={false}>
                {shown
                  .filter((i) => i.group === g)
                  .map((item) => {
                    const active = item.id === value;
                    return (
                      <motion.li
                        key={item.id}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, x: -16 }}
                        transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }}
                        className="group/row relative overflow-hidden"
                      >
                        {active && <motion.span layoutId={`chat-history-${uid}`} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.15 }} className="absolute inset-0 rounded-lg bg-accent" />}
                        {editing === item.id ? (
                          <input
                            autoFocus
                            value={draft}
                            aria-label="Conversation name"
                            onChange={(e) => setDraft(e.target.value)}
                            onBlur={() => save(item.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") save(item.id);
                              if (e.key === "Escape") setEditing(null);
                            }}
                            className="relative h-9 w-full rounded-lg border bg-background px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
                          />
                        ) : (
                          <div className="relative flex h-9 items-center">
                            <button
                              type="button"
                              aria-current={active ? "page" : undefined}
                              onClick={() => {
                                setValue(item.id);
                                onValueChange?.(item.id);
                              }}
                              className={cn("min-w-0 flex-1 truncate rounded-lg px-2 py-2 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40", active ? "font-medium" : "text-muted-foreground hover:text-foreground")}
                            >
                              {item.title}
                            </button>
                            <span className="flex shrink-0 gap-0.5 pr-1 opacity-0 transition-opacity group-focus-within/row:opacity-100 group-hover/row:opacity-100">
                              <button
                                type="button"
                                aria-label={`Rename ${item.title}`}
                                onClick={() => {
                                  setDraft(item.title);
                                  setEditing(item.id);
                                }}
                                className="grid size-6 place-items-center rounded-md text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                              >
                                <Pencil className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${item.title}`}
                                onClick={() => {
                                  setItems((list) => list.filter((i) => i.id !== item.id));
                                  onDelete?.(item.id);
                                }}
                                className="grid size-6 place-items-center rounded-md text-muted-foreground outline-none hover:bg-background hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring/50"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </span>
                          </div>
                        )}
                      </motion.li>
                    );
                  })}
              </AnimatePresence>
            </ul>
          </div>
        ))}
        {!shown.length && <p className="px-2 py-6 text-center text-sm text-muted-foreground">No conversations match.</p>}
      </div>
    </div>
  );
}

export { ChatHistory };
export type { Conversation };
