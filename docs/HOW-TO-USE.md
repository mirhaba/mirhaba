# Mirhaba: how to use it (owner's guide)

Plain-English tour of everything the app does, for you as the owner. Developers should read `README.md` instead.
Your users get the same information in Turkish and Albanian at **`/tr/help`** and **`/sq/help`** (footer → "Kullanım kılavuzu").

## What Mirhaba is

A phone-first web app for Turkish people living in Kosovo (and Kosovans learning Turkish). It opens in the browser, can be
added to the home screen like a normal app, and the core part works without internet. The interface is in Turkish (`/tr`)
or Albanian (`/sq`); the **TR | SQ** switch is at the top right.

The first time someone visits, a short tour pops up. It asks "Do you speak Turkish or Albanian?" and shows 6 slides with
mini demos. Anyone can reopen it from the footer ("Nasıl kullanılır?").

## The four main sections (bottom bar on phones)

| Section | What it does | Account? |
| --- | --- | --- |
| **Hızlı Konuş** (Quick Talk), the home page | Almost 400 ready-made Albanian phrases in 28 categories (greetings, delivery, landlord, work, doctor, bank, municipality, school, shopping, taxi, restaurant, neighbours, car, celebrations…). Tap one to show it big on screen, read it aloud, or go full screen. Below it are **reply buttons** (Yes / No / Wait / 2nd floor…) the Kosovan taps to answer, and you see the answer in Turkish. Search by typing or by voice. | No |
| **Çeviri** (Translate) | AI translation Turkish ⇄ Albanian, with a "Standard" or "Prishtina" Albanian option. Understands slang and adds "meaning" notes. You can speak instead of typing (microphone), listen to the result, show it full screen, and save it to "my phrases". "Wrong translation?" sends a correction to you. **Live conversation** (the card at the top): two people share one phone, each taps their own button and speaks, and the other reads and hears the translation. | Yes (free) |
| **Öğren** (Learn) | A course from zero: alphabet and grammar first (each lesson starts with a page of rules, with a speaker at every letter and at words and examples that have a sound), then conversations and short texts to read, lessons by situation, Prishtina speech, and Gheg in "Nananın evi". 5-minute lessons: word cards, multiple choice, matching, sentence building, typing. Daily streak, review of weak words. Switch at the top to learn **Turkish** instead (for Albanian speakers), with its own alphabet and grammar course. | No |
| **Kosova Sözlüğü / Fjalori i Kosovës** (Kosovo dictionary) | Prishtina forms (qysh, çka, bon…), regional words (kerr, gepek…), genuine slang, Turkish loanwords, Turkish slang → Kosovan, each on its own page with meaning, example and sources. | No |

**Which Albanian?** People choose between **standard** (school and writing: "Çfarë po bën?") and **Prishtina** (how people talk in the street: "Çka po bon?"),
in Preferences or on an open phrase. **Gheg**, the northern dialect ("Çka po ban?"), has a page of its own since December 2026: **Nananın evi** (Nana's
house), at the end of Learn. Its rooms are lessons, a mirror that shows the difference to standard Albanian, and a game; a finished room lights up.

Other Quick Talk features: **star** a phrase to pin it at the top (max 6), and **"Kendi cümlelerim"** (my phrases) lets
people save up to 50 of their own phrases, with optional auto-translation.

## Beta labels and feedback

The site says openly that it's in beta: a small gold **BETA** label under the logo on every page, and a note at the top of each
of the four sections saying what is still being checked there, with a "write to us" link.

- **Feedback page** (`/tr/feedback`, `/sq/feedback`): anyone can write, in Turkish, Albanian or a mix, without an account. It first
  asks which languages they speak. People who speak **both** are the ones you want most, so the page calls for them with a
  sentence that is half Turkish and half Albanian: only they can read it to the end. After sending, they can pass the page on
  to a bilingual friend. You can share the link yourself too (WhatsApp, Instagram).
- **"Başka türlü mü söylersin?" / "Do ta thoshe ndryshe?"** (would you say it differently?) under every Quick Talk phrase and
  dictionary word: a correction goes to you together with that exact phrase.

You read all of it in **Admin → Feedback**.

