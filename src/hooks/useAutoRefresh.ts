"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

// While `active`, runs `before` (a server action that does work) and then re-renders the
// server component with fresh data. Backs off from `baseMs` to `maxMs`; stops on unmount.
export function useAutoRefresh(active: boolean, before?: () => Promise<unknown>, baseMs = 2500, maxMs = 8000) {
  const router = useRouter();
  const beforeRef = useRef(before);
  beforeRef.current = before;

  useEffect(() => {
    if (!active) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    let delay = baseMs;
    const tick = async () => {
      try {
        await beforeRef.current?.();
      } catch {
        /* the next tick tries again */
      }
      if (stop) return;
      router.refresh();
      delay = Math.min(delay * 1.3, maxMs);
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, delay);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [active, baseMs, maxMs, router]);
}
