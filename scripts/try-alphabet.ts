// A listening test for the 36 letters of the Albanian alphabet, with the example words of the alphabet lessons. Nothing here goes on the site.
//
//   npm run audio:alphabet              (about 550 characters of the ElevenLabs plan; recordings that exist are not made again)
//   npm run audio:alphabet -- --dry     (shows what the voice would read, costs nothing)
//
// Three recordings per letter: 1 the letter by itself ("bë"), 2 the example word as audio:generate sends it, 3 the same word in phonetic
// spelling. The page audio-try/alphabet/index.html (not committed) has buttons for the answers and writes them into one text to copy.
// Needs ELEVENLABS_API_KEY; ELEVENLABS_VOICE tests another voice than "Sarah" (it gets its own folder).

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tracks } from "../src/content/lessons.ts";
import { sentenceBefore, toSpokenIpa, wordIpa } from "../src/lib/pronunciation/albanian.ts";

const LETTERS = "a b c ç d dh e ë f g gj h i j k l ll m n nj o p q r rr s sh t th u v x xh y z zh".split(" ");
const SARAH = "EXAVITQu4vr4xnSDxMaL";

const words = tracks
  .flatMap((t) => t.units)
  .flatMap((u) => u.lessons)
  .filter((l) => /^sq-letters-\d$/.test(l.slug))
  .flatMap((l) => l.items);

const rows = LETTERS.map((letter) => {
  // The note of the example word names its letter: "Shkronja: Gj gj".
  const item = words.find((w) => w.note?.sq.split(" ").at(-1) === letter);
  if (!item) fail(`No example word for "${letter}" in the alphabet lessons.`);
  const vowel = "aeëiouy".includes(letter);
  return {
    letter,
    word: item.sq,
    meaning: item.tr,
    send: [`/${wordIpa(vowel ? letter : `${letter}ë`)}/`, toSpokenIpa(item.sq, { mode: "letters" }), `/${wordIpa(item.sq)}/`],
  };
});

for (const r of rows) console.log(`${r.letter.padEnd(3)} ${r.word.padEnd(12)} ${r.send.join("   ")}`);
console.log(`\nCharacters: ${rows.flatMap((r) => r.send).join("").length}`);
if (process.argv.includes("--dry")) process.exit(0);

const key = (process.env.ELEVENLABS_API_KEY ?? "").trim();
if (!key) fail("Missing ELEVENLABS_API_KEY (in .env.local). With --dry you see the texts without it.");
const voice = (process.env.ELEVENLABS_VOICE ?? "").trim() || SARAH;
const OUT = join(process.cwd(), "audio-try", voice === SARAH ? "alphabet" : `alphabet-${voice}`);
mkdirSync(OUT, { recursive: true });

const fileOf = (row: number, column: number) => `${String(row + 1).padStart(2, "0")}-${column + 1}.mp3`;
const jobs = rows.flatMap((r, i) => r.send.map((text, k) => ({ text, before: k === 1 ? { previous_text: sentenceBefore(r.word) } : {}, file: join(OUT, fileOf(i, k)) }))).filter((job) => !existsSync(job.file));
let billed = 0;
let made = 0;
let problem = "";

// Two at a time: the smaller ElevenLabs plans allow only a few requests at once.
await Promise.all(
  [1, 2].map(async () => {
    for (let job = jobs.shift(); job && !problem; job = jobs.shift()) {
      for (let attempt = 1; ; attempt++) {
        const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
          method: "POST",
          headers: { "xi-api-key": key, "Content-Type": "application/json" },
          body: JSON.stringify({ text: job.text, model_id: "eleven_v4", seed: 7, ...job.before }),
        });
        if (res.ok) {
          billed += Number(res.headers.get("character-cost") ?? 0);
          writeFileSync(job.file, Buffer.from(await res.arrayBuffer()));
          made++;
          break;
        }
        const answer = (await res.text()).slice(0, 300);
        if ((res.status === 429 || res.status >= 500) && attempt < 5 && !answer.includes("quota_exceeded")) {
          await new Promise((resolve) => setTimeout(resolve, 3000 * attempt));
          continue;
        }
        problem = `ElevenLabs answered ${res.status}: ${answer}`;
        break;
      }
    }
  }),
);

