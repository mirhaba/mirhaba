"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { CircleAlert, Keyboard, Loader2, Maximize2, Mic, PencilLine, RotateCw, Square, Smartphone, Trash2, Volume2, VolumeX, WifiOff, Zap } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { ShowFullScreen } from "@/components/quick-talk/show-fullscreen";
import { readPreferences } from "@/lib/preferences";
import { allowSpeech, speakAlbanian, speakTurkish, stopSpeaking } from "@/components/quick-talk/speak";
import { useCanPlay } from "@/components/quick-talk/use-can-play";
import { useFinder } from "@/components/quick-talk/use-finder";
import { Button } from "@/components/ui/button";
import { callAction } from "@/lib/call-action";
import type { QuickTalkContent } from "@/lib/content/model";
import type { Hit, Sayable } from "@/lib/quick-talk/find";
import { canListen, listen, type Listening, type ListenProblem, type Transcribe } from "@/lib/speech/listen";
import { useOnline } from "@/lib/use-online";
import { translateText } from "../actions";
import { ErrorText, type Problem } from "../error-text";
import { SignInCard } from "../sign-in-card";
import { hear } from "./actions";
import { TableTalk } from "./table-talk";

type T = Messages["live"];
type Turn = {
  id: number;
  from: Locale;
  said: string;
  /** Heard by the microphone (then it may be misheard), not typed. */
  spoken: boolean;
  /** Goes up with every correction, so the answer to an older version is ignored. */
  version: number;
  translation?: string;
  problem?: Problem;
  /** Sentences of Quick Talk it could have been: the person taps the right one, or asks for a translation. */
  choices?: Hit[];
  /** The answer is a sentence of Quick Talk, not a translation. */
  quick?: boolean;
  /** Recorded by a person. */
  audio?: string;
};
type Active = { side: Locale; phase: "opening" | "listening" | "thinking"; partial: string };

const otherOf = (side: Locale): Locale => (side === "tr" ? "sq" : "tr");

/**
 * Two people, one phone: each taps the button in their own language and speaks; the translation appears big
 * enough to read across a table, and is read out where the phone has a voice for it. What sounds like a sentence of Quick Talk is
 * offered first: at once, checked by a native speaker, and right even if the microphone misheard. Nothing is stored: the
 * conversation lives in this page only.
 */
