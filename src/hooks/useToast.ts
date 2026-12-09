"use client";

import { useCallback, useEffect, useState } from "react";

export function useToast(ms = 2200) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), ms);
    return () => clearTimeout(t);
  }, [message, ms]);

  const show = useCallback((m: string) => setMessage(m), []);
  return { message, show };
}
