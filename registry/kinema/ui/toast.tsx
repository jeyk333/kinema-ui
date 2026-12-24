"use client";

import * as React from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

/* ------------------------------------------------------------------ store */

type ToastType = "default" | "success" | "error" | "warning" | "loading";

export interface ToastOptions {
  id?: string;
  description?: React.ReactNode;
  type?: ToastType;
  /** Milliseconds. Infinity keeps it until dismissed. Loading toasts never time out. */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastItem extends ToastOptions {
  id: string;
  title: React.ReactNode;
  type: ToastType;
  createdAt: number;
}

let toasts: ToastItem[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let counter = 0;

function upsert(title: React.ReactNode, opts: ToastOptions = {}) {
  const id = opts.id ?? `t${++counter}`;
  const existing = toasts.find((t) => t.id === id);
  const next: ToastItem = {
    ...existing,
    ...opts,
    id,
    title,
    type: opts.type ?? existing?.type ?? "default",
    createdAt: existing?.createdAt ?? Date.now(),
  };
  toasts = existing ? toasts.map((t) => (t.id === id ? next : t)) : [next, ...toasts];
  emit();
  return id;
}

function dismiss(id?: string) {
  toasts = id ? toasts.filter((t) => t.id !== id) : [];
  emit();
}

type Msg<T> = React.ReactNode | ((value: T) => React.ReactNode);

/**
 * toast("Saved")                         plain
 * toast.success("Invite sent")           typed
 * toast.promise(save(), { loading, success, error })
 * toast("Deleted", { action: { label: "Undo", onClick } })
 */
export const toast = Object.assign((title: React.ReactNode, opts?: ToastOptions) => upsert(title, opts), {
  success: (title: React.ReactNode, opts?: ToastOptions) => upsert(title, { ...opts, type: "success" }),
  error: (title: React.ReactNode, opts?: ToastOptions) => upsert(title, { ...opts, type: "error" }),
  warning: (title: React.ReactNode, opts?: ToastOptions) => upsert(title, { ...opts, type: "warning" }),
  loading: (title: React.ReactNode, opts?: ToastOptions) => upsert(title, { ...opts, type: "loading" }),
  dismiss,
  promise<T>(promise: Promise<T>, msgs: { loading: React.ReactNode; success: Msg<T>; error: Msg<unknown> }) {
    const id = upsert(msgs.loading, { type: "loading" });
    promise.then(
      (v) => upsert(typeof msgs.success === "function" ? msgs.success(v) : msgs.success, { id, type: "success" }),
      (e) => upsert(typeof msgs.error === "function" ? msgs.error(e) : msgs.error, { id, type: "error" })
    );
    return promise;
  },
});

function useToasts() {
  return React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => toasts,
    () => toasts
  );
}

/* ------------------------------------------------------------------ view */

const icons: Record<ToastType, React.ReactNode> = {
  default: null,
  success: (
    <svg viewBox="0 0 20 20" className="size-5 text-success" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.15" />
      <path d="M6 10.5l2.5 2.5L14 7.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="[stroke-dasharray:1] animate-[kinema-draw_400ms_150ms_ease-out_both]" />
    </svg>
  ),
  error: (
    <svg viewBox="0 0 20 20" className="size-5 text-destructive" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.15" />
      <path d="M10 6v5M10 14v.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 20 20" className="size-5 text-warning" aria-hidden="true">
      <path d="M10 2.5l8 14.5H2z" fill="currentColor" opacity="0.15" />
      <path d="M10 8v4M10 14.5v.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  loading: (
    <svg viewBox="0 0 20 20" fill="none" className="size-5 animate-spin text-muted-foreground" aria-hidden="true">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M17 10a7 7 0 0 0-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
};

const GAP = 10;
const PEEK = 10;

function ToastCard({
  t,
  index,
  expanded,
  offset,
  paused,
  onHeight,
}: {
  t: ToastItem;
  index: number;
  expanded: boolean;
  offset: number;
  paused: boolean;
  onHeight: (id: string, h: number) => void;
}) {
  const spring = useSprings();
  const ref = React.useRef<HTMLLIElement>(null);
  const duration = t.type === "loading" ? Infinity : (t.duration ?? (t.type === "error" ? 7000 : 4500));
  const remaining = React.useRef(duration);

  // Restart the clock whenever the toast changes (e.g. loading -> success).
  React.useEffect(() => {
    remaining.current = duration;
  }, [duration, t.title]);

  React.useEffect(() => {
    if (paused || !Number.isFinite(remaining.current)) return;
    const start = Date.now();
    const timer = setTimeout(() => dismiss(t.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - start;
    };
  }, [paused, t.id, t.title]);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => onHeight(t.id, el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [t.id, onHeight]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 80 || info.velocity.x > 500) dismiss(t.id);
  };

  const hidden = !expanded && index > 2;

  return (
    <motion.li
      ref={ref}
      data-slot="toast"
      layout="position"
      role={t.type === "error" ? "alert" : "status"}
      aria-atomic="true"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "Delete") dismiss(t.id);
      }}
      className={cn(
        "pointer-events-auto absolute right-0 bottom-0 flex w-full cursor-grab items-start gap-3 rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-[0_12px_32px_-12px_rgb(0_0_0/0.3)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 active:cursor-grabbing"
      )}
      style={{ zIndex: 100 - index }}
      initial={{ opacity: 0, y: 40, scale: 0.9, filter: "blur(4px)" }}
      animate={{
        opacity: hidden ? 0 : 1,
        y: expanded ? -offset : -index * PEEK,
        scale: expanded ? 1 : 1 - index * 0.05,
        filter: "blur(0px)",
      }}
      exit={{ opacity: 0, x: 60, scale: 0.95, transition: { duration: 0.2 } }}
      transition={spring.gentle}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0.05, right: 0.8 }}
      onDragEnd={onDragEnd}
    >
      {icons[t.type] && <span className="mt-px shrink-0">{icons[t.type]}</span>}
      <div className={cn("grid flex-1 gap-0.5 transition-opacity", !expanded && index > 0 && "opacity-0")}>
        <div className="font-medium">{t.title}</div>
        {t.description && <div className="text-muted-foreground">{t.description}</div>}
      </div>
      {t.action && (
        <button
          type="button"
          onClick={() => {
            t.action?.onClick();
            dismiss(t.id);
          }}
          className="shrink-0 rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground transition active:scale-95"
        >
          {t.action.label}
        </button>
      )}
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => dismiss(t.id)}
        className="-mt-1 -mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground"
      >
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
          <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
    </motion.li>
  );
}

