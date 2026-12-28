"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A list that loads more as you near the bottom. New rows slide in with a
 * small stagger, skeleton rows shimmer while loading, and it says clearly
 * when there's nothing left. Works inside a scrolling box or the page.
 */
function InfiniteList<T extends { id: string }>({ items, render, hasMore, onLoadMore, loading, height, className }: { items: T[]; render: (item: T) => React.ReactNode; hasMore: boolean; onLoadMore: () => void; loading?: boolean; /** Fixed height to scroll inside; omit to use the page. */ height?: number; className?: string }) {
  const reduce = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const sentinel = React.useRef<HTMLDivElement>(null);
  const prevLen = React.useRef(items.length);
  const startNew = prevLen.current;
  React.useEffect(() => { prevLen.current = items.length; }, [items.length]);
  React.useEffect(() => {
    if (!hasMore || loading) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) onLoadMore(); }, { root: height ? box.current : null, rootMargin: "120px" });
    io.observe(sentinel.current!);
    return () => { io.disconnect(); };
  }, [hasMore, loading, onLoadMore, height]);

  return (
    <div ref={box} data-slot="infinite-list" tabIndex={height ? 0 : undefined} className={cn(height && "overflow-y-auto", className)} style={height ? { height } : undefined} aria-busy={loading}>
      <ul className="grid gap-2">
        <AnimatePresence initial={false}>
          {items.map((it, i) => (
            <motion.li key={it.id} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.1, delay: reduce ? 0 : Math.max(0, i - startNew) * 0.04 }}>
              {render(it)}
            </motion.li>
          ))}
        </AnimatePresence>
        {loading && Array.from({ length: 3 }, (_, i) => (
          <li key={"sk" + i} aria-hidden="true" className="relative h-16 overflow-hidden rounded-xl bg-muted">
            <span className="absolute inset-0 -translate-x-full animate-[kinema-shimmer_1.2s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/10" />
          </li>
        ))}
      </ul>
      <style>{"@keyframes kinema-shimmer{to{transform:translateX(100%)}}"}</style>
      <div ref={sentinel} className="h-px" />
      {!hasMore && <p className="py-4 text-center text-xs text-muted-foreground">You&apos;ve reached the end.</p>}
      <p className="sr-only" aria-live="polite">{loading ? "Loading more" : `${items.length} items`}</p>
    </div>
  );
}

export { InfiniteList };
