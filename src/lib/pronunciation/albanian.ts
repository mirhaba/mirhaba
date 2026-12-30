// How Albanian is pronounced: spelling → IPA, with stress, in the three kinds the site shows. For voices that don't know Albanian
// (ElevenLabs v4 has no Albanian, but reads IPA between slashes): scripts/generate-audio.ts and scripts/try-voice.ts.
//
// Sounds after Coretta, Riverin-Coutlée, Kapia & Nichols, "Northern Tosk Albanian", Journal of the International Phonetic
// Association 53(3), 2023 (doi 10.1017/S0025100322000044, CC BY 4.0) and Wikipedia's "Help:IPA/Albanian"; what is different in
// Kosovo after Wikipedia's "Gheg Albanian" and the dialect labels in Wiktionary. tests/pronunciation.test.ts compares the result
// with the pronunciations given there.
//
//  - q and gj are affricates (never plain k, g): [tɕ dʑ] in standard speech, in Kosovo the same as ç and xh [tʃ dʒ].
//  - ë at the end of a word is not heard; a voiced consonant before it makes the stressed vowel long: derë [deːɾ].
//  - n before k and g is [ŋ]; ll is dark [ɫ], l clear; r is a tap [ɾ], rr is rolled [r]; y is [y] (Turkish ü), j is [j] (Turkish y).
//  - Stress is not written in Albanian and can't be read off the spelling alone. It stays on the stem when endings are added.
//    The rules below cover regular words; STEMS lists the rest. An unknown word may still come out wrong: check it by ear.

export type Variety = "standard" | "gheg" | "prishtina";

const LETTERS: [string, string][] = [
  ["dh", "ð"], ["gj", "dʑ"], ["ll", "ɫ"], ["nj", "ɲ"], ["rr", "r"], ["sh", "ʃ"], ["th", "θ"], ["xh", "dʒ"], ["zh", "ʒ"],
  ["a", "a"], ["b", "b"], ["c", "ts"], ["ç", "tʃ"], ["d", "d"], ["e", "ɛ"], ["ë", "ə"], ["f", "f"], ["g", "ɡ"], ["h", "h"], ["i", "i"],
  ["j", "j"], ["k", "k"], ["l", "l"], ["m", "m"], ["n", "n"], ["o", "ɔ"], ["p", "p"], ["q", "tɕ"], ["r", "ɾ"], ["s", "s"], ["t", "t"],
  ["u", "u"], ["v", "v"], ["x", "dz"], ["y", "y"], ["z", "z"], ["w", "v"],
];
const SOUND = new Map(LETTERS);
const VOWEL = /^[aeëiouy]$/;
const isVowel = (letter: string | undefined) => !!letter && VOWEL.test(letter);
/** In Kosovo q = ç and gj = xh. */
const KOSOVO: Record<string, string> = { tɕ: "tʃ", dʑ: "dʒ" };
const VOICED = new Set(["b", "d", "dh", "g", "gj", "l", "ll", "m", "n", "nj", "r", "rr", "v", "x", "xh", "z", "zh", "j"]);

/** The word in letters of the alphabet: "shqip" → sh, q, i, p. */
function letters(word: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < word.length; i++) {
    const two = word.slice(i, i + 2);
    if (two.length === 2 && SOUND.has(two)) {
      out.push(two);
      i++;
    } else if (SOUND.has(word[i])) out.push(word[i]);
  }
  return out;
}

// ---------------------------------------------------------------- Stress

/** Endings that never take the stress from the stem. */
const ENDING =
  /^(?:|[aeëiou]|ja|je|jen|jes|jet|jën|jës|n|t|në|të|s|së|sh|ve|vet|ut|un|uni|in|it|ish|is|ën|ës|ët|et|at|ave|eve|ëve|ive|ash|esh|ësh|in[ëe]|inj|m|më|mi|ni|im|ëm|ëmë|nin|nit|nte|te|ta|tën|tës|tat|un[ëi]|os|on|or|ur|ura|urit?|r|ri|rit|rin|ra|rat|re|rën|rës|rave|l|li|lit|lin|la|lat|h|sha|she|shin|shit|shim|hen|hem|hesh|het|hemi|heni|em|emi|eni|en|esh|ej|eja|ohu|u|eje|n[ëi]n|jnë|jmë|j)$/;

