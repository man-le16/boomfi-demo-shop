"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { refreshPendingOrders } from "@/app/actions";

// Once per visit: ask the API about unpaid orders, and re-render if any of them moved on.
export function HistoryWatcher({ hasPending }: { hasPending: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!hasPending) return;
    let cancelled = false;
    refreshPendingOrders()
      .then((changed) => !cancelled && changed && router.refresh())
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [hasPending, router]);
  return null;
}
