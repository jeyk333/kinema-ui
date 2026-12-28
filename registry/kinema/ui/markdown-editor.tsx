"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Bold, Code, Heading2, Italic, List, Quote } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function inline(s: string) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code class="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a class="underline underline-offset-4" href="$2" target="_blank" rel="noreferrer">$1</a>');
}
/** A small, safe Markdown renderer: headings, lists, quotes, code, bold, italic and links. */
export function renderMarkdown(md: string) {
  const out: string[] = [];
  const lines = md.split("\n");
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith("```")) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      out.push(`<pre tabindex="0" class="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs"><code>${esc(buf.join("\n"))}</code></pre>`);
      continue;
    }
    const h = /^(#{1,3})\s+(.*)/.exec(l);
    if (h) {
      const size = ["text-2xl", "text-xl", "text-lg"][h[1].length - 1];
      out.push(`<h${h[1].length} class="${size} font-semibold tracking-tight">${inline(h[2])}</h${h[1].length}>`);
    } else if (/^[-*]\s+/.test(l)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^[-*]\s+/, ""))}</li>`);
      out.push(`<ul class="list-disc pl-5 grid gap-1">${items.join("")}</ul>`);
      continue;
    } else if (/^>\s?/.test(l)) {
      out.push(`<blockquote class="border-l-2 pl-3 text-muted-foreground">${inline(l.replace(/^>\s?/, ""))}</blockquote>`);
    } else if (l.trim()) {
      out.push(`<p>${inline(l)}</p>`);
    }
    i++;
  }
  return out.join("");
}

const TOOLS = [
  { id: "h", label: "Heading", icon: Heading2, wrap: ["## ", ""], line: true, key: "" },
  { id: "b", label: "Bold", icon: Bold, wrap: ["**", "**"], key: "b" },
  { id: "i", label: "Italic", icon: Italic, wrap: ["*", "*"], key: "i" },
  { id: "c", label: "Code", icon: Code, wrap: ["`", "`"], key: "e" },
  { id: "l", label: "List", icon: List, wrap: ["- ", ""], line: true, key: "" },
  { id: "q", label: "Quote", icon: Quote, wrap: ["> ", ""], line: true, key: "" },
] as const;

/**
 * Write on the left, see it on the right. Toolbar buttons and ⌘B / ⌘I wrap the
 * selection; a word count rolls along and the preview can take the full width.
 */
function MarkdownEditor({ value: valueProp, defaultValue = "", onValueChange, className }: { value?: string; defaultValue?: string; onValueChange?: (v: string) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const set = (v: string) => { if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  const [mode, setMode] = React.useState<"split" | "write" | "preview">("split");
  const ta = React.useRef<HTMLTextAreaElement>(null);
  const html = React.useMemo(() => renderMarkdown(value), [value]);
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  const apply = (t: (typeof TOOLS)[number]) => {
    const el = ta.current;
    if (!el) return;
    let s = el.selectionStart, e = el.selectionEnd;
    if ("line" in t && t.line) s = value.lastIndexOf("\n", s - 1) + 1;
    const sel = value.slice(s, e);
    const [pre, post] = t.wrap;
    const unwrap = sel.startsWith(pre) && sel.endsWith(post) && sel.length >= pre.length + post.length;
    const next = unwrap ? sel.slice(pre.length, sel.length - post.length || undefined) : pre + (sel || (post ? "text" : "")) + post;
    set(value.slice(0, s) + next + value.slice(e));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + (unwrap ? 0 : pre.length), s + next.length - (unwrap ? 0 : post.length)); });
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!(e.metaKey || e.ctrlKey)) return;
    const t = TOOLS.find((x) => x.key && x.key === e.key.toLowerCase());
    if (t) { e.preventDefault(); apply(t); }
  };

  return (
    <div data-slot="markdown-editor" className={cn("overflow-hidden rounded-2xl border bg-card", className)}>
      <div className="flex items-center gap-1 border-b px-2 py-1.5">
        <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5">
          {TOOLS.map((t) => (
            <button key={t.id} type="button" aria-label={t.label} title={t.label} onClick={() => apply(t)} disabled={mode === "preview"} className="grid size-8 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"><t.icon className="size-4" /></button>
          ))}
        </div>
        <div role="radiogroup" aria-label="View" className="relative ml-auto flex rounded-lg bg-muted p-0.5 text-xs">
          {(["write", "split", "preview"] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className="relative rounded-md px-2.5 py-1 capitalize outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {mode === m && <motion.span layoutId="md-mode" className="absolute inset-0 rounded-md bg-background shadow-sm" transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.2 }} />}
              <span className="relative">{m}</span>
            </button>
          ))}
        </div>
      </div>
      <motion.div layout className={cn("grid min-h-72", mode === "split" && "md:grid-cols-2")} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.35, bounce: 0.1 }}>
        {mode !== "preview" && (
          <textarea ref={ta} aria-label="Markdown" value={value} onChange={(e) => set(e.target.value)} onKeyDown={onKey} spellCheck className="min-h-72 resize-none bg-transparent p-4 font-mono text-sm leading-6 outline-none" />
        )}
        {mode !== "write" && (
          <div aria-label="Preview" role="region" className={cn("prose-kinema grid content-start gap-3 overflow-auto p-4 text-sm leading-6", mode === "split" && "border-t bg-muted/30 md:border-t-0 md:border-l")} dangerouslySetInnerHTML={{ __html: html || '<p class="text-muted-foreground">Nothing to preview yet.</p>' }} />
        )}
      </motion.div>
      <div className="flex justify-between border-t px-4 py-1.5 text-xs text-muted-foreground">
        <span>Markdown</span>
        <span className="tabular-nums">{words} words · {Math.max(1, Math.round(words / 230))} min read</span>
      </div>
    </div>
  );
}

export { MarkdownEditor };