const html = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const name = (letter: string) => `${letter[0].toLocaleUpperCase("sq")}${letter.slice(1)} ${letter}`;
const cell = (row: number, column: number, text: string) =>
  existsSync(join(OUT, fileOf(row, column))) ? `<audio controls preload="none" src="${fileOf(row, column)}"></audio><small>${html(text)}</small>` : "<small>not made yet</small>";
const choice = (row: number, group: string, options: [string, string][]) =>
  `<div class="pick">${options.map(([value, label]) => `<label><input type="radio" name="${group}${row}" value="${value}"> ${label}</label>`).join("")}</div>`;

const body = rows
  .map(
    (r, i) => `<tr data-letter="${html(r.letter)}"><th>${html(name(r.letter))}</th>
<td>${cell(i, 0, r.send[0])}${choice(i, "l", [["right", "right"], ["wrong", "wrong"]])}</td>
<td><b>${html(r.word)}</b> <small>(${html(r.meaning)})</small><div class="two"><div>2 ${cell(i, 1, r.send[1])}</div><div>3 ${cell(i, 2, r.send[2])}</div></div>
${choice(i, "w", [["2", "2 is best"], ["3", "3 is best"], ["both", "both right"], ["none", "none right"]])}</td>
<td><input type="text" name="n${i}" placeholder="What is wrong?" aria-label="What is wrong with ${html(r.letter)}?"></td></tr>`,
  )
  .join("\n");

writeFileSync(
  join(OUT, "index.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Albanian alphabet test</title><style>
body{font:16px system-ui;margin:24px auto;max-width:1100px;padding:0 16px 260px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:10px;text-align:left;vertical-align:top}
th{font-size:24px;white-space:nowrap}audio{width:210px;height:36px;display:block;margin:4px 0}small{color:#555}.two{display:flex;gap:16px;flex-wrap:wrap;margin-top:6px}.pick{margin-top:8px;display:flex;gap:12px;flex-wrap:wrap}
label{cursor:pointer}input[type=text]{width:100%;box-sizing:border-box;padding:8px;font:inherit}
footer{position:fixed;inset:auto 0 0 0;background:#fff;border-top:2px solid #999;padding:12px 24px}textarea{width:100%;box-sizing:border-box;height:90px;font:14px monospace}button{font:inherit;padding:8px 16px;margin-top:6px}
</style></head><body><h1>Are the letters right?</h1>
<p>Listen and choose. Your answers appear at the bottom: when you are done, press "Copy" and paste them to Claude. They stay here if you close the page.</p>
<table><thead><tr><th>Letter</th><th>1 The letter alone</th><th>Example word</th><th>Note</th></tr></thead><tbody>
${body}
</tbody></table>
<footer><b id="count"></b><textarea id="out" readonly aria-label="Your answers"></textarea><button id="copy">Copy</button></footer>
<script>
const KEY="alphabet-test-${voice}";let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||"{}")}catch{}
for(const el of document.querySelectorAll("input"))if(el.type==="radio")el.checked=saved[el.name]===el.value;else el.value=saved[el.name]||"";
function update(){const s={},lines=[];let done=0;
document.querySelectorAll("tbody tr").forEach((tr,i)=>{const v=n=>tr.querySelector('input[name="'+n+i+'"]:checked')?.value||"";const l=v("l"),w=v("w"),n=tr.querySelector("input[type=text]").value.trim();
if(l)s["l"+i]=l;if(w)s["w"+i]=w;if(n)s["n"+i]=n;if(l&&w)done++;if(l||w||n)lines.push(tr.dataset.letter+": letter "+(l||"?")+", word "+(w||"?")+(n?", note: "+n:""))});
try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}
document.getElementById("count").textContent=done+" of ${rows.length} letters answered";document.getElementById("out").value=lines.join("\\n")}
document.addEventListener("input",update);update();
document.addEventListener("play",e=>{for(const a of document.querySelectorAll("audio"))if(a!==e.target)a.pause()},true);
document.getElementById("copy").onclick=async e=>{const o=document.getElementById("out");o.select();try{await navigator.clipboard.writeText(o.value)}catch{document.execCommand("copy")}e.target.textContent="Copied"};
</script></body></html>`,
);
console.log(`\n${made} recordings made, ${jobs.length} left. Credits used: ${billed}. Open ${join(OUT, "index.html")}`);
if (problem) fail(problem);

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
