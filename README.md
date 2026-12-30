# Mirhaba App

Turkish ↔ Kosovan Albanian for everyone from Turkey living in Kosovo. PWA, Turkish-first UI (Albanian as the second language), Quick Talk works offline.

## Run

```bash
npm install
npm run dev        # http://localhost:3000 → redirects to /tr
npm run build && npm run start   # production build (service worker only registers here)
```

If `npm run dev` suddenly answers every page with "Internal Server Error" and the terminal says `Unexpected non-whitespace character after JSON`:
stop it, delete the folder `.next/dev` and start again. The development server of Next.js 16.4 sometimes damages its own cache when two pages
load at the same moment. The live site isn't affected.

## What's built (Phase 1: foundation + Quick Talk)

| Area | Where |
| --- | --- |
| TR/SQ routing (`/tr`, `/sq`, cookie + Accept-Language redirect) | `src/proxy.ts`, `src/i18n/` |
| UI text (never hard-coded) | `messages/tr.json`, `messages/sq.json` |
| Quick Talk: 11 categories, fill-in slots, reply board, search, 6 favourites | `src/components/quick-talk/`, `src/content/quick-talk.ts` |
| Turkish-letter reading hint for Albanian ("Jom te dera" → "yom te dera") | `src/lib/text.ts` |
| Favourites stored on the phone (IndexedDB via Dexie), synced to the account when signed in | `src/lib/offline-db.ts`, `src/lib/favorites/` |
| Offline: hand-written service worker, offline screen | `public/sw.js`, `src/app/[lang]/offline` |
| PWA manifest + generated icons | `src/app/manifest.ts`, `src/app/icons/*`, `src/app/apple-icon.tsx` |
| Security headers (CSP, HSTS, frame, permissions) | `next.config.ts` |
| SEO: metadata, hreflang, robots, sitemap | `src/app/[lang]/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` |
| Draft legal pages (privacy, terms, refunds, cookies, contact) | `src/app/[lang]/legal/[page]` |

Notes:
- Next.js 16 with Cache Components. Read `node_modules/next/dist/docs/` before changing routing/caching (see `AGENTS.md`).
- i18n uses Next's native dictionary pattern instead of `next-intl` (one less dependency, no compatibility risk with Next 16). Same `messages/*.json` files, so switching later is easy.
- Bump `VERSION` in `public/sw.js` when the caching rules change. That drops saved pages and app files; downloaded sounds stay.
- Offline: the start page (`/`, also from the home-screen icon) and every page opened before work without internet, except the ones
  that depend on the account (login, account, Translate, checkout, admin). A slow connection keeps waiting instead of showing "no internet".
- Call server actions from forms through `callAction` (`src/lib/call-action.ts`): when the connection drops, the form keeps its text and says
  so. Without it React replaces the whole page with the error screen.

## Brand assets

- Sources (final geometry, never redraw): `public/brand/mirhaba-mark.svg`, `mirhaba-mark-on-dark.svg`, `app-icon.svg`, `app-icon-maskable.svg`, and the favicon `src/app/icon.svg`.
- `<Logo />` / `<LogoMark />` in `src/components/brand/Logo.tsx` (variants `light`, `dark`, and `auto`, which follows the theme; sizes `sm`/`md`/`lg`).
- `npm run icons` regenerates favicon.ico, apple-icon.png, the PWA icons, the email logo PNG and the Open Graph image (DM Sans via Satori, rasterised by sharp).
- Brand colours are CSS variables and Tailwind tokens: `brand-red`, `brand-ink`, `brand-gold`, `brand-paper`, `brand-mist`, `brand-body`. The single UI accent is `brand-red`.
- The Open Graph image lives in `src/app/[lang]/` because the `[lang]` layout sets openGraph metadata, which would hide an app-root image.

## Design rules

- One accent colour (`--accent` = brand red `#C1272D`). No gradients. Font: DM Sans (400/700).
- Glass (blur + translucency) only on chrome that floats over content: header, tab bar, toast, install hint.
- One icon set: Lucide (`lucide-react`). No emoji in the UI. Category icons are keys in `src/components/icons.tsx`.
- Motion is 150–300 ms and functional only: `.pressable` (press state), `.fade-in` (lists/screens, staggered by `--i`), `.sheet` (dialog). All disabled under `prefers-reduced-motion`.
- Every data screen has a skeleton (`loading.tsx` or inline), an empty state and an error state (`StateView`).
- Visible labels on inputs; placeholders are only examples.

## Database (Supabase)

Migrations live in `supabase/migrations/`, the seed in `supabase/seed.sql`, RLS tests in `supabase/tests/`.

```bash
supabase start            # local stack in Docker (ports 54421–54429, see supabase/config.toml)
npm run db:seed:generate  # rebuild seed.sql (plans only) from src/lib/plans.ts
npm run db:reset          # re-apply all migrations + seed locally
npm run db:import         # copy the starter content (src/content) into the database (needed after a reset)
npm run db:import -- --new  # only the content added in December 2026 (src/content/more): for a database that is in use
npm run db:test           # pgTAP: RLS and privilege tests
supabase stop
```

**The hosted database updates itself:** Supabase's GitHub integration installs new files from `supabase/migrations` on every push to `main`. Its result is the
check "Supabase Preview" on the commit; red means that the update it names, and every later one, is not installed. Don't paste migrations into the SQL editor:
Supabase doesn't know about that and fails when it tries to install them again. (Did it happen anyway? `supabase link --project-ref <ref>`, then
`supabase migration repair --status applied <number>` marks one as done. A migration that uses `if not exists` simply passes.)

For a new hosted project: `supabase link --project-ref <ref>` then `supabase db push`. Run the seed (plans) once in the SQL editor, or `psql "$DB_URL" -f supabase/seed.sql`, then open **Admin → Import content → Import everything** once.

