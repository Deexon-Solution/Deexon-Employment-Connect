"use client";

import { useEffect, useState } from "react";

const DEFAULT_INTERVAL_MS = 60_000;

export function useNow(intervalMs = DEFAULT_INTERVAL_MS) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const interval = window.setInterval(update, intervalMs);
    return () => window.clearInterval(interval);
  }, [intervalMs]);

  return now;
}
