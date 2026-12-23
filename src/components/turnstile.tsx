"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type TurnstileHandle = {
  /** Tokens are single-use: call after every request that sent one. */
  reset: () => void;
  /**
   * The token for one request. The check needs a moment after the page opens (and sometimes a tick from the
   * person), so this waits for it instead of sending the form without one. "" when there is no bot check,
   * it is blocked, or it takes too long: the server then decides.
   */
  token: () => Promise<string>;
};

/** Long enough to tick the box when Cloudflare asks for it. */
const MAX_WAIT_MS = 20_000;
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
  if (existing) return new Promise((resolve) => existing.addEventListener("load", () => resolve(), { once: true }));
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("turnstile failed to load"));
    document.head.appendChild(script);
  });
}

/**
 * Cloudflare Turnstile bot check. Invisible unless Cloudflare needs the person to
 * tick a box. Renders nothing when no site key is configured.
 */
export function Turnstile({ lang, ref }: { lang: string; ref?: Ref<TurnstileHandle> }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef("");
  /** The script didn't load (offline, blocked): waiting would be pointless. */
  const unavailable = useRef(false);
  const waiting = useRef(new Set<(token: string) => void>());

  const settle = (value: string) => {
    token.current = value;
    for (const resolve of waiting.current) resolve(value);
    waiting.current.clear();
  };

  useImperativeHandle(ref, () => ({
    reset: () => {
      token.current = "";
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    },
    token: () => {
      if (!SITE_KEY || token.current || unavailable.current) return Promise.resolve(token.current);
      return new Promise((resolve) => {
        waiting.current.add(resolve);
        setTimeout(() => {
          waiting.current.delete(resolve);
          resolve(token.current);
        }, MAX_WAIT_MS);
      });
    },
  }));

  useEffect(() => {
    if (!SITE_KEY || !container.current) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !container.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(container.current, {
          sitekey: SITE_KEY,
          // Turnstile has no Albanian; "auto" follows the browser instead of logging a warning.
          language: lang === "tr" ? "tr" : "auto",
          appearance: "interaction-only",
          callback: settle,
          // Turnstile fetches a new one by itself after these two.
          "expired-callback": () => (token.current = ""),
          "error-callback": () => (token.current = ""),
        });
      })
      .catch(() => {
        // Offline or blocked: the server will reject the request and the form shows an error.
        unavailable.current = true;
        settle("");
      });
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [lang]);

  if (!SITE_KEY) return null;
  return <div ref={container} className="empty:hidden" />;
}
