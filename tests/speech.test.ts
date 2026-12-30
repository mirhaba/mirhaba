// npm test: live conversation. What the speech model says when nobody speaks must never reach the screen, and the
// guide names the buttons as they are. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { joinResults } from "../src/lib/speech/recognition.ts";
import { MAX_RECORDING_BYTES, plainType, RECORDING_TYPES } from "../src/lib/speech/recording.ts";
import { HINTS, meaningfulText } from "../src/lib/speech/whisper-text.ts";
import { buildUserMessage, promptFingerprint } from "../src/lib/translate/engine.ts";

const messages = Object.fromEntries(["tr", "sq"].map((l) => [l, JSON.parse(readFileSync(new URL(`../messages/${l}.json`, import.meta.url), "utf8"))]));

test("silence is silence: credits and thanks from subtitles are dropped", () => {
  // "Altyazı M.K." is what Whisper really answered to three seconds of silence.
  for (const text of ["Altyazı M.K.", " Altyazı M.K. ", "M.K.", "İzlediğiniz için teşekkür ederim.", "İZLEDİĞİNİZ İÇİN TEŞEKKÜRLER", "Abone olmayı unutmayın!", "www.sesligazete.com"]) assert.equal(meaningfulText(text, "tr"), "", text);
  for (const text of ["Faleminderit që e shikuat!", "Titrat u përkthyen nga amara.org", "Abonohuni në kanal"]) assert.equal(meaningfulText(text, "sq"), "", text);
  for (const text of ["", "  ", "...", "♪"]) assert.equal(meaningfulText(text, "sq"), "", JSON.stringify(text));
  assert.equal(meaningfulText("Merhaba", "tr", [{ no_speech_prob: 0.9 }]), "");
});

test("the hint repeated back is not something anyone said", () => {
  assert.equal(meaningfulText(HINTS.sq, "sq"), "");
  assert.equal(meaningfulText("Kom nevojë për ndihmë. Sa kushton kjo?", "sq"), "");
  assert.equal(meaningfulText("Sa kushton kjo?", "sq"), "Sa kushton kjo?"); // short: people do say that
});

test("real sentences pass untouched, only the spaces are tidied", () => {
  const said: [string, "tr" | "sq"][] = [
    ["Teşekkür ederim, kolay gelsin.", "tr"],
    ["Filmin altında yazı var mı?", "tr"],
    ["Mirë, faleminderit shumë.", "sq"],
    ["A paguani me kartel apo kesh.", "sq"],
    ["Po", "sq"],
    ["5", "tr"],
  ];
  for (const [text, lang] of said) assert.equal(meaningfulText(text, lang, [{ no_speech_prob: 0.1 }]), text);
  assert.equal(meaningfulText("  Kapıdayım \n geliyorum ", "tr"), "Kapıdayım geliyorum");
});

test("pieces of a sentence are joined, repeated ones (Chrome on Android) are not doubled", () => {
  const heard = (...pieces: string[]) => joinResults(pieces.map((transcript) => [{ transcript }]));
  assert.equal(heard("merhaba", " daire için", "aradım "), "merhaba daire için aradım");
  assert.equal(heard("merhaba", "merhaba daire", "Merhaba daire için aradım"), "Merhaba daire için aradım");
  assert.equal(heard("mirë", "", "  "), "mirë");
  assert.equal(heard(), "");
});

test("every container a browser records in is known by its plain name", () => {
  for (const type of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]) assert.ok(RECORDING_TYPES[plainType(type)], type);
  assert.ok(MAX_RECORDING_BYTES < 1024 * 1024); // server actions refuse more than 1 MB
});

test("only spoken text gets the note about mishearing; typed translations are unchanged", () => {
  const request = { text: "Aflet kush turqisht", direction: "sq-tr", variant: "standard", uiLang: "tr", glossary: [] } as const;
  const typed = buildUserMessage({ ...request, glossary: [] });
  const spoken = buildUserMessage({ ...request, glossary: [], spoken: true });
  assert.ok(!typed.includes("speech recognition") && spoken.includes("speech recognition"));
  assert.ok(spoken.endsWith("<text>\nAflet kush turqisht\n</text>") && typed.endsWith("<text>\nAflet kush turqisht\n</text>"));
  assert.equal(promptFingerprint("m"), promptFingerprint("m"));
});

test("each person's side is in their language, and the guide names the buttons exactly", () => {
  for (const lang of ["tr", "sq"]) {
    const { help, live } = messages[lang];
    const steps = help.sections.live.steps.join(" ");
    for (const label of [live.title, messages.tr.live.mine.speak, messages.sq.live.mine.speak, live.fix, live.mine.type, live.mine.pick, live.mine.none, live.tableTitle]) assert.ok(steps.includes(`“${label}”`), `${lang}: ${label}`);
    assert.equal(live.how.length, 4);
    assert.ok(help.sections.translate.steps.join(" ").includes(`“${messages[lang].translate.quickTitle}”`));
  }
  assert.notEqual(messages.tr.live.mine.speak, messages.sq.live.mine.speak);
});
