// Recording with the microphone: what browsers produce and how much of it we accept. Used by the live
// conversation and by Admin → Quick Talk → Record, in the browser and on the server.

/** Container → file ending. Chrome and Firefox record webm/ogg (Opus), Safari mp4 (AAC). */
export const RECORDING_TYPES: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
};

/** Under the 1 MB limit of server actions. Ten seconds of speech is well under 200 KB. */
export const MAX_RECORDING_BYTES = 900 * 1024;

/** "audio/webm;codecs=opus" → "audio/webm" */
export const plainType = (type: string) => type.split(";")[0].trim().toLowerCase();

/** The first type this browser can record, or undefined when it can't record at all. */
export function recordingType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported(t));
}
