"use client";

import { useCallback, useEffect, useRef } from "react";

export const HOVER_OPEN_DELAY_MS = 550;
export const HOVER_CLOSE_DELAY_MS = 500;

export function useHoverDelay() {
  const timerRef = useRef(0);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const cancel = useCallback(() => {
    window.clearTimeout(timerRef.current);
  }, []);

  const schedule = useCallback((callback: () => void, delayMs: number) => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(callback, delayMs);
  }, []);

  return { schedule, cancel };
}
