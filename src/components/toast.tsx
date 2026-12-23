"use client";

import { useEffect, useRef } from "react";
import { Info } from "lucide-react";

/** Small glass toast above the tab bar. Never `alert()`. Auto-hides after 3.5 s. */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  // Callers pass a new function on every render. Restarting the timer for that kept a toast on screen for as
  // long as anything on the page kept changing (e.g. the 60-second countdown on the login page).
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => done.current(), 3500);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-6">
      {message && (
        <p
          key={message}
          className="fade-in flex items-center gap-2 rounded-full bg-foreground/85 px-4 py-2.5 text-[15px] text-background shadow-float backdrop-blur-xl"
        >
          <Info aria-hidden="true" className="h-4 w-4 shrink-0" />
          {message}
        </p>
      )}
    </div>
  );
}