## "Our phone app is coming" (the pop-up)

On every visit, also the very first one, a card comes up at the bottom of the screen (after the tour and the cookie question). It says that the
phone app is coming without a date yet, how to put Mirhaba on the home screen until then, that the site is still in beta and can't be fully
relied on, and, for people without an account, that Premium is a gift right now.

- The button **"Ana ekrana ekle"** adds Mirhaba directly where the phone allows it. Everywhere else (every iPhone, some Android browsers, links opened inside
  Instagram or Facebook) it shows the steps for exactly that phone.
- Someone who closes it sees it again after a week. Someone who added Mirhaba to an Android home screen doesn't see it any more.
- It never covers a lesson, the translator, the sign-in page or the feedback form. The footer link **"Telefon uygulaması"** opens it any time.
- When the real app is out, change the texts in **Admin → UI text** (keys starting with `app.`).

## The Premium gift for new members

You give Premium by hand. So that people know before you get to it, the site says "your Premium gift is on its way" on the sign-up page, the welcome
screen, their dashboard and account page, the prices page and the FAQ.

- **Admin → Users & Premium → Waiting for Premium** lists everyone who still waits, the longest waiting first. Choose how long, press
  **Give Premium**, done: the person gets the email and a notification. The number is also on the admin's first page.
- **When you want to stop giving it away**, press **Stop promising it** on the same page. New people aren't told anything any more; everyone who joined
  before stays on your list, because you promised it to them.

## The account page (person icon, top right)

Three tabs:

- **Genel bakış (Overview):** streak, lessons done, words learned, daily goal, phrase of the day, this week vs last week,
  6 badges, share a streak/badge picture, and **invite a friend** (both get 7 days of Premium).
- **Tercihler (Preferences):** nickname, which language they're learning, daily goal (1/2/3/5 lessons), speech speed,
  pronunciation hints, light/dark theme, large text, reduced motion, **daily reminder** (a push notification at a chosen
  time if no lesson was done; on iPhone only after adding the app to the home screen). Links to the help page, the tour
  and the FAQ.
- **Hesap (Account):** plan, password, language, marketing emails, download my data, sign out everywhere, delete account.

Sign-up is email + password (with a confirmation link) or Google if you've turned it on. "Forgot password" emails a link.

**Notifications** (the bell at the top; on very small phones a dot on the person icon): what you write in Admin → Notifications. On that page people can
also switch on "Bu cihaza da gönder", then your messages pop up on their phone even when Mirhaba is closed. That is their choice; nobody can switch it on for them.
On an iPhone it only works after adding Mirhaba to the home screen.

## Free vs Premium

- Free: Quick Talk, dictionary, the current lessons, **5 translations a day** (each line of a live conversation counts as one, but not
  the lines Quick Talk answers, and not "Masada konuş").