/**
 * Mount once near the root. Toasts stack and fan out on hover or focus, pause
 * while you read them or the tab is hidden, and swipe right to dismiss.
 * Alt+T moves focus to the newest toast.
 */
export function Toaster({ className, max = 5 }: { className?: string; max?: number }) {
  const all = useToasts();
  const items = all.slice(0, max);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const [heights, setHeights] = React.useState<Record<string, number>>({});
  const listRef = React.useRef<HTMLOListElement>(null);
  const expanded = hovered || focused;

  const onHeight = React.useCallback((id: string, h: number) => {
    setHeights((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }));
  }, []);

  React.useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.code === "KeyT") {
        (listRef.current?.querySelector("li") as HTMLElement | null)?.focus();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  React.useEffect(() => {
    if (items.length === 0) setHovered(false);
  }, [items.length]);

  let running = 0;
  const offsets = items.map((t) => {
    const o = running;
    running += (heights[t.id] ?? 64) + GAP;
    return o;
  });
  const frontHeight = heights[items[0]?.id ?? ""] ?? 64;

  return (
    <section aria-label="Notifications (Alt+T)" className={cn("pointer-events-none fixed right-4 bottom-4 z-[100] w-[min(24rem,calc(100vw-2rem))]", className)}>
      <ol
        ref={listRef}
        className="pointer-events-auto relative"
        style={{ height: expanded ? running - GAP : items.length ? frontHeight + Math.min(items.length - 1, 2) * PEEK : 0, transition: "height 300ms var(--kinema-ease-out)" }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
        }}
      >
        <AnimatePresence initial={false}>
          {items.map((t, i) => (
            <ToastCard
              key={t.id}
              t={t}
              index={i}
              expanded={expanded}
              offset={offsets[i]}
              paused={expanded || hidden}
              onHeight={onHeight}
            />
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}