## Login (Supabase Auth)

- `/[lang]/login` (`?mode=signup` opens the sign-up tab). Everything that needs the email uses a **link** (Supabase's
  built-in emails, no custom SMTP: no codes to type). The link lands on the site and AuthLinkHandler signs the person in;
  a tab still waiting on "check your email" continues by itself when the link is opened in another tab of the same browser.
  - **Sign up** with email + password (8–72 characters, not a common password, not the email; `src/lib/password.ts`),
    then the confirmation link. An existing address gets "already registered" and the sign-in tab.
  - **Sign in** with email + password, or "send me a sign-in link" (passwordless).
  - **Forgot password** = sign in with a link, which opens "Set a new password" on the account page.
  - Unconfirmed accounts get the confirmation link again via `resendConfirmation` (a sign-in link would make Supabase
    drop the password they chose).
  - Google when `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true`.
  - Every request needs the Turnstile token (Supabase attack protection) and is rate-limited per IP and per address.
  - Supabase → Authentication → URL Configuration must allow `https://<domain>/**` as a redirect URL, or links fall back
    to the Site URL (still signed in, but "forgot password" won't open the password form).
- Account page → Password: set one (code-only accounts) or change it. "Has a password" is the `password_set` flag in
  user metadata, set by sign-up and by this form (Supabase stores a random hash even for code-only accounts).
- `/[lang]/app` is the account page and is protected by `src/proxy.ts`. Only `/app` and `/login` touch auth, so Quick Talk never waits on it.
- Session cookies are forced httpOnly + SameSite=Lax (+ Secure in production) in `src/lib/supabase/cookies.ts`.
- First sign-in shows a one-time consent (16+, terms, privacy; marketing optional), stored in `consents`. When the terms or the privacy
  policy change in a way people must agree to, bump `TERMS_VERSION` in `src/lib/consent.ts`: members are asked again when they open their account.
- Account: language (saved to profile), marketing opt-in, export my data (`/api/account/export`), sign out / sign out everywhere, delete account.
- Locally, emails go to Mailpit: http://127.0.0.1:54424. The emails are `supabase/templates/confirm-signup.html` (new account) and
  `magic-link.html` (sign-in link), in the account's language (`ui_lang` in user metadata; Turkish if missing). Their header image is
  `public/brand/email-header.png` (`npm run icons`), loaded from the Site URL, so deploy it before using the templates.

Hosted setup when you go live (Supabase dashboard):
1. Authentication → Email Templates: paste `confirm-signup.html` into **Confirm signup** and `magic-link.html` into **Magic Link**
   (subjects: `supabase/config.toml`). Changing the files doesn't change the hosted emails: paste them again.
2. Authentication → SMTP: use Resend so the emails come from your domain.
3. Authentication → Attack Protection: enable Turnstile with `TURNSTILE_SECRET_KEY`.
4. Authentication → Providers → Google: add the client id/secret, then set `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true`.
5. Authentication → URL Configuration: site URL + `https://<domain>/api/auth/callback`.

## Quick Talk favourites sync

- Up to 6 pinned phrases live on the phone (Dexie v3 `favorites`: `phraseId`, `updatedAt`, `deleted`) and work offline with no account.
- Signed in: Quick Talk merges them with the account when it opens (1.5 s after the first screen, when the browser is idle; the sync code is lazy-loaded) and after every pin/unpin. Taps during a running sync are folded into one extra round.
- **Merge rule: one entry per phrase with a timestamp and a tombstone** (`deleted`). Per phrase the newer change wins; at the same time the unpin wins. Then the 6 most recently pinned stay; older pins become tombstones. Order = pin order.
  Why not last-writer-wins on the whole list: two phones that each changed a *different* phrase would lose one change, and the first sync of a phone used before signing in would wipe either its pins or the account's. Per-phrase entries merge both; tombstones stop an unpin from coming back. Tombstones are bounded by the number of phrases, so they are never pruned (pruning would let an old offline phone resurrect them).
- Postgres does the merge atomically: `sync_favorites(jsonb)` (security invoker, own rows via RLS, per-user advisory lock, future timestamps clamped to now). The phone applies the same rules to the reply (`src/lib/favorites/merge.ts`) so a pin made during the request is kept. A deferred constraint trigger refuses more than 6 pinned rows even for direct table writes.
- Local phrase ids map to `phrases.slug` as `qt-<id>`; phrases missing from the database stay on the phone only.
- Signed-out visitors never send a request: the server writes a readable `MIRHABA_SIGNED_IN=1` hint next to the httpOnly session cookies (`src/lib/supabase/cookies.ts`) and clears it on sign-out; the phone also clears it if the server says the session is gone. The hint only decides whether to try; access is always checked on the server.
- Export lists `favorites` (by phrase, in order) and `favorites_removed`; account deletion removes them.
- **Shared phones**: the phone remembers which account each list (favourites, own phrases, learning progress) was last synced with
  (`synced:*` in the Dexie `meta` table). When someone else signs in, only what was added since that sync goes to the new account.
  Own phrases (an address, a door code) also leave the phone when the person signs out.

## Learn Albanian

- `/[lang]/learn`: tracks → units → lessons from the database (starter content: `src/content/lessons.ts` and `src/content/more`, 10 tracks, 206 lessons;
  **needs native-speaker review**). To add a lesson, add its words in Admin → Lessons: exercises are generated.
- Engine (`src/lib/learn/engine.ts`): learn cards in groups of 3, multiple choice, pair matching, word order,
  typing (ë/ç buttons; missing accents count as right but the spelling is shown). Wrong answers return once at the end.
  Score = first-try correct. Deterministic per seed.
- Progress lives on the device (IndexedDB v2 tables `lessonProgress`, `itemStats`, `meta`): best score per lesson,
  daily streak, and spaced repetition for weak words (`/[lang]/learn/review`). Works offline, no account needed.
- **Account sync** (signed-in users): opening Learn and finishing a session merge the phone's progress with the account
  in one request (`src/lib/learn/sync-action.ts`, pure rules in `src/lib/learn/merge.ts`): best score per lesson wins,
  the most recently practised word state wins, the later streak wins (longest = max). Symmetric and idempotent, so
  syncing twice or from several phones is safe. Tables `user_progress`, `user_item_stats`, `user_learning` (own rows only,
  included in data export, deleted with the account). Signed out or offline: progress just stays on the phone.
- `isFree` on units: units with `isFree: false` are Premium (see below). All current units are free.

## Premium

- **One source of truth**: a row in `subscriptions` with `status = 'active'` and `current_period_end` in the future.
  Server code asks `getEntitlement()` (`src/lib/billing/entitlement.ts`, cached per request); SQL asks `has_active_subscription()`.
  Translation limits, the account page and Premium lessons all read it from there.
- **Before Premium goes on sale**: make the ElevenLabs voices again on a paid plan (see "Licence" under Albanian audio).
- **Turning Premium on**: only the SQL function `activate_subscription(uid, plan, ref, days)` (service role / SQL editor; users can't call it).
  It reuses the user's row, adds one billing period (or `days`), extends from the current end when renewing early,
  restarts from now after a lapse, and writes `audit_log`. Card payments (below) call it through `settle_payment`;
  Admin → Users & Premium can also give Premium by hand.
- **Premium lessons**: `/[lang]/learn/<lesson>` of a Premium unit checks the account on every request and shows
  "this lesson is part of Premium" (with sign-in / pricing links) instead of the lesson. Free lessons stay static and offline.
- **UI hints**: `usePremium()` (`src/lib/billing/use-premium.ts`) unlocks Premium units in the Learn list and shows
  "Premium is active" on the pricing card. It remembers the last answer on the phone (until the period ends) so it works offline,
  and never sends a request for signed-out visitors. It only changes what's shown; access is decided on the server.
- **Before writing Premium lessons**: lesson items are bundled into the browser JavaScript (`src/content/lessons.ts`,
  used by the lesson player and review). Move Premium units' items to the server (pass them as props, and look up
  review words through a server action) so they can't be read from the bundle.
- Tests: `supabase/tests/database/premium.test.sql` (`npm run db:test`).

## Card payments (RaiAccept)

- **Model**: Premium is prepaid (1 month / 1 year) and never renews by itself: RaiAccept has no merchant-initiated
  recurring charges. Paying again while Premium is active adds the time on top. RaiAccept may offer the buyer to save
  the card (one-click checkout, `customerReference` = user id).
- **Flow**: Pricing → `beginCheckout` server action (signed in + consent, rate-limited) → `create_payment` (price from
  `plans`, never from the browser) → RaiAccept "create order" + "create payment session" → full-page redirect to
  `payment.raiaccept.com` → back to `/[lang]/checkout/return?payment=<id>`.
- **Confirmation is never trusted from the browser or the webhook body.** RaiAccept webhooks aren't signed, so
  `/api/payments/raiaccept/webhook?payment=<id>&key=<hmac>` only accepts links we signed and then asks the RaiAccept API
  for the order (`syncPayment`). Order id, reference, amount, currency and `isProduction` must all match before
  `settle_payment` (row lock, idempotent) marks it paid and grants Premium exactly once. A late "failed" never undoes a success.
- The return page, the account page (recent pending payments) and Admin → Payments → "Re-check" all run the same check,
  so a missed webhook never loses a payment.
- **Refunds**: Admin → Payments → Refund (full, to the paying card; type REFUND to confirm), optionally taking back the
  Premium time that payment bought. `claim_refund` makes a double refund impossible.
- **Sandbox vs production**: same URLs, different credentials. `RAIACCEPT_MODE=sandbox` on the live site lets only admins
  open the checkout (test card 4999 9999 9999 0011); everyone else still sees "Premium coming soon".
  Going live: create Production credentials in the Merchant portal, set them + `RAIACCEPT_MODE=production` in Vercel, redeploy.
- Env vars: see `.env.example`. Admin → System check tests the credentials (login only).
- Tests: `supabase/tests/database/payments.test.sql`; locally, `node scripts/raiaccept-mock.mjs` is a stand-in RaiAccept
  (payment page with success / decline / cancel buttons, webhooks with retries, refunds).

## Public pages (bank audit + SEO)

- `/[lang]/about` (landing, Organization + WebApplication JSON-LD), `/[lang]/pricing`, `/[lang]/faq` (FAQPage JSON-LD).
  All static, linked from the footer, in the sitemap.
- Prices live in one place: `PLANS` in `src/lib/plans.ts` (pricing page, FAQ, JSON-LD and the DB seed all read it).
- Company details for the footer and contact page: fill in `src/lib/business.ts` once registered with ARBK
  (name, registration number, fiscal number, address). Until then a "will be published after registration" note shows.

## Slang dictionary (SEO)

- Index: `/tr/argo` and `/sq/zhargon`; one static page per word: `/tr/argo/<slug>`, `/sq/zhargon/<slug>`
  (wrong-language paths and the old `/dictionary` redirect with 308). Each page has its own title/description,
  canonical + hreflang, `DefinedTerm` JSON-LD, and is in the sitemap.
- Starter content: `src/content/slang.ts` and `src/content/more/words.ts` (Prishtina forms, Gheg forms, regional words, slang, Turkish loanwords used in Kosovo,
  Turkish slang → Kosovan). Every entry lists its sources (`src/content/sources.ts`) and has `verified: false`
  until a native Prishtina speaker checks it; the pages say so. Albania/Tirana-only slang (e.g. "lali") is excluded on purpose.
- The same entries feed the translation glossary. Since the admin dashboard, the database is the source of truth: edit words in **Admin → Dictionary** (src/content/slang.ts is only the starter import).
- To mark a word as checked: tick "Checked by a native Prishtina speaker" in Admin → Dictionary → word.
- "Try it in Translate" opens `/[lang]/translate?text=<word>&from=<sq|tr>` with the word filled in.

## Text translation

- Page: `/[lang]/translate`. Directions TR → SQ (Kosovan or standard) and SQ → TR. Needs an account (consent given). Text typed before
  signing in is kept (in that tab only). The text can be dictated where the browser supports it; the result can be played, shown full screen
  and saved to "my phrases" in Quick Talk.
- Engine: OpenAI's open-weight `gpt-oss-120b` on Groq (OpenAI-compatible API, reasoning effort `low`, strict JSON-schema output) in `src/lib/translate/translator.ts`. Override Groq's model with `TRANSLATION_MODEL`. The user's text is wrapped as data, never as instructions.
- Slang: `src/content/slang.ts` (starter glossary, **needs native-speaker review**). Matching entries are injected into the prompt and become the "meaning" notes.
- Limits (`src/lib/plans.ts`): free 5/day, paid 300/day (fair use), counted atomically in Postgres; failed AI calls are refunded.
- Global AI spending cap: `AI_DAILY_SPEND_CAP_EUR` (default 5). Over the cap, translation pauses ("busy") instead of billing more.
- **Groq's own limit:** the free plan allows about 100 translations a day and 5 a minute *for the whole site*, Premium members included. Switch the
  Groq account to pay-as-you-go before going public. Admin → System check shows what the plan of the current key allows.
- **Backup: Cloudflare Workers AI**, the same model with its own free allowance (10,000 "neurons" a day, roughly 150 translations, renewed at 00:00 UTC;
  after that requests fail, nothing is billed on the free plan). Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_AI_TOKEN` (a token with only the
  "Workers AI" permission). Groq is always asked first; when it is full, down or rejects the key, the same text goes to Cloudflare at once
  (`translateWithBackup` in `engine.ts`; the log says "translation provider failed: groq 429"). Without the two variables nothing changes: Groq alone, two tries.
- Cache: identical requests reuse the answer for 30 days. Only a hash of the input is stored, never the input or who sent it. A nightly job in the database (pg_cron, `purge-translation-cache`) deletes older ones.
- "Wrong translation?" saves a correction to the moderation queue (`corrections`, pending) with the source text, the app's output, the user's fix, direction, style and prompt version in their own columns. Admin → Reports can turn it into a fixed translation or, via "Add a word … to the glossary", a pre-filled dictionary word.
- Glossary: every AI request gets the dictionary entries whose words appear in the text (inflected forms too: "argoyu" finds "argo"). The matched entries are part of the cache key, so a dictionary edit takes effect immediately.
- Prompt + engine: `src/lib/translate/engine.ts` (shared by the app and the regression run). Bump `PROMPT_VERSION` on any prompt or model change.
- **Regression set** (`evals/translation/cases.json`, 58 TR→SQ + 58 SQ→TR incl. slang): run `npm run eval` after every prompt, model or glossary-format change and commit `evals/translation/last-run.json`. It asks Cloudflare (same model, the two variables above), so it never takes translations from the visitors' Groq plan; it uses about two thirds of Cloudflare's free day, so pick a quiet moment. On GitHub: Actions → Translation regression → Run workflow (`.github/workflows/translation.yml`, only by hand; needs the repository secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_AI_TOKEN`; the result is attached to the run). `npm run eval:check` fails while the recorded run is stale (CI only shows a warning); `npm test` checks glossary injection and the set itself. Add every confirmed wrong-translation report as a new case.
- Local dev without a key: `TRANSLATION_MOCK=1` returns `[mock]` translations (ignored on Vercel production). With a key: set `GROQ_API_KEY` and remove `TRANSLATION_MOCK`.

