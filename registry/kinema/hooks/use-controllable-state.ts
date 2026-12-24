"use client";

import * as React from "react";

/** State that can be controlled (value + onChange) or uncontrolled (defaultValue). */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}) {
  const [internal, setInternal] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : internal;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      if (!controlled) setInternal(resolved);
      if (!Object.is(resolved, current)) onChangeRef.current?.(resolved);
    },
    [controlled, current]
  );

  return [current, set] as const;
}
