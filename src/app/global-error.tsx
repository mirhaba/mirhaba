"use client";

import { useEffect } from "react";

/**
 * Last resort: the layout itself failed, so there is no header, no style sheet and no text file to rely on.
 * Everything is in here, in both languages. A full reload is the best chance to get out of it.
 */
export default function GlobalError() {
  // The page they were on decides which language comes first.
  useEffect(() => {
    if (window.location.pathname.startsWith("/sq")) document.documentElement.lang = "sq";
  }, []);
  return (
    <html lang="tr">
      <head>
        <title>Mirhaba</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{`
          :root { color-scheme: light dark; --bg: #fbf9f8; --ink: #1e1a22; --muted: #6b6572; }
          @media (prefers-color-scheme: dark) { :root { --bg: #1e1a22; --ink: #fbf9f8; --muted: #b5aebb; } }
          body { margin: 0; min-height: 100svh; display: grid; place-items: center; background: var(--bg); color: var(--ink); font-family: system-ui, -apple-system, sans-serif; }
          .both { display: flex; flex-direction: column; gap: 36px; padding: 24px; text-align: center; }
          html[lang="sq"] .both { flex-direction: column-reverse; }
          h1 { margin: 0; font-size: 24px; } p { margin: 6px 0 0; color: var(--muted); font-size: 16px; }
          button { margin-top: 16px; min-height: 48px; padding: 0 24px; border: 0; border-radius: 999px; background: #c1272d; color: #fff; font-family: inherit; font-size: 17px; font-weight: 600; cursor: pointer; }
        `}</style>
      </head>
      <body>
        <main>
          <div role="alert" className="both">
            <div lang="tr">
              <h1>Bir şeyler ters gitti</h1>
              <p>Sayfa açılamadı. Birazdan tekrar dene.</p>
              <button type="button" onClick={() => window.location.reload()}>
                Tekrar dene
              </button>
            </div>
            <div lang="sq">
              <h1>Diçka shkoi keq</h1>
              <p>Faqja nuk u hap. Provo përsëri pas pak.</p>
              <button type="button" onClick={() => window.location.reload()}>
                Provo përsëri
              </button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