## Quick Talk answers first (Translate and live conversation)

- `src/lib/quick-talk/find.ts` finds the Quick Talk sentence someone probably means, in the browser, in a few milliseconds, in Turkish and all three
  kinds of Albanian, also half typed or misheard (`tests/quick-talk-find.test.ts`). No AI, no account, no daily quota.
- **It only suggests, the person taps.** Close isn't the same ("yarın hava nasıl" finds "Bugün hava nasıl?"). Only the very same sentence is used at once.
- Translate: up to three sentences while typing (`src/components/quick-talk/quick-matches.tsx`); a tap opens the normal Quick Talk window.
- Live conversation: after speaking or typing, the closest sentences are offered; "none of them", or nothing close, goes to the translation.
- On the table (`live/table-talk.tsx`): one phone between two people, the far half upside down, only taps. Needs no microphone, account or internet
  once the page is open.
- `vercel.json` runs the server code in Dublin (`dub1`), next to the database (eu-west-1, Ireland). In the default region (Washington) every one of the
  eight or so database questions before a translation crossed the Atlantic. Moving the database? Move this too.

## Nana's house: the Gheg dialect (`/[lang]/learn/gheg`)

- Since December 2026 people choose between standard and Prishtina Albanian only (`SHOWN_FORMS`); Gheg has this page. Its texts stay in the database and
  the admin, its word pages stay online, and it gets no new voices (`audio:generate -- --gheg` overrides that).
