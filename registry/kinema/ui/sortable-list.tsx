"use client";

import * as React from "react";
import { Reorder, useDragControls, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

/**
 * A list you can reorder by dragging the handle (mouse or touch) or by
 * keyboard: focus a handle, press Space to pick up, arrows to move,
 * Space or Enter to drop, Escape to cancel. Every move is announced to
 * screen readers. Most drag libraries skip the keyboard half.
 */
export interface SortableListProps<T> {
  items: T[];
  onReorder: (items: T[]) => void;
  getKey: (item: T) => string;
  /** Spoken name of an item, used in announcements. */
  getLabel?: (item: T) => string;
  renderItem: (item: T, state: { dragging: boolean; handle: React.ReactNode }) => React.ReactNode;
  className?: string;
  "aria-label"?: string;
}

export function SortableList<T>({
  items,
  onReorder,
  getKey,
  getLabel = getKey,
  renderItem,
  className,
  "aria-label": ariaLabel = "Sortable list",
}: SortableListProps<T>) {
  const [lifted, setLifted] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const original = React.useRef<T[] | null>(null);
  const handles = React.useRef(new Map<string, HTMLButtonElement>());
  const instructionsId = React.useId();

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = items.slice();
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onReorder(next);
    setAnnouncement(`${getLabel(it)} moved to position ${to + 1} of ${items.length}.`);
  };

  const onHandleKey = (e: React.KeyboardEvent, item: T) => {
    const key = getKey(item);
    const index = items.findIndex((i) => getKey(i) === key);
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (lifted === key) {
        setLifted(null);
        original.current = null;
        setAnnouncement(`${getLabel(item)} dropped at position ${index + 1} of ${items.length}.`);
      } else {
        setLifted(key);
        original.current = items;
        setAnnouncement(`${getLabel(item)} picked up, position ${index + 1} of ${items.length}. Use the arrow keys to move, Space to drop, Escape to cancel.`);
      }
    } else if (lifted === key && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      move(index, index + (e.key === "ArrowDown" ? 1 : -1));
    } else if (lifted === key && (e.key === "Home" || e.key === "End")) {
      e.preventDefault();
      move(index, e.key === "Home" ? 0 : items.length - 1);
    } else if (lifted === key && e.key === "Escape") {
      e.preventDefault();
      if (original.current) onReorder(original.current);
      original.current = null;
      setLifted(null);
      setAnnouncement(`Move cancelled. ${getLabel(item)} returned to its place.`);
    }
  };

  // Keep focus on the handle after React re-renders the moved row.
  React.useLayoutEffect(() => {
    if (lifted) handles.current.get(lifted)?.focus();
  }, [items, lifted]);

  return (
    <>
      <Reorder.Group
        axis="y"
        values={items}
        onReorder={onReorder}
        aria-label={ariaLabel}
        data-slot="sortable-list"
        className={cn("flex flex-col gap-2", className)}
      >
        {items.map((item) => {
          const key = getKey(item);
          return (
            <SortableRow
              key={key}
              item={item}
              label={getLabel(item)}
              lifted={lifted === key}
              instructionsId={instructionsId}
              handleRef={(el) => {
                if (el) handles.current.set(key, el);
                else handles.current.delete(key);
              }}
              onHandleKey={(e) => onHandleKey(e, item)}
              onHandleBlur={() => {
                // Moving a row in the DOM blurs it for a moment; only cancel
                // if focus has really gone somewhere else.
                setTimeout(() => {
                  if (document.activeElement === handles.current.get(key)) return;
                  setLifted((cur) => {
                    if (cur !== key) return cur;
                    original.current = null;
                    return null;
                  });
                }, 0);
              }}
              renderItem={renderItem}
            />
          );
        })}
      </Reorder.Group>
      <p id={instructionsId} className="sr-only">
        Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel.
      </p>
      <div aria-live="assertive" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
    </>
  );
}

function SortableRow<T>({
  item,
  label,
  lifted,
  instructionsId,
  handleRef,
  onHandleKey,
  onHandleBlur,
  renderItem,
}: {
  item: T;
  label: string;
  lifted: boolean;
  instructionsId: string;
  handleRef: (el: HTMLButtonElement | null) => void;
  onHandleKey: (e: React.KeyboardEvent) => void;
  onHandleBlur: () => void;
  renderItem: SortableListProps<T>["renderItem"];
}) {
  const spring = useSprings();
  const controls = useDragControls();
  const [dragging, setDragging] = React.useState(false);
  const active = dragging || lifted;

  const handle = (
    <button
      ref={handleRef}
      type="button"
      aria-label={`Reorder ${label}`}
      aria-describedby={instructionsId}
      aria-pressed={lifted}
      onPointerDown={(e) => {
        e.preventDefault();
        controls.start(e);
      }}
      onKeyDown={onHandleKey}
      onBlur={onHandleBlur}
      className={cn(
        "inline-flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none transition hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30 active:cursor-grabbing",
        lifted && "bg-accent text-foreground"
      )}
    >
      <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
        {[4, 8, 12].map((y) => (
          <g key={y}>
            <circle cx="6" cy={y} r="1.2" fill="currentColor" />
            <circle cx="10" cy={y} r="1.2" fill="currentColor" />
          </g>
        ))}
      </svg>
    </button>
  );

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      transition={spring.snappy}
      className="relative list-none"
      style={{ zIndex: active ? 10 : 0 }}
    >
      <motion.div
        animate={{
          scale: active ? 1.02 : 1,
          rotate: dragging ? -0.6 : 0,
          boxShadow: active ? "0 16px 32px -12px rgb(0 0 0 / 0.28)" : "0 1px 2px rgb(0 0 0 / 0.04)",
        }}
        transition={spring.snappy}
        className={cn("rounded-lg", lifted && "ring-2 ring-ring/40")}
      >
        {renderItem(item, { dragging: active, handle })}
      </motion.div>
    </Reorder.Item>
  );
}
