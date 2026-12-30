// The Albanian course from zero: alphabet and grammar, for Turkish speakers. Only in the "learn Albanian" course.
//
// The order follows the official programmes for "Gjuhë shqipe" of the Kosovo Ministry of Education (mash.rks-gov.net):
// class 1 (2018: letters, syllables, punctuation, "jam" and "kam" in three tenses), 2 (2018: confusing sounds, gender, number,
// personal pronouns, kinds of sentences), 3 (2019: definite forms, articles of adjectives, numerals, adverbs, prepositions),
// 4 (2020: cases, objects, possessives, demonstratives, simple past, conjunctions), 5 (2021: moods, compound sentences), and
// the programme for pupils whose first language isn't Albanian (class 6, 2018).
// Verb forms were compared with the FSI verb tables (fsi-language-courses.org) and the Albanian course of the University of Texas (LRC);
// noun forms with the tables in Wikipedia's "Albanian language".
// This is standard Albanian. Gheg and Prishtina speech have their own tracks; hints say where Kosovo speaks differently.

import { grammar, track, unit } from "./lesson-kit.ts";

export const albanianGrammar = track(
  "albanian-grammar",
  "book",
  ["Alfabe ve dil bilgisi", "Alfabeti dhe gramatika"],
  ["Sıfırdan başlayan kurs: harfler, cümle, isimler, fiiller. Kosova okullarındaki sırayla.", "Kursi nga zeroja: shkronjat, fjalia, emrat, foljet. Sipas radhës së shkollave në Kosovë."],
  [
    // ------------------------------------------------------------------ 1. Alphabet
    unit("sq-alphabet", ["1. Alfabe ve okuma", "1. Alfabeti dhe leximi"], [
      grammar(
        "sq-letters-1",
        ["Harfler 1: A – F", "Shkronjat 1: A – F"],
        ["Alfabenin ilk dokuz harfi", "Nëntë shkronjat e para"],
        [
          `
Arnavut alfabesinde **36 harf** var: 7 ünlü ve 29 ünsüz. Türkçe gibi okunur: her harf hep aynı sestir, yazıldığı gibi okunur.
| Harf | Okunuşu | Örnek |
| A a | a | **a**rrë (ceviz) |
| B b | b | **b**letë (arı) |
| C c | ts | **c**irk (sirk) |
| Ç ç | ç | **ç**elës (anahtar) |
| D d | d | **d**erë (kapı) |
| Dh dh | dil dişlerin arasında, yumuşak "d" (İngilizce "this") | **dh**i (keçi) |
| E e | e | **e**rë (rüzgâr) |
| Ë ë | kısa, kapalı "ı" gibi | **ë**ndërr (rüya) |
| F f | f | **f**lutur (kelebek) |
! Dikkat: **c** Türkçedeki "c" değildir, "ts" okunur. **Dh** iki işaretle yazılır ama tek harftir.
`,
          `
Alfabeti i shqipes ka **36 shkronja**: 7 zanore dhe 29 bashkëtingëllore. Çdo shkronjë ka gjithmonë të njëjtin tingull: shkruhet si lexohet.
| Shkronja | Shembulli |
| A a | **a**rrë |
| B b | **b**letë |
| C c | **c**irk |
| Ç ç | **ç**elës |
| D d | **d**erë |
| Dh dh | **dh**i |
| E e | **e**rë |
| Ë ë | **ë**ndërr |
| F f | **f**lutur |
! **Dh** shkruhet me dy shenja, por është një shkronjë e vetme. Turqishtja nuk e ka këtë tingull.
`,
        ],
        [
          ["arrë", "ceviz", "Harf: A a", "Shkronja: A a"],
          ["bletë", "arı", "Harf: B b", "Shkronja: B b"],
          ["cirk", "sirk", "Harf: C c, \"ts\" okunur", "Shkronja: C c"],
          ["çelës", "anahtar", "Harf: Ç ç", "Shkronja: Ç ç"],
          ["derë", "kapı", "Harf: D d", "Shkronja: D d"],
          ["dhi", "keçi", "Harf: Dh dh, dil dişlerin arasında", "Shkronja: Dh dh"],
          ["erë", "rüzgâr", "Harf: E e", "Shkronja: E e"],
          ["ëndërr", "rüya", "Harf: Ë ë, kısa \"ı\" gibi", "Shkronja: Ë ë"],
          ["flutur", "kelebek", "Harf: F f", "Shkronja: F f"],
        ],
      ),
      grammar(
        "sq-letters-2",
        ["Harfler 2: G – M", "Shkronjat 2: G – M"],
        ["Gj, J ve Ll nasıl okunur?", "Si lexohen Gj, J dhe Ll?"],
        [
          `
| Harf | Okunuşu | Örnek |
| G g | g (hep "gaz"daki gibi) | **g**ur (taş) |
| Gj gj | ince "c" gibi | **gj**el (horoz) |
| H h | h | **h**ënë (ay) |
| I i | i | **i**riq (kirpi) |
| J j | **y** | **j**astëk (yastık) |
| K k | k | **k**alë (at) |
| L l | ince "l" ("lale" gibi) | **l**ule (çiçek) |
| Ll ll | kalın "l" ("bal" gibi) | **ll**ambë (lamba) |
| M m | m | **m**ace (kedi) |
! En çok şaşırtan harf **J**: Türkçedeki "y" gibi okunur. "Jam" = "yam".
! Kosova'da **gj** ile **xh** çoğu zaman aynı duyulur ("c"), ama yazarken ayrılır.
`,
          `
| Shkronja | Shembulli |
| G g | **g**ur |
| Gj gj | **gj**el |
| H h | **h**ënë |
| I i | **i**riq |
| J j | **j**astëk |
| K k | **k**alë |
| L l | **l**ule |
| Ll ll | **ll**ambë |
| M m | **m**ace |
! Në turqisht shkronja **j** lexohet si "zh" e shqipes; "j"-ja jonë atje shkruhet **y**.
! Në të folmen e Kosovës **gj** dhe **xh** shpesh tingëllojnë njësoj, por në shkrim dallohen.
`,
        ],
        [
          ["gur", "taş", "Harf: G g", "Shkronja: G g"],
          ["gjel", "horoz", "Harf: Gj gj, ince \"c\" gibi", "Shkronja: Gj gj"],
          ["hënë", "ay (gökteki)", "Harf: H h", "Shkronja: H h"],
          ["iriq", "kirpi", "Harf: I i", "Shkronja: I i"],
          ["jastëk", "yastık", "Harf: J j, \"y\" okunur", "Shkronja: J j"],
          ["kalë", "at", "Harf: K k", "Shkronja: K k"],
          ["lule", "çiçek", "Harf: L l, ince", "Shkronja: L l"],
          ["llambë", "lamba", "Harf: Ll ll, kalın", "Shkronja: Ll ll"],
          ["mace", "kedi", "Harf: M m; c \"ts\" okunur: \"matse\"", "Shkronja: M m"],
        ],
      ),
      grammar(
        "sq-letters-3",
        ["Harfler 3: N – Sh", "Shkronjat 3: N – Sh"],
        ["Nj, Q ve Rr nasıl okunur?", "Si lexohen Nj, Q dhe Rr?"],
        [
          `
| Harf | Okunuşu | Örnek |
| N n | n | **n**use (gelin) |
| Nj nj | "ny" (tek ses) | **nj**eri (insan) |
| O o | o | **o**rë (saat) |
| P p | p | **p**eshk (balık) |
| Q q | ince "ç" gibi | **q**en (köpek) |
| R r | yumuşak "r" | **r**e (bulut) |
| Rr rr | titretilen güçlü "r" | **rr**ush (üzüm) |
| S s | s | **s**y (göz) |
| Sh sh | ş | **sh**i (yağmur) |
! **Q** "k" değildir: "qen" kelimesi "çen" gibi okunur. **Sh** ise tek harftir ve "ş" okunur.
`,
          `
| Shkronja | Shembulli |
| N n | **n**use |
| Nj nj | **nj**eri |
| O o | **o**rë |
| P p | **p**eshk |
| Q q | **q**en |
| R r | **r**e |
| Rr rr | **rr**ush |
| S s | **s**y |
| Sh sh | **sh**i |
! **R** është e butë, **rr** dridhet fort: "re" (në qiell) nuk është si "rreth".
`,
        ],
        [
          ["nuse", "gelin", "Harf: N n", "Shkronja: N n"],
          ["njeri", "insan", "Harf: Nj nj, \"ny\"", "Shkronja: Nj nj"],
          ["orë", "saat", "Harf: O o", "Shkronja: O o"],
          ["peshk", "balık", "Harf: P p", "Shkronja: P p"],
          ["qen", "köpek", "Harf: Q q, ince \"ç\" gibi", "Shkronja: Q q"],
          ["re", "bulut", "Harf: R r, yumuşak", "Shkronja: R r"],
          ["rrush", "üzüm", "Harf: Rr rr, titretilir", "Shkronja: Rr rr"],
          ["sy", "göz", "Harf: S s", "Shkronja: S s"],
          ["shi", "yağmur", "Harf: Sh sh, \"ş\"", "Shkronja: Sh sh"],
        ],
      ),
      grammar(
        "sq-letters-4",
        ["Harfler 4: T – Zh", "Shkronjat 4: T – Zh"],
        ["Alfabenin son dokuz harfi", "Nëntë shkronjat e fundit"],
        [
          `
| Harf | Okunuşu | Örnek |
| T t | t | **t**avolinë (masa) |
| Th th | dil dişlerin arasında "s" (İngilizce "think") | **th**ikë (bıçak) |
| U u | u | **u**jk (kurt) |
| V v | v | **v**ezë (yumurta) |
| X x | dz | **x**ixëllonjë (ateş böceği) |
| Xh xh | c | **xh**aketë (ceket) |
| Y y | **ü** | **y**ll (yıldız) |
| Z z | z | **z**og (kuş) |
| Zh zh | j ("jale" gibi) | **zh**abë (kurbağa) |
Artık 36 harfin hepsini gördün. İki işaretle yazılan dokuz harf: **dh, gj, ll, nj, rr, sh, th, xh, zh**.
! **Y** Türkçedeki "ü" gibi okunur: "yll" = "üll". Türkçedeki "c" sesi Arnavutçada **xh** ile yazılır: xhami (cami).
`,
          `
| Shkronja | Shembulli |
| T t | **t**avolinë |
| Th th | **th**ikë |
| U u | **u**jk |
| V v | **v**ezë |
| X x | **x**ixëllonjë |
| Xh xh | **xh**aketë |
| Y y | **y**ll |
| Z z | **z**og |
| Zh zh | **zh**abë |
Tani i di të 36 shkronjat. Nëntë shkruhen me dy shenja: **dh, gj, ll, nj, rr, sh, th, xh, zh**.
! Në turqisht nuk ka **th**, **dh** dhe **x**; "xh" atje shkruhet **c** dhe "y"-ja jonë shkruhet **ü**.
`,
        ],
        [
          ["tavolinë", "masa", "Harf: T t", "Shkronja: T t"],
          ["thikë", "bıçak", "Harf: Th th, dil dişlerin arasında", "Shkronja: Th th"],
          ["ujk", "kurt", "Harf: U u", "Shkronja: U u"],
          ["vezë", "yumurta", "Harf: V v", "Shkronja: V v"],
          ["xixëllonjë", "ateş böceği", "Harf: X x, \"dz\"", "Shkronja: X x"],
          ["xhaketë", "ceket", "Harf: Xh xh, \"c\"", "Shkronja: Xh xh"],
          ["yll", "yıldız", "Harf: Y y, \"ü\"", "Shkronja: Y y"],
          ["zog", "kuş", "Harf: Z z", "Shkronja: Z z"],
          ["zhabë", "kurbağa", "Harf: Zh zh, \"j\"", "Shkronja: Zh zh"],
        ],
      ),
      grammar(
        "sq-vowels",
        ["Ünlüler ve Ë", "Zanoret dhe Ë-ja"],
        ["Sondaki ë neden duyulmaz?", "Pse nuk dëgjohet ë-ja në fund?"],
        [
          `
Yedi ünlü var: **a, e, ë, i, o, u, y**. Türkçedeki ı, ö ve ü'den yalnızca ü'nün karşılığı var: **y**.
## Ë nasıl okunur?
- Vurguluysa açık bir "ı" gibi: n**ë**në (anne), k**ë**mbë (ayak).
- Kelimenin sonunda çoğu zaman duyulmaz: "derë" → "der", "bukë" → "buk".
- Yazarken **her zaman yazılır**: anlamı değiştirebilir.
> **marr** = alıyorum
> **marrë** = alınmış
! Telefonda ë yoksa çoğu kişi "e" yazar (shtepi). Mesajda anlaşılır, resmî yazıda yanlıştır.
`,
          `
Shqipja ka shtatë zanore: **a, e, ë, i, o, u, y**.
## Kur dëgjohet ë-ja?
- Kur ka theks, dëgjohet qartë: n**ë**në, k**ë**mbë.
- Në fund të fjalës zakonisht nuk shqiptohet: "derë", "bukë".
- Në shkrim **shënohet gjithmonë**, sepse mund ta ndryshojë kuptimin.
> **marr** = alıyorum
> **marrë** = alınmış
! Në mesazhe shumë veta shkruajnë "e" në vend të "ë" (shtepi). Në shkrim zyrtar është gabim.
`,
        ],
        [
          ["nënë", "anne", "Kosova'da konuşurken: nonë, nanë", "Në të folur: nonë, nanë"],
          ["këmbë", "ayak"],
          ["zë", "ses"],
          ["gjë", "şey"],
          ["pemë", "ağaç"],
          ["dorë", "el"],
          ["ylber", "gökkuşağı", "y = ü: \"ülber\"", "Fillon me y"],
          ["yjet", "yıldızlar", "y = ü, j = y: \"üyet\"", "Shumësi i \"yll\""],
        ],
      ),
      grammar(
        "sq-similar-sounds",
        ["Karışan sesler", "Tingujt që ngatërrohen"],
        ["q – ç, gj – xh, r – rr, l – ll, dh – ll", "q – ç, gj – xh, r – rr, l – ll, dh – ll"],
        [
          `
Bu ses çiftleri Kosova'da çocuklara da ikinci sınıfta özellikle öğretilir, çünkü anlamı değiştirirler.
| Çift | Birinci | İkinci |
| q – ç | **q**aj (ağlıyorum) | **ç**aj (çay) |
| l – ll | ma**l** (dağ) | ma**ll** (özlem) |
| r – rr | **r**uaj (koruyorum) | **rr**uaj (tıraş ediyorum) |
| gj – xh | **gj**ak (kan) | **xh**ami (cami) |
| dh – ll | ma**dh** (büyük) | ma**ll** (özlem) |
! Priştine'de konuşurken q = ç ve gj = xh gibi duyulur. Anlamak için bağlama bak, yazmak için kelimeyi öğren.
`,
          `
Këto çifte mësohen edhe në klasën e dytë, sepse ndryshojnë kuptimin.
| Çifti | E para | E dyta |
| q – ç | **q**aj | **ç**aj |
| l – ll | ma**l** | ma**ll** |
| r – rr | **r**uaj | **rr**uaj |
| gj – xh | **gj**ak | **xh**ami |
| dh – ll | ma**dh** | ma**ll** |
! Në Prishtinë q dhe ç, si edhe gj dhe xh, shpesh tingëllojnë njësoj. Në shkrim duhen dalluar.
`,
        ],
        [
          ["qaj", "ağlıyorum", "q ile", "Me q"],
          ["çaj", "çay", "ç ile", "Me ç"],
          ["mal", "dağ", "ince l ile", "Me l"],
          ["mall", "özlem", "kalın ll ile", "Me ll"],
          ["ruaj", "koruyorum", "yumuşak r ile", "Me r"],
          ["rruaj", "tıraş ediyorum", "titretilen rr ile", "Me rr"],
          ["gjak", "kan", "gj ile", "Me gj"],
          ["xhami", "cami", "xh ile", "Me xh"],
        ],
      ),
      grammar(
        "sq-reading-writing",
        ["Hece, vurgu, noktalama", "Rrokja, theksi, pikësimi"],
        ["Düzgün okumak ve yazmak", "Të lexosh dhe të shkruash drejt"],
        [
          `
## Hece (rrokja)
Her hecede bir ünlü vardır: **shko-llë** (okul), **ma-ce** (kedi), **te-le-fon** (telefon). dh, gj, ll, nj, rr, sh, th, xh, zh tek harftir, satır sonunda bölünmez.
## Vurgu (theksi)
Vurgu kelimenin kökündedir ve çekim ekleriyle yer değiştirmez: SHKO-llë, SHKO-lla.
- -ë ve -e ile bitenlerde genelde **sondan bir önceki** hece: SHKO-llë, MA-ce.
- Ünsüzle bitenlerde genelde **son** hece: qy-TET, te-le-FON.
## Büyük harf
- Cümle başı ve özel isimler: **A**gimi, **P**rishtinë, **K**osovë.
- Türkçeden farklı: gün, ay, dil ve millet adları **küçük** yazılır: e hënë, janar, shqip, turk.
## Noktalama
| İşaret | Adı |
| . | pikë |
| , | presje |
| ? | pikëpyetje |
| ! | pikëçuditje |
`,
          `
## Rrokja
Çdo rrokje ka një zanore: **shko-llë**, **ma-ce**, **te-le-fon**. Dh, gj, ll, nj, rr, sh, th, xh, zh nuk ndahen në fund të rreshtit.
## Theksi
Theksi bie në temën e fjalës dhe mbaresat nuk e lëvizin: SHKO-llë, SHKO-lla.
- Te fjalët me -ë dhe -e zakonisht te rrokja **e parafundit**: SHKO-llë, MA-ce.
- Te fjalët me bashkëtingëllore zakonisht te **e fundit**: qy-TET, te-le-FON.
## Shkronja e madhe
- Në fillim të fjalisë dhe te emrat e përveçëm: **A**gimi, **P**rishtinë, **K**osovë.
- Ditët, muajt, gjuhët dhe kombësitë shkruhen me të vogël: e hënë, janar, shqip, turk. Në turqisht kombësitë dhe gjuhët shkruhen me të madhe.
## Shenjat e pikësimit
| Shenja | Emri |
| . | pikë |
| , | presje |
| ? | pikëpyetje |
| ! | pikëçuditje |
`,
        ],
        [
          ["shkronjë", "harf"],
          ["rrokje", "hece"],
          ["fjalë", "kelime"],
          ["fjali", "cümle"],
          ["pikë", "nokta"],
          ["presje", "virgül"],
          ["pikëpyetje", "soru işareti"],
          ["lexoj", "okuyorum"],
          ["shkruaj", "yazıyorum"],
        ],
      ),
    ]),

    // ------------------------------------------------------------------ 2. First sentences
    unit("sq-first-sentences", ["2. İlk cümleler", "2. Fjalitë e para"], [
      grammar(
        "sq-pronouns",
        ["Ben, sen, o", "Përemrat vetorë"],
        ["Kişi zamirleri", "Kush flet dhe për kë flitet"],
        [
          `
| | Tekil | Çoğul |
| 1. kişi | **unë** (ben) | **ne** (biz) |
| 2. kişi | **ti** (sen) | **ju** (siz) |
| 3. kişi, erkek | **ai** (o) | **ata** (onlar) |
| 3. kişi, kadın | **ajo** (o) | **ato** (onlar) |
- Türkçede tek "o" var, Arnavutçada iki: erkek için **ai**, kadın için **ajo**.
- **Ju** hem "siz (çoğul)" hem kibar "siz" demektir. Tanımadığın kişiye, memura, doktora **ju** de.
- Fiilin eki kişiyi zaten gösterir, o yüzden zamir çoğu zaman söylenmez: "Punoj" = Çalışıyorum.
! Karışık bir grup için erkek biçim kullanılır: **ata**.
`,
          `
| | Njëjës | Shumës |
| Veta I | **unë** | **ne** |
| Veta II | **ti** | **ju** |
| Veta III, mashkullore | **ai** | **ata** |
| Veta III, femërore | **ajo** | **ato** |
- Turqishtja ka vetëm një përemër për "ai" dhe "ajo": **o**.
- **Ju** përdoret edhe për mirësjellje me një person të vetëm.
- Folja e tregon vetën, prandaj përemri shpesh nuk thuhet: "Punoj".
`,
        ],
        [
          ["unë", "ben"],
          ["ti", "sen"],
          ["ai", "o (erkek)"],
          ["ajo", "o (kadın)"],
          ["ne", "biz", "Gegcede: na", "Gegërisht: na"],
          ["ju", "siz"],
          ["ata", "onlar (erkek ya da karışık)"],
          ["ato", "onlar (kadın)"],
        ],
      ),
      grammar(
        "sq-jam",
        ["Jam: olmak", "Folja jam"],
        ["Kim olduğunu ve nasıl olduğunu söyle", "Trego kush je dhe si je"],
        [
          `
Türkçede "-im, -sin, -dir" ekleri ne yaparsa Arnavutçada **jam** fiili onu yapar. Hiçbir zaman atlanmaz.
| Kişi | Jam | Anlamı |
| unë | **jam** | -im |
| ti | **je** | -sin |
| ai / ajo | **është** | -dir |
| ne | **jemi** | -iz |
| ju | **jeni** | -siniz |
| ata / ato | **janë** | -dirler |
> Unë **jam** Ahmeti. = Ben Ahmet'im.
> Ajo **është** mjeke. = O (kadın) doktordur.
> **Jemi** në Prishtinë. = Priştine'deyiz.
! Türkçede "o iyi" diyebilirsin; Arnavutçada fiil şart: "Ai **është** mirë". Priştine'de: jom, osht'; Gegcede: asht.
`,
          `
Folja **jam** lidh kryefjalën me atë që themi për të. Në turqisht në vend të saj ka mbaresa: -im, -sin, -dir.
| Veta | Koha e tashme |
| unë | **jam** |
| ti | **je** |
| ai / ajo | **është** |
| ne | **jemi** |
| ju | **jeni** |
| ata / ato | **janë** |
> Unë **jam** Ahmeti. = Ben Ahmet'im.
> Ajo **është** mjeke. = O (kadın) doktordur.
> **Jemi** në Prishtinë. = Priştine'deyiz.
! Në gegërisht thuhet "asht", në Prishtinë "osht'". Në shkrim standard: **është**.
`,
        ],
        [
          ["Unë jam turk.", "Ben Türküm.", "Kadın söylerse: turke", "Për femër: turke"],
          ["Ti je shoku im.", "Sen benim arkadaşımsın."],
          ["Ai është mësues.", "O bir öğretmen."],
          ["Ajo është mjeke.", "O bir doktor."],
          ["Ne jemi në shtëpi.", "Biz evdeyiz."],
          ["Ju jeni të lodhur.", "Siz yorgunsunuz."],
          ["Ata janë këtu.", "Onlar burada."],
          ["Jam mirë.", "İyiyim."],
        ],
      ),
      grammar(
        "sq-kam",
        ["Kam: sahip olmak", "Folja kam"],
        ["\"Var\" ve \"benim … var\" demek", "Të tregosh çfarë ke"],
        [
          `
Türkçede "benim arabam **var**" denir; Arnavutçada "ben araba **sahibim**" gibi: **Kam** një veturë.
| Kişi | Kam |
| unë | **kam** |
| ti | **ke** |
| ai / ajo | **ka** |
| ne | **kemi** |
| ju | **keni** |
| ata / ato | **kanë** |
**Ka** tek başına "var" demektir: "**Ka** bukë" = Ekmek var.
> **Kam** dy fëmijë. = İki çocuğum var.
> A **keni** kohë? = Vaktiniz var mı?
> **Kam** uri. = Açım.
! Açlık, susuzluk, ihtiyaç ve yaş da "kam" ile söylenir: Kam uri, kam etje, kam nevojë.
`,
          `
Turqishtja nuk ka folje për "kam": thuhet "arabam var" (vetura ime ekziston).
| Veta | Koha e tashme |
| unë | **kam** |
| ti | **ke** |
| ai / ajo | **ka** |
| ne | **kemi** |
| ju | **keni** |
| ata / ato | **kanë** |
**Ka** përdoret edhe pa kryefjalë: "**Ka** bukë."
> **Kam** dy fëmijë. = İki çocuğum var.
> A **keni** kohë? = Vaktiniz var mı?
> **Kam** uri. = Açım.
`,
        ],
        [
          ["Kam një veturë.", "Bir arabam var."],
          ["Ke kohë.", "Vaktin var."],
          ["Ajo ka dy vëllezër.", "Onun iki erkek kardeşi var."],
          ["Kemi punë.", "İşimiz var."],
          ["A keni fëmijë?", "Çocuğunuz var mı?"],
          ["Ata kanë një shtëpi.", "Onların bir evi var."],
          ["Kam uri.", "Açım."],
          ["Kam etje.", "Susadım."],
          ["Ka bukë.", "Ekmek var."],
        ],
      ),
      grammar(
        "sq-negation",
        ["Olumsuz: nuk, s', mos", "Mohimi: nuk, s', mos"],
        ["\"Değil\" ve \"yapma\" demek", "Të thuash jo"],
        [
          `
Olumsuzluk kelimesi fiilin **önüne** gelir, fiil değişmez.
- **nuk** ya da kısa **s'**: normal cümleler. İkisi aynı anlamdadır, s' konuşmada daha sıktır.
- **mos**: emir ve istekler ("yapma!").
> **Nuk** jam i lodhur. = Yorgun değilim.
> **S'**kam kohë. = Vaktim yok.
> **Mos** hap derën! = Kapıyı açma!
Arnavutçada çift olumsuz doğrudur, Türkçedeki gibi:
> **Nuk** di **asgjë**. = Hiçbir şey bilmiyorum.
| Kelime | Anlamı |
| asgjë | hiçbir şey |
| askush | hiç kimse |
| kurrë | hiçbir zaman, asla |
| askund | hiçbir yerde |
`,
          `
Fjala mohuese vjen **para** foljes.
- **nuk** ose **s'**: në fjali të zakonshme.
- **mos**: me urdhra dhe dëshira.
> **Nuk** jam i lodhur. = Yorgun değilim.
> **S'**kam kohë. = Vaktim yok.
> **Mos** hap derën! = Kapıyı açma!
Në turqisht mohimi hyn **brenda** foljes: gel-**me**-dim (nuk erdha), ndërsa "nuk jam" thuhet **değilim**.
| Fjala | Turqisht |
| asgjë | hiçbir şey |
| askush | hiç kimse |
| kurrë | asla |
| askund | hiçbir yerde |
`,
        ],
        [
          ["Nuk jam i lodhur.", "Yorgun değilim."],
          ["Nuk kam kohë.", "Vaktim yok."],
          ["Nuk e di.", "Bilmiyorum."],
          ["S'ka problem.", "Sorun değil."],
          ["Mos hap derën!", "Kapıyı açma!"],
          ["asgjë", "hiçbir şey", "Kosova'da: kurgjo", "Në Kosovë: kurgjo"],
          ["askush", "hiç kimse", "Kosova'da: kërkush, kurrkush", "Në Kosovë: kërkush"],
          ["kurrë", "asla"],
        ],
      ),
      grammar(
        "sq-questions",
        ["Soru sormak", "Pyetjet"],
        ["Kim, ne, nerede, ne zaman?", "Kush, çfarë, ku, kur?"],
        [
          `
## Evet – hayır soruları
Cümlenin başına **a** koy. Türkçedeki "mı / mi"nin işini yapar ama **başta** durur, sıra değişmez.
> Je mirë. = İyisin.
> **A** je mirë? = İyi misin?
## Soru kelimeleri
| Arnavutça | Türkçe |
| **kush** | kim |
| **çfarë** | ne |
| **ku** | nerede, nereye |
| **nga** | nereden |
| **kur** | ne zaman |
| **si** | nasıl |
| **pse** | neden |
| **sa** | kaç, ne kadar |
| **cili / cila** | hangisi (eril / dişil) |
Soru kelimesi varsa **a** kullanılmaz: "Ku je?" = Neredesin?
! Kosova'da konuşurken: çfarë → çka, si → qysh, ku (yön) → kah.
`,
          `
## Pyetjet po – jo
Fillojnë me **a**. Në turqisht në vend të saj vjen **mı / mi / mu / mü**, pas fjalës që pyetet.
> **A** je mirë? = İyi misin?
## Fjalët pyetëse
| Shqip | Turqisht |
| **kush** | kim |
| **çfarë** | ne |
| **ku** | nerede, nereye |
| **nga** | nereden |
| **kur** | ne zaman |
| **si** | nasıl |
| **pse** | neden |
| **sa** | kaç, ne kadar |
| **cili / cila** | hangisi |
! Në gegërisht: çka, qysh, kah. Në shkrim standard: çfarë, si, nga.
`,
        ],
        [
          ["Kush është ai?", "O kim?"],
          ["Çfarë është kjo?", "Bu ne?"],
          ["Ku je?", "Neredesin?"],
          ["Nga je?", "Nerelisin?"],
          ["Kur vjen?", "Ne zaman geliyorsun?"],
          ["Si je?", "Nasılsın?"],
          ["Pse jo?", "Neden olmasın?"],
          ["Sa vjeç je?", "Kaç yaşındasın?"],
          ["A je mirë?", "İyi misin?"],
        ],
      ),
      grammar(
        "sq-sentence",
        ["Cümle kurmak", "Fjalia"],
        ["Fiil Türkçedeki gibi sonda değil", "Kryefjala, kallëzuesi dhe llojet e fjalive"],
        [
          `
Cümlenin iki ana ögesi: **kryefjala** (özne) ve **kallëzuesi** (yüklem). Türkçede yüklem sonda durur, Arnavutçada **öznenin hemen arkasında**.
| Kim? | Ne yapıyor? | Neyi? |
| Agimi | lexon | një libër. |
| Nëna | gatuan | bukë. |
> Agimi **lexon** një libër. = Agim bir kitap **okuyor**.
## Cümle çeşitleri
- Bildiren: Agimi punon. (Agim çalışıyor.)
- Olumsuz: Agimi **nuk** punon.
- Soran: **A** punon Agimi?
- Ünlem: Sa bukur! (Ne güzel!)
! Kural: önce **kim**, sonra **ne yapıyor**, sonra **neyi, nerede, ne zaman**.
`,
          `
Fjalia ka dy pjesë kryesore: **kryefjalën** (kush?) dhe **kallëzuesin** (çfarë bën?). Në turqisht folja vjen **në fund**.
| Kryefjala | Kallëzuesi | Kundrinori |
| Agimi | lexon | një libër. |
| Nëna | gatuan | bukë. |
> Agimi **lexon** një libër. = Agim bir kitap **okuyor**.
## Llojet e fjalive
- Dëftore: Agimi punon.
- Mohore: Agimi **nuk** punon.
- Pyetëse: **A** punon Agimi?
- Thirrmore: Sa bukur!
`,
        ],
        [
          ["Agimi lexon një libër.", "Agim bir kitap okuyor."],
          ["Nëna gatuan bukë.", "Anne ekmek pişiriyor."],
          ["Fëmijët luajnë jashtë.", "Çocuklar dışarıda oynuyor."],
          ["Unë pi çaj.", "Ben çay içiyorum."],
          ["Ne flasim shqip.", "Biz Arnavutça konuşuyoruz."],
          ["A punon sot?", "Bugün çalışıyor musun?"],
          ["Sot nuk punoj.", "Bugün çalışmıyorum."],
          ["Sa bukur!", "Ne güzel!"],
        ],
      ),
      grammar(
        "sq-be-have-tenses",
        ["Dün, bugün, yarın", "Dje, sot, nesër"],
        ["Jam ve kam üç zamanda", "Jam dhe kam në tri kohë"],
        [
          `
Kosova'da birinci sınıfta öğrenilen ilk iki fiil: jam ve kam. Üç zamanda da lazım olurlar.
| Kişi | Dün (idim) | Bugün | Yarın (olacağım) |
| unë | **isha** | jam | **do të jem** |
| ti | **ishe** | je | **do të jesh** |
| ai / ajo | **ishte** | është | **do të jetë** |
| ne | **ishim** | jemi | **do të jemi** |
| ju | **ishit** | jeni | **do të jeni** |
| ata / ato | **ishin** | janë | **do të jenë** |
| Kişi | Dün (vardı) | Bugün | Yarın (olacak) |
| unë | **kisha** | kam | **do të kem** |
| ti | **kishe** | ke | **do të kesh** |
| ai / ajo | **kishte** | ka | **do të ketë** |
| ne | **kishim** | kemi | **do të kemi** |
| ju | **kishit** | keni | **do të keni** |
| ata / ato | **kishin** | kanë | **do të kenë** |
`,
          `
| Veta | Dje | Sot | Nesër |
| unë | **isha** | jam | **do të jem** |
| ti | **ishe** | je | **do të jesh** |
| ai / ajo | **ishte** | është | **do të jetë** |
| ne | **ishim** | jemi | **do të jemi** |
| ju | **ishit** | jeni | **do të jeni** |
| ata / ato | **ishin** | janë | **do të jenë** |

| Veta | Dje | Sot | Nesër |
| unë | **kisha** | kam | **do të kem** |
| ti | **kishe** | ke | **do të kesh** |
| ai / ajo | **kishte** | ka | **do të ketë** |
| ne | **kishim** | kemi | **do të kemi** |
| ju | **kishit** | keni | **do të keni** |
| ata / ato | **kishin** | kanë | **do të kenë** |
`,
        ],
        [
          ["Dje isha në punë.", "Dün işteydim."],
          ["Sot jam në shtëpi.", "Bugün evdeyim."],
          ["Nesër do të jem në Prizren.", "Yarın Prizren'de olacağım."],
          ["Ku ishe dje?", "Dün neredeydin?"],
          ["Dje kisha shumë punë.", "Dün çok işim vardı."],
          ["Nesër do të kem kohë.", "Yarın vaktim olacak."],
          ["dje", "dün"],
          ["sot", "bugün"],
          ["nesër", "yarın"],
        ],
      ),
    ]),

    // ------------------------------------------------------------------ 3. Nouns
    unit("sq-nouns", ["3. İsimler", "3. Emrat"], [
      grammar(
        "sq-gender",
        ["Eril ve dişil", "Gjinia e emrit"],
        ["Her ismin bir cinsiyeti var", "Mashkullore dhe femërore"],
        [
          `
Türkçede olmayan bir şey: her isim ya **eril** (mashkullore) ya **dişil** (femërore). Sıfat, zamir ve ekler buna göre değişir.
## Nasıl tanırım?
- Ünsüzle biten isimler genelde **eril**: libër (kitap), qytet (şehir), shok (arkadaş).
- **-ë** ve **-e** ile biten isimler genelde **dişil**: shkollë (okul), lule (çiçek).
- Vurgulu **-i** ile biten eşya ve yerler genelde **dişil**: shtëpi (ev).
- İnsanlarda cinsiyet neyse o. Erkekten kadına çoğu zaman **-e** eklenir: mësues → mësues**e**, turk → turk**e**.
! İstisnalar var: **kalë** (at), **djalë** (oğlan) -ë ile biter ama erildir. Her yeni ismi cinsiyetiyle öğren.
`,
          `
Çdo emër në shqip është i gjinisë **mashkullore** ose **femërore**. Turqishtja nuk ka gjini, prandaj kjo është e vështirë për turqishtfolësit.
- Emrat me bashkëtingëllore në fund janë zakonisht **mashkullorë**: libër, qytet, shok.
- Emrat me **-ë** ose **-e** janë zakonisht **femërorë**: shkollë, lule.
- Emrat me **-i** të theksuar janë zakonisht **femërorë**: shtëpi.
- Nga mashkullorja te femërorja shpesh shtohet **-e**: mësues → mësues**e**, turk → turk**e**.
! Përjashtime: **kalë** dhe **djalë** janë mashkullorë.
`,
        ],
        [
          ["libër", "kitap", "eril", "mashkullore"],
          ["qytet", "şehir", "eril", "mashkullore"],
          ["djalë", "oğlan, oğul", "eril (istisna)", "mashkullore"],
          ["shkollë", "okul", "dişil", "femërore"],
          ["shtëpi", "ev", "dişil. Kosova'da: shpi", "femërore"],
          ["vajzë", "kız", "dişil. Kosova'da: çikë", "femërore"],
          ["mësues", "öğretmen (erkek)", "eril", "mashkullore"],
          ["mësuese", "öğretmen (kadın)", "dişil", "femërore"],
        ],
      ),
      grammar(
        "sq-plural",
        ["Çoğul", "Numri shumës"],
        ["Bir kitap, iki kitap", "Një libër, dy libra"],
        [
          `
Türkçede hep -ler / -lar; Arnavutçada birkaç yol var. En sık görülenler:
| Ek | Tekil | Çoğul |
| **-a** | libër (kitap) | libr**a** |
| **-e** | mal (dağ), qytet (şehir) | mal**e**, qytet**e** |
| **-ë** | shok (arkadaş), student | shok**ë**, student**ë** |
| **-a** (-ë yerine) | shkollë (okul) | shkoll**a** |
| değişmez | lule (çiçek), shtëpi (ev) | lule, shtëpi |
| düzensiz | njeri (insan), fëmijë (çocuk) | njerëz, fëmijë |
Sayılardan sonra da **çoğul** kullanılır, Türkçeden farklı:
> dy **libra** = iki kitap
> pesë **ditë** = beş gün
! Çoğulu isimle birlikte ezberle: libër – libra, shok – shokë, zog – zogj.
`,
          `
Shumësi formohet në disa mënyra:
| Mbaresa | Njëjës | Shumës |
| **-a** | libër | libr**a** |
| **-e** | mal, qytet | mal**e**, qytet**e** |
| **-ë** | shok, student | shok**ë**, student**ë** |
| **-a** (në vend të -ë) | shkollë | shkoll**a** |
| e pandryshuar | lule, shtëpi | lule, shtëpi |
| e parregullt | njeri, zog | njerëz, zogj |
! Në turqisht pas numrave përdoret **njëjësi**: iki kitap (dy libra).
`,
        ],
        [
          ["libra", "kitaplar", "tekil: libër", "njëjës: libër"],
          ["qytete", "şehirler", "tekil: qytet", "njëjës: qytet"],
          ["shkolla", "okullar", "tekil: shkollë", "njëjës: shkollë"],
          ["shokë", "arkadaşlar", "tekil: shok", "njëjës: shok"],
          ["njerëz", "insanlar", "tekil: njeri", "njëjës: njeri"],
          ["dy libra", "iki kitap"],
          ["tri vajza", "üç kız", "dişille \"tri\", erille \"tre\"", "me femërore \"tri\""],
          ["pesë ditë", "beş gün"],
        ],
      ),
      grammar(
        "sq-definite-masculine",
        ["\"Kitap\" mı, \"o kitap\" mı? Eril", "Trajta e shquar: mashkullore"],
        ["-i ve -u eki", "Mbaresat -i dhe -u"],
        [
          `
Arnavutçada her ismin iki hâli vardır:
- **Belirsiz** (e pashquar): herhangi bir kitap = **një libër**.
- **Belirli** (e shquar): bildiğimiz o kitap = **libri**.
"Belirli" eki ayrı kelime değildir, ismin **sonuna** yapışır. Eril isimlerde:
| Kural | Belirsiz | Belirli |
| çoğunlukla **-i** | qytet, mal | qytet**i**, mal**i** |
| -ër bitenlerde ë düşer | libër | libr**i** |
| **k, g, h** ve vurgulu ünlüden sonra **-u** | shok, zog, krah | shok**u**, zog**u**, krah**u** |
İnsan adları da belirli hâlde söylenir: "Agim**i** punon" = Agim çalışıyor.
> Kam **një shok**. = Bir arkadaşım var.
> **Shoku** është këtu. = Arkadaş (o bildiğimiz) burada.
! Sözlükte belirsiz hâli bulursun. Cümlede özne çoğu zaman belirlidir.
`,
          `
Emri ka dy trajta: **të pashquar** (një libër) dhe **të shquar** (libri). Turqishtja nuk ka nyjë si shqipja.
| Rregulla | E pashquar | E shquar |
| zakonisht **-i** | qytet, mal | qytet**i**, mal**i** |
| te -ër bie ë-ja | libër | libr**i** |
| pas **k, g, h** dhe zanores së theksuar **-u** | shok, zog, krah | shok**u**, zog**u**, krah**u** |
Edhe emrat e njerëzve kanë trajtë të shquar: Agim – Agim**i**.
> Kam **një shok**. = Bir arkadaşım var.
> **Shoku** është këtu. = Arkadaş burada.
`,
        ],
        [
          ["libri", "kitap (belli olan)", "belirsiz: një libër", "e pashquar: një libër"],
          ["qyteti", "şehir (belli olan)", "belirsiz: një qytet", "e pashquar: një qytet"],
          ["shoku", "arkadaş (belli olan)", "k'dan sonra -u", "pas k: -u"],
          ["zogu", "kuş (belli olan)", "g'den sonra -u", "pas g: -u"],
          ["një shok", "bir arkadaş"],
          ["Libri është i ri.", "Kitap yeni."],
          ["Qyteti është i madh.", "Şehir büyük."],
          ["Agimi punon sot.", "Agim bugün çalışıyor."],
        ],
      ),
      grammar(
        "sq-definite-feminine",
        ["Belirli hâl: dişil ve çoğul", "Trajta e shquar: femërore dhe shumësi"],
        ["-a, -ja ve -t eki", "Mbaresat -a, -ja dhe -t"],
        [
          `
## Dişil isimler
| Kural | Belirsiz | Belirli |
| -ë yerine **-a** | shkollë, vajzë | shkoll**a**, vajz**a** |
| -e yerine **-ja** | lule, kafe | lul**ja**, kaf**ja** |
| -i'den sonra **-a** | shtëpi | shtëpi**a** |
| -ër, ë düşer + **-a** | motër, letër | motr**a**, letr**a** |
## Çoğul (eril ve dişil)
Çoğulun sonuna **-t** ya da **-të** gelir.
| Çoğul | Belirli çoğul |
| libra | libra**t** |
| shkolla | shkolla**t** |
| shokë | shokë**t** |
| zogj | zogj**të** |
> **Shkolla** është afër. = Okul yakında.
> **Fëmijët** janë jashtë. = Çocuklar dışarıda.
! Şehir ve ülke adları: Prishtin**a**, Kosov**a**, Turqi**a**. **Prishtina** është e bukur (Priştine güzeldir).
`,
          `
## Emrat femërorë
| Rregulla | E pashquar | E shquar |
| në vend të -ë: **-a** | shkollë, vajzë | shkoll**a**, vajz**a** |
| në vend të -e: **-ja** | lule, kafe | lul**ja**, kaf**ja** |
| pas -i: **-a** | shtëpi | shtëpi**a** |
| te -ër bie ë-ja + **-a** | motër, letër | motr**a**, letr**a** |
## Shumësi
Shumësit i shtohet **-t** ose **-të**.
| Shumësi | Shumësi i shquar |
| libra | libra**t** |
| shkolla | shkolla**t** |
| shokë | shokë**t** |
| zogj | zogj**të** |
> **Shkolla** është afër. = Okul yakında.
> **Fëmijët** janë jashtë. = Çocuklar dışarıda.
`,
        ],
        [
          ["Shkolla është afër.", "Okul yakında."],
          ["vajza", "kız (belli olan)", "belirsiz: një vajzë", "e pashquar: një vajzë"],
          ["lulja", "çiçek (belli olan)", "belirsiz: një lule", "e pashquar: një lule"],
          ["shtëpia", "ev (belli olan)", "belirsiz: një shtëpi", "e pashquar: një shtëpi"],
          ["motra", "kız kardeş (belli olan)", "belirsiz: një motër", "e pashquar: një motër"],
          ["librat", "kitaplar (belli olan)", "belirsiz: libra", "e pashquar: libra"],
          ["Fëmijët janë jashtë.", "Çocuklar dışarıda."],
          ["Prishtina është kryeqyteti.", "Priştine başkenttir."],
        ],
      ),
      grammar(
        "sq-accusative",
        ["Neyi, kimi? (-i hâli)", "Rasa kallëzore"],
        ["Bir şeyi görmek, almak, istemek", "Kë? Çfarë?"],
        [
          `
Türkçedeki **-i hâli** (kitab**ı** okuyorum) Arnavutçada **kallëzore**dir. Belirsiz isim değişmez, belirli isim **-n** alır.
| | Özne (kim, ne?) | Nesne (kimi, neyi?) |
| eril -i | libri | libr**in** |
| eril -u | shoku | shok**un** |
| dişil | shkolla, lulja | shkoll**ën**, lul**en** |
| çoğul | librat | librat (değişmez) |
> Lexoj **një libër**. = Bir kitap okuyorum.
> E lexoj **librin**. = Kitabı okuyorum.
> E njoh **Agimin**. = Agim'i tanıyorum.
! Belirli nesneyle fiilin önüne küçük **e** (onu) gelir: **E** shoh shokun. Bu "çift nesne" Arnavutçada normaldir.
`,
          `
**Kallëzorja** u përgjigjet pyetjeve kë? çfarë? Në turqisht i përgjigjet mbaresa **-ı / -i / -u / -ü**.
| | Emërore | Kallëzore |
| mashkullore -i | libri | libr**in** |
| mashkullore -u | shoku | shok**un** |
| femërore | shkolla, lulja | shkoll**ën**, lul**en** |
| shumës | librat | librat |
> Lexoj **një libër**. = Bir kitap okuyorum.
> E lexoj **librin**. = Kitabı okuyorum.
> E njoh **Agimin**. = Agim'i tanıyorum.
! Me kundrinorin e shquar folja merr trajtën e shkurtër **e**: **E** shoh shokun.
`,
        ],
        [
          ["Lexoj një libër.", "Bir kitap okuyorum."],
          ["E lexoj librin.", "Kitabı okuyorum."],
          ["E shoh shokun.", "Arkadaşı görüyorum."],
          ["E mbyll derën.", "Kapıyı kapatıyorum."],
          ["E njoh Agimin.", "Agim'i tanıyorum."],
          ["Dua një kafe.", "Bir kahve istiyorum."],
          ["E dua kafen pa sheqer.", "Kahveyi şekersiz istiyorum."],
          ["I marr çelësat.", "Anahtarları alıyorum.", "çoğul nesneyle: i", "me shumës: i"],
        ],
      ),
      grammar(
        "sq-dative",
        ["Kime? (-e hâli)", "Rasa dhanore"],
        ["Birine vermek, söylemek, yardım etmek", "Kujt?"],
        [
          `
"Kime?" sorusunun cevabı **dhanore**dir. Türkçedeki "Agim'**e** veriyorum".
| | Özne | Kime? |
| eril -i | djali | djal**it** |
| eril -u | shoku | shok**ut** |
| dişil | nëna, lulja | nën**ës**, lul**es** |
| belirsiz eril / dişil | një djalë / një vajzë | një djal**i** / një vajz**e** |
| çoğul | shokët | shok**ëve** |
Fiilin önünde her zaman küçük kelime bulunur: tekil için **i** (ona), çoğul için **u** (onlara).
> **I** jap librin **shokut**. = Kitabı arkadaşa veriyorum.
> **I** telefonoj **nënës**. = Anneye telefon ediyorum.
> **U** them **fëmijëve**. = Çocuklara söylüyorum.
! Yer yön için dhanore kullanılmaz: "okula" = **në shkollë**.
`,
          `
**Dhanorja** i përgjigjet pyetjes kujt? Në turqisht: mbaresa **-a / -e**.
| | Emërore | Dhanore |
| mashkullore -i | djali | djal**it** |
| mashkullore -u | shoku | shok**ut** |
| femërore | nëna, lulja | nën**ës**, lul**es** |
| e pashquar | një djalë / një vajzë | një djal**i** / një vajz**e** |
| shumës | shokët | shok**ëve** |
Para foljes vjen trajta e shkurtër: **i** (njëjës) ose **u** (shumës).
> **I** jap librin **shokut**. = Kitabı arkadaşa veriyorum.
> **I** telefonoj **nënës**. = Anneye telefon ediyorum.
> **U** them **fëmijëve**. = Çocuklara söylüyorum.
! Në turqisht mbaresa -a / -e tregon edhe drejtimin: okula (në shkollë).
`,
        ],
        [
          ["I jap librin shokut.", "Kitabı arkadaşa veriyorum."],
          ["I telefonoj nënës.", "Anneye telefon ediyorum."],
          ["I them mësuesit.", "Öğretmene söylüyorum."],
          ["U them fëmijëve.", "Çocuklara söylüyorum."],
          ["I ndihmoj babait.", "Babaya yardım ediyorum."],
          ["I shkruaj një shoku.", "Bir arkadaşa yazıyorum."],
          ["Kujt ia jep?", "Kime veriyorsun?"],
          ["Ia jap vajzës.", "Kıza veriyorum."],
        ],
      ),
      grammar(
        "sq-genitive",
        ["Kimin? (-in hâli)", "Rasa gjinore"],
        ["Kitabın sahibi, evin kapısı", "I kujt? E kujt?"],
        [
          `
Türkçede önce sahip gelir (Agim'**in** kitab**ı**). Arnavutçada **tersi**: önce sahip olunan şey, sonra **i / e / të / së**, sonra sahip.
| Arnavutça | Kelimesi kelimesine |
| libri **i** Agimit | kitap – (bağ) – Agim'in |
| dera **e** shtëpisë | kapı – (bağ) – evin |
Bağ kelimesi **önündeki** isme uyar:
- Eril isimden sonra **i**: libri **i** Agimit.
- Dişil isimden sonra **e**: çanta **e** Agimit.
- Belirli çoğuldan sonra **e**: librat **e** Agimit.
- Belirsizden ve çekimli hâlden sonra çoğunlukla **të**: një shok **të** Agimit (Agim'in bir arkadaşını).
Sahibin eki dhanore ile aynıdır: -it, -ut, -ës, -ve.
> qendra **e qytetit** = şehir merkezi
> numri **i telefonit** = telefon numarası
`,
          `
Në shqip sendi vjen i pari, pastaj nyja **i / e / të / së**, pastaj pronari. Në turqisht është e kundërta: Agim'**in** kitab**ı**.
| Shqip | Turqisht |
| libri **i** Agimit | Agim'in kitabı |
| dera **e** shtëpisë | evin kapısı |
Nyja përshtatet me emrin që ka **përpara**:
- pas mashkullores **i**: libri **i** Agimit
- pas femërores **e**: çanta **e** Agimit
- pas shumësit të shquar **e**: librat **e** Agimit
- pas trajtës së pashquar në kallëzore **të**: një shok **të** Agimit
> qendra **e qytetit** = şehir merkezi
> numri **i telefonit** = telefon numarası
`,
        ],
        [
          ["libri i Agimit", "Agim'in kitabı"],
          ["çanta e vajzës", "kızın çantası"],
          ["dera e shtëpisë", "evin kapısı"],
          ["qendra e qytetit", "şehir merkezi"],
          ["numri i telefonit", "telefon numarası"],
          ["emri i rrugës", "sokağın adı"],
          ["vëllai i nënës", "annenin erkek kardeşi"],
          ["Kjo është vetura e babait.", "Bu, babanın arabası."],
        ],
      ),
      grammar(
        "sq-prepositions",
        ["Edatlar: në, me, nga, te…", "Parafjalët"],
        ["Nerede, kiminle, nereden?", "Në, me, pa, për, nga, te, prej"],
        [
          `
Türkçede -de, -den, ile **arkaya** eklenir; Arnavutçada edat isimden **önce** gelir ve ismin hâlini belirler.
| Edat | Anlamı | İsim | Örnek |
| **në** | -de, -e | kallëzore | **në** shkollë, **në** banesën e re |
| **me** | ile | kallëzore | **me** shokun |
| **pa** | -siz | kallëzore | **pa** sheqer |
| **për** | için, hakkında | kallëzore | **për** ty |
| **mbi / nën** | üstünde / altında | kallëzore | **mbi** tavolinë |
| **nga** | -den | emërore | **nga** shkolla |
| **te / tek** | -in yanında, -e | emërore | **te** mjeku |
| **prej** | -den (malzeme, zaman) | rrjedhore | **prej** druri |
| **afër, para, pas** | yakın, önce, sonra | rrjedhore | **afër** shtëpisë, **pas** punës |
! **Në** yer içindir, **te** kişi ya da belli bir nokta içindir: në spital (hastanede), te mjeku (doktorda).
`,
          `
Parafjala vjen para emrit dhe kërkon një rasë. Në turqisht roli i saj kryhet nga mbaresat ose fjalë që vijnë **pas** emrit.
| Parafjala | Rasa | Turqisht | Shembulli |
| **në** | kallëzore | -de, -e | **në** shkollë |
| **me** | kallëzore | ile | **me** shokun |
| **pa** | kallëzore | -siz | **pa** sheqer |
| **për** | kallëzore | için | **për** ty |
| **mbi / nën** | kallëzore | üstünde / altında | **mbi** tavolinë |
| **nga** | emërore | -den | **nga** shkolla |
| **te / tek** | emërore | -in yanında | **te** mjeku |
| **prej** | rrjedhore | -den | **prej** druri |
| **afër, para, pas** | rrjedhore | yakın, önce, sonra | **pas** punës |
`,
        ],
        [
          ["në shkollë", "okulda"],
          ["me shokun", "arkadaşla"],
          ["pa sheqer", "şekersiz"],
          ["për ty", "senin için"],
          ["mbi tavolinë", "masanın üstünde"],
          ["nën tavolinë", "masanın altında"],
          ["nga puna", "işten"],
          ["te mjeku", "doktorda, doktora"],
          ["afër shtëpisë", "evin yakınında"],
          ["pas punës", "işten sonra"],
        ],
      ),
    ]),

    // ------------------------------------------------------------------ 4. Adjectives, pronouns, numbers
    unit("sq-adjectives-pronouns", ["4. Sıfatlar, zamirler, sayılar", "4. Mbiemrat, përemrat, numërorët"], [
      grammar(
        "sq-adjectives-article",
        ["Sıfatlar: i mirë, e mirë", "Mbiemrat e nyjshëm"],
        ["Güzel ev, büyük şehir", "Mbiemra me nyjë"],
        [
          `
Sıfat isimden **sonra** gelir (Türkçenin tersi) ve çoğunun önünde küçük bir **nyje** vardır: eril **i**, dişil **e**, çoğul **të**.
| | "bir iyi …" | "… iyidir" |
| eril | një shok **i mirë** | Shoku është **i mirë**. |
| dişil | një shkollë **e mirë** | Shkolla është **e mirë**. |
| eril çoğul | shokë **të mirë** | Shokët janë **të mirë**. |
| dişil çoğul | shkolla **të mira** | Shkollat janë **të mira**. |
Bazı sıfatlar dişilde kendisi de değişir:
| Eril | Dişil | Anlamı |
| i madh | e madhe | büyük |
| i vogël | e vogël | küçük |
| i ri | e re | yeni, genç |
| i vjetër | e vjetër | eski |
| i bukur | e bukur | güzel |
! Kadınsan kendin için **e** kullan: "Jam **e** lodhur" (Yorgunum). Erkeksen: "Jam **i** lodhur".
`,
          `
Mbiemri vjen **pas** emrit; në turqisht vjen para tij dhe nuk ndryshon kurrë. Mbiemrat e nyjshëm kanë nyjën **i, e, të**.
| | Me emër | Në kallëzues |
| mashkullore | një shok **i mirë** | Shoku është **i mirë**. |
| femërore | një shkollë **e mirë** | Shkolla është **e mirë**. |
| shumës mashk. | shokë **të mirë** | Shokët janë **të mirë**. |
| shumës fem. | shkolla **të mira** | Shkollat janë **të mira**. |
| Mashkullore | Femërore | Turqisht |
| i madh | e madhe | büyük |
| i vogël | e vogël | küçük |
| i ri | e re | yeni, genç |
| i vjetër | e vjetër | eski |
| i bukur | e bukur | güzel |
`,
        ],
        [
          ["i madh / e madhe", "büyük"],
          ["i vogël / e vogël", "küçük"],
          ["i mirë / e mirë", "iyi"],
          ["i keq / e keqe", "kötü"],
          ["i ri / e re", "yeni, genç"],
          ["i vjetër / e vjetër", "eski"],
          ["i bukur / e bukur", "güzel"],
          ["një qytet i madh", "büyük bir şehir"],
          ["një shtëpi e bukur", "güzel bir ev"],
        ],
      ),
      grammar(
        "sq-adjectives-plain",
        ["Nyjesiz sıfatlar", "Mbiemrat e panyjshëm"],
        ["Milletler, modern, ilginç", "Shqiptar, modern, interesant"],
        [
          `
Bazı sıfatların önünde nyje **yoktur**. Dişilde sonlarına **-e** alırlar.
| Eril | Dişil | Anlamı |
| shqiptar | shqiptar**e** | Arnavut |
| turk | turk**e** | Türk |
| kosovar | kosovar**e** | Kosovalı |
| modern | modern**e** | modern |
| interesant | interesant**e** | ilginç |
| punëtor | punëtor**e** | çalışkan |
> një djalë **punëtor** = çalışkan bir oğlan
> një vajzë **punëtore** = çalışkan bir kız
> një film **interesant** = ilginç bir film
! Dil adı için zarf kullanılır: "Flas **shqip**, **turqisht**" (Arnavutça, Türkçe konuşuyorum). Sıfat hâli başka: gjuha **shqipe** (Arnavut dili).
`,
          `
Disa mbiemra nuk kanë nyjë. Në femërore marrin **-e**.
| Mashkullore | Femërore | Turqisht |
| shqiptar | shqiptar**e** | Arnavut |
| turk | turk**e** | Türk |
| kosovar | kosovar**e** | Kosovalı |
| modern | modern**e** | modern |
| interesant | interesant**e** | ilginç |
| punëtor | punëtor**e** | çalışkan |
> një djalë **punëtor** = çalışkan bir oğlan
> një vajzë **punëtore** = çalışkan bir kız
! Për gjuhët: flas **shqip**, **turqisht**, por gjuha **shqipe**, gjuha **turke**.
`,
        ],
        [
          ["shqiptar / shqiptare", "Arnavut"],
          ["kosovar / kosovare", "Kosovalı"],
          ["punëtor / punëtore", "çalışkan"],
          ["një film interesant", "ilginç bir film"],
          ["një vajzë punëtore", "çalışkan bir kız"],
          ["gjuha shqipe", "Arnavut dili"],
          ["Flas pak shqip.", "Biraz Arnavutça konuşuyorum."],
          ["Flas turqisht.", "Türkçe konuşuyorum."],
        ],
      ),
      grammar(
        "sq-comparison",
        ["Daha iyi, en iyi", "Shkallët e mbiemrit"],
        ["Karşılaştırmak", "Më i mirë se…"],
        [
          `
| Derece | Nasıl? | Örnek |
| daha | **më** + sıfat | **më** i lirë (daha ucuz) |
| -den daha | **më** … **se** | **më** i madh **se** ti (senden büyük) |
| en | belirli hâl + **më** | shoku **më i mirë** (en iyi arkadaş) |
| çok | **shumë** | **shumë** i shtrenjtë (çok pahalı) |
| kadar | **po aq … sa** | **po aq** i gjatë **sa** unë (benim kadar uzun) |
> Prishtina është **më e madhe se** Prizreni. = Priştine, Prizren'den daha büyük.
> Kjo është **më e lira**. = Bu en ucuzu.
! Kosova'da konuşurken **më** yerine **ma**: ma mirë, ma i lirë.
`,
          `
| Shkalla | Si formohet | Shembulli |
| krahasore | **më** + mbiemër | **më** i lirë |
| krahasore me "se" | **më** … **se** | **më** i madh **se** ti |
| sipërore | emër i shquar + **më** | shoku **më i mirë** |
| me "shumë" | **shumë** | **shumë** i shtrenjtë |
| barazie | **po aq … sa** | **po aq** i gjatë **sa** unë |
> Prishtina është **më e madhe se** Prizreni. = Priştine, Prizren'den daha büyük.
> Kjo është **më e lira**. = Bu en ucuzu.
Në turqisht: **daha** (më), **en** (sipërore), **çok** (shumë).
`,
        ],
        [
          ["më mirë", "daha iyi", "Kosova'da: ma mirë", "Në Kosovë: ma mirë"],
          ["më i lirë", "daha ucuz"],
          ["më i shtrenjtë", "daha pahalı"],
          ["shumë i shtrenjtë", "çok pahalı"],
          ["shoku im më i mirë", "en iyi arkadaşım"],
          ["Ti je më i madh se unë.", "Sen benden büyüksün."],
          ["Kjo është më e lira.", "Bu en ucuzu."],
          ["më ngadalë", "daha yavaş"],
        ],
      ),
      grammar(
        "sq-possessives",
        ["Benim, senin, onun", "Përemrat pronorë"],
        ["Evim, araban, arkadaşı", "Im, yt, i tij, ynë, juaj"],
        [
          `
Türkçede ek (ev-**im**), Arnavutçada ayrı kelime; isimden **sonra** gelir ve isim **belirli** hâldedir.
| Kimin? | Eril isim | Dişil isim |
| benim | libri **im** | shtëpia **ime** |
| senin | libri **yt** | shtëpia **jote** |
| onun (erkek) | libri **i tij** | shtëpia **e tij** |
| onun (kadın) | libri **i saj** | shtëpia **e saj** |
| bizim | libri **ynë** | shtëpia **jonë** |
| sizin | libri **juaj** | shtëpia **juaj** |
| onların | libri **i tyre** | shtëpia **e tyre** |
Çoğulda: librat **e mi** (kitaplarım), shoqet **e mia** (kız arkadaşlarım).
Nesne olunca değişir: "E shoh shokun **tim**" (arkadaşımı görüyorum), "motrën **time**" (kız kardeşimi).
! Kosova'da: libri **jem**, shpia **jeme**, shoku **jot**.
`,
          `
Përemri pronor vjen pas emrit të shquar. Në turqisht është mbaresë: ev-**im** (shtëpia ime).
| E kujt? | Mashkullore | Femërore |
| unë | libri **im** | shtëpia **ime** |
| ti | libri **yt** | shtëpia **jote** |
| ai | libri **i tij** | shtëpia **e tij** |
| ajo | libri **i saj** | shtëpia **e saj** |
| ne | libri **ynë** | shtëpia **jonë** |
| ju | libri **juaj** | shtëpia **juaj** |
| ata / ato | libri **i tyre** | shtëpia **e tyre** |
Në kallëzore: shokun **tim**, motrën **time**, shokun **tënd**, motrën **tënde**.
`,
        ],
        [
          ["shoku im", "arkadaşım", "Kosova'da: shoku jem", "Në Kosovë: shoku jem"],
          ["shtëpia ime", "evim"],
          ["emri yt", "senin adın"],
          ["motra jote", "kız kardeşin"],
          ["vetura e tij", "onun arabası (erkeğin)"],
          ["çanta e saj", "onun çantası (kadının)"],
          ["shteti ynë", "bizim devletimiz"],
          ["shkolla jonë", "okulumuz"],
          ["adresa juaj", "adresiniz"],
        ],
      ),
      grammar(
        "sq-demonstratives",
        ["Bu, şu, o", "Përemrat dëftorë"],
        ["Bir şeyi göstermek", "Ky, kjo, ai, ajo"],
        [
          `
| | Yakın (bu) | Uzak (o, şu) |
| eril | **ky** | **ai** |
| dişil | **kjo** | **ajo** |
| eril çoğul | **këta** | **ata** |
| dişil çoğul | **këto** | **ato** |
Nesne olunca tekilde ikisi de **këtë** (bunu) ve **atë** (onu) olur.
> **Ky** është vëllai im. = Bu benim erkek kardeşim.
> **Kjo** është motra ime. = Bu benim kız kardeşim.
> Dua **këtë**. = Bunu istiyorum.
Adını bilmediğin şeyi sorarken dişil kullan: "Çfarë është **kjo**?"
! Priştine'de vurgulu: qiky, qikjo, qit (bunu).
`,
          `
| | Afër | Larg |
| mashkullore | **ky** | **ai** |
| femërore | **kjo** | **ajo** |
| shumës mashk. | **këta** | **ata** |
| shumës fem. | **këto** | **ato** |
Në kallëzore: **këtë**, **atë**.
> **Ky** është vëllai im. = Bu benim erkek kardeşim.
> **Kjo** është motra ime. = Bu benim kız kardeşim.
> Dua **këtë**. = Bunu istiyorum.
Turqishtja ka tri largësi: **bu** (këtu), **şu** (aty, duke treguar), **o** (atje).
`,
        ],
        [
          ["Ky është vëllai im.", "Bu benim erkek kardeşim."],
          ["Kjo është motra ime.", "Bu benim kız kardeşim."],
          ["Dua këtë.", "Bunu istiyorum."],
          ["Dua atë.", "Onu istiyorum."],
          ["ky libër", "bu kitap"],
          ["kjo rrugë", "bu yol"],
          ["këta njerëz", "bu insanlar"],
          ["këto shtëpi", "bu evler"],
        ],
      ),
      grammar(
        "sq-numerals",
        ["Sayılar: 11 – 1000 ve sıra", "Numërorët: 11 – 1000 dhe rreshtorët"],
        ["Fiyat, yıl, kat", "Çmimi, viti, kati"],
        [
          `
| Aralık | Kural | Örnek |
| 11 – 19 | sayı + **mbëdhjetë** | 11 një**mbëdhjetë**, 12 dy**mbëdhjetë**, 15 pesë**mbëdhjetë** |
| 20, 40 | **-zet** | 20 një**zet**, 40 dy**zet** |
| 30, 50 – 90 | **-dhjetë** | 30 tri**dhjetë**, 50 pesë**dhjetë** |
| ara sayılar | **e** (ve) ile | 21 njëzet **e** një, 35 tridhjetë **e** pesë |
| 100, 1000 | bitişik / ayrı | 100 njëqind, 200 dyqind, 1000 një mijë |
## Sıra sayıları
Nyje alırlar: **i parë** (birinci), **i dytë**, **i tretë**, **i katërt**, **i pestë**. Dişil: **e parë**, **e dytë**…
> kati **i dytë** = ikinci kat
> klasa **e parë** = birinci sınıf
! 20 ve 40 neden farklı? "zet" eskiden "yirmi" demekti: njëzet = bir yirmi, dyzet = iki yirmi.
`,
          `
| Numrat | Rregulla | Shembuj |
| 11 – 19 | numri + **mbëdhjetë** | një**mbëdhjetë**, dy**mbëdhjetë**, pesë**mbëdhjetë** |
| 20, 40 | **-zet** | një**zet**, dy**zet** |
| 30, 50 – 90 | **-dhjetë** | tri**dhjetë**, pesë**dhjetë** |
| të përbërë | me **e** | njëzet **e** një |
| 100, 1000 | | njëqind, dyqind, një mijë |
## Numërorët rreshtorë
**i parë / e parë**, **i dytë / e dytë**, **i tretë**, **i katërt**, **i pestë**.
> kati **i dytë** = ikinci kat
> klasa **e parë** = birinci sınıf
Në turqisht rreshtorët kanë mbaresën **-inci**: birinci, ikinci, üçüncü.
`,
        ],
        [
          ["njëmbëdhjetë", "on bir"],
          ["dymbëdhjetë", "on iki"],
          ["pesëmbëdhjetë", "on beş"],
          ["njëzet", "yirmi"],
          ["tridhjetë", "otuz"],
          ["dyzet", "kırk"],
          ["pesëdhjetë", "elli"],
          ["njëqind", "yüz (100)"],
          ["një mijë", "bin"],
          ["kati i dytë", "ikinci kat"],
        ],
      ),
      grammar(
        "sq-adverbs",
        ["Zarflar: ne zaman, nerede, nasıl?", "Ndajfoljet"],
        ["Şimdi, burada, yavaşça", "E kohës, e vendit, e mënyrës, e sasisë"],
        [
          `
Zarflar değişmez: cinsiyetleri, çoğulları yok.
| Zaman | Yer | Tarz | Miktar |
| tani (şimdi) | këtu (burada) | mirë (iyi) | shumë (çok) |
| gjithmonë (her zaman) | atje (orada) | keq (kötü) | pak (az) |
| shpesh (sık sık) | lart (yukarıda) | shpejt (hızlı) | mjaft (yeterince) |
| kurrë (asla) | poshtë (aşağıda) | ngadalë (yavaş) | tepër (fazla) |
| më vonë (sonra) | brenda, jashtë (içeride, dışarıda) | bashkë (birlikte) | aspak (hiç) |
Dil ve millet zarfları **-isht** ile biter: turq**isht** (Türkçe), angl**isht** (İngilizce), gjerman**isht** (Almanca).
> Fol **ngadalë**. = Yavaş konuş.
> Ai flet **mirë**. = O iyi konuşuyor.
! Sıfatla karıştırma: "Ai është **i mirë**" (O iyi biri), "Ai është **mirë**" (O iyi, sağlığı yerinde).
`,
          `
Ndajfolja nuk ndryshon: s'ka gjini as numër.
| Kohe | Vendi | Mënyre | Sasie |
| tani | këtu | mirë | shumë |
| gjithmonë | atje | keq | pak |
| shpesh | lart | shpejt | mjaft |
| kurrë | poshtë | ngadalë | tepër |
| më vonë | brenda, jashtë | bashkë | aspak |
> Fol **ngadalë**. = Yavaş konuş.
> Ai flet **mirë**. = O iyi konuşuyor.
! Dalloje nga mbiemri: "Ai është **i mirë**" (karakteri), "Ai është **mirë**" (shëndeti).
`,
        ],
        [
          ["tani", "şimdi", "Kosova'da: tash", "Në Kosovë: tash"],
          ["gjithmonë", "her zaman"],
          ["shpesh", "sık sık"],
          ["këtu", "burada"],
          ["atje", "orada"],
          ["brenda", "içeride"],
          ["jashtë", "dışarıda"],
          ["shpejt", "hızlı"],
          ["ngadalë", "yavaş", "Kosova'da: kadal, avash", "Në Kosovë: kadal, avash"],
          ["bashkë", "birlikte"],
        ],
      ),
      grammar(
        "sq-object-pronouns",
        ["Beni, bana, onu, ona", "Trajtat e shkurtra"],
        ["Fiilin önündeki küçük kelimeler", "Më, të, e, i, na, ju, u"],
        [
          `
Bu küçük kelimeler fiilin **hemen önünde** durur. Arnavutça onlarsız konuşulmaz.
| Kişi | Kimi? | Kime? |
| ben | **më** (beni) | **më** (bana) |
| sen | **të** (seni) | **të** (sana) |
| o | **e** (onu) | **i** (ona) |
| biz | **na** (bizi) | **na** (bize) |
| siz | **ju** (sizi) | **ju** (size) |
| onlar | **i** (onları) | **u** (onlara) |
## İkisi bir arada
"Bana onu", "sana onu" birleşir:
| Birleşme | Sonuç | Örnek |
| më + e | **ma** | **Ma** jep! (Onu bana ver!) |
| të + e | **ta** | **Ta** jap. (Onu sana veriyorum.) |
| i + e | **ia** | **Ia** jap. (Onu ona veriyorum.) |
| u + e | **ua** | **Ua** jap. (Onu onlara veriyorum.) |
> **Të** dua. = Seni seviyorum.
> **Më** ndihmon? = Bana yardım eder misin?
`,
          `
Trajtat e shkurtra qëndrojnë menjëherë para foljes.
| Veta | Kallëzore (kë?) | Dhanore (kujt?) |
| unë | **më** | **më** |
| ti | **të** | **të** |
| ai / ajo | **e** | **i** |
| ne | **na** | **na** |
| ju | **ju** | **ju** |
| ata / ato | **i** | **u** |
## Trajtat e bashkuara
| Bashkimi | Rezultati | Shembulli |
| më + e | **ma** | **Ma** jep! |
| të + e | **ta** | **Ta** jap. |
| i + e | **ia** | **Ia** jap. |
| u + e | **ua** | **Ua** jap. |
> **Të** dua. = Seni seviyorum.
> **Më** ndihmon? = Bana yardım eder misin?
Turqishtja përdor përemra të plotë: beni, bana, seni, sana, onu, ona.
`,
        ],
        [
          ["Të dua.", "Seni seviyorum."],
          ["Më ndihmo!", "Bana yardım et!"],
          ["E shoh.", "Onu görüyorum."],
          ["Na pritni!", "Bizi bekleyin!"],
          ["Ju kuptoj.", "Sizi anlıyorum."],
          ["Ma jep!", "Onu bana ver!"],
          ["Ta jap nesër.", "Onu sana yarın veririm."],
          ["I njoh.", "Onları tanıyorum."],
        ],
      ),
    ]),

    // ------------------------------------------------------------------ 5. Verbs
    unit("sq-verbs", ["5. Fiiller", "5. Foljet"], [
      grammar(
        "sq-verbs-oj",
        ["Şimdiki zaman: punoj", "Koha e tashme: punoj"],
        ["Fiillerin en kalabalık grubu", "Foljet me -oj"],
        [
          `
Sözlükte fiil "ben" hâliyle durur: **punoj** = çalışıyorum. -oj ile bitenler en büyük gruptur ve hepsi aynı çekilir.
| Kişi | punoj (çalışmak) | Ek |
| unë | puno**j** | -j |
| ti | puno**n** | -n |
| ai / ajo | puno**n** | -n |
| ne | puno**jmë** | -jmë |
| ju | puno**ni** | -ni |
| ata / ato | puno**jnë** | -jnë |
Aynı böyle: **mësoj** (öğreniyorum), **jetoj** (yaşıyorum), **shikoj** (bakıyorum), **filloj** (başlıyorum), **mendoj** (düşünüyorum), **kërkoj** (arıyorum, istiyorum), **dëgjoj** (dinliyorum).
! Arnavutçada şimdiki zaman hem "çalışıyorum" hem "çalışırım" demektir.
`,
          `
Folja në fjalor jepet në vetën e parë: **punoj**. Foljet me -oj zgjedhohen të gjitha njësoj.
| Veta | punoj | Mbaresa |
| unë | puno**j** | -j |
| ti | puno**n** | -n |
| ai / ajo | puno**n** | -n |
| ne | puno**jmë** | -jmë |
| ju | puno**ni** | -ni |
| ata / ato | puno**jnë** | -jnë |
Njësoj: **mësoj, jetoj, shikoj, filloj, mendoj, kërkoj, dëgjoj**.
! Turqishtja dallon "çalışıyorum" (po punoj) dhe "çalışırım" (punoj zakonisht).
`,
        ],
        [
          ["Punoj në Prishtinë.", "Priştine'de çalışıyorum."],
          ["Ku jeton?", "Nerede yaşıyorsun?"],
          ["Ajo mëson turqisht.", "O Türkçe öğreniyor."],
          ["Fillojmë në orën tetë.", "Saat sekizde başlıyoruz."],
          ["Çfarë kërkoni?", "Ne arıyorsunuz?"],
          ["Ata punojnë natën.", "Onlar gece çalışıyor."],
          ["mësoj", "öğreniyorum"],
          ["mendoj", "düşünüyorum"],
          ["dëgjoj", "dinliyorum"],
        ],
      ),
      grammar(
        "sq-verbs-consonant",
        ["Hap, mbyll, laj", "Foljet hap, mbyll, laj"],
        ["Ünsüzle ve -j ile biten fiiller", "Foljet me bashkëtingëllore dhe me -aj"],
        [
          `
Ünsüzle biten fiillerde tekilin üç kişisi **aynıdır**; kim olduğunu zamir ya da bağlam söyler.
| Kişi | hap (açmak) | laj (yıkamak) |
| unë | hap | laj |
| ti | hap | la**n** |
| ai / ajo | hap | la**n** |
| ne | hap**im** | laj**më** |
| ju | hap**ni** | la**ni** |
| ata / ato | hap**in** | laj**në** |
**hap** gibi: **mbyll** (kapatmak), **ndal** (durmak), **vesh** (giymek), **kap** (tutmak), **pjek** (pişirmek; ti pjek).
**laj** gibi: **luaj** (oynamak: luan, luajmë), **shkruaj** (yazmak: shkruan), **paguaj** (ödemek: paguan), **blej** (satın almak: blen).
> **Hap** derën. = Kapıyı açıyorum / açıyorsun / açıyor.
> Ju **paguani** në arkë. = Kasada ödüyorsunuz.
`,
          `
Te foljet me bashkëtingëllore tri vetat e njëjësit janë **njësoj**.
| Veta | hap | laj |
| unë | hap | laj |
| ti | hap | la**n** |
| ai / ajo | hap | la**n** |
| ne | hap**im** | laj**më** |
| ju | hap**ni** | la**ni** |
| ata / ato | hap**in** | laj**në** |
Si **hap**: mbyll, ndal, vesh, kap. Si **laj**: luaj, shkruaj, paguaj, blej.
> **Hap** derën. = Kapıyı açıyorum.
> Ju **paguani** në arkë. = Kasada ödüyorsunuz.
`,
        ],
        [
          ["Hap dritaren.", "Pencereyi açıyorum."],
          ["E mbyllim në orën nëntë.", "Saat dokuzda kapatıyoruz."],
          ["Laj enët.", "Bulaşıkları yıkıyorum."],
          ["Fëmijët luajnë.", "Çocuklar oynuyor."],
          ["Ku paguaj?", "Nerede ödüyorum?"],
          ["Ajo shkruan një mesazh.", "O bir mesaj yazıyor."],
          ["Blej bukë çdo ditë.", "Her gün ekmek alıyorum."],
          ["Autobusi ndalet këtu.", "Otobüs burada duruyor."],
        ],
      ),
      grammar(
        "sq-verbs-irregular",
        ["En sık düzensiz fiiller", "Foljet e parregullta"],
        ["Dua, vij, shoh, them, jap, di", "Dua, vij, shoh, them, jap, di"],
        [
          `
Bunları her gün duyacaksın. Az ama çok kullanılırlar: tabloyu birkaç kez sesli oku.
| | dua (istemek) | vij (gelmek) | shoh (görmek) | them (demek) |
| unë | dua | vij | shoh | them |
| ti | **do** | **vjen** | **sheh** | **thua** |
| ai / ajo | **do** | **vjen** | **sheh** | **thotë** |
| ne | duam | vijmë | shohim | themi |
| ju | **doni** | **vini** | **shihni** | **thoni** |
| ata / ato | duan | vijnë | shohin | thonë |

| | jap (vermek) | marr (almak) | ha (yemek) | di (bilmek) |
| unë | jap | marr | ha | di |
| ti | **jep** | **merr** | ha | di |
| ai / ajo | **jep** | **merr** | ha | di |
| ne | japim | marrim | hamë | dimë |
| ju | **jepni** | **merrni** | hani | dini |
| ata / ato | japin | marrin | hanë | dinë |
! **Pi** (içmek) de ha gibi: pi, pi, pi, pimë, pini, pinë. **Flas** (konuşmak): flas, flet, flet, flasim, flisni, flasin.
`,
          `
| | dua | vij | shoh | them |
| unë | dua | vij | shoh | them |
| ti | **do** | **vjen** | **sheh** | **thua** |
| ai / ajo | **do** | **vjen** | **sheh** | **thotë** |
| ne | duam | vijmë | shohim | themi |
| ju | **doni** | **vini** | **shihni** | **thoni** |
| ata / ato | duan | vijnë | shohin | thonë |

| | jap | marr | ha | di |
| unë | jap | marr | ha | di |
| ti | **jep** | **merr** | ha | di |
| ai / ajo | **jep** | **merr** | ha | di |
| ne | japim | marrim | hamë | dimë |
| ju | **jepni** | **merrni** | hani | dini |
| ata / ato | japin | marrin | hanë | dinë |
! **Flas**: flas, flet, flet, flasim, flisni, flasin.
`,
        ],
        [
          ["Çfarë do?", "Ne istiyorsun?"],
          ["Ai vjen nesër.", "O yarın geliyor."],
          ["Nuk shoh mirë.", "İyi görmüyorum."],
          ["Çfarë thotë ai?", "O ne diyor?"],
          ["Më jep një minutë.", "Bana bir dakika ver."],
          ["Merrni një ulëse.", "Bir sandalye alın."],
          ["Hamë bashkë.", "Birlikte yiyoruz."],
          ["A dini shqip?", "Arnavutça biliyor musunuz?"],
          ["Ata flasin shpejt.", "Onlar hızlı konuşuyor."],
        ],
      ),
      grammar(
        "sq-po-now",
        ["Şu anda: po + fiil", "Tani: po + folje"],
        ["Tam şimdi olanı söylemek", "Veprimi që po ndodh"],
        [
          `
Fiilin önüne **po** koyarsan "tam şu anda" anlamı çıkar. Fiilin çekimi değişmez.
| Genel | Şu anda |
| Punoj në bankë. (Bankada çalışırım.) | **Po** punoj. (Şu an çalışıyorum.) |
| Ha mish. (Et yerim.) | **Po** ha. (Şu an yiyorum.) |
Olumsuz: **nuk po** ya da **s'po**.
> **Po** vij! = Geliyorum!
> Çfarë **po** bën? = Ne yapıyorsun?
> **Nuk po** të dëgjoj. = Seni duyamıyorum.
! İki "po" var: tek başına **po** = evet. "Po, po vij." = Evet, geliyorum.
! Kosova'da ayrıca: "Jam **tu** ardhë" ya da "Jam **kah** vij".
`,
          `
**Po** para foljes tregon se veprimi po ndodh tani. Në turqisht: mbaresa **-iyor**.
| Zakonisht | Tani |
| Punoj në bankë. | **Po** punoj. |
| Ha mish. | **Po** ha. |
Mohimi: **nuk po** ose **s'po**.
> **Po** vij! = Geliyorum!
> Çfarë **po** bën? = Ne yapıyorsun?
> **Nuk po** të dëgjoj. = Seni duyamıyorum.
! Mos e ngatërro me "po" si përgjigje: "Po, po vij."
`,
        ],
        [
          ["Po vij!", "Geliyorum!"],
          ["Çfarë po bën?", "Ne yapıyorsun?", "Priştine'de: Çka po bon?", "Në Prishtinë: Çka po bon?"],
          ["Po pres autobusin.", "Otobüsü bekliyorum."],
          ["Po flas në telefon.", "Telefonda konuşuyorum."],
          ["Nuk po të dëgjoj.", "Seni duyamıyorum."],
          ["Po bie shi.", "Yağmur yağıyor."],
          ["Ku po shkon?", "Nereye gidiyorsun?"],
          ["Po gatuajmë darkën.", "Akşam yemeği yapıyoruz."],
        ],
      ),
      grammar(
        "sq-subjunctive",
        ["İstemek, gerekmek: të + fiil", "Mënyra lidhore: të + folje"],
        ["Gitmek istiyorum, gitmem lazım, gidebilirim", "Dua të, duhet të, mund të"],
        [
          `
Standart Arnavutçada "-mek" mastarı yoktur. Onun yerine **të + çekimli fiil** gelir: "Dua **të shkoj**" = (istiyorum ki gideyim) gitmek istiyorum.
| Kişi | të punoj | të jem | të kem | të shkoj |
| unë | të punoj | të jem | të kem | të shkoj |
| ti | të puno**sh** | të je**sh** | të ke**sh** | të shko**sh** |
| ai / ajo | të puno**jë** | të je**të** | të ke**të** | të shko**jë** |
| ne | të punojmë | të jemi | të kemi | të shkojmë |
| ju | të punoni | të jeni | të keni | të shkoni |
| ata / ato | të punojnë | të jenë | të kenë | të shkojnë |
Değişen yalnızca "sen" ve "o".
- **dua të** = -mek istiyorum
- **duhet të** = -mem lazım (duhet hiç değişmez)
- **mund të** = -ebilirim (mund hiç değişmez)
> **Dua të** flas me ty. = Seninle konuşmak istiyorum.
> **Duhet të** shkosh. = Gitmen lazım.
> **A mund të** hyj? = Girebilir miyim?
! Kosova'da bunun yerine **me + fiil** duyarsın: "Du **me shku**", "Duhet **me shku**".
`,
          `
Pas **dua, duhet, mund** folja vjen në mënyrën lidhore, me **të**. Në turqisht: -mek istemek, -mem lazım, -ebilmek.
| Veta | të punoj | të jem | të kem | të shkoj |
| unë | të punoj | të jem | të kem | të shkoj |
| ti | të puno**sh** | të je**sh** | të ke**sh** | të shko**sh** |
| ai / ajo | të puno**jë** | të je**të** | të ke**të** | të shko**jë** |
| ne | të punojmë | të jemi | të kemi | të shkojmë |
| ju | të punoni | të jeni | të keni | të shkoni |
| ata / ato | të punojnë | të jenë | të kenë | të shkojnë |
> **Dua të** flas me ty. = Seninle konuşmak istiyorum.
> **Duhet të** shkosh. = Gitmen lazım.
> **A mund të** hyj? = Girebilir miyim?
! Gegërishtja përdor paskajoren: "due **me shkue**".
`,
        ],
        [
          ["Dua të mësoj shqip.", "Arnavutça öğrenmek istiyorum."],
          ["Duhet të shkoj.", "Gitmem lazım.", "Kosova'da: Duhet me shku.", "Në Kosovë: Duhet me shku."],
          ["A mund të hyj?", "Girebilir miyim?"],
          ["Mund të vish nesër.", "Yarın gelebilirsin."],
          ["Duhet të pushosh.", "Dinlenmen lazım."],
          ["Do të hash diçka?", "Bir şey yemek ister misin?"],
          ["Nuk mund të vij sot.", "Bugün gelemem."],
          ["Duam të blejmë një shtëpi.", "Bir ev almak istiyoruz."],
        ],
      ),
      grammar(
        "sq-future",
        ["Gelecek zaman: do të", "Koha e ardhme: do të"],
        ["Yarın ne yapacaksın?", "Çfarë do të bësh nesër?"],
        [
          `
Gelecek zaman çok kolay: **do të** + önceki dersteki fiil. "Do" hiç değişmez.
| Kişi | punoj | vij |
| unë | **do të** punoj | **do të** vij |
| ti | **do të** punosh | **do të** vish |
| ai / ajo | **do të** punojë | **do të** vijë |
| ne | **do të** punojmë | **do të** vijmë |
| ju | **do të** punoni | **do të** vini |
| ata / ato | **do të** punojnë | **do të** vijnë |
Olumsuz: **nuk do të** punoj ya da **s'do të** punoj.
> Nesër **do të** shkojmë në Pejë. = Yarın İpek'e (Pejë) gideceğiz.
> **Nuk do të** vonohem. = Geç kalmayacağım.
Yakın gelecek için şimdiki zaman da yeter: "Nesër shkoj në Pejë".
! Kosova'da gelecek **kam me** ile söylenir: "Kam me ardhë" = Do të vij.
`,
          `
E ardhmja formohet me **do të** + lidhore. "Do" nuk ndryshon. Në turqisht: mbaresa **-ecek / -acak**.
| Veta | punoj | vij |
| unë | **do të** punoj | **do të** vij |
| ti | **do të** punosh | **do të** vish |
| ai / ajo | **do të** punojë | **do të** vijë |
| ne | **do të** punojmë | **do të** vijmë |
| ju | **do të** punoni | **do të** vini |
| ata / ato | **do të** punojnë | **do të** vijnë |
> Nesër **do të** shkojmë në Pejë. = Yarın İpek'e (Pejë) gideceğiz.
> **Nuk do të** vonohem. = Geç kalmayacağım.
! Në gegërisht: "**kam me** ardhë".
`,
        ],
        [
          ["Do të vij nesër.", "Yarın geleceğim.", "Kosova'da: Kam me ardhë nesër.", "Në Kosovë: Kam me ardhë nesër."],
          ["Do të të telefonoj.", "Seni arayacağım."],
          ["Çfarë do të bësh sonte?", "Bu akşam ne yapacaksın?"],
          ["Do të shkojmë me autobus.", "Otobüsle gideceğiz."],
          ["Nuk do të vonohem.", "Geç kalmayacağım."],
          ["Kur do të kthehesh?", "Ne zaman döneceksin?"],
          ["Do të bjerë shi.", "Yağmur yağacak."],
          ["javën tjetër", "gelecek hafta"],
        ],
      ),
      grammar(
        "sq-perfect",
        ["Geçmiş 1: kam punuar", "E kryera: kam punuar"],
        ["Yaptım, gördüm, gittim", "Kam + pjesore"],
        [
          `
Konuşmada en çok kullanılan geçmiş: **kam** (çekimli) + **pjesore** (fiilin değişmeyen biçimi).
> **Kam punuar** dje. = Dün çalıştım.
> **Ke ngrënë**? = Yemek yedin mi?
## Pjesore nasıl yapılır?
| Fiil | Pjesore | Kural |
| punoj | pun**uar** | -oj → -uar |
| hap | hap**ur** | ünsüz + -ur |
| laj | la**rë** | -j → -rë |
| shkruaj | shkruar | -uaj → -uar |
## Düzensizler
| Fiil | Pjesore | Fiil | Pjesore |
| jam | **qenë** | vij | **ardhur** |
| kam | **pasur** | shoh | **parë** |
| ha | **ngrënë** | them | **thënë** |
| pi | **pirë** | marr | **marrë** |
| jap | **dhënë** | bëj | **bërë** |
! Kosova'da pjesore kısalır: kam punu, kam ardhë, kam hongër, kam pa.
`,
          `
E kryera: **kam** + **pjesore**. Në turqisht përkthehet zakonisht me **-di**.
> **Kam punuar** dje. = Dün çalıştım.
> A **ke ngrënë**? = Yemek yedin mi?
| Folja | Pjesorja | Folja | Pjesorja |
| punoj | punuar | jam | **qenë** |
| hap | hapur | kam | **pasur** |
| laj | larë | vij | **ardhur** |
| shkruaj | shkruar | shoh | **parë** |
| ha | **ngrënë** | them | **thënë** |
| pi | **pirë** | marr | **marrë** |
| jap | **dhënë** | bëj | **bërë** |
! Në gegërisht pjesorja është më e shkurtër: punue, ardhë, pa.
`,
        ],
        [
          ["Kam punuar shumë.", "Çok çalıştım."],
          ["A ke ngrënë?", "Yemek yedin mi?"],
          ["Kam ardhur me taksi.", "Taksiyle geldim."],
          ["Nuk e kam parë.", "Onu görmedim."],
          ["Ku ke qenë?", "Neredeydin (şimdiye kadar)?"],
          ["Kemi pirë kafe.", "Kahve içtik."],
          ["Çfarë ke bërë?", "Ne yaptın?"],
          ["E kam harruar.", "Onu unuttum."],
          ["Kam mësuar shumë.", "Çok şey öğrendim."],
        ],
      ),
      grammar(
        "sq-simple-past",
        ["Geçmiş 2: punova", "E kryera e thjeshtë: punova"],
        ["Dün gittim, geldim, gördüm", "Shkova, erdha, pashë"],
        [
          `
Bitmiş tek bir olayı anlatır; hikâyede ve haberde çok geçer. "Kam punuar" ile anlamı yakındır.
| Kişi | punoj | hap | shkoj |
| unë | pun**ova** | hap**a** | shk**ova** |
| ti | pun**ove** | hap**e** | shk**ove** |
| ai / ajo | pun**oi** | hap**i** | shk**oi** |
| ne | pun**uam** | hap**ëm** | shk**uam** |
| ju | pun**uat** | hap**ët** | shk**uat** |
| ata / ato | pun**uan** | hap**ën** | shk**uan** |
## En sık düzensizler (ben / o)
| Fiil | unë | ai / ajo |
| vij | **erdha** | **erdhi** |
| shoh | **pashë** | **pa** |
| ha | **hëngra** | **hëngri** |
| them | **thashë** | **tha** |
| marr | **mora** | **mori** |
| jap | **dhashë** | **dha** |
| bëj | **bëra** | **bëri** |
| dua | **desha** | **deshi** |
`,
          `
Tregon një veprim të kryer në të kaluarën. Në turqisht: mbaresa **-di**.
| Veta | punoj | hap | shkoj |
| unë | pun**ova** | hap**a** | shk**ova** |
| ti | pun**ove** | hap**e** | shk**ove** |
| ai / ajo | pun**oi** | hap**i** | shk**oi** |
| ne | pun**uam** | hap**ëm** | shk**uam** |
| ju | pun**uat** | hap**ët** | shk**uat** |
| ata / ato | pun**uan** | hap**ën** | shk**uan** |
## Foljet e parregullta
| Folja | unë | ai / ajo |
| vij | **erdha** | **erdhi** |
| shoh | **pashë** | **pa** |
| ha | **hëngra** | **hëngri** |
| them | **thashë** | **tha** |
| marr | **mora** | **mori** |
| jap | **dhashë** | **dha** |
| bëj | **bëra** | **bëri** |
| dua | **desha** | **deshi** |
`,
        ],
        [
          ["Dje shkova në treg.", "Dün pazara gittim."],
          ["Erdha!", "Geldim!"],
          ["Kush erdhi?", "Kim geldi?"],
          ["E pashë filmin.", "Filmi gördüm."],
          ["Çfarë tha?", "Ne dedi?"],
          ["Mora një dhuratë.", "Bir hediye aldım."],
          ["Hëngrëm në restorant.", "Restoranda yedik."],
          ["Puna mbaroi.", "İş bitti."],
          ["U vonuam pak.", "Biraz geç kaldık."],
        ],
      ),
      grammar(
        "sq-imperfect",
        ["Geçmiş 3: punoja", "E pakryera: punoja"],
        ["Eskiden yapardım, yapıyordum", "Çfarë bëje kur ishe i vogël?"],
        [
          `
Geçmişte **süren** ya da **alışkanlık** olan şeyler için: "-iyordum", "-ardım".
| Kişi | punoj | hap | dua |
| unë | puno**ja** | hap**ja** | do**ja** |
| ti | puno**je** | hap**je** | do**je** |
| ai / ajo | pun**onte** | hap**te** | do**nte** |
| ne | pun**onim** | hap**nim** | do**nim** |
| ju | pun**onit** | hap**nit** | do**nit** |
| ata / ato | pun**onin** | hap**nin** | do**nin** |
> Kur **isha** i vogël, **jetoja** në fshat. = Küçükken köyde yaşardım.
> **Po flija** kur ti telefonove. = Sen aradığında uyuyordum.
! Kibar istek: "**Doja** një kafe" (Bir kahve rica edecektim), "Dua"dan daha yumuşaktır.
`,
          `
Tregon veprim që **zgjaste** ose **përsëritej** në të kaluarën. Në turqisht: **-iyordu** ose **-ardı / -erdi**.
| Veta | punoj | hap | dua |
| unë | puno**ja** | hap**ja** | do**ja** |
| ti | puno**je** | hap**je** | do**je** |
| ai / ajo | pun**onte** | hap**te** | do**nte** |
| ne | pun**onim** | hap**nim** | do**nim** |
| ju | pun**onit** | hap**nit** | do**nit** |
| ata / ato | pun**onin** | hap**nin** | do**nin** |
> Kur **isha** i vogël, **jetoja** në fshat. = Küçükken köyde yaşardım.
> **Po flija** kur ti telefonove. = Sen aradığında uyuyordum.
! "**Doja** një kafe" është më e sjellshme se "Dua një kafe".
`,
        ],
        [
          ["Jetoja në Stamboll.", "İstanbul'da yaşıyordum."],
          ["Punonte natën.", "Gece çalışıyordu."],
          ["Doja një kafe.", "Bir kahve rica edecektim."],
          ["Po flija.", "Uyuyordum."],
          ["Kur isha i vogël…", "Ben küçükken…"],
          ["Ishte ftohtë.", "Hava soğuktu."],
          ["Nuk e dija.", "Bilmiyordum."],
          ["Luanim çdo ditë.", "Her gün oynardık."],
        ],
      ),
      grammar(
        "sq-imperative",
        ["Emir ve rica", "Mënyra urdhërore"],
        ["Gel, bekle, bana ver", "Eja, prit, ma jep"],
        [
          `
"Sen" için kısa biçim, "siz" için **-ni** ekli biçim.
| Fiil | Sen | Siz |
| punoj | puno! | puno**ni**! |
| hap | hap! | hap**ni**! |
| pres (beklemek) | prit! | prit**ni**! |
| shkoj | shko! | shko**ni**! |
| vij | **eja!** | **ejani!** |
| jap | jep! | jep**ni**! |
| them | **thuaj!** | **thoni!** |
| rri (oturmak, durmak) | rri! | rri**ni**! |
## Yapma!
**mos** + fiil: **Mos** shko! (Gitme!), **Mos** hapni! (Açmayın!)
## Kibarca
Sonuna **të lutem** (sana) ya da **ju lutem** (size) ekle.
> **Pritni** pak, ju lutem. = Biraz bekleyin lütfen.
! Zamir fiile yapışabilir: hap**e** (onu aç), lër**e** (onu bırak), më ndihmo → ndihmo**më**.
`,
          `
Për **ti** forma e shkurtër, për **ju** shtohet **-ni**.
| Folja | Ti | Ju |
| punoj | puno! | puno**ni**! |
| hap | hap! | hap**ni**! |
| pres | prit! | prit**ni**! |
| shkoj | shko! | shko**ni**! |
| vij | **eja!** | **ejani!** |
| jap | jep! | jep**ni**! |
| them | **thuaj!** | **thoni!** |
Mohimi me **mos**: **Mos** shko!
> **Pritni** pak, ju lutem. = Biraz bekleyin lütfen.
Në turqisht urdhri për "ti" është vetëm rrënja: gel! (eja), dur! (ndal); për "ju": gelin, durun.
`,
        ],
        [
          ["Eja këtu!", "Buraya gel!", "Kosova'da: Hajde!", "Në Kosovë: Hajde!"],
          ["Shko drejt.", "Düz git."],
          ["Hapni derën, ju lutem.", "Kapıyı açın lütfen."],
          ["Mos u shqetëso!", "Merak etme!"],
          ["Uluni, ju lutem.", "Oturun lütfen."],
          ["Shikoje!", "Şuna bak!"],
          ["Më thuaj të vërtetën.", "Bana doğruyu söyle."],
          ["Mos prekni!", "Dokunmayın!"],
        ],
      ),
      grammar(
        "sq-reflexive",
        ["Dönüşlü fiiller: lahem", "Foljet vetvetore: lahem"],
        ["Yıkanmak, giyinmek, adlandırılmak", "Lahem, vishem, quhem"],
        [
          `
**-em** ya da **-hem** ile biten fiiller Türkçedeki "-in, -il, -iş" gibidir: laj (yıkıyorum) → **lahem** (yıkanıyorum).
| Kişi | lahem | quhem (adım …) |
| unë | la**hem** | qu**hem** |
| ti | la**hesh** | qu**hesh** |
| ai / ajo | la**het** | qu**het** |
| ne | la**hemi** | qu**hemi** |
| ju | la**heni** | qu**heni** |
| ata / ato | la**hen** | qu**hen** |
Geçmişte öne **u** gelir: **U** lava (yıkandım), **U** vonova (geciktim), **U** zgjova (uyandım).
> Si **quheni**? = Adınız ne?
> **Shihemi** nesër. = Yarın görüşürüz.
Sık kullanılanlar: **zgjohem** (uyanıyorum), **ngrihem** (kalkıyorum), **vishem** (giyiniyorum), **ulem** (oturuyorum), **ndihem** (hissediyorum), **kthehem** (dönüyorum), **martohem** (evleniyorum).
`,
          `
Foljet me **-em / -hem** tregojnë veprim që bie mbi vetë kryefjalën. Në turqisht: mbaresat **-n, -l, -ş** (yıkanmak, görüşmek).
| Veta | lahem | quhem |
| unë | la**hem** | qu**hem** |
| ti | la**hesh** | qu**hesh** |
| ai / ajo | la**het** | qu**het** |
| ne | la**hemi** | qu**hemi** |
| ju | la**heni** | qu**heni** |
| ata / ato | la**hen** | qu**hen** |
Në të kryerën e thjeshtë vjen **u**: **U** lava, **U** vonova, **U** zgjova.
> Si **quheni**? = Adınız ne?
> **Shihemi** nesër. = Yarın görüşürüz.
`,
        ],
        [
          ["Quhem Arta.", "Adım Arta."],
          ["Zgjohem në orën shtatë.", "Saat yedide uyanıyorum."],
          ["Po vishem.", "Giyiniyorum."],
          ["Ndihem mirë.", "İyi hissediyorum."],
          ["Kthehem shpejt.", "Çabuk dönerim."],
          ["Shihemi nesër.", "Yarın görüşürüz."],
          ["U zgjova vonë.", "Geç uyandım."],
          ["Po martohemi në gusht.", "Ağustosta evleniyoruz."],
        ],
      ),
      grammar(
        "sq-conjunctions",
        ["Cümleleri bağlamak", "Lidhëzat dhe fjalia e përbërë"],
        ["Ve, ama, çünkü, eğer, -en", "Dhe, por, sepse, nëse, që"],
        [
          `
| Bağlaç | Anlamı | Örnek |
| **dhe / e** | ve | çaj **dhe** kafe |
| **ose / apo** | ya da; soruda **apo** | çaj **apo** kafe? |
| **por** | ama | I vogël, **por** i mirë. |
| **sepse** | çünkü | Nuk erdha, **sepse** isha i sëmurë. |
| **prandaj** | bu yüzden | Bie shi, **prandaj** rrimë brenda. |
| **nëse / po të** | eğer | **Nëse** ke kohë, eja. |
| **kur** | -ince, -diği zaman | **Kur** të vish, më telefono. |
| **që** | ki, -en, -diği | libri **që** lexoj |
| **edhe** | de, da (dahi) | **Edhe** unë. |
## Türkçedeki -en / -diği = që
Türkçede sıfat-fiil öne gelir; Arnavutçada **që** ile arkaya eklenir ve hiç değişmez.
> njeriu **që** punon këtu = burada çalışan adam
> libri **që** bleva = aldığım kitap
! Yazıda **i cili / e cila** da görürsün, anlamı "që" ile aynıdır.
`,
          `
| Lidhëza | Turqisht | Shembulli |
| **dhe / e** | ve | çaj **dhe** kafe |
| **ose / apo** | veya / yoksa | çaj **apo** kafe? |
| **por** | ama | I vogël, **por** i mirë. |
| **sepse** | çünkü | Nuk erdha, **sepse** isha i sëmurë. |
| **prandaj** | bu yüzden | Bie shi, **prandaj** rrimë brenda. |
| **nëse** | eğer | **Nëse** ke kohë, eja. |
| **kur** | -ince | **Kur** të vish, më telefono. |
| **që** | -en, -diği | libri **që** lexoj |
| **edhe** | de, da | **Edhe** unë. |
Fjalia me **që** në turqisht vjen **para** emrit, me pjesore:
> njeriu **që** punon këtu = burada çalışan adam
> libri **që** bleva = aldığım kitap
`,
        ],
        [
          ["Çaj apo kafe?", "Çay mı kahve mi?"],
          ["Edhe unë.", "Ben de."],
          ["I vogël, por i mirë.", "Küçük ama iyi."],
          ["Nuk erdha, sepse isha i sëmurë.", "Gelmedim, çünkü hastaydım."],
          ["Nëse ke kohë, eja.", "Vaktin varsa gel."],
          ["Kur të vish, më telefono.", "Gelince beni ara."],
          ["libri që bleva", "aldığım kitap"],
          ["njeriu që punon këtu", "burada çalışan adam"],
          ["prandaj", "bu yüzden"],
        ],
      ),
      grammar(
        "sq-optative",
        ["Dilekler: rrofsh, gëzofsh", "Mënyra dëshirore"],
        ["Arnavutçanın iyi dilek kipi", "Urime e dëshira"],
        [
          `
Arnavutçada yalnızca **iyi dilek** (ve beddua!) için ayrı bir kip vardır: Türkçedeki "-sin, -esin" gibi. Her gün duyarsın.
| Söz | Kelimesi kelimesine | Ne zaman? |
| **Rrofsh!** | Yaşayasın! | teşekkür ederken |
| **E gëzofsh!** | Sevinçle kullanasın! | yeni bir şey alana |
| **Të bëftë mirë!** | Sana iyi gelsin! | yemekte (afiyet olsun) |
| **Të lumshin duart!** | Ellerin dert görmesin! | eline sağlık |
| **Qofsh mirë!** | İyi olasın! | "nasılsın"a cevap, teşekkür |
| **Paç fat!** | Şansın olsun! | iyi şanslar |
| **I ndrittë shpirti!** | Ruhu aydınlansın! | ölen biri için |
| **U trashëgofshi!** | Soyunuz sürsün! | düğünde |
Eki tanı: "sen" için **-sh**, "o" için **-të**, "siz" için **-shi**.
`,
          `
Mënyra **dëshirore** shpreh urim ose mallkim. Në turqisht: -sin, -esin, ose shprehje të gatshme.
| Shprehja | Në turqisht | Kur? |
| **Rrofsh!** | Sağ ol! | kur falënderon |
| **E gëzofsh!** | Güle güle kullan! | për diçka të re |
| **Të bëftë mirë!** | Afiyet olsun! | në tryezë |
| **Të lumshin duart!** | Eline sağlık! | për punë të mirë |
| **Qofsh mirë!** | Sağ ol, iyi ol! | si përgjigje |
| **Paç fat!** | İyi şanslar! | para një prove |
| **I ndrittë shpirti!** | Allah rahmet eylesin! | për të vdekurin |
| **U trashëgofshi!** | Allah bir yastıkta kocatsın! | në dasmë |
Mbaresat: ti **-sh**, ai **-të**, ju **-shi**.
`,
        ],
        [
          ["Rrofsh!", "Sağ ol! (Yaşayasın!)"],
          ["E gëzofsh!", "Güle güle kullan!"],
          ["Të bëftë mirë!", "Afiyet olsun!"],
          ["Të lumshin duart!", "Eline sağlık!"],
          ["Qofsh mirë!", "İyi ol, sağ ol!"],
          ["Paç fat!", "İyi şanslar!"],
          ["U trashëgofshi!", "Bir yastıkta kocayın!"],
          ["I ndrittë shpirti!", "Allah rahmet eylesin!"],
        ],
      ),
    ]),
  ],
);
