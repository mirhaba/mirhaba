// A listening test for the Albanian voice: the same sentences as written and with phonetic spelling, side by side on one page.
// Nothing here goes on the site. A native speaker listens and says which way is best; then set ELEVENLABS_IPA for audio:generate.
//
//   npm run audio:try                                 (the sentences of the fifth round, below)
//   npm run audio:try -- "Qysh je?" "Jam te dera."    (your own)
//   npm run audio:try -- --variety=prishtina "Qysh je?"   (standard, gheg or prishtina; default standard)
//   npm run audio:try -- --dry                        (shows the phonetic spelling, calls nothing, costs nothing)
//
// Needs ELEVENLABS_API_KEY (and ELEVENLABS_VOICE for another voice than "Sarah"). It uses characters of the ElevenLabs plan: two to
// four recordings per sentence. The result is in audio-try/round-5/index.html (not committed).
//
// First round (2026-12-28): plain text was right for "Mirëdita, si jeni?", "Dua një çaj…", "Shtëpia ime…" and "Kam me ardhë…"; IPA for the
// difficult words only was right for "Jam te dera.", "Gjuha shqipe…" and "Qysh je?". IPA for every word was never right.
// Second round: letters v4 reads right (qitu → çitu, jam → yam) were best everywhere, except for gj; "bon" needs IPA.
// Third round: gj is right as it is in "gjithë", as IPA in "gjuha", as dj in "gjysmë". Fourth round: "!" was the best
// tone for a command, but the accent is wrong (dark L, a too Slavic). Fifth round: accent.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { toSpokenIpa, type IpaMode, type Variety } from "../src/lib/pronunciation/albanian.ts";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const chosen = args.find((a) => a.startsWith("--variety="))?.slice(10) ?? "standard";
if (!["standard", "gheg", "prishtina"].includes(chosen)) fail("--variety is standard, gheg or prishtina.");
const own = args.filter((a) => !a.startsWith("--"));

type Try = { text: string; variety: Variety; send?: string[] };
/** `send`: the ways to write it that are compared. Without it: "light" and "letters". */
const sentences: Try[] = own.length
  ? own.map((text) => ({ text, variety: chosen as Variety }))
  : [
      {
        text: "Nalu qitu, t'lutna.",
        variety: "prishtina",
        send: ["[strong Albanian accent] Nalu çitú, t'lutna!", "[strong Italian accent] Nalu çitú, t'lutna!", "/ˈnalʲu/ çitú, t'lutna!", "Naalu çitú, t'lutna!"],
      },
      { text: "A munesh me m'qu n'qit adresë?", variety: "prishtina", send: ["[strong Albanian accent] A munesh me m'çú n'çit adresë?", "A munesh me m'çú n'çit adresë?"] },
    ];
const tries = sentences.map((s) => ({ ...s, sent: s.send ?? [...new Set((["light", "letters"] as IpaMode[]).map((mode) => toSpokenIpa(s.text, { variety: s.variety, mode })))] }));

for (const [i, s] of tries.entries()) {
  console.log(`\n${i + 1}. ${s.text}  (${s.variety})`);
  for (const [k, sent] of s.sent.entries()) console.log(`  ${"ABCDEF"[k]}  ${sent}`);
}
console.log(`\nCharacters: ${tries.flatMap((s) => s.sent).join("").length}`);
if (dry) process.exit(0);

const key = (process.env.ELEVENLABS_API_KEY ?? "").trim();
if (!key) fail("Missing ELEVENLABS_API_KEY (in .env.local). With --dry you see the texts without it.");
const voice = (process.env.ELEVENLABS_VOICE ?? "").trim() || "EXAVITQu4vr4xnSDxMaL";
const OUT = join(process.cwd(), "audio-try", own.length ? "own" : "round-5");
mkdirSync(OUT, { recursive: true });

const html = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let rows = "";
let billed = 0;
for (const [i, s] of tries.entries()) {
  let cells = "";
  for (const [k, sent] of s.sent.entries()) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ text: sent, model_id: "eleven_v4", seed: 7 }),
    });
    if (!res.ok) fail(`ElevenLabs answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    billed += Number(res.headers.get("character-cost") ?? 0);
    const file = `${i + 1}${"ABCDEF"[k]}.mp3`;
    writeFileSync(join(OUT, file), Buffer.from(await res.arrayBuffer()));
    cells += `<td><b>${i + 1}${"ABCDEF"[k]}</b><br><audio controls preload="none" src="${file}"></audio><br><small>${html(sent)}</small></td>`;
    console.log(`  ${file}`);
  }
  rows += `<tr><th>${i + 1}. ${html(s.text)}<br><small>${s.variety}</small></th>${cells}</tr>`;
}
writeFileSync(
  join(OUT, "index.html"),
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Albanian voice test</title><style>body{font:16px system-ui;margin:24px}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:10px;text-align:left;vertical-align:top}audio{width:220px}small{color:#666}</style><h1>Which one sounds right?</h1><p>Write down the best one of every row, for example "1A, 2B". If none is right: which word is wrong?</p><table>${rows}</table></html>`,
);
console.log(`\nCredits used: ${billed || "unknown"}. Open ${join("audio-try", own.length ? "own" : "round-5", "index.html")} and listen.`);

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
