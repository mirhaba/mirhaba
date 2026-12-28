"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { CheckCircle2, CircleAlert, Loader2, Mic, Play, Square, Trash2, Upload } from "lucide-react";
import { inputClass } from "../_ui/ui";
import { callAction } from "@/lib/call-action";
import type { AlbanianForm } from "@/lib/preferences-schema";
import { recordingType } from "@/lib/speech/recording";
import { uploadPhraseAudio, type AudioUploadResult } from "./actions";

/** Long enough for any phrase; stops a forgotten recording. */
const MAX_SECONDS = 20;
const buttonClass =
  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold disabled:opacity-60 bg-surface-2 ring-1 ring-hairline hover:bg-accent-soft";

/**
 * The phrase's "Recorded audio" field plus a recorder: a native speaker reads the phrase, listens
 * back and saves it. Saving uploads it right away and fills the field, so the phrase form's own
 * Save keeps it. Phrases with fill-in options can't be recorded (one recording can't say every option).
 */
export function AudioField({
  name,
  form: albanianForm,
  phraseId,
  sq,
  initial,
  hasSlots,
}: {
  /** Name of the form field with the recording's address. */
  name: string;
  /** Which text is recorded: the standard, the Gheg or the Prishtina one. */
  form: AlbanianForm;
  phraseId?: string;
  /** The saved text to read out; without one there is nothing to record yet. */
  sq?: string;
  initial?: string;
  hasSlots: boolean;
}) {
  const [value, setValue] = useState(initial ?? "");
  const [state, setState] = useState<"idle" | "recording" | "recorded" | "saving">("idle");
  const [take, setTake] = useState<{ blob: Blob; url: string } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  /** One microphone stream reused for every take: stopping it and asking again after the first
   *  take gave Safari (and Chrome after playback) a silent mic, so retakes came out 0 seconds. */
  const mic = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const starting = useRef(false);

  const canRecord = !!phraseId && !!sq && !hasSlots;

  function releaseMic() {
    mic.current?.getTracks().forEach((t) => t.stop());
    mic.current = null;
  }

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      if (recorder.current?.state === "recording") recorder.current.stop();
      releaseMic();
    },
    [],
  );
  useEffect(
    () => () => {
      if (take) URL.revokeObjectURL(take.url);
    },
    [take],
  );

  /** The open mic if it still hears, else a fresh one. */
  async function getMic(): Promise<MediaStream> {
    const track = mic.current?.getAudioTracks()[0];
    if (track && track.readyState === "live" && track.enabled && !track.muted) return mic.current!;
    releaseMic();
    mic.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    return mic.current;
  }

  async function start() {
    if (starting.current || recorder.current?.state === "recording") return;
    setMessage(null);
    const type = recordingType();
    if (!type || !navigator.mediaDevices?.getUserMedia) {
      setMessage({ ok: false, text: "This browser can't record. Use Chrome or Safari." });
      return;
    }
    starting.current = true;
    let stream: MediaStream;
    try {
      stream = await getMic();
    } catch {
      setMessage({ ok: false, text: "No microphone access. Allow the microphone for this site and try again." });
      return;
    } finally {
      starting.current = false;
    }
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream, { mimeType: type });
    const startedAt = Date.now();
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    rec.onstop = () => {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      const blob = new Blob(chunks, { type: rec.mimeType || type });
      if (!blob.size) {
        // Nothing came through: drop this mic so the next take asks for a fresh one.
        releaseMic();
        setMessage({ ok: false, text: "Nothing was recorded. Press Record and try again." });
        setState(take ? "recorded" : "idle");
        return;
      }
      setTake({ blob, url: URL.createObjectURL(blob) });
      setState("recorded");
    };
    recorder.current = rec;
    // Small slices: some browsers hand back an empty final chunk when asked for it all at once.
    rec.start(250);
    setSeconds(0);
    setState("recording");
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      const s = Math.floor((Date.now() - startedAt) / 1000);
      setSeconds(s);
      if (s >= MAX_SECONDS && rec.state === "recording") rec.stop();
    }, 250);
  }

  const stop = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  };

  /** Chrome's recordings carry no length, so the player shows 0:00 until it is found by seeking to the end. */
  function fixDuration(e: SyntheticEvent<HTMLAudioElement>) {
    const audio = e.currentTarget;
    if (audio.duration !== Infinity) return;
    audio.addEventListener("timeupdate", () => (audio.currentTime = 0), { once: true });
    audio.currentTime = 1e6;
  }

  async function save() {
    if (!take || !phraseId) return;
    setState("saving");
    const form = new FormData();
    form.set("id", phraseId);
    form.set("form", albanianForm);
    const ext = take.blob.type.includes("mp4") ? "m4a" : take.blob.type.includes("ogg") ? "ogg" : "webm";
    form.set("file", new File([take.blob], `recording.${ext}`, { type: take.blob.type.split(";")[0] }));
    const result = await callAction<AudioUploadResult, AudioUploadResult>(() => uploadPhraseAudio(form), {
      ok: false,
      message: "No answer from the server. Check your connection and press “Use this recording” again.",
    });
    setMessage({ ok: result.ok, text: result.message });
    if (result.ok && result.url) {
      setValue(result.url);
      setTake(null);
      releaseMic();
      setState("idle");
    } else {
      setState("recorded");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <input name={name} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Generated voice" className={inputClass} />

      {canRecord ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-surface-2 p-3">
          {sq && (
            <p lang="sq" className="text-[17px] font-semibold">
              {sq}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {state === "recording" ? (
              <button type="button" onClick={stop} className={`${buttonClass} text-accent-text`}>
                <Square aria-hidden="true" className="h-4 w-4 fill-current" />
                Stop · {seconds}s
              </button>
            ) : (
              <button type="button" onClick={start} disabled={state === "saving"} className={buttonClass}>
                <Mic aria-hidden="true" className="h-4 w-4" />
                {take ? "Record again" : value ? "Record a new one" : "Record"}
              </button>
            )}
            {take && state !== "recording" && (
              <>
                <audio key={take.url} src={take.url} controls onLoadedMetadata={fixDuration} className="h-10" />
                <button
                  type="button"
                  onClick={save}
                  disabled={state === "saving"}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-[15px] font-semibold text-on-accent hover:bg-accent-pressed disabled:opacity-60"
                >
                  {state === "saving" ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Upload aria-hidden="true" className="h-4 w-4" />}
                  Use this recording
                </button>
              </>
            )}
            {!take && value && state === "idle" && (
              <>
                <button type="button" onClick={() => void new Audio(value).play()} className={buttonClass}>
                  <Play aria-hidden="true" className="h-4 w-4" />
                  Play current
                </button>
                <button type="button" onClick={() => setValue("")} className={buttonClass} title="Back to the generated voice (press Save)">
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                  Remove
                </button>
              </>
            )}
          </div>
          {message && (
            <p role="status" className={`flex items-center gap-1.5 text-[14px] font-medium ${message.ok ? "text-emerald-700 dark:text-emerald-400" : "text-accent-text"}`}>
              {message.ok ? <CheckCircle2 aria-hidden="true" className="h-4 w-4" /> : <CircleAlert aria-hidden="true" className="h-4 w-4" />}
              {message.text}
            </p>
          )}
        </div>
      ) : (
        <p className="text-[13px] text-muted">
          {hasSlots
            ? "Phrases with fill-in options use the generated voice, so every option is said right."
            : "Save the text first, then you can record it."}
        </p>
      )}
    </div>
  );
}