/**
 * Stems whose stress the rules would get wrong, or not know: the stressed vowel has an accent (ë́ = ë + accent). A word gets this
 * stress when it is the stem or the stem with one of the endings above.
 */
const STEMS = `
  aí ajó atá ató atë́ atý atjé këtá këtó këtë́ këtú atú kështú ashtú asgjë́ asnjë́ ndonjë́ dikú diçká gjithçká gjithséj sidó sapó sepsé përsé përsërí
  edhé apó taní këndéj sivjét njëzét dyzét vërtét aló
  shtëpí njerí kufí fjalí kredí taksí urí alergjí bashkí baterí begatí energjí farmací fotografí kënaqësí kokëfortësí llogarí policí porosí
  rëndësí shalqí portokallí shqipërí shtetësí stuhí turqí turshí xhamí zotërí çmendurí pavarësí lirí partí mirësí dashurí bukurí qershí gjithësí historí
  tregó telefonó ndihmó dërgó shikó nxitó shqetësó punó mësó provó kërkó
  babá vëllá budallá kalá shaká qirá xhaxhá kinemá kafené xhezvé 
  ahmét avokát bankomát bakshísh hajdút jastë́k kujdés krevát kusúr mëkát mëngjés mirëmëngjés pëlqén pirún prizrén problém qytét rehát rubinét
  shëndét termín internét tualét bilét
  qúmësht çélës árr bárn lój príndër kikirík autobús fëmíj obórr líndj skúqur
  flútur páko pákoj párking éuro májtas djáthtas ánash fálas
  asnjí njizét zjarrmí kukú pushó kallxó qikjó qiký qatý pagú nálu ndálu úlu lójn bójau dërgú parkú tóruen rúej shkúemj
  éjan garancí gjeografí hápen kurséj kryeqytét lagështí liqén majmún megjithatë́ mrekullí qeverí qíell shkathtësí arrín ujít
  belésh rakí kabúll jabanxhí dyqanxhí qiraxhí myzhdé bilé marifét hilé zahmét
  avllí axhamí belá bereqét dynjá fukará hajrlí havá hyzmét ibrét komshí kësmét legén muhabét múnden múneni múndem myshterí pomfrít qerratá
  rahát sahát sakát shporét shtéker shrafcíger tepsí terzí ustá zanát çarshí çádërr shtruár
  díell míell dúar grúa përzíer mérren qúhen shíhemi mbájen mbúshen úlun lúanim lúan júaj túaj múaj mirupáfshim pýet pikëpýetj shkëlqýesh
`;

const ONES = ["zero", "një", "dy", "tre", "katër", "pesë", "gjashtë", "shtatë", "tetë", "nëntë", "dhjetë"];
const TENS = ["", "", "njëzet", "tridhjetë", "dyzet", "pesëdhjetë", "gjashtëdhjetë", "shtatëdhjetë", "tetëdhjetë", "nëntëdhjetë"];

/** 25 → "njëzet e pesë", 5000 → "pesë mijë". From 0 to 999 999. */
export function numberInWords(n: number): string {
  if (n <= 10) return ONES[n];
  if (n < 20) return `${ONES[n - 10]}mbëdhjetë`;
  const [size, name] = n < 100 ? [10, TENS[Math.floor(n / 10)]] : n < 1000 ? [100, `${ONES[Math.floor(n / 100)]}qind`] : [1000, `${numberInWords(Math.floor(n / 1000))} mijë`];
  return n % size ? `${name} e ${numberInWords(n % size)}` : name;
}

/** Digits as Albanian words, or v4 reads them in English: "5 euro" → "pesë euro", "10:00" → "dhjetë". Prices like 5,99 stay. */
const digitsToWords = (text: string) =>
  text
    .replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h: string, m: string) => numberInWords(+h) + (+m ? ` e ${numberInWords(+m)}` : ""))
    .replace(/(?<![\d.,])\d{1,6}(?![\d]|[.,]\d)/g, (n) => (n.length > 1 && n.startsWith("0") ? n : numberInWords(+n)));

