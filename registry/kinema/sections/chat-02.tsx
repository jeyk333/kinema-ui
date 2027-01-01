"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";

import { TypingIndicator } from "@/registry/kinema/ui/typing-indicator";
import { useReducedMotion } from "@/lib/motion";

type Msg = { from: "me" | "them"; text: string };
const REPLIES = ["Happy to help! Could you tell me a little more?", "Got it. I've passed that to the team and we'll email you shortly.", "Thanks! Anything else I can do?"];

/** Support chat widget: a launcher that morphs into a chat window, with a typing indicator before each reply. */
export function Chat02() {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [msgs, setMsgs] = React.useState<Msg[]>([{ from: "them", text: "Hi! 👋 How can we help today?" }]);
  const [text, setText] = React.useState("");
  const [typing, setTyping] = React.useState(false);
  const end = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    // Scroll the message list only, never the page around it.
    const box = end.current?.closest<HTMLElement>(".overflow-y-auto");
    box?.scrollTo({ top: box.scrollHeight });
  }, [msgs, typing]);
  const send = () => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "me", text: text.trim() }]);
    setText("");
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { from: "them", text: REPLIES[Math.floor(m.length / 2) % REPLIES.length] }]); }, 1600);
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.2 };
  return (
    <section className="relative h-[560px] w-full overflow-hidden">
      <p className="p-8 text-sm text-muted-foreground">The widget lives in the bottom right corner.</p>
      <div className="absolute right-5 bottom-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.div key="win" layoutId="kinema-chat02" transition={spring} role="dialog" aria-label="Support chat" className="flex h-[440px] w-[340px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-3xl border bg-card shadow-2xl" style={{ borderRadius: 24 }}>
              <header className="flex items-center gap-3 bg-foreground px-4 py-3 text-background">
                <span className="relative grid size-9 place-items-center rounded-full bg-background/15 text-sm font-semibold">S<span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-foreground bg-success" /></span>
                <div className="flex-1"><p className="text-sm font-semibold">Sam from Support</p><p className="text-xs text-background/70">Usually replies in minutes</p></div>
                <button type="button" aria-label="Close chat" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-background/15"><X className="size-4" /></button>
              </header>
              <div className="flex-1 space-y-2 overflow-y-auto p-4 text-sm" aria-live="polite">
                {msgs.map((m, i) => (
                  <motion.div key={i} initial={reduce ? false : { opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`flex ${m.from === "me" ? "justify-end" : ""}`}>
                    <p className={`max-w-[80%] rounded-2xl px-3.5 py-2 ${m.from === "me" ? "rounded-br-sm bg-foreground text-background" : "rounded-bl-sm bg-muted"}`}>{m.text}</p>
                  </motion.div>
                ))}
                <TypingIndicator typers={typing ? [{ id: "sam", name: "Sam", color: "var(--foreground)" }] : []} />
                <div ref={end} />
              </div>
              <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2 border-t p-2">
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" aria-label="Message" className="h-10 flex-1 rounded-full bg-muted px-4 text-sm outline-none focus:ring-2 focus:ring-ring/40" />
                <button type="submit" aria-label="Send" disabled={!text.trim()} className="grid size-10 place-items-center rounded-full bg-foreground text-background disabled:opacity-40"><Send className="size-4" /></button>
              </form>
            </motion.div>
          ) : (
            <motion.button key="btn" layoutId="kinema-chat02" transition={spring} type="button" aria-label="Open support chat" onClick={() => setOpen(true)} whileHover={reduce ? undefined : { scale: 1.06 }} className="grid size-14 place-items-center rounded-full bg-foreground text-background shadow-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" style={{ borderRadius: 28 }}>
              <MessageCircle className="size-6" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