- Nine rooms (`src/lib/learn/house.ts`): six lessons, the notebook (every other lesson of the track `gheg-albanian`), the mirror (Quick Talk phrases in
  standard and Gheg, with the rule) and a game made from the Gheg words of the dictionary. A room lights up when it is finished.
- The track isn't in the lesson list any more (`outsideHouse`); its lessons lead back into the house.

## Live conversation (speaking and listening)

- Page: `/[lang]/translate/live` (opened from the card on Translate). Two people, one phone: each has a button in their own language, speaks,
  and the translation appears in large letters (and is read aloud where a voice exists). Every line can be corrected or typed instead.
  Nothing of the conversation is stored; it is gone when the page is closed.
- Hearing (`src/lib/speech/listen.ts`): the browser's own speech recognition first (free). If it doesn't know the language (Albanian on iPhones and
  many Androids) or doesn't answer within 4 seconds, the phone records up to 30 s and the server action `hear` sends it to `whisper-large-v3` on Groq
  (`src/lib/speech/transcribe.ts`, same `GROQ_API_KEY`; `STT_MODEL` overrides the model. The cheaper `-turbo` model is clearly worse in Albanian).
  The recording is never saved. The phone remembers which languages its browser can't do.
- `src/lib/speech/whisper-text.ts` drops what Whisper invents when nobody speaks ("Altyazı M.K.").
- Translating: the normal translator, with one extra line for the AI saying that the text was heard and may contain mishearings (`SPOKEN_NOTE` in
  `engine.ts`; typed text is sent exactly as before). A line counts as one translation of the daily quota.
