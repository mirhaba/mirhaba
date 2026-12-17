"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, CircleAlert, Loader2, Mic, Play, Square, Trash2, Upload } from "lucide-react";
import { inputClass } from "../_ui/ui";
import { uploadPhraseAudio } from "./actions";

/** Long enough for any phrase; stops a forgotten recording. */
const MAX_SECONDS = 20;
const buttonClass =
  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold disabled:opacity-60 bg-surface-2 ring-1 ring-hairline hover:bg-accent-soft";

/** First type this browser can record: Chrome/Firefox give webm/ogg (Opus), Safari mp4 (AAC). */
function recordingType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t));
}

/**
 * The phrase's "Recorded audio" field plus a recorder: a native speaker reads the phrase, listens
 * back and saves it. Saving uploads it right away and fills the field, so the phrase form's own
 * Save keeps it. Phrases with fill-in options can't be recorded (one recording can't say every option).
 */
export function AudioField({ phraseId, sq, initial, hasSlots }: { phraseId?: string; sq?: string; initial?: string; hasSlots: boolean }) {
  const [value, setValue] = useState(initial ?? "");
  const [state, setState] = useState<"idle" | "recording" | "recorded" | "saving">("idle");
  const [take, setTake] = useState<{ blob: Blob; url: string } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const canRecord = !!phraseId && !hasSlots;

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(
    () => () => {
      if (take) URL.revokeObjectURL(take.url);
    },
    [take],
  );

  async function start() {
    setMessage(null);
    const type = recordingType();
    if (!type || !navigator.mediaDevices?.getUserMedia) {
      setMessage({ ok: false, text: "This browser can't record. Use Chrome or Safari." });
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setMessage({ ok: false, text: "No microphone access. Allow the microphone for this site and try again." });
      return;
    }
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream, { mimeType: type });
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (timer.current) clearInterval(timer.current);
      const blob = new Blob(chunks, { type: rec.mimeType || type });
      setTake({ blob, url: URL.createObjectURL(blob) });
      setState("recorded");
    };
    recorder.current = rec;
    rec.start();
    setSeconds(0);
    setState("recording");
    timer.current = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= MAX_SECONDS && rec.state === "recording") rec.stop();
        return s + 1;
      });
    }, 1000);
  }

  const stop = () => recorder.current?.state === "recording" && recorder.current.stop();

  async function save() {
    if (!take || !phraseId) return;
    setState("saving");
    const form = new FormData();
    form.set("id", phraseId);
    const ext = take.blob.type.includes("mp4") ? "m4a" : take.blob.type.includes("ogg") ? "ogg" : "webm";
    form.set("file", new File([take.blob], `recording.${ext}`, { type: take.blob.type.split(";")[0] }));
    const result = await uploadPhraseAudio(form);
    setMessage({ ok: result.ok, text: result.message });
    if (result.ok && result.url) {
      setValue(result.url);
      setTake(null);
      setState("idle");
    } else {
      setState("recorded");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <input name="audio" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Generated voice" className={inputClass} />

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
                <audio src={take.url} controls className="h-10" />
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
            <p role="status" className={`flex items-center gap-1.5 text-[14px] font-medium ${message.ok ? "text-emerald-600 dark:text-emerald-400" : "text-accent-text"}`}>
              {message.ok ? <CheckCircle2 aria-hidden="true" className="h-4 w-4" /> : <CircleAlert aria-hidden="true" className="h-4 w-4" />}
              {message.text}
            </p>
          )}
        </div>
      ) : (
        <p className="text-[13px] text-muted">
          {hasSlots
            ? "Phrases with fill-in options use the generated voice, so every option is said right."
            : "Save the phrase first, then you can record it."}
        </p>
      )}
    </div>
  );
}
