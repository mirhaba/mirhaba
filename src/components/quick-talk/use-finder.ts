"use client";

import { useEffect, useState } from "react";
import type { QuickTalkContent } from "@/lib/content/model";
import { makeFinder, sayables, type Finder } from "@/lib/quick-talk/find";

const ready = new WeakMap<QuickTalkContent, Finder>();

/** The Quick Talk search for this content, built once and only after the page is there (null until then). */
export function useFinder(content: QuickTalkContent): Finder | null {
  const [finder, setFinder] = useState<Finder | null>(() => ready.get(content) ?? null);
  useEffect(() => {
    const timer = setTimeout(() => {
      const found = ready.get(content) ?? makeFinder(sayables(content));
      ready.set(content, found);
      setFinder(() => found);
    }, 200);
    return () => clearTimeout(timer);
  }, [content]);
  return finder;
}