- Premium: €5.99/month or €57.50/year, up to 300 translations a day, listening to dictionary words (once their sound is made, see
  "Good to know before launch"), and "streak freeze" (missing one day a week doesn't break the streak). Prices live in `src/lib/plans.ts`.
- **No auto-renewal.** People pay once by card on Raiffeisen's RaiAccept page; paying again adds time. While
  `RAIACCEPT_MODE=sandbox`, only admins can check out and everyone else sees "Premium coming soon".

## What works offline

After one visit with internet: the start page (also from the home-screen icon), Quick Talk with its sounds (in the Albanian chosen in
Preferences), pinned and own phrases, lesson progress, and every lesson (with its sounds) or dictionary page already opened. Translation, the account page, sign-in and payment need internet.
Progress syncs to the account when the connection comes back.

**Two people on one phone:** signing out removes the person's own phrases from the phone (they stay in the account), and when someone
else signs in, they don't get the first person's favourites, phrases or progress.

## Your admin dashboard (`/admin`)

Only emails listed in the `ADMIN_EMAILS` environment variable can open it (everyone else gets a 404). Sign in on the site
with that email, then go to `/admin` or Account → "Yönetim paneli". What you can do there:

| Page | Use it to |
| --- | --- |
| **Overview** | See users, Premium count, translations and AI cost today. Warns you when the database is behind the site. |
| **Analytics** | See visitors, pages, countries and devices, counted in your own database. |
| **Quick Talk** | Every phrase and reply button has four texts: Turkish, standard Albanian, Gheg and Prishtina (leave the last two empty where they're the same as the standard one). Edit categories, phrases, fill-in options and reply buttons (and their order). Record a native speaker with your microphone. "No sound" and "old recording" labels show what needs attention. |
| **Dictionary** (+ Sources) | Add/edit slang words; mark them verified once a native speaker checked them. |
| **Lessons** | Edit tracks, units (free or Premium), lessons, words and the **grammar page** of a lesson (the rules shown before the exercises). |
| **UI text** | Change any text on the site in either language without code, **including the whole help page** (keys starting with `help.`). |
| **Fixed translations** | Force your own translation for a specific sentence. |
| **Feedback** | Read messages and phrase corrections from the beta labels. Filter to people who speak both languages, jump straight to the phrase or word to fix, mark as done or delete. |
| **Reports** | Approve/reject "Wrong translation?" reports (approving can create a fixed translation). |
| **Notifications** | Write to your members: everyone, only Premium, only without Premium, or one person. Send now, plan it for later (Kosovo time) or keep a draft. Start from a ready text. See how many people saw it. You can still correct a sent one (everyone sees the new text), use it again, or delete it for everyone. |
| **Users & Premium** | Find a user by email, give or end Premium by hand, see who is **waiting for Premium**, make someone a **moderator** (they can review reports from their own account page, nothing else). |
| **Payments** | See payments, re-check a stuck one, refund. |
| **Premium waitlist** | Emails of people who want to know when Premium launches. Remove someone who asks for it. |
| **Import content** | **Add new content**: adds the lessons, words and phrases of December 2026 to a site in use; changes none of your texts and brings nothing back that you deleted. **Import everything**: only for an empty database. |
| **System check** | Shows which settings and services work, whether the database is up to date, and which phrases have no sound. |
| **Activity log** | Every admin change, who and when. |

**Changing the order of things:** "Position in the list" on every category, phrase, word, track, unit and lesson. 1 = first; the others move along.

**If a save fails,** the message under the button says why, and everything you typed stays.

## Database updates

When you push to GitHub, Supabase installs new database updates by itself. On the commit you see a check called **Supabase Preview**: green = installed,
red = this update and all later ones are missing online. Please don't paste them into Supabase by hand, or it will try to install them a second time and fail.
**Admin → System check** tells you whether something is missing.

## Good to know before launch

- All Albanian content must be checked by native Prishtina speakers; dictionary words show "not checked yet" until marked verified.
- Legal pages are drafts; company details (`src/lib/business.ts`) and contact emails are placeholders.
- Reminders and notifications on phones need the VAPID keys and the GitHub Actions cron secrets (see README → Engagement).
- **Translation limit:** Groq's free plan allows about 100 translations a day for the whole site together. Before you invite many people, switch
  your Groq account to pay-as-you-go (console.groq.com → Settings → Billing). **Admin → System check** shows your current limit.
- **Free backup for translation:** with a free Cloudflare account, roughly 150 more translations a day. When Groq is full, Cloudflare takes over by itself.
  1. Make an account at dash.cloudflare.com and open **Workers AI** → **Use REST API**. Copy the Account ID and create a Workers AI token.
  2. In Vercel → Settings → Environment Variables, add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_AI_TOKEN`, then redeploy.
  3. **Admin → System check** shows "Backup for translation when Groq is full: Working".
- **Checking the translation quality:** GitHub → Actions → **Translation regression** → **Run workflow**. It only runs when you start it. It needs the same two
  values as repository secrets (GitHub → Settings → Secrets and variables → Actions) and uses about two thirds of Cloudflare's free day, so visitors have less backup that day.
- **Privacy at Groq:** switch on "Zero Data Retention" (console.groq.com → Settings → Data Controls), so texts and recordings are never kept there.
- **Sound for dictionary words:** needs a free Azure Speech key once, then `npm run audio:generate` makes all missing sounds (see README → Albanian audio).
  Afterwards remove "(yakında)" / "(së shpejti)" from the Premium list in Admin → UI text.