/** Single letters (entrance B) by their Albanian name; "A" is right as it is. */
const LETTER_ALONE: Record<string, string> = { B: "Bë", C: "Tsë" };

/** Abbreviations: the names of the letters, said as one word (chosen by the owner). */
const LETTER_NAMES: Record<string, string> = { flm: "/fələˈmə/", sps: "/səpəˈsə/" };

/** The letters of the alphabet lessons, stored under their names ("bë"): right in phonetic spelling by itself (alphabet test, 2026-12-29). Vowels are
 *  long: a short /i/ came out as the English letter ("eye"). They need the Albanian sentence before them; "o" and "ë" are sent as text. */
const LETTER_SOUND: Record<string, string> = Object.fromEntries(
  "a:aː bë:bə cë:tsə çë:tʃə dë:də dhë:ðə e:ɛː fë:fə gë:ɡə gjë:dʑə hë:hə i:iː jë:jə kë:kə lë:lə llë:ɫə më:mə në:nə një:ɲə pë:pə që:tɕə rë:ɾə rrë:rə së:sə shë:ʃə të:tə thë:θə u:uː vë:və xë:dzə xhë:dʒə y:yː zë:zə zhë:ʒə".split(" ").map((x) => x.split(":")),
);
const letterSound = (text: string) => LETTER_SOUND[text.trim()];

type Stem = { text: string; at: number };
const ACCENT = "\u0301";
const stems: Stem[] = STEMS.split(/\s+/)
  .filter(Boolean)
  .map((marked) => {
    const d = marked.normalize("NFD").replace(/e\u0308/g, "ë").replace(/c\u0327/g, "ç");
    const at = d.indexOf(ACCENT) - 1;
    return { text: d.replace(ACCENT, ""), at };
  })
  .sort((a, b) => b.text.length - a.text.length);

/** Endings that carry the stress themselves, and where: punój, punúar, shkóva, mësúes, përdóret… */
const STRESSED_ENDINGS: [RegExp, number][] = [
  [/(?:oj|on|ojmë|oni|ojnë|ova|ove|oi|osh|ojë|oja|oje|onte|onim|onit|onin|ofsh|oftë|ofshi|ofshin|ohem|ohesh|ohet|ohemi|oheni|ohen|ohej)$/, 0],
  [/(?:uart|uar|uara|uam|uat|uan|uaj|uajmë|uani|uajnë|ues|uese|uesi|uesin|uesit|uesja|uesen|uesit)$/, 0],
  [/(?:uem|ueme|ue|uej|uen|uet|uejtë|uert)$/, 0], // Gheg: shkúe, pagúe, i lëndúem
  [/(?:yer|yen|yet|ye|oe)$/, 0], // krýe, dýer, vóe
  [/(?:im|imi|imin|imit|ime|imet|imeve)$/, 0],
  [/(?:tar|tari|tarë|tare|tarin|tarit|tor|tori|torë|tore|torja|torin|torit|tarja)$/, 1],
  [/(?:isht|ist|isti|iste|istë|or|ore|ar|are|ier|iere|al|ale|iv|ive|ant|ent|ion|ioni|ionin|ionit)$/, 0],
  [/(?:ia|inë|isë|ie|ive)$/, 0],
];

