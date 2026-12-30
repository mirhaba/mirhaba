// npm test: the Quick Talk sentence someone probably means. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { categories, replies } from "../src/content/quick-talk.ts";
import { makeFinder, sayables } from "../src/lib/quick-talk/find.ts";

const list = sayables({ categories, replies });
const find = makeFinder(list);
const tr = (text: string, options = {}) => find(text, "tr", options).map((h) => h.say.tr);
const sq = (text: string, options = {}) => find(text, "sq", options).map((h) => h.say.tr);

test("the same sentence is exact, whatever the capitals, accents and punctuation", () => {
  for (const text of ["Kapıdayım.", "kapidayim", "KAPIDAYIM!"]) {
    const [hit] = find(text, "tr");
    assert.equal(hit.say.tr, "Kapıdayım.");
    assert.equal(hit.exact, true);
  }
  // Every kind of Albanian finds it.
  for (const text of ["Sa është qiraja?", "sa osht' qiraja"]) assert.equal(find(text, "sq")[0].exact, true, text);
});

test("said in other words or misheard: the right sentence is among the first three", () => {
  const cases: [string, string][] = [
    ["evi görebilir miyim acaba", "Evi görebilir miyim?"],
    ["çok hastayım doktora ihtiyacım var", "Doktora ihtiyacım var."],
    ["biraz yavaş konuşur musunuz", "Biraz daha yavaş konuşur musunuz?"],
    ["anahtarımı kaybettim", "Anahtarı kaybettim."],
    ["saat kaçta başlıyoruz", "Bugün kaçta başlıyoruz?"],
    ["arabamın lastiği patladı", "Lastiğim patladı."],
    ["kira kadar", "Kira ne kadar?"],
  ];
  for (const [said, meant] of cases) assert.ok(tr(said).includes(meant), `${said} → ${tr(said).join(" | ")}`);
  assert.ok(sq("a munesh me fol ma ngadal").includes("Biraz daha yavaş konuşur musunuz?"));
  assert.ok(sq("ku eshte bankomati").includes("Bankamatik nerede?"));
});

test("half a sentence is enough while typing", () => {
  assert.ok(tr("kira ne", { typing: true }).includes("Kira ne kadar?"));
  assert.ok(tr("en yakın ecz", { typing: true }).includes("En yakın eczane nerede?"));
  assert.deepEqual(tr("ki", { typing: true }), []);
});

test("what Quick Talk doesn't know is left to the translation", () => {
  for (const text of ["dün akşam komşunun düğünü çok güzeldi", "oğlum matematikten düşük not aldı", "", "??"]) assert.deepEqual(tr(text), [], text);
});

test("close is not the same: never exact, and other numbers come last", () => {
  assert.equal(find("yarın hava nasıl", "tr")[0]?.exact ?? false, false);
  const [first] = find("10 dakikaya geliyorum", "tr");
  assert.ok(!/Beş/.test(first.say.tr), first.say.tr);
  const minutes = find("10 dakikaya geliyorum", "tr", { limit: 5, min: 0.2 });
  const ten = minutes.findIndex((h) => /\b10\b/.test(h.say.tr));
  const five = minutes.findIndex((h) => /\b5\b/.test(h.say.tr));
  assert.ok(ten !== -1 && (five === -1 || ten < five), minutes.map((h) => h.say.tr).join(" | "));
});

test("fill-in options are complete sentences in every kind of Albanian", () => {
  for (const say of list) for (const text of [say.tr, ...Object.values(say.sq)]) assert.ok(text && !text.includes("{slot}"), say.key);
  assert.ok(list.some((s) => s.option === 1));
});

test("fast enough to run on every key press", () => {
  const start = performance.now();
  for (let i = 0; i < 100; i++) find("kira ne kadar acaba", "tr", { typing: true });
  assert.ok((performance.now() - start) / 100 < 25);
});
