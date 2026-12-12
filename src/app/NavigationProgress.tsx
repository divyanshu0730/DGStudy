
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function NavigationProgress() {
  const pathname = usePathname();

  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const previousPathname = useRef(pathname);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finishLoading = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }

    setProgress(100);

    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
    }

    hideTimerRef.current = setTimeout(() => {
      setIsLoading(false);
      setProgress(0);
      hideTimerRef.current = null;
    }, 250);
  }, []);

  const startLoading = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);

    setIsLoading(true);
    setProgress(12);

    intervalRef.current = setInterval(() => {
      setProgress((current) => {
        if (current >= 88) return 88;
        return Math.min(88, current + Math.max(1, (88 - current) * 0.12));
      });
    }, 180);

    safetyTimerRef.current = setTimeout(finishLoading, 10000);
  }, [finishLoading]);

  // Detect successful page navigation
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname;
      finishLoading();
    }
  }, [pathname, finishLoading]);

  // Detect internal link clicks
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      if (!(event.target instanceof Element)) return;

      const anchor = event.target.closest("a");

      if (!anchor || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      try {
        const url = new URL(anchor.href);

        if (url.origin !== window.location.origin) return;

        // Ignore same-page and hash-only navigation
        if (
          url.pathname === window.location.pathname &&
          url.search === window.location.search
        ) {
          return;
        }

        startLoading();
      } catch {
        return;
      }
    };

    document.addEventListener("click", handleClick);

    return () => {
      document.removeEventListener("click", handleClick);

      if (intervalRef.current) clearInterval(intervalRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [startLoading]);

  if (!isLoading) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className="fixed left-0 top-0 z-[9999] h-1 w-full pointer-events-none"
    >
      <div
        className="h-full rounded-r-full bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.75)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
