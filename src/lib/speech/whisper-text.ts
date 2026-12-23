// What Whisper gets told and what it may answer. Relative import only, so `npm test` can check it.

import { normalizeForSearch } from "../text.ts";

export type Segment = { no_speech_prob?: number };

/**
 * Sent along with every recording: shows the model which language and which way of speaking to expect. With
 * it, Kosovan words come out right far more often ("A paguani me kartel" instead of "Apaguan i me kartel").
 */
export const HINTS = {
  sq: "Mirëdita, qysh jeni? Jom mirë, faleminderit. Çka po bën? Kom nevojë për ndihmë. Sa kushton kjo? Prit pak, po vij. S'ka problem. Ku osht' banka? Dua ta paguaj qiranë. Nesër s'mundem.",
  tr: "Merhaba, nasılsınız? Kapıdayım, geliyorum. Ne kadar tutuyor? Teşekkür ederim, kolay gelsin.",
} as const;

/**
 * Whisper learned from subtitles. When nobody speaks, it "hears" their credits and goodbyes. Matched against
 * `normalizeForSearch` text: small letters without accents ("İzlediğiniz" → "izlediginiz").
 */
const INVENTED = [
  /altyazi/, // "Altyazı M.K.", "Altyazılar: …"
  /^m\.? ?k\.?$/,
  /(izledi|dinledi)giniz icin tesekkur/,
  /abone ol(may|un)/,
  /titra(t|re)|perktheu dhe pershtati/,
  /faleminderit (qe|per) (e |na |te )?(shikuat|shikimin|ndoqet|ndjekjen)/,
  /abonohu/,
  /amara\.org|www\.|https?:/,
];

const plain = (s: string) =>
  normalizeForSearch(s)
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** The transcription, or "" when it is silence in disguise. */
export function meaningfulText(text: string, lang: keyof typeof HINTS, segments: Segment[] = []): string {
  const said = text.replace(/\s+/g, " ").trim();
  if (!plain(said)) return ""; // "", "...", "♪"
  if (segments.length && segments.every((s) => (s.no_speech_prob ?? 0) > 0.6)) return "";
  const folded = normalizeForSearch(said);
  if (INVENTED.some((pattern) => pattern.test(folded))) return "";
  // On silence it sometimes repeats the hint itself (one short everyday sentence of it can be real, though).
  if (plain(said).split(" ").length > 4 && plain(HINTS[lang]).includes(plain(said))) return "";
  return said;
}