/** Which vowel of the word (position in its letters) is stressed. */
function stressed(word: string, all: string[]): number {
  const nuclei = all.flatMap((l, i) => (isVowel(l) ? [i] : []));
  if (nuclei.length <= 1) return nuclei[0] ?? -1;
  /** Position in the spelling → position in the letters. */
  const letterAt = (at: number) => {
    let seen = 0;
    for (let i = 0; i < all.length; i++) {
      if (at < seen + all[i].length) return i;
      seen += all[i].length;
    }
    return all.length - 1;
  };
  const stem = stems.find((s) => word.startsWith(s.text) && ENDING.test(word.slice(s.text.length)));
  if (stem) return letterAt(stem.at);
  for (const [ending, offset] of STRESSED_ENDINGS) {
    const at = word.search(ending);
    // -ua- carries the stress even in short words (rúaj, shkúam); the others only after another syllable (not "lója", "jónë").
    if (at > 0 && ("uyo".includes(word[at]) && /[aeëiouy]/.test(word[at + 1] ?? "") || /[aeëiouy]/.test(word.slice(0, at + offset)))) return letterAt(at + offset);
  }
  // Verbs as they are said in Prishtina: me punú, me vazhdú. (Nouns in -u end in -ku, -gu, -hu: shóku.)
  if (/[^aeëiouykghq]u$/.test(word)) return nuclei[nuclei.length - 1];
  const last = nuclei[nuclei.length - 1];
  const before = nuclei[nuclei.length - 2];
  const open = last === all.length - 1;
  // Open last syllable: an ending, or a weak vowel. Closed: only the weak endings leave the stress further left.
  if (open || /(?:ë[a-zç]{1,2}|ur|ull|in|it|un|ut|at|et|en|em|esh|es|ej|ish)$/.test(word)) return before;
  return last;
}

/** Clusters a syllable can start with, for the place of the stress mark: "pɾiˈʃtin", "komˈpjuteɾ". */
const ONSET = /^(?:s|sh|z|zh)?(?:[pbtdkgfvhmqcç]|th|dh|gj|xh)?(?:r|l|j|ll)?$/;

// ---------------------------------------------------------------- Words

/** Spoken otherwise than written, by variety. */
const SAID: Partial<Record<Variety, Record<string, string>>> = {
  gheg: { asht: "aːʃt" },
  prishtina: { "osht'": "ɔːʃt", osht: "ɔːʃt", "o'": "ɔː", bon: "bɔːn" },
};

const clean = (raw: string) => raw.toLocaleLowerCase("sq").replace(/’/g, "'").normalize("NFC");

