// Finds the Quick Talk sentence someone probably means, from what they typed or what the microphone heard. Runs in the browser in a
// few milliseconds: no server, no AI, no account. Used while typing in Translate and in the live conversation.
//
// It only ever suggests. "Yarın hava nasıl?" is very close to "Bugün hava nasıl?", so the person taps the sentence; only the very same
// sentence (`exact`) may be used without asking.

import type { AlbanianForm } from "../preferences-schema.ts";
import type { QuickTalkContent } from "../content/model.ts";
import { normalizeForSearch } from "../text.ts";

type Lang = "tr" | "sq";

/** One sentence ready to be said: a phrase with its fill-in option chosen, or a reply button. */
export type Sayable = {
  key: string;
  /** The phrase and fill-in option it comes from; missing for a reply button. */
  phraseId?: string;
  option?: number;
  category?: string;
  tr: string;
  /** Albanian in each kind; the standard text where that kind says it the same. */
  sq: Record<AlbanianForm, string>;
  /** Recordings by a person, per kind. Never for phrases with options (one recording can't say every option). */
  audio: Partial<Record<AlbanianForm, string>>;
  replies: string[];
};

export type Hit = { say: Sayable; score: number; exact: boolean };

const fill = (text: string, option?: string) => (option === undefined ? text : text.replace("{slot}", option));

/** Every sentence of Quick Talk, options filled in, and the reply buttons ("Evet", "Biraz bekle"). */
export function sayables({ categories, replies }: QuickTalkContent): Sayable[] {
  const phrases = categories.flatMap((category) =>
    category.phrases.flatMap((p) =>
      (p.slot?.length ? p.slot : [undefined]).map((o, i): Sayable => ({
        key: o ? `${p.id}:${i}` : p.id,
        phraseId: p.id,
        option: o && i,
        category: category.slug,
        tr: fill(p.tr, o?.tr),
        sq: {
          standard: fill(p.sq, o?.sq),
          gheg: fill(p.sqGheg || p.sq, o && (o.sqGheg || o.sq)),
          kosovan: fill(p.sqKosovo || p.sq, o && (o.sqKosovo || o.sq)),
        },
        audio: o
          ? {}
          : { standard: p.audio, gheg: p.sqGheg ? p.audioGheg : p.audio, kosovan: p.sqKosovo ? p.audioKosovo : p.audio },
        replies: p.replies ?? [],
      })),
    ),
  );
  const answers = Object.values(replies).map((r): Sayable => ({
    key: `reply:${r.id}`,
    tr: r.tr,
    sq: { standard: r.sq, gheg: r.sqGheg || r.sq, kosovan: r.sqKosovo || r.sq },
    audio: {},
    replies: [],
  }));
  return [...phrases, ...answers];
}

/** Lower case, no accents, no punctuation: "Kapıdayım!" and "kapidayim" are the same. */
const plain = (text: string) =>
  normalizeForSearch(text.replace(/['’]/g, " "))
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Pieces of three letters: still alike when an ending differs or a letter was misheard. `open`: the last word isn't finished yet. */
function pieces(words: string, open = false): Map<string, number> {
  const out = new Map<string, number>();
  const list = words.split(" ");
  list.forEach((word, w) => {
    const padded = ` ${word}${open && w === list.length - 1 ? "" : " "}`;
    for (let i = 0; i + 3 <= padded.length; i++) {
      const piece = padded.slice(i, i + 3);
      out.set(piece, (out.get(piece) ?? 0) + 1);
    }
  });
  return out;
}

/** "bir" and "një" are left out: they mostly mean "a". */
const NUMBER_WORDS: Record<string, string> = {
  iki: "2", uc: "3", dort: "4", bes: "5", alti: "6", yedi: "7", sekiz: "8", dokuz: "9", on: "10", yirmi: "20", otuz: "30", elli: "50", yuz: "100",
  dy: "2", tre: "3", tri: "3", kater: "4", pese: "5", gjashte: "6", shtate: "7", tete: "8", nente: "9", dhjete: "10", njezet: "20", tridhjete: "30", pesedhjete: "50", njeqind: "100",
};
const numbers = (words: string) =>
  words
    .split(" ")
    .map((w) => (/^\d+$/.test(w) ? w : NUMBER_WORDS[w]))
    .filter(Boolean)
    .sort()
    .join(" ");

export type Finder = (text: string, lang: Lang, options?: { limit?: number; min?: number; typing?: boolean }) => Hit[];

/** `typing`: the last word may be unfinished, and half a sentence is enough to find the rest of it. */
export function makeFinder(list: Sayable[]): Finder {
  const index = Object.fromEntries(
    (["tr", "sq"] as const).map((lang) => {
      const texts = list.flatMap((say) => [...new Set((lang === "tr" ? [say.tr] : Object.values(say.sq)).map(plain))].map((words) => ({ say, words, pieces: pieces(words) })));
      const seen = new Map<string, number>();
      for (const t of texts) for (const piece of t.pieces.keys()) seen.set(piece, (seen.get(piece) ?? 0) + 1);
      /** Rare pieces say more than common ones ("kir" more than "ne "). */
      const weight = (piece: string) => Math.log(1 + texts.length / (1 + (seen.get(piece) ?? 0)));
      const length = (map: Map<string, number>) => Math.sqrt([...map].reduce((sum, [piece, n]) => sum + (weight(piece) * n) ** 2, 0));
      return [lang, { texts: texts.map((t) => ({ ...t, length: length(t.pieces) })), weight, length }];
    }),
  ) as Record<Lang, { texts: { say: Sayable; words: string; pieces: Map<string, number>; length: number }[]; weight: (piece: string) => number; length: (map: Map<string, number>) => number }>;

  return (text, lang, { limit = 3, min = 0.45, typing = false } = {}) => {
    const words = plain(text);
    if (words.length < (typing ? 3 : 2)) return [];
    const { texts, weight, length } = index[lang];
    const wanted = pieces(words, typing);
    const size = length(wanted);
    const best = new Map<string, Hit>();
    for (const t of texts) {
      const exact = t.words === words;
      let common = 0;
      let covered = 0;
      for (const [piece, n] of wanted) {
        const there = t.pieces.get(piece);
        if (!there) continue;
        common += weight(piece) ** 2 * n * there;
        covered += weight(piece) ** 2 * n;
      }
      let score = exact ? 1 : common / (size * t.length || 1);
      // Half typed: how much of what is there already belongs to this sentence.
      if (typing && !exact) score = Math.max(score, (covered / (size * size || 1)) * 0.9);
      // "10 euro" is not "20 euro".
      if (!exact && numbers(words) && numbers(t.words) && numbers(words) !== numbers(t.words)) score *= 0.5;
      if (score < min || score <= (best.get(t.say.key)?.score ?? 0)) continue;
      best.set(t.say.key, { say: t.say, score, exact });
    }
    const sorted = [...best.values()].sort((a, b) => Number(b.exact) - Number(a.exact) || b.score - a.score || a.say.tr.length - b.say.tr.length);
    if (sorted[0]?.exact && !typing) return [sorted[0]];
    // The same sentence in two categories, or with another option, is one suggestion.
    const shown = new Set<string>();
    return sorted.filter(({ say }) => !shown.has(plain(say.tr)) && shown.add(plain(say.tr))).slice(0, limit);
  };
}