- Limits per person: 10 recordings a minute, 20 a day (Premium: 400). Speech counts toward the same daily AI spending cap.
- Privacy: turn on **Zero Data Retention** in the Groq console (Settings → Data Controls), so that Groq never keeps texts or recordings.
- `TRANSLATION_MOCK=1` also answers recordings with a `[mock]` sentence.

## Launch essentials

**When Supabase is down** (`src/lib/supabase/outage.ts`): every server request to it has a time limit, and "no answer" is never taken for "signed out".
`auth.getUser()` of the server client throws `Outage` then: pages show "try again" (`error.tsx`, whose button uses `retry`, not `reset`), actions fail
like a lost connection (`callAction`), and public pages keep working. After a query whose empty answer would mean something ("no Premium", "terms not
accepted"), check `error` first and throw `Outage`.

**Rate limits** (`src/lib/rate-limit.ts`, Upstash Redis, sliding window). All limits are in one `RULES` table:
login emails (10 per IP / 3 per address per 10 min), password sign-in (10 per IP / 8 per address per 10 min),
translation bursts (12 per user / 30 per IP per minute), corrections (10 per user per hour),
beta feedback (20 per IP per 10 min), cookie choices (20 per IP per minute), data export (5 per user per hour), each sync (30 per user per minute),
checkouts (10 per user per 10 min) and more.
Keys are hashed, so Redis never stores an IP, email or user id. Without Upstash env vars it uses an
in-memory limiter in development and skips limits on Vercel (logged), so a missing variable never locks people out.
Setup: create a Redis database at console.upstash.com (region: Frankfurt, eu-central-1), copy the REST URL + token.

**CORS** (`src/lib/cors.ts`, applied to `/api` in `src/proxy.ts`). `CORS_ALLOWED_ORIGINS` lists the other sites that may
call the API from a browser (comma separated, exact origins; `*` is ignored; empty = only this site). Cookies are never allowed
cross-origin, and `auth`, `account`, `consent`, `cron` and `payments` routes stay closed even to listed sites.

**Error tracking** (Sentry, `src/instrumentation*.ts`, `src/lib/sentry-options.ts`). Off until `NEXT_PUBLIC_SENTRY_DSN` is set.
No IPs, cookies, headers, request bodies or query strings are sent; no session replay. Reports go through `/monitoring`.
In the browser Sentry is lazy-loaded after the page is idle (and not at all without a DSN), so it never slows Quick Talk; browser performance tracing is off, server tracing samples 10%.
Setup: create a Next.js project on sentry.io with **EU data region**; in Project Settings → Security & Privacy turn on
"Prevent storing of IP addresses"; set `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` in Vercel for readable stack traces.
Alerts to your phone: install the Sentry app and create an alert rule ("a new issue is created" → notify you).

**Login emails via Resend** (Supabase dashboard, nothing in code):
1. resend.com → Domains → add `mirhaba.app` (or your domain) and add the SPF + DKIM DNS records it shows; wait for "Verified".
2. Supabase → Authentication → SMTP Settings: host `smtp.resend.com`, port `465`, user `resend`, password = Resend API key,
   sender `Mirhaba <giris@your-domain>`.
3. Supabase → Authentication → Rate Limits: raise "emails per hour" (custom SMTP starts at 30/hour).

**Emails the app sends itself** (`src/lib/email`, Resend's HTTP API, same design as `supabase/templates`): giving Premium in the
admin dashboard emails the person, in their interface language, until when it is active. The "gift for early (beta) users" tick box
(on by default) adds the gift wording. The person also gets a notification (see "Notifications"). Set `RESEND_API_KEY` and `EMAIL_FROM` (an address on the domain verified above) in Vercel.
Without them Premium is still given and the admin form says no email went out. When a friend joins with an invite link, the inviter gets an email too. Texts: `emails` in `messages/*.json` (or Admin → UI text).

**Moderation**: `/[lang]/app/moderation` lists "Wrong translation?" reports (pending / approved / rejected).
Only `moderator` and `admin` roles can see or change them (RLS); each review is written to `audit_log`.
Make someone a moderator in Admin → Users & Premium → the account → Moderator. (The database role `admin` is given in the SQL editor only;
the admin dashboard itself doesn't use it, see `ADMIN_EMAILS`.)

## Albanian audio

Quick Talk phrases have a standard text (`variants.dialect = 'standard'`, `sq` in the app) and, only where they are different, a Gheg one
(`gheg`, `sqGheg`) and a Prishtina one (`prishtina`, `sqKosovo`; called `kosovan` in the `albanian` preference), each with its own
recording. Which one people see is the `albanian` preference; `phraseIn()` in `src/lib/content/model.ts` picks it. Gheg here is the general
form of the northern dialect (asht, ban, nji, due, "me shkue"), Prishtina is street speech (osht', bon, ni, "me shku"): keep them apart.
(Until migration `20261228120000_gheg_albanian` the Prishtina texts were stored as `gheg`.)

Most phones have no Albanian voice, so the app ships its own. "Listen" plays, in this order:
1. **A native-speaker recording**: Admin → Quick Talk → phrase → *Record* (microphone in the browser). Saved in the public
   `audio` Storage bucket (`supabase/migrations/20261217120000_audio_bucket.sql`) and set as the `audio_path` of the text that was read (standard, Gheg or Prishtina).
   Phrases with fill-in options can't be recorded (one recording can't say every option).
   Quick Talk hands the recordings' URLs to the service worker, which keeps them for offline use; if a recording
   still can't play (offline before it was cached), "Listen" falls through to the generated audio, then the device voice.
2. **Generated audio** in `public/audio/tts/` (ElevenLabs v4, see below, or Azure Speech, voice `sq-AL-AnilaNeural`), found by text (`src/lib/audio-key.ts`),
   so it covers every fill-in option, reply button and lesson word. Phones keep only what they need for offline use (`keepSounds` in
   `src/components/quick-talk/speak.ts`): Quick Talk in the chosen Albanian with its replies, every lesson that was opened, and what was listened to.
   Quick Talk writes some words the way people say them ("jom", "kom", "osht'"). A text without its own file uses the one of the standard
   spelling ("jam", "kam", "është"; `SPOKEN_FORMS` in `src/lib/audio-key.ts`).
3. The device's own Albanian voice, if it has one.

**Turkish** works the same way without step 1: generated audio (voice `tr-TR-EmelNeural`, `TTS_VOICE_TR` to change it) for
Quick Talk reply buttons, phrases and every lesson word (the "Learn Turkish" course), then the device's Turkish voice.
Turkish keys are prefixed in `audioKey(text, "tr")`, so the same text in both languages gets two files.
Notes in brackets aren't spoken ("bir (1)" says "bir"), and "A / B" is read as two phrases.

**Dictionary words** can be listened to by Premium members (`src/components/dictionary/word-rows.tsx`). The button only shows for a form that has a
file or a voice on that phone; the pricing page says "coming soon" until the files are generated. They are listed under `dictionary` in
`public/audio/tts/index.json`, apart from `keys`.

Generate after adding or changing Albanian or Turkish texts: `npm run audio:generate` (new texts only; `-- --dry` lists them,
`-- --prune` deletes unused files). Needs `TTS_API_KEY` and `TTS_REGION` (an Azure *Speech* resource, free F0 tier), then
commit `public/audio/tts`. To cover texts added in production, run it with the production Supabase URL and secret key.

**ElevenLabs v4** (`eleven_v4`) reads the languages in `ELEVENLABS_LANGS` (default `tr,sq`), Azure the rest. It needs `ELEVENLABS_API_KEY`; voices are
`ELEVENLABS_VOICE_TR` and `ELEVENLABS_VOICE` (Albanian), default "Sarah". Files go to `public/audio/tts/v4/<voice>/` and are listed under `v4` in the
index; wherever one exists, every "Listen" plays it instead of the Azure file. To hear Azure again, run the script with `ELEVENLABS_LANGS=none`.
- **No Albanian**: v4 refuses the language code `sq`. Albanian is sent without a code, so v4 guesses the language and
  mispronounces some short phrases (tested 2026-12-24; accepted by the owner). `ELEVENLABS_LANGS=tr` puts Albanian back on Azure.
- **Teaching it Albanian**: v4 reads phonetic spelling between slashes (`/ˈkafɛ/`, ElevenLabs docs → Text to Speech → Best practices), so it can be told
  how each word sounds. `src/lib/pronunciation/albanian.ts` turns Albanian into IPA, with stress, for standard, Gheg and Prishtina
  ([docs/PRONUNCIATION.md](docs/PRONUNCIATION.md); checked against published pronunciations by `npm test`). First `npm run audio:try`: it makes
  versions of a few sentences for a native speaker to compare (about 400 characters; `-- --dry` costs nothing). Then set the winner as
  `ELEVENLABS_IPA` (`light`, `letters`, `hard`, `words` or `phrase`; default `letters`,
  chosen by ear on 2026-12-28) and run `npm run audio:generate`. The texts on the site don't change, only what the voice reads.
- **Corrected by hand**: `scripts/audio-edited.json` lists recordings where only one sound was changed in the audio itself (a "k" swapped for "ch", a
  final ë cut), in the folder `<voice>_<version>`. Don't make them again with another spelling: v4 then reads the whole phrase with another melody.
  A later correction goes to the next folder (one version higher), because phones keep sounds by URL. A new recording of these texts needs the corrections again.
- **Licence**: the files in the repository were made on the Free plan, which is for non-commercial use only and asks for credit to ElevenLabs
  (the line at the bottom of the About page).
  **Before Premium goes on sale**: switch ElevenLabs to a paid plan, delete `public/audio/tts/v4`, run `npm run audio:generate` and commit. Upgrading
  alone is not enough: files made on the Free plan stay non-commercial.
- It bills by character. Order: Quick Talk, dictionary, lessons. `-- --only=quick-talk,dictionary`, `-- --lang=tr` and `-- --max-chars=500` make a part.

Azure has no Kosovan voice: the generated audio is standard Albanian, so record the phrases people hear most.
Admin → Quick Talk marks phrases with "no sound" and recordings that still say an older text ("old recording": the file name carries the key of
the text it says); Admin → System check lists everything that is still silent.

## Engagement (preferences sync, Turkish course, reminders, own phrases, invites)

Database: `supabase/migrations/20261125120000_engagement.sql` (tests: `supabase/tests/database/engagement.test.sql`).
Apply it **before** deploying this code: the Learn sync reads the new `user_progress.course` column.

- **Preferences** (dashboard → Tercihler) live on the device and sync to `profiles.preferences`; the newer copy wins, and a device new to the account takes the account's copy.
- **Learn Turkish**: picking "I speak Albanian" (or the SQ | TR switch on /learn) mirrors every lesson so Turkish is the target language. Progress is kept apart: item ids and lesson keys get a `tr:` prefix on the device, `user_progress.course = 'tr'` on the account. The Kosovan-slang track is Albanian-only (`src/lib/learn/course.ts`).
- **Daily reminders** (web push): set `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` and `CRON_SECRET` in Vercel (`npx web-push generate-vapid-keys`). `.github/workflows/reminders.yml` calls `POST /api/cron/reminders` every 15 minutes; add the repository secrets `SITE_URL` and `CRON_SECRET`. A reminder goes out once a day at the chosen local time, only if no lesson was done that day ("your streak ends tonight" when it would break). iPhones need the app on the Home Screen.
- **Own Quick Talk phrases**: up to 50 per person, on the device (IndexedDB) and synced to `custom_phrases`. "Auto-translate" uses the normal translator (counts toward the daily quota).
- **Invites**: `/r/<code>` checks the code on the server (rate limit `referralCheckIp`) and stores it in an httpOnly cookie. The "7 days of Premium for both" banner only shows
  for a code that exists and whose owner has fewer than 10 rewarded invites; other codes open the normal sign-up, and if the check itself fails the code is kept without the banner.
  At the new account's first consent `claim_referral()` gives both people 7 days of Premium (accounts up to 7 days old, once, at most 10 rewarded invites per person). The cookie is only
  deleted after a definite yes or no: after an error or a rate limit the dashboard tries again (`claimInvite` in `src/lib/referral-server.ts`). The inviter gets an email in their
  language that never says who joined (`src/lib/email/friend-joined.ts`; a failed email is only logged). Admin → Users & Premium → an account → Invites shows who invited whom.
- **Weekly summary, streak freeze, sharing**: the dashboard's week card reads the device history; Premium learners can miss one day a week without losing the streak; `/api/share?kind=streak|badge` draws the share picture (font in `assets/fonts`, DM Sans, SIL OFL).

## Beta and feedback

Database: `supabase/migrations/20261222120000_beta_feedback.sql` (tests: `supabase/tests/database/feedback.test.sql`).
Apply it **before** deploying this code. Until then nothing breaks, but messages can't be saved: the form keeps the text and offers to send it by email.

- **Beta labels**: under the logo on every page (`site-header.tsx`), a note under the title of each feature saying what is still being
  worked on (`BetaNote`, texts in `beta.notes`), on the feature cards of `/about`, in the first-visit guide, the FAQ and the help page.
- **Feedback page**: `/[lang]/feedback` (`?about=quickTalk|translate|learn|dictionary` opens it on one feature). No account needed.
  It asks which languages the person speaks: Turkish + Albanian completes the logo's arc and is saved as `speaks = 'both'`.
- **Corrections on the spot**: "Would you say it differently?" (`SuggestFix`) under every Quick Talk phrase and dictionary word,
  saved together with that phrase or word.
- **The call for bilinguals** (`BilingualInvite`): one sentence, half Turkish and half Albanian (`beta.sentence`, the same in both languages).
- **Admin → Feedback**: new / done, filter "Speaks both languages", a link to edit the phrase or word a suggestion is about, delete.
- **Privacy**: no name, account or IP address is stored with a message; the email is optional. Rows are written by the server only
  (service role, rate limit `feedbackIp`).

## Notifications, app pop-up and Premium gift

Database: `supabase/migrations/20261229120000_notifications.sql` (tests: `supabase/tests/database/notifications.test.sql`, `tests/notifications.test.ts`).
If the code is online before it: the bell stays hidden, the notifications page shows the error screen, and the Premium gift is promised (the default).

- **Notifications** (Admin → Notifications): `notifications` holds the message in both languages, `notification_recipients` who got it, read it or removed it.
  `deliver_notifications()` fixes the list of people at the moment of sending; people who join later only get it with "for newcomers".
  No API role can touch the tables: members go through `receive_notifications()`, `my_notifications()`, `mark_notifications_read()` and `dismiss_notification()` (own rows only).
- **Planned ones** need no timer: `GET /api/notifications` (the bell; at most once a minute per open page) hands out whatever is due. The reminders workflow does it too, every 15 minutes, so
  phones get them on time also when nobody is on the site.
- **On phones**: `push_subscriptions.news`, a separate choice from the daily reminder (`enabled`); a device keeps one push address for both. `claim_notification_pushes()` gives each
  message out once per person, whoever asks. Nothing is pushed that was already read or is older than a day.
- **Giving Premium** writes an `automatic` notification for that person (`src/lib/notifications/premium.ts`).
- **App pop-up** (`src/components/install-prompt.tsx`): Chrome fires `beforeinstallprompt` once, often before the app's code has loaded, so `INSTALL_BOOT_SCRIPT` catches it in `<head>`.
  Without that event (iPhones, Firefox, in-app browsers) it shows steps for the device. State: `mirhaba.appLater`, `mirhaba.appInstalled` in localStorage.
- **Premium gift**: `site_settings.early_premium` (Admin → Users & Premium → Waiting for Premium) switches the promise for new accounts. `waits_for_premium()` decides who is still waiting:
  a confirmed account without active Premium that never got it from an admin (`audit_log`) and never paid.

## Deploy to Vercel

Hosting is Vercel. (Turnstile, the bot check, is a Cloudflare widget, not Cloudflare hosting.)

1. Import the GitHub repo in Vercel. Framework: Next.js. No build settings to change.
2. Environment variables (Production + Preview), from `.env.example`. Minimum to run:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (hosted project)
   - `GROQ_API_KEY` (translation and live conversation) and `AI_DAILY_SPEND_CAP_EUR`
   - Recommended: `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_AI_TOKEN` (free backup for translation when Groq is full)
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (rate limits) and `NEXT_PUBLIC_SENTRY_DSN` (+ `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`)
   - Optional now: `NEXT_PUBLIC_POSTHOG_KEY`, Turnstile keys, `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED`
   - `NEXT_PUBLIC_SITE_URL=https://mirhaba.app`, **Production only** (previews then use their own Vercel URL).
   - `NEXT_PUBLIC_*` values are baked in at build time (also into the CSP), so redeploy after changing them.
3. Supabase → Authentication → URL Configuration:
   - Site URL: `https://mirhaba.app`
   - Redirect URLs: `https://mirhaba.app/**` (Google login returns to `/api/auth/callback`, email links to `/<lang>/login`) and, for previews, `https://*-<your-team>.vercel.app/**`.
4. Push migrations and seed to the hosted DB (see Database), and paste the email template (see Login).
5. Preview deployments are automatically `noindex` (robots.txt disallows everything outside production).

## Admin dashboard (`/admin`)

- **Access**: `ADMIN_EMAILS` (server-only env var, comma separated). Sign in on the site with one of those emails (confirmed), then open `/admin`.
  Everyone else gets a 404; signed-out visitors go to the login page. Every admin page and server action checks it again
  (`src/lib/admin/auth.ts`), and every change is written to `audit_log` (Admin → Activity log). On Vercel, set `ADMIN_EMAILS` and redeploy.
- **Content lives in the database now.** Quick Talk (categories, phrases, fill-in options, reply buttons, audio paths), the dictionary
  (+ sources) and lessons (tracks, units free/Premium, lessons, words) are read from Supabase through cached functions
  (`src/lib/content/queries.ts`, `"use cache"` + `cacheTag("content")`). Pages stay prerendered; every admin save calls
  `updateTag("content")`, so the site shows the change on the next request. If the database is empty or unreachable the
  bundled starter content (`src/content/*.ts`) is shown, cached for a few minutes only.
- **Grammar pages** (`lessons.guide_tr` / `guide_sq`): the rules a lesson shows before its exercises, plain text with a few marks
  (`## heading`, `| table |`, `- list`, `> example = translation`, `! tip`, `**bold**`), parsed by `src/lib/learn/guide.ts` (never as HTML).
  The two grammar courses are `src/content/more/grammar-albanian.ts` (only in "learn Albanian"; order after the Kosovo school programmes,
  sources at the top of the file) and `grammar-turkish.ts` (only in "learn Turkish"; spelling rules after TDK).
- **New content on a site in use**: Admin → Import content → *Add new content* (`importNewContent`) adds only `src/content/more` and Gheg texts
  for older phrases. It changes no text and brings nothing back that was deleted.
- **Starter content**: `src/content/*.ts` is only the first import (Admin → Import content → Import everything, or `npm run db:import`).
  It adds what's missing and fills empty fields, never overwrites admin edits. Don't edit those files to change the live site.
- **UI text** (Admin → UI text): every string from `messages/tr.json` / `sq.json` can be overridden per language (e.g. `nav.quickTalk`
  = "Bisedë e shpejtë"). Overrides live in `ui_texts` and are laid over the JSON in `getDictionary` (cache tag `ui-text`).
  Placeholders like `{n}` must stay; "Reset to default" removes the override. The JSON files stay the defaults (and the 404 page).
- **Fixed translations** (Admin → Fixed translations): exact texts with your own translation. The Translate action checks them
  before the cache and the AI (`find_fixed_translation`: case, accents, spacing and final punctuation are ignored).
  Approving a "Wrong translation?" report can save one in the same step.
- Also: **Reports** (approve/reject corrections), **Users & Premium** (search by email, give Premium for a period or N days,
  end it; uses `activate_subscription`; make someone a moderator), **Overview** (users, Premium, translations and AI spend today), **Activity log**.
- **Order**: "Position in the list" (1 = first). Saving numbers the whole list again (`placeInList` in `src/lib/admin/data.ts`).
- **Forms** (`src/app/admin/_ui/form.tsx`): an error keeps everything as typed; after saving, the fields show what is stored. Use `Select` from
  `_ui/ui.tsx` instead of `<select defaultValue>` (React would put the old choice back after a save). Dates: `_ui/time.ts` (always Kosovo time).
- **Database check**: Overview warns, and System check says what to do, when a migration was never applied. Add a line to `PROBES` in
  `src/lib/admin/migrations.ts` with every migration that creates a table (`npm test` reminds you).
- Database: `supabase/migrations/20261122120000_admin_cms.sql` (columns, `lesson_items`, `content_sources`, `fixed_translations`,
  `ui_texts`, service-role-only helpers). Tests: `supabase/tests/database/admin_cms.test.sql`.
- Ids that must never change once used: phrase ids (favourites), lesson slugs and word ids (learning progress).

## Before launch

Every Albanian phrase (Admin → Quick Talk) must be checked by native Prishtina speakers, and the legal pages by a lawyer. The emails on the contact/privacy pages are placeholders.
