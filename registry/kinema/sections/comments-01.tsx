"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, MessageCircle } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type C = { id: string; who: string; color: string; when: string; text: string; likes: number; liked?: boolean; replies: C[] };
const START: C[] = [
  { id: "1", who: "Maya Chen", color: "oklch(0.7 0.15 165)", when: "2h", text: "The new onboarding is so much clearer. Step 3 still feels long though.", likes: 4, replies: [
    { id: "1a", who: "Arjun Rao", color: "oklch(0.7 0.16 60)", when: "1h", text: "Agreed. We could split the invite part out.", likes: 2, replies: [] },
  ] },
  { id: "2", who: "Lena Fox", color: "oklch(0.62 0.17 265)", when: "40m", text: "Shipping this Thursday? I'll prep the changelog.", likes: 1, replies: [] },
];

function Item({ c, depth, replyTo, setReplyTo, like, post, reduce }: { c: C; depth: number; replyTo: string | null; setReplyTo: (id: string | null) => void; like: (id: string) => void; post: (parent: string, body: string) => void; reduce: boolean | null }) {
const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.2 };
  const [draft, setDraft] = React.useState("");
  return (
    <motion.li layout initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="grid gap-2">
      <div className="flex gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-white" style={{ background: c.color }}>{c.who.split(" ").map((w) => w[0]).join("")}</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm"><span className="font-semibold">{c.who}</span> <span className="text-muted-foreground">· {c.when}</span></p>
          <p className="mt-0.5 text-sm">{c.text}</p>
          <div className="mt-1.5 flex gap-4 text-xs text-muted-foreground">
            <button type="button" aria-pressed={!!c.liked} onClick={() => like(c.id)} className={cn("relative flex items-center gap-1 rounded outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", c.liked && "text-rose-500 hover:text-rose-500")}>
              <motion.span key={String(c.liked)} animate={c.liked && !reduce ? { scale: [1, 1.5, 1] } : undefined} transition={{ duration: 0.3 }}><Heart className={cn("size-3.5", c.liked && "fill-current")} /></motion.span>
              <span className="tabular-nums">{c.likes}</span>
            </button>
            {depth < 1 && <button type="button" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)} className="flex items-center gap-1 rounded outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><MessageCircle className="size-3.5" />Reply</button>}
          </div>
          <AnimatePresence initial={false}>
            {replyTo === c.id && (
              <motion.form initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} onSubmit={(e) => { e.preventDefault(); post(c.id, draft); }} className="overflow-hidden">
                <div className="mt-2 flex gap-2 pb-1">
                  <input autoFocus aria-label={`Reply to ${c.who}`} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Reply to ${c.who.split(" ")[0]}…`} className="h-9 flex-1 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
                  <Button size="sm" type="submit" disabled={!draft.trim()}>Reply</Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
      {c.replies.length > 0 && <ul className="ml-4 grid gap-4 border-l pl-7">{c.replies.map((r) => <Item key={r.id} c={r} depth={depth + 1} replyTo={replyTo} setReplyTo={setReplyTo} like={like} post={post} reduce={reduce} />)}</ul>}
    </motion.li>
  );
}

/** A comment thread: like with a heart burst, reply inline, and new comments slide into place. */
export function Comments01() {
  const reduce = useReducedMotion();
  const [list, setList] = React.useState(START);
  const [replyTo, setReplyTo] = React.useState<string | null>(null);
  const [text, setText] = React.useState("");
  const [n, setN] = React.useState(0);
  const map = (l: C[], id: string, f: (c: C) => C): C[] => l.map((c) => (c.id === id ? f(c) : { ...c, replies: map(c.replies, id, f) }));
  const post = (parent: string | null, body: string) => {
    if (!body.trim()) return;
    const c: C = { id: "n" + n, who: "You", color: "oklch(0.6 0.15 310)", when: "now", text: body.trim(), likes: 0, replies: [] };
    setN(n + 1);
    setList((l) => (parent ? map(l, parent, (p) => ({ ...p, replies: [...p.replies, c] })) : [...l, c]));
    setReplyTo(null);
  };
  const like = (id: string) => setList((l) => map(l, id, (x) => ({ ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) })));

  return (
    <section className="mx-auto max-w-2xl px-5 py-16">
      <h2 className="mb-6 text-xl font-semibold">Comments <span className="text-muted-foreground tabular-nums">{list.reduce((a, c) => a + 1 + c.replies.length, 0)}</span></h2>
      <ul className="grid gap-6">{list.map((c) => <Item key={c.id} c={c} depth={0} replyTo={replyTo} setReplyTo={setReplyTo} like={like} post={post} reduce={reduce} />)}</ul>
      <form onSubmit={(e) => { e.preventDefault(); post(null, text); setText(""); }} className="mt-8 flex gap-2">
        <input aria-label="Add a comment" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment…" className="h-10 flex-1 rounded-xl border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-ring" />
        <Button type="submit" disabled={!text.trim()}>Post</Button>
      </form>
    </section>
  );
}