export function Conversation({
  lang,
  t,
  sides,
  translate: tt,
  show,
  content,
  signedIn,
  serverSpeech,
  freeLimit,
  maxChars,
}: {
  lang: Locale;
  t: T;
  /** What each person reads on their own side, in their own language. */
  sides: Record<Locale, T["mine"]>;
  translate: Pick<
    Messages["translate"],
    "errors" | "left" | "leftOne" | "consentCta" | "limitCta" | "listen" | "stop" | "offline" | "signInTitle" | "signInBody" | "signIn"
  >;
  show: Pick<Messages["quickTalk"], "fullScreen" | "fullScreenHint" | "rotateHint">;
  content: QuickTalkContent;
  signedIn: boolean;
  /** Can the server turn recordings into text (for phones that can't do it themselves)? */
  serverSpeech: boolean;
  freeLimit: number;
  maxChars: number;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [active, setActive] = useState<Active | null>(null);
  /** The keyboard is open for this side; `turn`: correcting that one. */
  const [typing, setTyping] = useState<{ side: Locale; value: string; turn?: number } | null>(null);
  /** Said above the buttons: a text for one of the two people, or a problem with the connection, the quota, … */
  const [note, setNote] = useState<{ text: string; lang: Locale } | { problem: Problem } | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [aloud, setAloud] = useState(true);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [mic, setMic] = useState(true);
  const [table, setTable] = useState(false);
  const find = useFinder(content);
  const online = useOnline();
  const [, startTransition] = useTransition();
  const listening = useRef<Listening | null>(null);
  const nextId = useRef(1);
  const listEnd = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setMic(canListen(serverSpeech)), 0);
    return () => {
      clearTimeout(timer);
      listening.current?.cancel();
      setActive(null);
      stopSpeaking();
      setSpeakingId(null);
    };
  }, [serverSpeech]);

  // The newest line belongs above the panel, however tall that is right now (a message, the keyboard form).
  const newest = turns.at(-1);
  useEffect(() => {
    const end = listEnd.current;
    if (!newest || !end) return;
    end.style.scrollMarginBottom = `${(panel.current?.offsetHeight ?? 220) + 12}px`; // (the tab bar counts already: scroll-padding)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    end.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [newest, note, typing?.side]);

  /** Server calls run in a transition: a page left open since before an update then reloads itself (error.tsx). */
  const ask = <R,>(call: () => Promise<R>) => new Promise<R | null>((resolve) => startTransition(async () => resolve(await callAction(call, null))));

  const say = (turn: Turn, text: string) => {
    const done = () => setSpeakingId((id) => (id === turn.id ? null : id));
    const started = turn.from === "tr" ? speakAlbanian(text, turn.audio, done) : speakTurkish(text, done);
    setSpeakingId(started ? turn.id : null);
  };

  const translate = async (turn: Turn, readAloud: boolean) => {
    const result = await ask(() =>
      translateText({ lang, text: turn.said, direction: turn.from === "tr" ? "tr-sq" : "sq-tr", variant: readPreferences().albanian, spoken: turn.spoken }),
    );
    if (result && typeof result.remaining === "number") setRemaining(result.remaining);
    const answer = result?.ok ? { translation: result.translation } : { problem: result ? result.error : ("network" as const) };
    setTurns((all) => all.map((x) => (x.id === turn.id && x.version === turn.version ? { ...x, ...answer } : x)));
    if (result?.ok && readAloud) say(turn, result.translation);
  };

  const wordsOf = (sentence: Sayable, side: Locale) => (side === "tr" ? sentence.tr : sentence.sq[readPreferences().albanian]);
  const withSentence = (turn: Turn, sentence: Sayable): Turn => ({
    id: turn.id,
    from: turn.from,
    said: wordsOf(sentence, turn.from),
    spoken: false,
    version: turn.version + 1, // an answer still on its way is ignored
    translation: wordsOf(sentence, otherOf(turn.from)),
    quick: true,
    audio: turn.from === "tr" ? sentence.audio[readPreferences().albanian] : undefined,
  });
  /** Quick Talk first: the very same sentence is used at once, close ones are offered, anything else is translated. */
  const answer = (turn: Turn): Turn => {
    const hits = find?.(turn.said, turn.from) ?? [];
    if (hits[0]?.exact) {
      const done = withSentence(turn, hits[0].say);
      if (aloud && done.translation) say(done, done.translation);
      return done;
    }
    if (hits.length) return { ...turn, choices: hits };
    void translate(turn, aloud);
    return turn;
  };
  const add = (from: Locale, said: string, spoken: boolean) => {
    const turn = answer({ id: nextId.current++, from, said, spoken, version: 0 });
    setTurns((all) => [...all, turn]);
  };
  const pick = (turn: Turn, sentence: Sayable | null) => {
    if (sentence) {
      const done = withSentence(turn, sentence);
      setTurns((all) => all.map((x) => (x.id === turn.id ? done : x)));
      if (aloud && done.translation) say(done, done.translation);
      return;
    }
    const asIs: Turn = { ...turn, choices: undefined };
    setTurns((all) => all.map((x) => (x.id === turn.id ? asIs : x)));
    void translate(asIs, aloud);
  };
  const correct = (id: number, said: string) => {
    const old = turns.find((x) => x.id === id);
    if (!old) return;
    // Typed by hand now, so it is taken at its word. The same text again = "try again".
    const again: Turn = { id, from: old.from, said, spoken: old.spoken && said === old.said, version: old.version + 1 };
    if (said === old.said) {
      setTurns((all) => all.map((x) => (x.id === id ? again : x)));
      void translate(again, aloud);
      return;
    }
    const turn = answer(again);
    setTurns((all) => all.map((x) => (x.id === id ? turn : x)));
  };

  const explain = (problem: Problem) => (
    <ErrorText problem={problem} lang={lang} t={tt} maxChars={maxChars} back={`/${lang}/translate/live`} free={remaining === 0} />
  );

  /** Phones without speech recognition for this language: the recording goes to the server. */
  const transcribe: Transcribe = async (audio, side) => {
    const form = new FormData();
    form.set("lang", side);
    form.set("audio", new File([audio], "speech", { type: audio.type }));
    const result = await ask(() => hear(form));
    if (result?.ok) return result.text;
    setActive(null);
    setNote({ problem: result ? result.error : "network" });
    return null;
  };

  const onProblem = (side: Locale, problem: ListenProblem) => {
    setActive(null);
    if (problem === "nothing") setNote({ text: sides[side].nothing, lang: side });
    else if (problem === "unsupported") {
      setNote({ text: sides[side].unsupported, lang: side });
      setTyping({ side, value: "" });
    } else setNote(problem === "failed" ? { problem: "network" } : { text: problem === "denied" ? t.denied : t.noMic, lang });
  };

  const tapSide = (side: Locale) => {
    if (active?.side === side) return listening.current?.finish();
    stopSpeaking();
    setSpeakingId(null);
    setNote(null);
    if (!mic) return setTyping({ side, value: "" });
    if (aloud) allowSpeech();
    setActive({ side, phase: "opening", partial: "" });
    const update = (change: Partial<Active>) => setActive((a) => (a ? { ...a, ...change } : a));
    listening.current = listen(side, serverSpeech ? transcribe : null, {
      onListening: () => update({ phase: "listening" }),
      onPartial: (partial) => update({ partial }),
      onThinking: () => update({ phase: "thinking" }),
      onText: (text) => {
        setActive(null);
        add(side, text.slice(0, maxChars), true);
      },
      onProblem: (problem) => onProblem(side, problem),
    });
  };

  const stopListening = () => {
    listening.current?.cancel();
    setActive(null);
  };

  const sendTyped = () => {
    const value = typing?.value.trim();
    if (!typing || !value) return;
    setTyping(null);
    setNote(null);
    if (typing.turn === undefined) add(typing.side, value, false);
    else correct(typing.turn, value);
  };

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => {
          stopListening();
          stopSpeaking();
          setSpeakingId(null);
          setTable(true);
        }}
        className="pressable flex items-center gap-3 rounded-2xl bg-surface p-3.5 text-left shadow-card ring-1 ring-hairline hover:ring-accent-text/40"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
          <Smartphone aria-hidden="true" className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-semibold">{t.tableTitle}</span>
          <span className="block text-[14px] leading-snug text-muted">{t.tableHint}</span>
        </span>
      </button>
      {table && <TableTalk lang={lang} t={t} sides={sides} content={content} onClose={() => setTable(false)} />}

      {turns.length > 0 ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-pressed={aloud}
              onClick={() => {
                if (aloud) stopSpeaking();
                setSpeakingId(null);
                setAloud(!aloud);
              }}
              className={`pressable inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-left text-[15px] leading-tight font-semibold ${aloud ? "bg-accent-soft text-accent-text" : "bg-surface-2 text-muted"}`}
            >
              {aloud ? <Volume2 aria-hidden="true" className="h-4 w-4 shrink-0" /> : <VolumeX aria-hidden="true" className="h-4 w-4 shrink-0" />}
              {t.aloud}
            </button>
            <button
              type="button"
              onClick={() => {
                stopListening();
                stopSpeaking();
                setTyping(null);
                setNote(null);
                setTurns([]);
              }}
              className="pressable inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold text-muted hover:text-foreground"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              {t.clear}
            </button>
          </div>
          <ol aria-live="polite" className="flex flex-col gap-3">
            {turns.map((turn) => (
              <TurnCard
                key={turn.id}
                turn={turn}
                newest={turn === newest}
                side={sides[turn.from]}
                wordsOf={wordsOf}
                onPick={(sentence) => pick(turn, sentence)}
                t={t}
                tt={tt}
                show={show}
                explain={explain}
                speaking={speakingId === turn.id}
                onSpeak={() => {
                  if (speakingId === turn.id) {
                    stopSpeaking();
                    setSpeakingId(null);
                  } else if (turn.translation) say(turn, turn.translation);
                }}
                onFix={() => {
                  stopListening();
                  setNote(null);
                  setTyping({ side: turn.from, value: turn.said, turn: turn.id });
                }}
                onRetry={() => correct(turn.id, turn.said)}
              />
            ))}
          </ol>
        </>
      ) : (
        <section aria-labelledby="live-how" className="rounded-2xl bg-surface p-5 shadow-card ring-1 ring-hairline">
          <h2 id="live-how" className="text-[17px] font-semibold">
            {t.howTitle}
          </h2>
          <ol className="mt-3 flex flex-col gap-3">
            {t.how.map((step, i) => (
              <li key={i} className="flex gap-3 text-[15px]">
                <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[14px] font-bold text-accent-text tabular-nums">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div ref={listEnd} aria-hidden="true" />

      <div
        ref={panel}
        className={`flex flex-col gap-2 ${
          signedIn
            ? "sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-1 rounded-3xl bg-glass-strong p-2 shadow-float ring-1 ring-hairline backdrop-blur-xl md:bottom-4"
            : ""
        }`}
      >
        {active?.partial && (
          <p lang={active.side} aria-hidden="true" className="fade-in line-clamp-3 px-2 pt-1 text-[17px] font-medium">
            {active.partial}
          </p>
        )}
        {note && (
          <p
            role="alert"
            lang={"text" in note ? note.lang : lang}
            className="fade-in flex items-start gap-1.5 px-2 pt-1 text-[15px] font-medium text-accent-text"
          >
            <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            {"text" in note ? <span>{note.text}</span> : explain(note.problem)}
          </p>
        )}
        {!online && (
          <p className="fade-in flex items-center gap-2 px-2 pt-1 text-[15px] text-muted">
            <WifiOff aria-hidden="true" className="h-4 w-4 shrink-0" />
            {tt.offline}
          </p>
        )}

        {!signedIn ? (
          <SignInCard lang={lang} t={tt} freeLimit={freeLimit} next={`/${lang}/translate/live`} />
        ) : typing ? (
          <TypeForm
            key={`${typing.side}-${typing.turn ?? "new"}`}
            side={typing.side}
            t={sides[typing.side]}
            value={typing.value}
            maxChars={maxChars}
            onChange={(value) => setTyping({ ...typing, value })}
            onCancel={() => setTyping(null)}
            onSend={sendTyped}
          />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {[lang, otherOf(lang)].map((side) => (
              <SideButton
                key={side}
                side={side}
                t={sides[side]}
                mine={side === lang}
                mic={mic}
                active={active?.side === side ? active : null}
                offline={!online}
                disabled={!!active && active.side !== side}
                onTap={() => tapSide(side)}
                onType={() => {
                  stopListening();
                  setNote(null);
                  setTyping({ side, value: "" });
                }}
              />
            ))}
          </div>
        )}
        {signedIn && typeof remaining === "number" && (
          <p className="pb-0.5 text-center text-[13px] text-muted">{remaining === 1 ? tt.leftOne : tt.left.replace("{n}", String(remaining))}</p>
        )}
      </div>
      <p className="text-[13px] text-muted">{t.privacy}</p>
    </div>
  );
}

/** One person's half of the panel: everything on it is in their language, so it needs no explaining across the table. */
function SideButton({
  side,
  t,
  mine,
  mic,
  active,
  offline,
  disabled,
  onTap,
  onType,
}: {
  side: Locale;
  t: T["mine"];
  mine: boolean;
  mic: boolean;
  active: Active | null;
  /** The microphone needs the internet; typing a sentence of Quick Talk doesn't. */
  offline: boolean;
  disabled: boolean;
  onTap: () => void;
  onType: () => void;
}) {
  const label = !active ? t.speak : active.phase === "opening" ? t.opening : active.phase === "listening" ? t.listening : t.thinking;
  const listening = active?.phase === "listening";
  return (
    <div lang={side} className="flex min-w-0 flex-col gap-1">
      <button
        type="button"
        onClick={onTap}
        disabled={disabled || (offline && mic) || active?.phase === "thinking"}
        aria-pressed={!!active}
        className={`pressable flex min-h-28 w-full flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-center disabled:opacity-60 ${
          active || mine ? "bg-accent text-on-accent" : "bg-surface text-foreground ring-1 ring-hairline dark:bg-surface-2"
        }`}
      >
        <span className="relative flex h-11 w-11 items-center justify-center">
          {listening && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-on-accent/30 motion-reduce:animate-none" />}
          {listening ? (
            <Square aria-hidden="true" className="relative h-6 w-6" fill="currentColor" />
          ) : active ? (
            <Loader2 aria-hidden="true" className="h-7 w-7 animate-spin motion-reduce:animate-none" />
          ) : mic ? (
            <Mic aria-hidden="true" className="h-8 w-8" />
          ) : (
            <Keyboard aria-hidden="true" className="h-8 w-8" />
          )}
        </span>
        <span className="text-[17px] leading-tight font-semibold">{label}</span>
        {listening && <span className="text-[13px] leading-tight">{t.finish}</span>}
      </button>
      {mic && (
        <button
          type="button"
          onClick={onType}
          disabled={disabled}
          className="pressable inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[15px] font-medium text-muted hover:text-foreground disabled:opacity-60"
        >
          <Keyboard aria-hidden="true" className="h-4 w-4" />
          {t.type}
        </button>
      )}
    </div>
  );
}

function TypeForm({
  side,
  t,
  value,
  maxChars,
  onChange,
  onCancel,
  onSend,
}: {
  side: Locale;
  t: T["mine"];
  value: string;
  maxChars: number;
  onChange: (value: string) => void;
  onCancel: () => void;
  onSend: () => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = field.current;
    el?.focus();
    el?.setSelectionRange(el.value.length, el.value.length);
  }, []);
  return (
    <form
      lang={side}
      className="fade-in flex flex-col gap-2 p-1"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      <label htmlFor="live-text" className="px-1 text-[13px] font-medium text-muted">
        {t.typeLabel}
      </label>
      <textarea
        ref={field}
        id="live-text"
        rows={2}
        value={value}
        maxLength={maxChars}
        placeholder={t.placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          // Enter sends, like in every chat; Shift+Enter makes a new line. (Not while a word is being composed.)
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            onSend();
          }
        }}
        className="block w-full resize-none rounded-xl bg-surface p-3 text-[17px] ring-1 ring-hairline outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent-text/40 dark:bg-surface-2"
      />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button type="submit" disabled={!value.trim()}>
          {t.send}
        </Button>
      </div>
    </form>
  );
}

function TurnCard({
  turn,
  newest,
  side,
  wordsOf,
  onPick,
  t,
  tt,
  show,
  explain,
  speaking,
  onSpeak,
  onFix,
  onRetry,
}: {
  turn: Turn;
  newest: boolean;
  /** Texts for the person who spoke, in their language. */
  side: T["mine"];
  wordsOf: (sentence: Sayable, side: Locale) => string;
  /** null: none of them, translate what was said. */
  onPick: (sentence: Sayable | null) => void;
  t: T;
  tt: Pick<Messages["translate"], "listen" | "stop">;
  show: Pick<Messages["quickTalk"], "fullScreen" | "fullScreenHint" | "rotateHint">;
  explain: (problem: Problem) => ReactNode;
  speaking: boolean;
  onSpeak: () => void;
  onFix: () => void;
  onRetry: () => void;
}) {
  const theirs = otherOf(turn.from);
  const canPlay = useCanPlay(turn.translation ?? "", theirs);
  const [big, setBig] = useState(false);
  const pill = "pressable inline-flex h-10 items-center gap-1.5 rounded-full bg-surface-2 px-3.5 text-[15px] font-semibold hover:bg-hairline";

  return (
    <li className="fade-in rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
      {/* What was heard comes first: if that is wrong, the translation is too, and it takes one tap to fix. */}
      <div className="flex items-start gap-2">
        <span aria-hidden="true" className="mt-0.5 rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-bold text-muted uppercase">
          {turn.from}
        </span>
        <p lang={turn.from} className="min-w-0 flex-1 text-[15px] break-words text-muted">
          {turn.said}
        </p>
        <button
          type="button"
          onClick={onFix}
          aria-label={`${t.fix}: ${turn.said}`}
          title={t.fixHint}
          className="pressable -my-2 -mr-2 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[14px] font-medium text-accent-text hover:bg-accent-soft"
        >
          <PencilLine aria-hidden="true" className="h-4 w-4" />
          {t.fix}
        </button>
      </div>

      {turn.choices ? (
        <div lang={turn.from} role="group" aria-label={side.pick} className="mt-3 flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-[15px] font-semibold">
            <Zap aria-hidden="true" className="h-4 w-4 shrink-0 text-accent-text" />
            {side.pick}
          </p>
          {turn.choices.map(({ say: sentence }) => (
            <button
              key={sentence.key}
              type="button"
              onClick={() => onPick(sentence)}
              className="pressable min-h-12 rounded-xl bg-accent-soft px-4 py-2.5 text-left text-[18px] leading-snug font-semibold break-words text-accent-text"
            >
              {wordsOf(sentence, turn.from)}
            </button>
          ))}
          <button type="button" onClick={() => onPick(null)} className="pressable min-h-11 rounded-xl px-4 py-2 text-left text-[15px] font-medium text-muted hover:text-foreground">
            {side.none}
          </button>
        </div>
      ) : turn.problem ? (
        <div role="alert" className="mt-2 flex flex-wrap items-center gap-2">
          <p className="flex min-w-0 flex-1 items-start gap-1.5 text-[15px] font-medium text-accent-text">
            <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            {explain(turn.problem)}
          </p>
          {/* "consent", "auth": worth a try once they are back from accepting or signing in. */}
          {["network", "busy", "generic", "slowDown", "consent", "auth"].includes(turn.problem) && (
            <button type="button" onClick={onRetry} className={pill}>
              <RotateCw aria-hidden="true" className="h-4 w-4" />
              {t.retry}
            </button>
          )}
        </div>
      ) : turn.translation === undefined ? (
        <p role="status" className="mt-2 flex items-center gap-2 text-[15px] text-muted">
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
          {t.translating}
        </p>
      ) : (
        <>
          <p lang={theirs} className={`mt-1.5 leading-snug font-bold break-words select-text ${newest ? "text-[28px]" : "text-[20px]"}`}>
            {turn.translation}
          </p>
          {turn.quick && (
            <p className="mt-1.5 flex items-center gap-1 text-[13px] font-medium text-accent-text">
              <Zap aria-hidden="true" className="h-3.5 w-3.5" />
              {t.quick}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {(canPlay || speaking || turn.audio) && (
              <button type="button" onClick={onSpeak} className={pill}>
                {speaking ? <Square aria-hidden="true" className="h-4 w-4" fill="currentColor" /> : <Volume2 aria-hidden="true" className="h-4 w-4" />}
                {speaking ? tt.stop : tt.listen}
              </button>
            )}
            <button type="button" onClick={() => setBig(true)} className={pill}>
              <Maximize2 aria-hidden="true" className="h-4 w-4" />
              {show.fullScreen}
            </button>
          </div>
        </>
      )}
      {big && turn.translation && (
        <ShowFullScreen
          text={turn.translation}
          sub={turn.said}
          lang={theirs}
          subLang={turn.from}
          hint={show.fullScreenHint}
          rotateHint={show.rotateHint}
          onClose={() => setBig(false)}
        />
      )}
    </li>
  );
}
