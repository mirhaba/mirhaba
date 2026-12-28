import "server-only";
import index from "../../../public/audio/tts/index.json";
import { audioKey, audioKeysFor, type AudioLang } from "@/lib/audio-key";
import { fillSlot, formsOf, phraseIn, type Phrase, type QuickTalkContent, type SlangEntry, type Track } from "@/lib/content/model";

const { keys, dictionary = [] } = index as { keys: string[]; dictionary?: string[] };
const generated = new Set([...keys, ...dictionary]);

/** Same rule as the app's player (speak.ts): the text's own file, or the one of its standard spelling. */
const hasFile = (text: string, lang: AudioLang) => audioKeysFor(text, lang).some((key) => generated.has(key));

/** The phrase in standard Albanian and, where they are different, in Gheg and the way it is said in Prishtina. */
const forms = (p: Phrase) => formsOf(p).map((form) => phraseIn(p, form));

/** Every Albanian text one form can become: the phrase itself, or one per fill-in option. */
const albanianTexts = (p: Phrase) => (p.slot?.length ? p.slot.map((s) => fillSlot(p.sq, s.sq)) : [p.sq]);

/** The forms most phones can't say: no recording and no generated file for at least one of their texts. */
const silentForms = (p: Phrase) => forms(p).filter((form) => !form.audio && !albanianTexts(form).every((text) => hasFile(text, "sq")));
export const phraseIsSilent = (p: Phrase) => silentForms(p).length > 0;

/** Where a recording is stored. The name carries the key of the text it says, so it can be recognised as old later. */
export const recordingPath = (id: string, text: string, extension: string) => `phrases/${id}-${audioKey(text)}-${Date.now()}.${extension}`;

/** The Albanian text was changed after the recording was made. (Links pasted by hand carry no key: unknown, so not old.) */
export function recordingIsOld(p: Phrase): boolean {
  return forms(p).some(({ audio, sq }) => {
    const key = /\/phrases\/.+-([0-9a-f]{16})-\d+\.\w+$/.exec(audio ?? "")?.[1];
    return !!key && key !== audioKey(sq);
  });
}

/** Lesson words without a voice: every lesson word is read in Albanian. */
export const wordIsSilent = (word: { sq: string }) => !hasFile(word.sq, "sq");

/** What is still silent in the whole app, for the system check. */
export function silentContent({ categories }: QuickTalkContent, tracks: Track[], words: SlangEntry[]) {
  return {
    /** Dictionary words with at least one Albanian form that has no file. (Listening there is part of Premium.) */
    dictionary: words.filter((w) => [w.sqStandard, w.sqKosovo, w.sqGheg].some((form) => form && !hasFile(form, "sq"))).length,
    phrases: categories.flatMap((c) => c.phrases.flatMap((p) => silentForms(p).map((form) => ({ text: form.sq, href: `/admin/quick-talk/${c.slug}/${p.id}` })))),
    words: tracks.flatMap((t) =>
      t.units.flatMap((u) => u.lessons.flatMap((l) => l.items.filter(wordIsSilent).map((i) => ({ text: i.sq, href: `/admin/lessons/${l.slug}` })))),
    ),
  };
}
