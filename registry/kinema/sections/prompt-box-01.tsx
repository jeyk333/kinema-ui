"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, ChevronDown, FileText, Paperclip, Square, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/registry/kinema/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/kinema/ui/tooltip";

const models = [
  { id: "fast", label: "Fast", hint: "Quick answers" },
  { id: "smart", label: "Smart", hint: "Best for most tasks" },
  { id: "deep", label: "Deep", hint: "Thinks longer" },
];

export type PromptSubmit = { text: string; files: File[]; model: string };

/**
 * Chat composer: grows with text, attach files as chips, pick a model, and a
 * send button that becomes Stop while a reply is generating.
 * Enter sends, Shift+Enter adds a line.
 */
export function PromptBox01({
  onSubmit,
  onStop,
  generating = false,
  placeholder = "Ask anything…",
  suggestions = ["Summarise this week's tickets", "Draft a reply to an angry customer", "Find churn risks"],
  className,
}: {
  onSubmit?: (v: PromptSubmit) => void;
  onStop?: () => void;
  generating?: boolean;
  placeholder?: string;
  suggestions?: string[];
  className?: string;
}) {
  const [text, setText] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [model, setModel] = React.useState("smart");
  const fileRef = React.useRef<HTMLInputElement>(null);
  const can = text.trim().length > 0 && !generating;

  const send = () => {
    if (!can) return;
    onSubmit?.({ text: text.trim(), files, model });
    setText("");
    setFiles([]);
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <AnimatePresence initial={false}>
        {suggestions.length > 0 && !text && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex flex-wrap gap-2 overflow-hidden">
            {suggestions.map((s) => (
              <button key={s} type="button" onClick={() => setText(s)} className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground transition hover:bg-accent hover:text-foreground active:scale-95">
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="rounded-2xl border bg-background shadow-[0_8px_24px_-12px_rgb(0_0_0/0.15)] transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/20">
        <AnimatePresence initial={false}>
          {files.length > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-wrap gap-2 overflow-hidden px-3 pt-3">
              {files.map((f, i) => (
                <motion.span key={f.name + i} layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-flex items-center gap-2 rounded-lg border bg-muted/50 py-1 pr-1 pl-2 text-xs">
                  <FileText className="size-3.5 text-muted-foreground" />
                  <span className="max-w-40 truncate">{f.name}</span>
                  <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))} className="inline-flex size-5 items-center justify-center rounded hover:bg-accent"><X className="size-3" /></button>
                </motion.span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <label htmlFor="prompt-01" className="sr-only">Message</label>
        <textarea
          id="prompt-01"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder={placeholder}
          className="block max-h-48 min-h-12 w-full resize-none bg-transparent px-4 pt-3.5 text-[15px] outline-none [field-sizing:content] placeholder:text-muted-foreground"
        />
        <div className="flex items-center gap-1 p-2">
          <Tooltip>
            <TooltipTrigger {...{ asChild: true }}>
              <button type="button" aria-label="Attach files" onClick={() => fileRef.current?.click()} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground active:scale-90">
                <Paperclip className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Attach files</TooltipContent>
          </Tooltip>
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => { setFiles((fs) => [...fs, ...Array.from(e.target.files ?? [])]); e.target.value = ""; }} />
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm text-muted-foreground outline-none transition hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30">
              {models.find((m) => m.id === model)?.label} <ChevronDown className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuLabel>Model</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={model} onValueChange={setModel}>
                {models.map((m) => (
                  <DropdownMenuRadioItem key={m.id} value={m.id}>
                    <span className="grid"><span>{m.label}</span><span className="text-xs text-muted-foreground">{m.hint}</span></span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">Shift + Enter for a new line</span>
          <button
            type="button"
            aria-label={generating ? "Stop generating" : "Send message"}
            onClick={generating ? onStop : send}
            disabled={!generating && !can}
            className={cn(
              "ml-2 inline-flex size-8 items-center justify-center rounded-full transition-[background-color,transform,opacity] active:scale-90",
              generating || can ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            )}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={generating ? "stop" : "send"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                {generating ? <Square className="size-3.5 fill-current" /> : <ArrowUp className="size-4" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </div>
  );
}
