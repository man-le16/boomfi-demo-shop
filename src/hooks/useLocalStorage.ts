"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Persists synchronously in the setter (not in an effect), so a value set right before a
// full-page navigation is already saved. Starts from `initial` on the server and on the
// first client render, then loads storage, which keeps hydration identical.
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const ref = useRef<T>(initial);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        ref.current = JSON.parse(raw) as T;
        setValue(ref.current);
      }
    } catch {
      /* corrupt or blocked storage: keep the initial value */
    }
  }, [key]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(ref.current) : next;
      ref.current = resolved;
      setValue(resolved);
      try {
        localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        /* quota or private mode: the value still lives in memory */
      }
    },
    [key],
  );

  return [value, set] as const;
}
