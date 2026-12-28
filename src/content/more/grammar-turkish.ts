// The Turkish course from zero: alphabet and grammar, for Albanian speakers. Only in the "learn Turkish" course.
//
// Spelling and sound rules follow the Türk Dil Kurumu (tdk.gov.tr → Yazım Kuralları: büyük ünlü uyumu, küçük ünlü uyumu, ünsüz
// uyumu, soru eki mı, bağlaç olan da / de, kesme işareti, sayıların yazılışı). The order is the usual one of A1–A2 courses.
// Here `tr` is the text being learned and `sq` its meaning; hints explain the Turkish, so this course keeps them.

import { grammar, track, unit } from "./lesson-kit.ts";

export const turkishGrammar = track(
  "turkish-grammar",
  "book",
  ["Alfabe ve dil bilgisi", "Alfabeti dhe gramatika"],
  ["Sıfırdan Türkçe: harfler, ses uyumu, ekler, zamanlar.", "Turqishtja nga zeroja: shkronjat, harmonia e zanoreve, mbaresat, kohët."],
  [
    // ------------------------------------------------------------------ 1. Alphabet and sounds
    unit("tr-alphabet", ["1. Alfabe ve sesler", "1. Alfabeti dhe tingujt"], [
      grammar(
        "tr-letters-1",
        ["Harfler 1: A – Ğ", "Shkronjat 1: A – Ğ"],
        ["C ve Ğ nasıl okunur?", "Si lexohen C dhe Ğ?"],
        [
          `
Türk alfabesinde **29 harf** var: 8 ünlü, 21 ünsüz. q, w, x yoktur. Türkçe yazıldığı gibi okunur.
| Harf | Arnavutçada | Örnek |
| A a | a | **a**raba |
| B b | b | **b**alık |
| C c | **xh** | **c**am |
| Ç ç | ç | **ç**ay |
| D d | d | **d**eniz |
| E e | e | **e**v |
| F f | f | **f**il |
| G g | g | **g**öz |
| Ğ ğ | okunmaz, önündeki ünlüyü uzatır | da**ğ** |
`,
          `
Alfabeti turk ka **29 shkronja**: 8 zanore dhe 21 bashkëtingëllore. Nuk ka q, w, x. Turqishtja lexohet ashtu si shkruhet, dhe çdo shkronjë është një shenjë e vetme.
| Shkronja | Si në shqip | Shembulli |
| A a | a | **a**raba (veturë) |
| B b | b | **b**alık (peshk) |
| C c | **xh** | **c**am (xham) |
| Ç ç | ç | **ç**ay (çaj) |
| D d | d | **d**eniz (det) |
| E e | e | **e**v (shtëpi) |
| F f | f | **f**il (elefant) |
| G g | g | **g**öz (sy) |
| Ğ ğ | nuk lexohet, e zgjat zanoren para saj | da**ğ** (mal) |
! **C** është gjithmonë "xh": cami lexohet "xhami". **Ğ** nuk vjen kurrë në fillim të fjalës: "dağ" lexohet "daa".
`,
        ],
        [
          ["veturë", "araba", "Harf: A a", "Shkronja: A a"],
          ["peshk", "balık", "Harf: B b", "Shkronja: B b"],
          ["xham", "cam", "Harf: C c", "Shkronja: C c, lexohet \"xh\""],
          ["çaj", "çay", "Harf: Ç ç", "Shkronja: Ç ç"],
          ["det", "deniz", "Harf: D d", "Shkronja: D d"],
          ["shtëpi", "ev", "Harf: E e", "Shkronja: E e"],
          ["elefant", "fil", "Harf: F f", "Shkronja: F f"],
          ["sy", "göz", "Harf: G g", "Shkronja: G g"],
          ["mal", "dağ", "Harf: Ğ ğ", "Shkronja: Ğ ğ, nuk lexohet: \"daa\""],
        ],
      ),
      grammar(
        "tr-letters-2",
        ["Harfler 2: H – Ö", "Shkronjat 2: H – Ö"],
        ["Noktalı i, noktasız ı ve ö", "I me pikë, ı pa pikë dhe ö"],
        [
          `
| Harf | Arnavutçada | Örnek |
| H h | h | **h**ava |
| I ı | **ë** (açık, arkada) | **ı**şık |
| İ i | i | **i**p |
| J j | **zh** | **j**andarma |
| K k | k | **k**apı |
| L l | l / ll | **l**imon |
| M m | m | **m**asa |
| N n | n | **n**ehir |
| O o | o | **o**kul |
| Ö ö | dudak "o", dil "e" | **ö**ğretmen |
`,
          `
| Shkronja | Si në shqip | Shembulli |
| H h | h | **h**ava (mot, ajër) |
| I ı | **ë** (e hapur) | **ı**şık (dritë) |
| İ i | i | **i**p (litar) |
| J j | **zh** | **j**andarma (xhandar) |
| K k | k | **k**apı (derë) |
| L l | l ose ll | **l**imon |
| M m | m | **m**asa (tavolinë) |
| N n | n | **n**ehir (lumë) |
| O o | o | **o**kul (shkollë) |
| Ö ö | thuaj "e" me buzë të rrumbullakosura si për "o" | **ö**ğretmen (mësues) |
! **I ı** dhe **İ i** janë dy shkronja të ndryshme. Edhe e madhja ruan pikën: **İ**stanbul, por **I**şık.
`,
        ],
        [
          ["mot, ajër", "hava", "Harf: H h", "Shkronja: H h"],
          ["dritë", "ışık", "Harf: I ı", "Shkronja: I ı, si \"ë\""],
          ["litar", "ip", "Harf: İ i", "Shkronja: İ i"],
          ["xhandar", "jandarma", "Harf: J j", "Shkronja: J j, lexohet \"zh\""],
          ["derë", "kapı", "Harf: K k", "Shkronja: K k"],
          ["limon", "limon", "Harf: L l", "Shkronja: L l"],
          ["tavolinë", "masa", "Harf: M m", "Shkronja: M m"],
          ["lumë", "nehir", "Harf: N n", "Shkronja: N n"],
          ["shkollë", "okul", "Harf: O o", "Shkronja: O o"],
          ["mësues", "öğretmen", "Harf: Ö ö", "Shkronja: Ö ö"],
        ],
      ),
      grammar(
        "tr-letters-3",
        ["Harfler 3: P – Z", "Shkronjat 3: P – Z"],
        ["Ş, Ü ve Y nasıl okunur?", "Si lexohen Ş, Ü dhe Y?"],
        [
          `
| Harf | Arnavutçada | Örnek |
| P p | p | **p**ara |
| R r | r | **r**enk |
| S s | s | **s**u |
| Ş ş | **sh** | **ş**eker |
| T t | t | **t**uz |
| U u | u | **u**çak |
| Ü ü | **y** | **ü**züm |
| V v | v | **v**azo |
| Y y | **j** | **y**ol |
| Z z | z | **z**aman |
`,
          `
| Shkronja | Si në shqip | Shembulli |
| P p | p | **p**ara (para) |
| R r | r | **r**enk (ngjyrë) |
| S s | s | **s**u (ujë) |
| Ş ş | **sh** | **ş**eker (sheqer) |
| T t | t | **t**uz (kripë) |
| U u | u | **u**çak (aeroplan) |
| Ü ü | **y** | **ü**züm (rrush) |
| V v | v | **v**azo |
| Y y | **j** | **y**ol (rrugë) |
| Z z | z | **z**aman (kohë) |
! Kujdes me **Y**: turqisht "yol" lexohet "jol". Tingulli "y" i shqipes atje shkruhet **ü**.
`,
        ],
        [
          ["para", "para", "Harf: P p", "Shkronja: P p"],
          ["ngjyrë", "renk", "Harf: R r", "Shkronja: R r"],
          ["ujë", "su", "Harf: S s", "Shkronja: S s"],
          ["sheqer", "şeker", "Harf: Ş ş", "Shkronja: Ş ş, lexohet \"sh\""],
          ["kripë", "tuz", "Harf: T t", "Shkronja: T t"],
          ["aeroplan", "uçak", "Harf: U u", "Shkronja: U u"],
          ["rrush", "üzüm", "Harf: Ü ü", "Shkronja: Ü ü, si \"y\""],
          ["vazo", "vazo", "Harf: V v", "Shkronja: V v"],
          ["rrugë", "yol", "Harf: Y y", "Shkronja: Y y, si \"j\""],
          ["kohë", "zaman", "Harf: Z z", "Shkronja: Z z"],
        ],
      ),
      grammar(
        "tr-vowel-harmony",
        ["Ünlü uyumu", "Harmonia e zanoreve"],
        ["Türkçenin en önemli kuralı", "Rregulla më e rëndësishme e turqishtes"],
        [
          `
Ekin ünlüsü, kelimenin **son ünlüsüne** uyar.
## Büyük ünlü uyumu: a mı, e mi?
| Son ünlü | Ek | Örnek |
| a, ı, o, u (kalın) | **a** | araba**lar**, okul**da** |
| e, i, ö, ü (ince) | **e** | ev**ler**, köy**de** |
## Küçük ünlü uyumu: ı, i, u, ü?
| Son ünlü | Ek | Örnek |
| a, ı | **ı** | araba**sı**, balık**çı** |
| e, i | **i** | ev**i**, diş**çi** |
| o, u | **u** | okul**u**, yol**cu** |
| ö, ü | **ü** | göz**ü**, süt**çü** |
! -yor, -ken, -leyin ve -ki ekleri değişmez.
`,
          `
Mbaresat në turqisht ndryshojnë zanoren sipas **zanores së fundit** të fjalës. Prandaj çdo mbaresë ka 2 ose 4 forma.
## Me dy forma: a ose e
| Zanorja e fundit | Mbaresa | Shembulli |
| a, ı, o, u (të prapme) | **a** | araba**lar** (vetura), okul**da** (në shkollë) |
| e, i, ö, ü (të përparme) | **e** | ev**ler** (shtëpi), köy**de** (në fshat) |
## Me katër forma: ı, i, u, ü
| Zanorja e fundit | Mbaresa | Shembulli |
| a, ı | **ı** | balık**çı** (peshkatar) |
| e, i | **i** | diş**çi** (dentist) |
| o, u | **u** | yol**cu** (udhëtar) |
| ö, ü | **ü** | süt**çü** (qumështshitës) |
! Mëso vetëm këtë: shiko zanoren e fundit, pastaj zgjidh mbaresën. Mbaresa **-yor** nuk ndryshon kurrë.
`,
        ],
        [
          ["vetura (shumë)", "arabalar", "a → -lar", "a → -lar"],
          ["shtëpi (shumë)", "evler", "e → -ler", "e → -ler"],
          ["në shkollë", "okulda", "u → -da", "u → -da"],
          ["në fshat", "köyde", "ö → -de", "ö → -de"],
          ["peshkatar", "balıkçı", "ı → -çı", "ı → -çı"],
          ["dentist", "dişçi", "i → -çi", "i → -çi"],
          ["udhëtar", "yolcu", "o → -cu", "o → -cu"],
          ["qumështshitës", "sütçü", "ü → -çü", "ü → -çü"],
        ],
      ),
      grammar(
        "tr-consonants",
        ["Ünsüz uyumu ve yumuşama", "Ndryshimi i bashkëtingëlloreve"],
        ["kitap ama kitabı, sokakta ama evde", "kitap por kitabı, sokakta por evde"],
        [
          `
## Ünsüz uyumu
**f, s, t, k, ç, ş, h, p** ile biten kelimeden sonra ek de sert başlar: d → **t**, c → **ç**.
> sokak**ta**, iş**te**, süt**çü** = në rrugicë, në punë, qumështshitës
## Yumuşama
Ünlüyle başlayan ek gelince sondaki sert ünsüz yumuşar:
| Değişim | Örnek |
| p → b | kitap → kita**b**ı |
| ç → c | ağaç → ağa**c**ı |
| t → d | kanat → kana**d**ı |
| k → ğ | sokak → soka**ğ**ı |
! Tek heceli kelimelerin çoğunda yumuşama olmaz: at → atı, süt → sütü.
`,
          `
## Mbaresa bëhet e shurdhër
Pas **f, s, t, k, ç, ş, h, p** mbaresat me d dhe c fillojnë me **t** dhe **ç**.
> sokak**ta**, iş**te**, süt**çü** = në rrugicë, në punë, qumështshitës
## Bashkëtingëllorja e fundit zbutet
Kur mbaresa fillon me zanore:
| Ndryshimi | Shembulli |
| p → b | kitap → kita**b**ı (librin) |
| ç → c | ağaç → ağa**c**ı (pemën) |
| t → d | kanat → kana**d**ı (krahun) |
| k → ğ | sokak → soka**ğ**ı (rrugicën) |
! Te shumica e fjalëve njërrokëshe nuk ndryshon: at → atı (kalin), süt → sütü (qumështin).
`,
        ],
        [
          ["libër", "kitap"],
          ["librin", "kitabı", "p → b", "p → b"],
          ["pemë", "ağaç"],
          ["pemën", "ağacı", "ç → c", "ç → c"],
          ["në rrugicë", "sokakta", "k → -ta", "pas k: -ta"],
          ["në punë", "işte", "ş → -te", "pas ş: -te"],
          ["qumështin", "sütü", "tek hece: t kalır", "një rrokje: t mbetet"],
          ["fëmija im", "çocuğum", "k → ğ", "k → ğ"],
        ],
      ),
    ]),

    // ------------------------------------------------------------------ 2. First sentences
    unit("tr-first-sentences", ["2. İlk cümleler", "2. Fjalitë e para"], [
      grammar(
        "tr-to-be",
        ["Ben, sen, o ve -im, -sin", "Unë jam, ti je"],
        ["Kendini tanıtmak", "\"Jam\" në turqisht është mbaresë"],
        [
          `
Arnavutçadaki "jam" fiili Türkçede bir **ek**tir.
| Kişi | Ek | Örnek |
| ben | -(y)ım / -im / -um / -üm | iyi**yim** |
| sen | -sın / -sin / -sun / -sün | iyi**sin** |
| o | yok | iyi |
| biz | -(y)ız / -iz / -uz / -üz | iyi**yiz** |
| siz | -sınız / -siniz… | iyi**siniz** |
| onlar | -(lar / ler) | iyi**ler** |
Olumsuz: **değil** + ek: iyi **değilim**.
`,
          `
Në turqisht folja "jam" është **mbaresë** në fund të fjalës.
| Veta | Mbaresa | iyi (mirë) | doktor |
| ben (unë) | -(y)im | iyi**yim** | doktor**um** |
| sen (ti) | -sin | iyi**sin** | doktor**sun** |
| o (ai, ajo) | – | iyi | doktor |
| biz (ne) | -(y)iz | iyi**yiz** | doktor**uz** |
| siz (ju) | -siniz | iyi**siniz** | doktor**sunuz** |
| onlar (ata) | -ler | iyi**ler** | doktor**lar** |
Zanorja ndryshon sipas harmonisë: -im, -ım, -um, -üm. Mohimi: **değil** + mbaresa.
> İyi **değilim**. = Nuk jam mirë.
! Turqishtja nuk ka gjini: **o** do të thotë "ai" dhe "ajo".
`,
        ],
        [
          ["Jam mirë.", "İyiyim."],
          ["Jam mjek.", "Doktorum."],
          ["Ti je i lodhur.", "Yorgunsun."],
          ["Ai është këtu.", "O burada."],
          ["Jemi nga Kosova.", "Kosova'danız."],
          ["Jeni shumë i sjellshëm.", "Çok naziksiniz."],
          ["Nuk jam mirë.", "İyi değilim."],
          ["Nuk jam student.", "Öğrenci değilim."],
        ],
      ),
      grammar(
        "tr-questions",
        ["Soru: mı, kim, ne", "Pyetjet: mı, kim, ne"],
        ["Soru eki ayrı yazılır", "Mı shkruhet veç"],
        [
          `
Evet – hayır sorusunda **mı / mi / mu / mü** kullanılır. **Ayrı** yazılır, ünlüsü önceki kelimeye uyar, kişi eki ona yapışır.
> İyi **misin**? = A je mirë?
> Türkçe biliyor **musunuz**? = A dini turqisht?
| Soru | Arnavutça |
| kim | kush |
| ne | çfarë |
| nerede / nereye / nereden | ku / ku / nga |
| ne zaman | kur |
| nasıl | si |
| neden, niçin | pse |
| kaç / ne kadar | sa |
| hangi | cili |
`,
          `
Në vend të "a" shqip, turqishtja ka **mı / mi / mu / mü** pas fjalës që pyetet. Shkruhet **veç** dhe merr mbaresën e vetës.
> İyi **misin**? = A je mirë?
> Türkçe biliyor **musunuz**? = A dini turqisht?
| Pyetja | Shqip |
| kim | kush |
| ne | çfarë |
| nerede / nereye / nereden | ku (vend) / ku (drejtim) / nga |
| ne zaman | kur |
| nasıl | si |
| neden, niçin | pse |
| kaç / ne kadar | sa (numër) / sa (çmim, sasi) |
| hangi | cili |
Fjala pyetëse nuk vjen domosdo në fillim: "Adın **ne**?" (Si e ke emrin?)
`,
        ],
        [
          ["A je mirë?", "İyi misin?"],
          ["Si e ke emrin?", "Adın ne?"],
          ["Kush është ai?", "O kim?"],
          ["Ku është tualeti?", "Tuvalet nerede?"],
          ["Ku po shkon?", "Nereye gidiyorsun?"],
          ["Nga je?", "Nerelisin?"],
          ["Kur vjen?", "Ne zaman geliyorsun?"],
          ["Sa kushton?", "Ne kadar?"],
          ["Pse?", "Neden?"],
        ],
      ),
      grammar(
        "tr-var-yok",
        ["Var ve yok", "Ka dhe s'ka: var, yok"],
        ["\"Kam\" demek", "Si të thuash \"kam\""],
        [
          `
Türkçede "kam" fiili yoktur. **var** (ekziston) ve **yok** (nuk ekziston) kullanılır.
> Arabam **var**. = Kam veturë.
> Vaktim **yok**. = Nuk kam kohë.
> Süt **var mı**? = A ka qumësht?
| Arnavutça | Türkçe |
| kam | -ım var |
| ke | -ın var |
| ka | -ı var |
`,
          `
Turqishtja s'ka folje "kam". Thuhet: "vetura ime ekziston" = Arabam **var**.
| Shqip | Turqisht | Fjalë për fjalë |
| Kam veturë. | Araba**m var**. | vetura-ime ka |
| Ke kohë. | Vakt**in var**. | koha-jote ka |
| Ka motër. (ai) | Kız kardeş**i var**. | motra-e-tij ka |
| Nuk kam para. | Para**m yok**. | paratë-e-mia s'ka |
Pa mbaresë do të thotë "ka / s'ka":
> Süt **var mı**? = A ka qumësht?
> Ekmek **yok**. = S'ka bukë.
`,
        ],
        [
          ["Kam veturë.", "Arabam var."],
          ["Nuk kam kohë.", "Vaktim yok."],
          ["A ka qumësht?", "Süt var mı?"],
          ["S'ka bukë.", "Ekmek yok."],
          ["Kam dy fëmijë.", "İki çocuğum var."],
          ["A ke kohë?", "Vaktin var mı?"],
          ["Kam një pyetje.", "Bir sorum var."],
          ["Nuk ka problem.", "Sorun yok."],
        ],
      ),
      grammar(
        "tr-plural-numbers",
        ["Çoğul ve sayılar", "Shumësi dhe numrat"],
        ["-ler, -lar ve 1 – 1000", "-ler, -lar dhe 1 – 1000"],
        [
          `
Çoğul eki **-ler / -lar**. Sayıdan sonra **kullanılmaz**: iki **kitap**.
| 1 – 10 | 10 – 100 |
| bir, iki, üç, dört, beş | on, yirmi, otuz, kırk, elli |
| altı, yedi, sekiz, dokuz, on | altmış, yetmiş, seksen, doksan, yüz |
Birleşik sayılar ayrı yazılır: yirmi bir, iki yüz elli. Sıra: **-inci**: birinci, ikinci.
`,
          `
Shumësi është i thjeshtë: **-ler / -lar**. Por pas numrit emri mbetet në **njëjës**: iki **kitap** (dy libra).
| 1 – 10 | 10 – 100 |
| bir, iki, üç, dört, beş | on, yirmi, otuz, kırk, elli |
| altı, yedi, sekiz, dokuz, on | altmış, yetmiş, seksen, doksan, yüz |
Numrat e përbërë shkruhen veç dhe pa "e": **yirmi bir** (21), **iki yüz elli** (250), **bin** (1000).
Rreshtorët: **-(i)nci**: birinci (i parë), ikinci (i dytë), üçüncü (i tretë).
`,
        ],
        [
          ["librat", "kitaplar"],
          ["dy libra", "iki kitap", "sayıdan sonra -lar yok", "pas numrit pa -lar"],
          ["njëmbëdhjetë", "on bir"],
          ["njëzet e pesë", "yirmi beş"],
          ["dyzet", "kırk"],
          ["njëqind", "yüz"],
          ["një mijë", "bin"],
          ["i parë", "birinci"],
          ["kati i tretë", "üçüncü kat"],
        ],
      ),
      grammar(
        "tr-demonstratives",
        ["Bu, şu, o; burada, orada", "Bu, şu, o; burada, orada"],
        ["Göstermek ve yer söylemek", "Të tregosh me gisht"],
        [
          `
| Uzaklık | Şey | Yer |
| yakın | **bu** | **burada** |
| gösterilen | **şu** | **şurada** |
| uzak | **o** | **orada** |
Ek alınca araya **n** girer: bu**n**u, bu**n**a, bu**n**dan.
> **Bunu** istiyorum. = Dua këtë.
`,
          `
Turqishtja ka tri largësi dhe asnjë gjini.
| Largësia | Sendi | Vendi |
| afër meje | **bu** (ky, kjo) | **burada** (këtu) |
| aty, duke treguar | **şu** (ai atje) | **şurada** (aty) |
| larg ose i përmendur | **o** (ai, ajo) | **orada** (atje) |
Para emrit nuk ndryshojnë: **bu** kitap, **bu** kitaplar (këta libra). Me mbaresa hyn **n**: bu**n**u (këtë), bu**n**a (kësaj).
> **Bunu** istiyorum. = Dua këtë.
> **Şu** ne kadar? = Sa kushton ai atje?
`,
        ],
        [
          ["Çfarë është kjo?", "Bu ne?"],
          ["Dua këtë.", "Bunu istiyorum."],
          ["ky libër", "bu kitap"],
          ["këta libra", "bu kitaplar"],
          ["Jam këtu.", "Buradayım."],
          ["Atje është banka.", "Banka orada."],
          ["Eja këtu.", "Buraya gel."],
          ["Sa kushton ai atje?", "Şu ne kadar?"],
        ],
      ),
      grammar(
        "tr-adjectives",
        ["Sıfatlar ve karşılaştırma", "Mbiemrat dhe krahasimi"],
        ["Büyük ev, daha büyük, en büyük", "I madh, më i madh, më i madhi"],
        [
          `
Sıfat isimden **önce** gelir ve hiç değişmez: **büyük** ev, **büyük** evler.
| Derece | Türkçe |
| daha | **daha** ucuz |
| -den daha | senden **daha** büyük |
| en | **en** iyi |
| çok | **çok** pahalı |
`,
          `
Mbiemri vjen **para** emrit dhe nuk ndryshon kurrë: s'ka gjini, s'ka shumës, s'ka nyjë. **Bir** (një) shpesh futet në mes: güzel **bir** ev.
| Shkalla | Turqisht | Shqip |
| krahasore | **daha** ucuz | më i lirë |
| më … se | sen**den daha** büyük | më i madh se ti |
| sipërore | **en** iyi | më i miri |
| shumë | **çok** pahalı | shumë i shtrenjtë |
> Priştine Prizren'**den daha** büyük. = Prishtina është më e madhe se Prizreni.
`,
        ],
        [
          ["një shtëpi e bukur", "güzel bir ev"],
          ["një qytet i madh", "büyük bir şehir"],
          ["më i lirë", "daha ucuz"],
          ["më i madh se ti", "senden daha büyük"],
          ["më i miri", "en iyi"],
          ["shumë i shtrenjtë", "çok pahalı"],
          ["veturë e re", "yeni araba"],
          ["kafe e nxehtë", "sıcak kahve"],
        ],
      ),
    ]),

    // ------------------------------------------------------------------ 3. Case endings
    unit("tr-cases", ["3. İsim ekleri", "3. Mbaresat e emrit"], [
      grammar(
        "tr-locative-ablative",
        ["-de ve -den", "Ku dhe nga: -de, -den"],
        ["Evde, evden", "Në shtëpi, nga shtëpia"],
        [
          `
| Soru | Ek | Örnek |
| nerede? | **-de / -da / -te / -ta** | ev**de**, okul**da**, iş**te** |
| nereden? | **-den / -dan / -ten / -tan** | ev**den**, okul**dan**, iş**ten** |
Özel isimde kesme işareti: Priştine'**de**, Kosova'**dan**.
! Ek olan -de bitişik, "dahi" anlamındaki **de** ayrı yazılır: Ev**de**yim. Ben **de** evdeyim.
`,
          `
Parafjalët "në" dhe "nga" në turqisht janë mbaresa.
| Pyetja | Mbaresa | Shembuj |
| ku? | **-de / -da / -te / -ta** | ev**de** (në shtëpi), okul**da** (në shkollë), iş**te** (në punë) |
| nga? | **-den / -dan / -ten / -tan** | ev**den** (nga shtëpia), okul**dan**, iş**ten** |
Te emrat e përveçëm vihet apostrofi: Priştine'**de**, Kosova'**dan**.
! Mbaresa -de shkruhet ngjitur. Fjala **de / da** "edhe" shkruhet veç: Ben **de** (edhe unë).
`,
        ],
        [
          ["në shtëpi", "evde"],
          ["nga shtëpia", "evden"],
          ["në shkollë", "okulda"],
          ["në punë", "işte"],
          ["Jam në Prishtinë.", "Priştine'deyim."],
          ["Vij nga Kosova.", "Kosova'dan geliyorum."],
          ["Edhe unë.", "Ben de."],
          ["nga puna", "işten"],
        ],
      ),
      grammar(
        "tr-dative",
        ["-e: nereye, kime?", "Ku (drejtim), kujt: -e"],
        ["Eve gidiyorum, sana veriyorum", "Shkoj në shtëpi, ta jap ty"],
        [
          `
**-e / -a** hem yönü hem kişiyi gösterir. Ünlüden sonra araya **y** girer.
| Kelime | -e hâli |
| ev | ev**e** |
| okul | okul**a** |
| banka | banka**ya** |
| ben / sen / o | **bana / sana / ona** |
> Eve gidiyorum. = Po shkoj në shtëpi.
`,
          `
**-e / -a** tregon drejtimin (ku?) dhe personin (kujt?). Pas zanores hyn **y**.
| Fjala | Me -e | Shqip |
| ev | ev**e** | në shtëpi (drejtim) |
| okul | okul**a** | në shkollë |
| banka | banka**ya** | në bankë |
| Agim | Agim'**e** | Agimit |
| ben, sen, o | **bana, sana, ona** | mua, ty, atij / asaj |
! Shqipja thotë "në shkollë" si për vendin, si për drejtimin. Turqishtja i dallon: okul**da**yım (jam), okul**a** gidiyorum (shkoj).
`,
        ],
        [
          ["Po shkoj në shtëpi.", "Eve gidiyorum."],
          ["Po shkoj në shkollë.", "Okula gidiyorum."],
          ["në bankë (drejtim)", "bankaya"],
          ["mua (kujt?)", "bana"],
          ["ty (kujt?)", "sana"],
          ["Jepja Agimit.", "Agim'e ver."],
          ["Më ndihmo.", "Bana yardım et."],
          ["Mirë se erdhe në Kosovë!", "Kosova'ya hoş geldin!"],
        ],
      ),
      grammar(
        "tr-accusative",
        ["-i: neyi, kimi?", "Kë, çfarë: -i"],
        ["Kitabı okuyorum", "E lexoj librin"],
        [
          `
**Belirli** nesne -ı / -i / -u / -ü alır; belirsiz nesne ek almaz.
| Belirsiz | Belirli |
| kitap okuyorum | kitab**ı** okuyorum |
| su içiyorum | su**yu** içiyorum |
Zamirler: beni, seni, onu, bizi, sizi, onları.
`,
          `
Turqishtja s'ka trajtë të shquar si shqipja, por kundrinori i **shquar** merr **-ı / -i / -u / -ü**. Pas zanores hyn **y**.
| I pashquar | I shquar |
| kitap okuyorum (lexoj libër) | kitab**ı** okuyorum (e lexoj librin) |
| çay içiyorum (pi çaj) | çay**ı** içiyorum (e pi çajin) |
| araba alıyorum (blej veturë) | araba**yı** alıyorum (e blej veturën) |
Përemrat: **beni** (mua), **seni** (ty), **onu** (atë), **bizi**, **sizi**, **onları**.
> **Seni** seviyorum. = Të dua.
`,
        ],
        [
          ["Lexoj një libër.", "Bir kitap okuyorum."],
          ["E lexoj librin.", "Kitabı okuyorum."],
          ["Mbylle derën.", "Kapıyı kapat."],
          ["Të dua.", "Seni seviyorum."],
          ["Nuk e njoh.", "Onu tanımıyorum."],
          ["Më prit!", "Beni bekle!"],
          ["E blej këtë veturë.", "Bu arabayı alıyorum."],
          ["A e pe Agimin?", "Agim'i gördün mü?"],
        ],
      ),
      grammar(
        "tr-possessive",
        ["Benim evim", "Pronësia: benim evim"],
        ["Kimin olduğunu söylemek", "Shtëpia ime, vetura jote"],
        [
          `
| Kişi | Ek | ev | araba |
| benim | -(i)m | ev**im** | araba**m** |
| senin | -(i)n | ev**in** | araba**n** |
| onun | -(s)i | ev**i** | araba**sı** |
| bizim | -(i)miz | ev**imiz** | araba**mız** |
| sizin | -(i)niz | ev**iniz** | araba**nız** |
| onların | -leri | ev**leri** | araba**ları** |
"Benim, senin" çoğu zaman söylenmez, ek yeter.
`,
          `
Pronësia shprehet me mbaresë; "benim, senin" shpesh lihen jashtë.
| E kujt? | Mbaresa | ev (shtëpi) | araba (veturë) |
| benim (ime) | -(i)m | ev**im** | araba**m** |
| senin (jote) | -(i)n | ev**in** | araba**n** |
| onun (e tij, e saj) | -(s)i | ev**i** | araba**sı** |
| bizim (jonë) | -(i)miz | ev**imiz** | araba**mız** |
| sizin (juaj) | -(i)niz | ev**iniz** | araba**nız** |
| onların (e tyre) | -leri | ev**leri** | araba**ları** |
> Bu benim **arkadaşım**. = Ky është shoku im.
! Mbaresat vijnë me radhë: ev-**im**-**de** = në shtëpinë time.
`,
        ],
        [
          ["shtëpia ime", "evim"],
          ["vetura jote", "araban"],
          ["emri i tij", "adı"],
          ["shkolla jonë", "okulumuz"],
          ["adresa juaj", "adresiniz"],
          ["Ky është shoku im.", "Bu benim arkadaşım."],
          ["në shtëpinë time", "evimde"],
          ["nëna ime", "annem"],
        ],
      ),
      grammar(
        "tr-genitive",
        ["Agim'in kitabı", "Gjinorja: Agim'in kitabı"],
        ["İki eki birden kullanmak", "Dy mbaresa njëherësh"],
        [
          `
Sahip **-in** eki, sahip olunan **-i** eki alır: Agim'**in** kitab**ı**.
| Tür | Örnek |
| belirli: birinin | kız**ın** çanta**sı** |
| belirsiz: bir şeyin türü | okul çanta**sı**, telefon numara**sı** |
Ünlüden sonra **-nin**: anne**nin** adı.
`,
          `
Radha është e kundërt me shqipen: së pari **pronari** me **-in**, pastaj sendi me **-i**.
| Shqip | Turqisht |
| libri i Agimit | Agim'**in** kitab**ı** |
| çanta e vajzës | kız**ın** çanta**sı** |
| emri i nënës | anne**nin** ad**ı** |
Kur nuk flitet për një pronar, por për llojin, pronari mbetet pa mbaresë:
| Shqip | Turqisht |
| numër telefoni | telefon numara**sı** |
| çantë shkolle | okul çanta**sı** |
| qendra e qytetit | şehir merkez**i** |
`,
        ],
        [
          ["libri i Agimit", "Agim'in kitabı"],
          ["çanta e vajzës", "kızın çantası"],
          ["emri i nënës", "annenin adı"],
          ["numër telefoni", "telefon numarası"],
          ["qendra e qytetit", "şehir merkezi"],
          ["dera e shtëpisë", "evin kapısı"],
          ["biletë autobusi", "otobüs bileti"],
          ["shoku i vëllait tim", "kardeşimin arkadaşı"],
        ],
      ),
      grammar(
        "tr-postpositions",
        ["ile, için, gibi, sonra", "Me, për, si, pas"],
        ["Edatlar kelimeden sonra gelir", "Fjalët që vijnë pas emrit"],
        [
          `
| Türkçe | Arnavutça | Örnek |
| **ile / -le / -la** | me | otobüs**le** |
| **için** | për | senin **için** |
| **gibi** | si | benim **gibi** |
| **kadar** | deri, sa | akşam**a kadar** |
| **-den önce / sonra** | para / pas | iş**ten sonra** |
| **-siz / -sız** | pa | şeker**siz** |
| **-li / -lı** | me (përmban) | şeker**li** |
`,
          `
Ato që në shqip vijnë para (parafjalë), në turqisht vijnë **pas**.
| Shqip | Turqisht | Shembulli |
| me | **ile / -le / -la** | otobüs**le** (me autobus) |
| për | **için** | senin **için** (për ty) |
| si | **gibi** | benim **gibi** (si unë) |
| deri | **-e kadar** | akşam**a kadar** (deri në mbrëmje) |
| para | **-den önce** | yemek**ten önce** (para ushqimit) |
| pas | **-den sonra** | iş**ten sonra** (pas punës) |
| pa | **-siz** | şeker**siz** (pa sheqer) |
| me (përmban) | **-li** | şeker**li** (me sheqer) |
`,
        ],
        [
          ["me autobus", "otobüsle"],
          ["për ty", "senin için"],
          ["si unë", "benim gibi"],
          ["pas punës", "işten sonra"],
          ["para ushqimit", "yemekten önce"],
          ["pa sheqer", "şekersiz"],
          ["me qumësht", "sütlü"],
          ["deri nesër", "yarına kadar"],
          ["me shokun tim", "arkadaşımla"],
        ],
      ),
    ]),

    // ------------------------------------------------------------------ 4. Verbs
    unit("tr-verbs", ["4. Fiiller", "4. Foljet"], [
      grammar(
        "tr-present",
        ["Şimdiki zaman: -iyor", "Koha e tashme: -iyor"],
        ["Şu anda ne yapıyorsun?", "Çfarë po bën?"],
        [
          `
Kök + **-(i)yor** + kişi eki. -yor hiç değişmez.
| Kişi | gelmek | okumak |
| ben | geliyor**um** | okuyor**um** |
| sen | geliyor**sun** | okuyor**sun** |
| o | geliyor | okuyor |
| biz | geliyor**uz** | okuyor**uz** |
| siz | geliyor**sunuz** | okuyor**sunuz** |
| onlar | geliyor**lar** | okuyor**lar** |
Kökteki son a/e daralır: başla- → başl**ı**yor, iste- → ist**i**yor. git- → gi**d**iyor.
`,
          `
Infinitivi mbaron me **-mek / -mak**: gelmek (të vish). Hiqe atë dhe shto **-(i)yor** + vetën.
| Veta | gelmek (vij) | okumak (lexoj) |
| ben | geliyor**um** | okuyor**um** |
| sen | geliyor**sun** | okuyor**sun** |
| o | geliyor | okuyor |
| biz | geliyor**uz** | okuyor**uz** |
| siz | geliyor**sunuz** | okuyor**sunuz** |
| onlar | geliyor**lar** | okuyor**lar** |
Zanorja para -yor: ı, i, u, ü sipas harmonisë. A-ja dhe e-ja e fundit ngushtohen: iste- → ist**i**yor (do). Git- → gi**d**iyor (shkon).
! Kjo kohë përdoret edhe për gjëra të përhershme: Priştine'de **yaşıyorum** (Jetoj në Prishtinë).
`,
        ],
        [
          ["Po vij.", "Geliyorum."],
          ["Ku po shkon?", "Nereye gidiyorsun?"],
          ["Ai po fle.", "O uyuyor."],
          ["Po presim.", "Bekliyoruz."],
          ["Çfarë po bëni?", "Ne yapıyorsunuz?"],
          ["Jetoj në Prishtinë.", "Priştine'de yaşıyorum."],
          ["Mësoj turqisht.", "Türkçe öğreniyorum."],
          ["Ata punojnë.", "Çalışıyorlar."],
        ],
      ),
      grammar(
        "tr-negative",
        ["Olumsuz: -me, -ma", "Mohimi: -me, -ma"],
        ["Bilmiyorum, gelmedim", "Nuk e di, nuk erdha"],
        [
          `
**-me / -ma** kökten hemen sonra gelir. -yor'dan önce **-mi / -mı / -mu / -mü** olur.
| Zaman | Olumlu | Olumsuz |
| şimdiki | geliyorum | gel**mi**yorum |
| geçmiş | geldim | gel**me**dim |
| gelecek | geleceğim | gel**me**yeceğim |
| emir | gel! | gel**me**! |
| geniş | gelirim | gel**me**m |
`,
          `
Mohimi hyn **brenda** foljes, menjëherë pas rrënjës: **-me / -ma**. Para -yor bëhet **-mi / -mı / -mu / -mü**.
| Koha | Pohore | Mohore | Shqip |
| e tashme | geliyorum | gel**mi**yorum | nuk po vij |
| e shkuar | geldim | gel**me**dim | nuk erdha |
| e ardhme | geleceğim | gel**me**yeceğim | nuk do të vij |
| urdhër | gel! | gel**me**! | mos eja! |
| e përgjithshme | gelirim | gel**me**m | nuk vij (zakonisht) |
! Për emra e mbiemra përdoret **değil**: yorgun değilim (nuk jam i lodhur).
`,
        ],
        [
          ["Nuk e di.", "Bilmiyorum."],
          ["Nuk kuptoj.", "Anlamıyorum."],
          ["Nuk po vij.", "Gelmiyorum."],
          ["Nuk erdha.", "Gelmedim."],
          ["Mos eja!", "Gelme!"],
          ["Nuk dua.", "İstemiyorum."],
          ["Nuk pi duhan.", "Sigara içmiyorum."],
          ["Nuk punon.", "Çalışmıyor."],
        ],
      ),
      grammar(
        "tr-past",
        ["Geçmiş: -di ve -miş", "E shkuara: -di dhe -miş"],
        ["Gördüm; duymuşum", "E pashë vetë; e kam dëgjuar"],
        [
          `
| Kişi | gelmek | yapmak |
| ben | gel**dim** | yap**tım** |
| sen | gel**din** | yap**tın** |
| o | gel**di** | yap**tı** |
| biz | gel**dik** | yap**tık** |
| siz | gel**diniz** | yap**tınız** |
| onlar | gel**diler** | yap**tılar** |
**-miş**: başkasından duyulan ya da sonradan fark edilen: gel**miş** (gelmiş diyorlar).
`,
          `
**-di** tregon diçka që e di me siguri. Pas f, s, t, k, ç, ş, h, p bëhet **-ti**.
| Veta | gelmek (vij) | yapmak (bëj) |
| ben | gel**dim** (erdha) | yap**tım** (bëra) |
| sen | gel**din** | yap**tın** |
| o | gel**di** | yap**tı** |
| biz | gel**dik** | yap**tık** |
| siz | gel**diniz** | yap**tınız** |
| onlar | gel**diler** | yap**tılar** |
**-miş** përdoret kur e ke dëgjuar nga të tjerët ose e vëren më vonë, si habitorja shqipe:
> Agim gel**miş**. = Agimi paska ardhur.
"Isha, ishte" = **-ydim, -ydi**: evdeydim (isha në shtëpi).
`,
        ],
        [
          ["Erdha.", "Geldim."],
          ["Çfarë bëre?", "Ne yaptın?"],
          ["E pashë.", "Onu gördüm."],
          ["Shkuam në treg.", "Pazara gittik."],
          ["Agimi paska ardhur.", "Agim gelmiş."],
          ["Dje isha në shtëpi.", "Dün evdeydim."],
          ["A hëngre?", "Yemek yedin mi?"],
          ["Autobusi u nis.", "Otobüs kalktı."],
        ],
      ),
      grammar(
        "tr-future",
        ["Gelecek: -ecek", "E ardhmja: -ecek"],
        ["Yarın geleceğim", "Do të vij nesër"],
        [
          `
| Kişi | gelmek | yapmak |
| ben | gel**eceğim** | yap**acağım** |
| sen | gel**eceksin** | yap**acaksın** |
| o | gel**ecek** | yap**acak** |
| biz | gel**eceğiz** | yap**acağız** |
| siz | gel**eceksiniz** | yap**acaksınız** |
| onlar | gel**ecekler** | yap**acaklar** |
Ünlüyle biten kökte **y**: oku**y**acağım. git- → gi**d**eceğim.
`,
          `
Në vend të "do të" vjen mbaresa **-ecek / -acak**.
| Veta | gelmek | yapmak |
| ben | gel**eceğim** (do të vij) | yap**acağım** (do të bëj) |
| sen | gel**eceksin** | yap**acaksın** |
| o | gel**ecek** | yap**acak** |
| biz | gel**eceğiz** | yap**acağız** |
| siz | gel**eceksiniz** | yap**acaksınız** |
| onlar | gel**ecekler** | yap**acaklar** |
Para "ben" dhe "biz" **k** bëhet **ğ**. Pas zanores hyn **y**: oku**y**acağım (do të lexoj). Git- → gi**d**eceğim.
`,
        ],
        [
          ["Do të vij nesër.", "Yarın geleceğim."],
          ["Çfarë do të bësh?", "Ne yapacaksın?"],
          ["Do të shkojmë në Prizren.", "Prizren'e gideceğiz."],
          ["Nuk do të vij.", "Gelmeyeceğim."],
          ["Do të bjerë shi.", "Yağmur yağacak."],
          ["Do të të telefonoj.", "Seni arayacağım."],
          ["A do të hani?", "Yemek yiyecek misiniz?"],
          ["Do të shihemi.", "Görüşeceğiz."],
        ],
      ),
      grammar(
        "tr-aorist",
        ["Geniş zaman: gelir, yaparım", "E tashmja e përgjithshme: -ir, -er"],
        ["Alışkanlık, söz ve kibar rica", "Zakon, premtim, kërkesë e sjellshme"],
        [
          `
Alışkanlık, genel gerçek, söz ve rica için.
| Kök | Ek | Örnek |
| ünlüyle biter | **-r** | oku**r**um |
| tek heceli | **-er / -ar** | yap**ar**ım, gid**er**im |
| çok heceli | **-ir / -ır / -ur / -ür** | çalış**ır**ım |
| istisna (al, bil, bul, dur, gel, gör, kal, ol, öl, san, var, ver, vur) | **-ir…** | gel**ir**im, al**ır**ım |
Olumsuz: gel**mem**, gel**mezsin**, gel**mez**, gel**meyiz**, gel**mezsiniz**, gel**mezler**.
> Bana yardım **eder misin**? = A më ndihmon?
`,
          `
Përdoret për zakone, të vërteta të përgjithshme, premtime dhe kërkesa të sjellshme.
| Rrënja | Mbaresa | Shembulli |
| me zanore në fund | **-r** | oku**r**um (lexoj) |
| njërrokëshe | **-er / -ar** | yap**ar**ım (bëj), gid**er**im (shkoj) |
| shumërrokëshe | **-ir / -ır / -ur / -ür** | çalış**ır**ım (punoj) |
| 13 përjashtime: al, bil, bul, dur, gel, gör, kal, ol, öl, san, var, ver, vur | **-ir…** | gel**ir**im (vij), al**ır**ım (marr) |
Mohimi është i veçantë: gel**mem**, gel**mezsin**, gel**mez**, gel**meyiz**, gel**mezsiniz**, gel**mezler**.
> Bana yardım **eder misin**? = A më ndihmon, të lutem?
> Çay **içer misiniz**? = A pini një çaj?
`,
        ],
        [
          ["Çdo ditë pi kafe.", "Her gün kahve içerim."],
          ["A pini një çaj?", "Çay içer misiniz?"],
          ["A më ndihmon?", "Bana yardım eder misin?"],
          ["Të telefonoj unë. (premtim)", "Ben seni ararım."],
          ["Nuk ha mish.", "Et yemem."],
          ["S'ka problem, bëhet.", "Sorun değil, olur."],
          ["Zakonisht vij me autobus.", "Genelde otobüsle gelirim."],
          ["Faleminderit. (formale)", "Teşekkür ederim."],
        ],
      ),
      grammar(
        "tr-imperative",
        ["Emir ve rica", "Urdhri dhe kërkesa"],
        ["Gel, gelin, gelsin, gidelim", "Eja, ejani, le të vijë, shkojmë"],
        [
          `
| Kime? | Ek | gelmek |
| sana | kök | **gel!** |
| size | -in / -iniz | **gelin! geliniz!** |
| ona | -sin | **gelsin** |
| bize (hadi) | -(y)elim | **gelelim** |
| bana (yapayım mı?) | -(y)eyim | **geleyim mi?** |
Olumsuz: gel**me**, gel**me**yin. Kibar: **lütfen**.
`,
          `
| Për kë? | Mbaresa | gelmek |
| ti | vetëm rrënja | **gel!** (eja!) |
| ju | -in / -iniz | **gelin! geliniz!** (ejani!) |
| ai, ajo | -sin | **gelsin** (le të vijë) |
| ne | -(y)elim | **gelelim** (le të vijmë) |
| unë | -(y)eyim | **geleyim mi?** (a të vij?) |
Mohimi: gel**me**! (mos eja), gel**me**yin! Me mirësjellje: **lütfen** (ju lutem).
> Hadi **gidelim**! = Hajde të shkojmë!
> Kolay **gelsin**! = Punë të mbarë!
`,
        ],
        [
          ["Eja!", "Gel!"],
          ["Hyni, ju lutem.", "Lütfen girin."],
          ["Prit pak.", "Biraz bekle."],
          ["Hajde të shkojmë!", "Hadi gidelim!"],
          ["A ta hap derën?", "Kapıyı açayım mı?"],
          ["Punë të mbarë!", "Kolay gelsin!"],
          ["Mos u shqetëso.", "Merak etme."],
          ["Uluni.", "Oturun."],
        ],
      ),
      grammar(
        "tr-modals",
        ["İstemek, -ebilmek, lazım", "Dua, mund, duhet"],
        ["Gitmek istiyorum, gidebilirim, gitmem lazım", "Dua të shkoj, mund të shkoj, duhet të shkoj"],
        [
          `
| Anlam | Kalıp | Örnek |
| istemek | -mek **istiyorum** | gitmek istiyorum |
| yapabilmek | -(y)**ebil**- | gidebilirim |
| yapamamak | -(y)**eme**- | gidemem, gidemiyorum |
| gerekmek | -mem **lazım** / -**meli**yim | gitmem lazım, gitmeliyim |
| izin sormak | -(y)**ebilir miyim?** | girebilir miyim? |
`,
          `
Shqipja përdor "të + folje", turqishtja infinitivin **-mek** ose një mbaresë.
| Kuptimi | Ndërtimi | Shembulli |
| dua të | -mek **istiyorum** | gitmek istiyorum (dua të shkoj) |
| mund të | -(y)**ebil**- | gidebilirim (mund të shkoj) |
| nuk mund të | -(y)**eme**- | gidemem, gidemiyorum (nuk mund të shkoj) |
| duhet të | -mem **lazım** ose -**meli** | gitmem lazım, gitmeliyim (duhet të shkoj) |
| a mund të? | -(y)**ebilir miyim?** | girebilir miyim? (a mund të hyj?) |
! Te "lazım" infinitivi merr pronësinë: gitme**m** lazım (unë), gitme**n** lazım (ti), gitme**si** lazım (ai).
`,
        ],
        [
          ["Dua të shkoj.", "Gitmek istiyorum."],
          ["A mund të hyj?", "Girebilir miyim?"],
          ["Duhet të shkoj.", "Gitmem lazım."],
          ["Nuk mund të vij.", "Gelemem."],
          ["A mund të më ndihmoni?", "Bana yardım edebilir misiniz?"],
          ["Dua të mësoj turqisht.", "Türkçe öğrenmek istiyorum."],
          ["Duhet të pushosh.", "Dinlenmen lazım."],
          ["Mund të flas turqisht.", "Türkçe konuşabiliyorum."],
        ],
      ),
      grammar(
        "tr-conjunctions",
        ["Cümleleri bağlamak", "Lidhëzat"],
        ["Ve, ama, çünkü, -se, -en", "Dhe, por, sepse, nëse, që"],
        [
          `
| Türkçe | Arnavutça |
| **ve** | dhe |
| **veya / ya da**, soruda **yoksa** | ose / apo |
| **ama** | por |
| **çünkü** | sepse |
| **bu yüzden** | prandaj |
| **-se / -sa**, eğer | nëse |
| **-ince**, **-diği zaman** | kur |
| **-en / -an** | që (kryefjalë) |
| **-diği** | që (kundrinor) |
`,
          `
| Shqip | Turqisht | Shembulli |
| dhe | **ve** | çay **ve** kahve |
| ose / apo | **ya da**, në pyetje **yoksa** | çay mı **yoksa** kahve mi? |
| por | **ama** | küçük **ama** iyi |
| sepse | **çünkü** | gelmedim, **çünkü** hastaydım |
| prandaj | **bu yüzden** | hastayım, **bu yüzden** evdeyim |
| nëse | **-se / -sa** | vaktin var**sa** gel |
| kur | **-ince** | gel**ince** ara (kur të vish, më telefono) |
| që (kryefjalë) | **-en / -an** | burada çalış**an** adam (njeriu që punon këtu) |
| që (kundrinor) | **-diği** + pronësi | al**dığım** kitap (libri që bleva) |
! Fjalia me "që" në turqisht vjen gjithmonë **para** emrit.
`,
        ],
        [
          ["çaj dhe kafe", "çay ve kahve"],
          ["Çaj apo kafe?", "Çay mı yoksa kahve mi?"],
          ["i vogël, por i mirë", "küçük ama iyi"],
          ["Nuk erdha, sepse isha i sëmurë.", "Gelmedim, çünkü hastaydım."],
          ["Nëse ke kohë, eja.", "Vaktin varsa gel."],
          ["Kur të vish, më telefono.", "Gelince beni ara."],
          ["njeriu që punon këtu", "burada çalışan adam"],
          ["libri që bleva", "aldığım kitap"],
        ],
      ),
      grammar(
        "tr-word-order",
        ["Cümle düzeni", "Radha e fjalëve"],
        ["Fiil hep sonda", "Folja vjen në fund"],
        [
          `
Sıra: **özne – zaman – yer – nesne – yüklem**.
> Ben yarın okulda Agim'i göreceğim. = Unë do ta shoh Agimin nesër në shkollë.
Vurgulanan kelime yüklemin hemen önüne gelir.
Büyük harf: cümle başı, özel adlar; diller ve milletler de: **T**ürkçe, **A**rnavut.
`,
          `
Radha e zakonshme: **kush – kur – ku – çfarë – folja**.
| Kush | Kur | Ku | Kë / çfarë | Folja |
| Ben | yarın | okulda | Agim'i | göreceğim. |
> Ben yarın okulda Agim'i göreceğim. = Unë do ta shoh Agimin nesër në shkollë.
Fjala që theksohet vjen menjëherë para foljes.
! Me shkronjë të madhe shkruhen edhe gjuhët e kombësitë: **T**ürkçe, **A**rnavut. Mbaresat pas emrave të përveçëm ndahen me apostrof: Agim'**i**.
`,
        ],
        [
          ["Unë pi çaj çdo mëngjes.", "Ben her sabah çay içiyorum."],
          ["Agimi punon në bankë.", "Agim bankada çalışıyor."],
          ["Nesër shkojmë në treg.", "Yarın pazara gidiyoruz."],
          ["Nëna po gatuan në kuzhinë.", "Anne mutfakta yemek yapıyor."],
          ["Ku e bleve këtë?", "Bunu nereden aldın?"],
          ["Vëllai im jeton në Gjermani.", "Kardeşim Almanya'da yaşıyor."],
          ["Flas shqip dhe turqisht.", "Arnavutça ve Türkçe konuşuyorum."],
          ["Sonte do të shikojmë një film.", "Bu akşam bir film izleyeceğiz."],
        ],
      ),
    ]),
  ],
);
