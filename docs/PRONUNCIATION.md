# How Albanian is pronounced

What the voice (ElevenLabs) and anyone writing lessons needs to know. The rules are built into `src/lib/pronunciation/albanian.ts`;
`tests/pronunciation.test.ts` compares them with about 90 published pronunciations.

## Letters

| Letter | Sound (IPA) | For a Turkish speaker | Example |
| --- | --- | --- | --- |
| a, i, u | a, i, u | the same | mal [mal] |
| e | ɛ | open e | derë [ˈdɛːɾ] |
| ë | ə | short ı; at the end of a word silent | nënë [nəːn] |
| o | ɔ | open o | sot [sɔt] |
| y | y | ü | yll [yɫ] |
| c | ts | ts | mace [ˈmatsɛ] |
| ç | tʃ | ç | çaj [tʃaj] |
| q | tɕ, in Kosovo tʃ | soft ç, in Kosovo like ç | qen [tɕɛn], Kosovo [tʃɛn] |
| gj | dʑ, in Kosovo dʒ | soft c, in Kosovo like c | gjak [dʑak], Kosovo [dʒak] |
| x | dz | dz | xixa [ˈdzidza] |
| xh | dʒ | c | xhami [dʒaˈmi] |
| dh | ð | English "this" | dhe [ðɛ] |
| th | θ | English "think" | thikë [θik] |
| j | j | y | jam [jam] |
| nj | ɲ | ny | një [ɲə] |
| l / ll | l / ɫ | thin l / thick l ("bal") | mal [mal] / mall [maɫ] |
| r / rr | ɾ / r | light r / rolled r | re [ɾɛ] / rrugë [ruːɡ] |
| sh, zh | ʃ, ʒ | ş, j | shi [ʃi], zhabë [ʒaːb] |
| n before k, g | ŋ | as in "banka" | banka [ˈbaŋka] |

## ë

- Stressed, or the only vowel of the word, it is heard: një, është, këmbë.
- At the end of a longer word it is silent: Prishtinë [pɾiˈʃtiːn], bukë [buk]. Before it, a voiced consonant makes the vowel long (derë, rrugë, Kosovë).
- Inside a word it is short and may disappear in fast speech: shtëpi, in Kosovo shpi.

## Stress

One syllable of the word is longer and stronger. It is not written, and it stays on the stem when endings are added: shtëpí, shtëpía, shtëpísë.

- Last syllable of the stem in most words: qytét, telefón, njerí, punój, kështú, taní.
- Words in -ë and -e: the syllable before: shkóllë, máce, dritáre.
- Never on weak endings: -ër, -ur, -ull, -shëm: líbër, búkur, shémbull, i sjéllshëm.
- To learn by heart: flútura, qúmësht, çélës, príndër, páko.

## Kosovo

- q sounds like ç and gj like xh (Gheg in Kosovo); r and rr are often not told apart in Prishtina.
- Prishtina: jom, kom, osht' [ɔːʃt]; verbs end in a long stressed u: me punú, me pagú, me shku.
- Gheg: asht [aːʃt]; verbs end in -ue with the stress on u: me punúe, me pagúe.
- Not in the rules: the nasal vowels of Gheg (nânë, âsht). They vary from place to place and the published descriptions don't agree.

## Why ElevenLabs needs this

Eleven v4 has no Albanian, so it guesses another language. 39 of the 45 recordings that had to be corrected by hand contain j, q, xh or y ("jam", "jo",
"majtas", "qysh"). With the phonetic spelling it no longer has to guess.

First listening round (28 December 2026, a native speaker from Prishtina, eight sentences): plain text was best for five, phonetic spelling of the
difficult words only for three, phonetic spelling of every word for none. So only the words v4 says wrong by itself get help (`light` or `letters`).
Second round: writing those words with letters v4 already reads right was best (`letters`: qitu → çitu, jam → yam, majtas → maytas); only "bon" needs
phonetic spelling. Third round: gj is right as
written in "gjithë", as /dʑ/ in "gjuha", and as dj in other words (gjysmë → djysmë); a stressed -u after q gets an accent (qitu → çitú). Fourth and fifth round: a command
gets an exclamation mark ("Nalu qitu, t'lutna!"), "nalu" needs a soft l, and telling v4 to use an Albanian accent did not help. A slight accent stays: "Sarah"
never learned Albanian. Phrases that matter most are best recorded by a native speaker (Admin → Quick Talk).

Lessons (30 December 2026, 534 texts, 17 wrong): every word with gj at the start is spelled in IPA, except "gjithë" (as written) and "gjuha" (đuha: measured
nearest to the approved gjumë and gjyshe). A stressed -i at the end gets an accent (bukurí, Turqí). "shoku" was read letter by letter, and "shóku"
still had no u: it is sent in IPA, like "luanim". A short text that takes twice as long as others of its length is a sign of this. "ai" alone is sent as "aí", "hamë" without its last ë.

Third part (30 December 2026, 408 texts, 20 notes): "parking" and "maje" are sent in IPA, "hekuros" and "trokas" with an accent, "kallxo" as "kallëdzo" (dark ll),
"borgj" as "borđ", and an apostrophe at the end of a word is left out. "Kqyr qitu!" was right after "Hajde qitu.", "Nalu qitu." with seed 21. Before making
voices for lessons, compare them with the live Quick Talk: the owner corrects sentences there.

Single words (29 December 2026): without a sentence v4 can't tell the language and says "flutur" in French or "gur" in English. So every text is
sent with an Albanian sentence as `previous_text` (not heard, not billed; `ALBANIAN_BEFORE`). That was right for 16 of 20 difficult words; "erë",
"ujk" and words with gj at the start ("djarpër" was read d + j) need phonetic spelling, c is written ts, x is written dz and yll is written üll.
Of 21 random texts made this way 19 were right. The ë at the end is heard after a vowel and j (mijë, ujë, nevojë):
v4 says it right in normal spelling, not in IPA. Phonetic spelling inside a sentence sounds robotic, so sentences stay plain wherever they can. Microsoft's Albanian voice Anila was right more often than not, but too robotic.

All 36 letters with their example words: `npm run audio:alphabet` (about 550 characters) makes a page with buttons for the answers. Run it again with
another `ELEVENLABS_VOICE` before changing the voice.

## Sources

- S. Coretta, J. Riverin-Coutlée, E. Kapia, S. Nichols: [Northern Tosk Albanian](https://doi.org/10.1017/S0025100322000044), Journal of the International
  Phonetic Association 53(3), 2023, CC BY 4.0 (consonants, vowels, stress).
- [Help:IPA/Albanian](https://en.wikipedia.org/wiki/Help:IPA/Albanian) and [Gheg Albanian](https://en.wikipedia.org/wiki/Gheg_Albanian), Wikipedia.
- Pronunciations of single words, with dialect labels: [Wiktionary](https://en.wiktionary.org/wiki/Category:Albanian_terms_with_IPA_pronunciation).
- [ElevenLabs: Text to Speech best practices](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices) (IPA for v4).