/** Letters and stressed vowel. The short words glued to the front don't count for the stress: n'qytét, t'lútna, m'pëlqén. */
function analyse(word: string): { all: string[]; at: number } {
  const [, front = "", rest = word] = /^((?:[a-zç]{1,2}')+)(.*[aeëiouy].*)$/.exec(word) ?? [];
  const head = letters(front.replace(/'/g, ""));
  const tail = letters(rest.replace(/'/g, ""));
  const at = stressed(rest.replace(/'/g, ""), tail);
  return { all: [...head, ...tail], at: at < 0 ? at : at + head.length };
}

/** One word, without slashes: "shqip" → "ʃtɕip", "punoj" → "puˈnɔj". */
export function wordIpa(raw: string, variety: Variety = "standard"): string {
  const word = clean(raw);
  const said = SAID[variety]?.[word];
  if (said) return said;
  const { all, at } = analyse(word);
  const nuclei = all.filter(isVowel).length;
  let sounds = all.map((l) => SOUND.get(l)!);

  for (let i = 0; i < all.length - 1; i++) if (all[i] === "n" && (all[i + 1] === "k" || all[i + 1] === "g")) sounds[i] = "ŋ";
  if (variety !== "standard") sounds = sounds.map((s) => KOSOVO[s] ?? s);

  // The silent ë at the end (not in "një", "zë", "gjë", where it is the only vowel, or where it is stressed).
  const end = all.length - 1;
  // Heard after a vowel and j: mijë, fëmijë.
  if (all[end] === "ë" && nuclei > 1 && at !== end && !(all[end - 1] === "j" && isVowel(all[end - 2]))) {
    sounds[end] = "";
    if (at === end - 2 && VOICED.has(all[end - 1]) && at >= 0) sounds[at] += "ː";
  } else if (variety === "prishtina" && at === end && /(?:u|a|o)$/.test(all[end]) && nuclei > 1) sounds[end] += "ː"; // me punu, me pagu

  if (nuclei > 1 && at >= 0) {
    let start = at;
    while (start > 0 && !isVowel(all[start - 1]) && (start === at || ONSET.test(all.slice(start - 1, at).join("")))) start--;
    // Never leave the whole cluster to the next syllable when only a part can start one.
    sounds[start] = `ˈ${sounds[start]}`;
  }
  return sounds.join("");
}

/** The word with its stressed vowel in capitals ("shtëpi" → "shtëpI"): to read a list over. */
export function markStress(raw: string): string {
  const { all, at } = analyse(clean(raw));
  return all.map((l, i) => (i === at ? l.toLocaleUpperCase("sq") : l)).join("");
}

// ---------------------------------------------------------------- Sentences for a voice

/**
 * How much of a sentence is spelled out for the voice. "light": only what v4 says wrong by itself, as IPA. "letters": the same words,
 * but with letters it does read right (qitu → çitu). "hard": every word with a difficult letter. "words": all. "phrase": all, in one piece.
 * The owner listened on 2026-12-28: "words" and "phrase" were never right, "letters" was best in every sentence.
 */
export type IpaMode = "light" | "letters" | "hard" | "words" | "phrase";

/** Not Albanian words: read by the voice as they are. */
const AS_WRITTEN = /^(?:wi|fi|sim|pin|sms|tv|usb|euro)$/i;

/**
 * Letters that sound otherwise in most languages a voice may guess: q, x, c, ç, j, y, ë, and the pairs dh, gj, nj, th, xh, zh, ll.
 * The corrected ElevenLabs recordings (scripts/audio-edited.json) all contain one of them: "jam", "jo", "majtas", "qysh", "muj".
 */
export const isHard = (word: string) => /[qxcçjyë]|dh|th|zh|ll/i.test(word);

/** What v4 gets wrong by itself: q (said as k), c and x, j at the start (jam, jo), muj, maj-, buj-, gj at the start, and "bon" (French). */
const WRONG_BY_ITSELF = /q|c|x(?!h)|^j|^gj|^(?:m[au]j|buj|ejv)|^yll|^pako|^termin|^(?:vit|vonu|bon|nalu|erë|ujk|hamë|shoku|luanim|skijim|shkrim|telefono|parking|hekuros|trokas)$|gj$/i;
/** Has one of those letters, but was right as plain text (listening rounds 1 to 3). */
const RIGHT_BY_ITSELF = /^(?:je|ju|jeni|sheqer|gjith.*)$/i;
export const needsHelp = (word: string) => WRONG_BY_ITSELF.test(word) && !RIGHT_BY_ITSELF.test(word);

/** Only right in IPA, also in "letters": "bon" sounded French, "nalu" had an English l, "hamë" got a heavy ë,
 *  "shoku" lost its u ("shoku im" became "shoku jem") and "luanim" became "luanem". */
const ONLY_IPA = /^(?:maje?|vit|bon|nalu|erë|ujk|hamë|shoku|luanim|skijim|parking)$/i;
/** v4 reads "djarpër" and sometimes "tre e djysmë" as d + j: every word with gj at the start is spelled in IPA, with a soft l (gjel). */
const GJ_FIRST = /^gj(?!ith|uh)/i;
/** For the voice only: not how the word is written in IPA, but what makes v4 say it right (soft l). */
const FOR_THE_VOICE: Record<string, string> = { vit: "viːt", luanim: "ˈluanim", skijim: "skiˈjiːm", parking: "paɾˈkiːŋɡ", nalu: "ˈnalʲu" };

/** The same sounds in letters v4 reads right: ç as in "çaj", ts for c, dz for x, dj as in "djathtas", y as in Turkish; ú where a short word in -u is stressed (qitú). */
const respell = (word: string) =>
  word
    .replace(/^(p)a(?=ko)/i, "$1á").replace(/^vonu$/i, (w) => `${w.slice(0, -1)}ú`) // the o was wrong without the stress
    .replace(/^(qyt)e(?=t)/i, "$1é") // the e was too weak
    .replace(/^(term)i(?=n)/i, "$1í") // termín, not términ
    .replace(/^(q)ira$/i, "$1erá") // the owner says "qera", with the stress at the end
    .replace(/^(telefon)o$/i, "$1ó") // telefonó
    .replace(/^(hekur)o(?=s$)/i, "$1ó").replace(/^(trok)a(?=s$)/i, "$1á")
    .replace(/gj$/i, "đ").replace(/^(ka)llx(?=o)/i, "$1llëdz") // kallxo: only so the ll is the dark one of "mall"
    .replace(/^(shkr)i(?=m$)/i, "$1í") // the i sounded like an e
    .replace(/^gj(?=uh)/, "đ").replace(/^Gj(?=uh)/, "Đ") // gjuha: measured nearest to the gj the owner approved (gjumë, gjyshe)
    .replace(/^yll/, "üll").replace(/^Yll/, "Üll") // "yll" came out with a single l
    .replace(/(?<=[qcx].*)u$/i, "ú")
    // At the start and in muj, maj-, buj-, ejv-; at the end of a word j is right as it is (çaj, pastaj).
    .replace(/^j|(?<=^(?:m[au]|bu|e))j/gi, (j) => (j === "J" ? "Y" : "y"))
    .replace(/gj/g, "dj").replace(/Gj/g, "Dj")
    .replace(/c/g, "ts").replace(/C/g, "Ts")
    .replace(/x(?!h)/g, "dz").replace(/X(?!h)/g, "Dz")
    .replace(/q/g, "ç").replace(/Q/g, "Ç");

/** A word of two or more syllables with the stress on its last letter, an i: bukurí, fjalí, qershí. */
const endsStressed = (word: string) => /[^aeëiouy]i$/i.test(word) && !/[^\p{L}]/u.test(word) && /I$/.test(markStress(word)) && /[aeëiouy].*[^aeëiouy]i$/i.test(word);

/** "para": money is pará (after a verb, or before "në dorë"), "before" is pára (para derës). */
const MONEY = /^\s*(?:$|[.,!?;:…]|(?:në|n')\s*dorë|të vogla|për)/iu;

/**
 * An Albanian sentence with its words in IPA between slashes, as ElevenLabs v4 reads them:
 * "Si je?" → "/si/ /jɛ/?". Numbers, punctuation and foreign words stay.
 */
export function toSpokenIpa(text: string, { variety = "standard", mode = "words" }: { variety?: Variety; mode?: IpaMode } = {}): string {
  const written = text.normalize("NFC").replace(/’/g, "'");
  // "Diçka u prish: uji.": read on without a pause. "me kartelë a kesh?": a short pause before the second choice.
  const normal = mode === "letters" ? digitsToWords(written).replace(/\bPIN-in\b/g, "pinin").replace(/(?<=\p{L}): (?=\p{L})/gu, " ").replace(/(?<=\p{L}) a (?=\p{L}+\?$)/u, ", a ") : written;
  // Apostrophes belong to the word: "n'qytet", "osht'", "Ç'kemi".
  const pieces = normal.split(/([\p{L}]+(?:'[\p{L}]*)*)/u);
  const short = isShort(normal);
  if (mode === "letters" && /^[oë]$/.test(normal.trim())) return `${normal.trim()}.`;
  if (mode === "letters" && letterSound(normal)) return `/${letterSound(normal)}/`;
  if (mode === "letters" && /^tung$/i.test(normal.trim())) return "Tung!"; // without "!" it sounded like "Tëng"
  // "Stop here" to a driver: with a full stop v4 says it too softly.
  if (mode === "letters" && /^nalu /i.test(normal)) pieces[pieces.length - 1] = pieces[pieces.length - 1].replace(/\.$/, "!");
  const spoken = pieces.map((piece, i) => {
    if (i % 2 === 0) return { ipa: false, text: piece };
    if (mode === "letters" && LETTER_ALONE[piece]) return { ipa: false, text: LETTER_ALONE[piece] };
    if (mode === "letters" && /^\s*ai[.!?]?\s*$/i.test(normal)) return { ipa: false, text: `${piece[0]}í` }; // alone it came out as two letters
    if (mode === "letters" && i === 1 && /^le kusurin/i.test(normal)) return { ipa: true, text: "lɛ" }; // took three times too long
    if (AS_WRITTEN.test(piece) || /^\p{Lu}{1,3}$/u.test(piece)) return { ipa: false, text: piece };
    if (LETTER_NAMES[piece.toLowerCase()]) return { ipa: false, text: LETTER_NAMES[piece.toLowerCase()] };
    if (mode === "letters" && /^osht'$/i.test(piece)) return { ipa: false, text: piece.slice(0, -1) }; // the apostrophe made a long pause
    // "durt'", "lir'": the apostrophe at the end is not heard, but made a pause.
    if (mode === "letters" && /^\p{L}{3,}'$/u.test(piece)) piece = piece.slice(0, -1);
    // "Sjena" is s' + jena, not one sound as in "sjell".
    if (mode === "letters" && /^sj(?:ena|emi|am|om|anë|on)$/i.test(piece)) return { ipa: false, text: `${piece[0]}'${piece.slice(1)}` };
    if (mode === "letters" && piece.toLowerCase() === "para" && i > 1 && MONEY.test(pieces.slice(i + 1).join(""))) return { ipa: false, text: "parah" }; // both a open, chosen by the owner
    if (mode === "hard" && !isHard(piece)) return { ipa: false, text: piece };
    // "një mijë" lost its last ë; alone or in a sentence the word is right as it is.
    if (mode === "letters" && short && i > 1 && /^mijë$/i.test(piece)) return { ipa: false, text: `${piece}ë` };
    if (mode === "letters" && /^fjali$/i.test(piece) && !short) return { ipa: false, text: `${piece.slice(0, -1)}íí` }; // in a sentence one í was not enough
    if (mode === "letters" && endsStressed(piece) && !GJ_FIRST.test(piece) && !ONLY_IPA.test(piece)) piece = `${piece.slice(0, -1)}í`; // bukurí, Turqí: otherwise the stress slips
    if ((mode === "light" || mode === "letters") && !needsHelp(piece)) return { ipa: false, text: piece };
    if (mode === "letters" && GJ_FIRST.test(piece)) return { ipa: true, text: wordIpa(piece).replace(/l/g, "lʲ") };
    if (mode === "letters" && !ONLY_IPA.test(piece)) return { ipa: false, text: respell(piece) };
    const money = piece.toLowerCase() === "para" && i > 1 && MONEY.test(pieces.slice(i + 1).join(""));
    const forTheVoice = mode === "letters" ? FOR_THE_VOICE[piece.toLowerCase()] : undefined;
    if (forTheVoice) return { ipa: true, text: forTheVoice };
    return { ipa: true, text: money ? "paˈɾa" : wordIpa(piece, /^gjuh/i.test(piece) ? "standard" : variety) };
  });
  if (mode !== "phrase") return spoken.map((p) => (p.ipa ? `/${p.text}/` : p.text)).join("");
  // Words that follow each other share one pair of slashes, so the voice keeps the melody of the sentence.
  return spoken
    .map((p) => (p.ipa ? `/${p.text}/` : p.text))
    .join("")
    .replace(/\/ \//g, " ");
}

/**
 * Said silently before a text (ElevenLabs `previous_text`: not heard, not billed). Without a sentence around it v4 can't tell which
 * language a word is, and says "flutur" in French and "gur" in English. With it, 16 of 20 such words were right (owner, 2026-12-29).
 */
export const ALBANIAN_BEFORE = "Përshëndetje! Sot mësojmë shqip. Fjala e parë në gjuhën shqipe është:";
/** "re" (cloud) had a rolled rr after that sentence, but not after this one. "Luanim" was only right after a sentence with the same word. */
const BEFORE: Record<string, string> = { re: "Shiko qiellin! Atje lart është një", "kqyr qitu!": "Hajde çitú.", "luanim çdo ditë.": "Kur ishim fëmijë, luanim në rrugë me shokët." };

/** The sentence to send before this Albanian text. */
export const sentenceBefore = (text: string) =>
  BEFORE[text.trim().toLowerCase()] ??
  // Every text, however long: each limit (2, 4, 5 words) left out sentences that were wrong without it and right with it.
  // Only "Nalu qitu, t'lutna!" was chosen without it.
  // A consonant by itself ("bë") needs none, a vowel does.
  (/^nalu /i.test(text) || (letterSound(text) && text.trim().length > 1) ? undefined : ALBANIAN_BEFORE);

/** One or two words ("lule", "jam / kam"): too short to be recognised as Albanian. */
export const isShort = (text: string) => countWords(text) <= 2;
const countWords = (text: string) => (text.match(/\p{L}+(?:'\p{L}*)*/gu) ?? []).length;
