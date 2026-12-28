// Slang & dialect dictionary (Kosovo / Prishtina Albanian ↔ Turkish).
//
// Six kinds of entries. Keep them apart: dialect is not slang, and a loanword is not slang either.
//  - "kosovan":       Kosovo / Prishtina everyday forms of standard words (qysh, çka, tash, bon, kah…).
//                     Many depend on context ("bon": does / is it OK / may I / costs): the meaning
//                     line lists each use with its Turkish intent.
//  - "gheg":          Gheg, the northern dialect in its general form (asht, ban, nji, me shkue…), not street speech.
//  - "regional":      local vocabulary used in Kosovo instead of the standard word (kerr, gepek, kompirë…)
//  - "slang":         genuine slang: street or youth words, often rude (quzë, nub, fryfq…)
//  - "loanword":      Turkish words still used in Kosovo Albanian ("you already know these")
//  - "turkish_slang": Turkish street words and the Kosovan way to say them (kanka, abi, naber…)
//
// Every entry lists its sources. `verified` stays false until a native Prishtina speaker has
// checked it; the UI says so on every word page. Do NOT add Albania/Tirana-only slang
// (e.g. "lali") as Kosovan: the app is about Kosovo.
//
// Used by: the dictionary pages (/tr/argo, /sq/zhargon), the translation glossary
// (src/lib/glossary.ts) and the database seed (scripts/generate-seed.ts).

import type { Bilingual } from "./quick-talk";
import { ghegWords, newWords } from "./more/words.ts";

export type Register = "neutral" | "casual" | "vulgar";
export type Origin = "albanian" | "turkish" | "serbian" | "german" | "english" | "latin";
export type Kind = "kosovan" | "gheg" | "regional" | "slang" | "loanword" | "turkish_slang";

export type SlangEntry = {
  /** URL slug (ASCII): /tr/argo/<slug>, /sq/zhargon/<slug> */
  slug: string;
  kind: Kind;
  /** The word this page is about, in its own language. */
  term: { text: string; lang: "sq" | "tr" };
  register: Register;
  origin?: Origin;
  /** Turkish equivalent(s). */
  tr: string;
  /** Standard (school) Albanian. */
  sqStandard: string;
  /** How it is said in Kosovo (Prishtina), when different from standard. */
  sqKosovo?: string;
  /** Gheg, the northern dialect in its general form, when different from standard. */
  sqGheg?: string;
  /** One line: what it means / how it's used. */
  meaning: Bilingual;
  example?: { sq: string; tr: string };
  /** Ids from `content_sources` (starter list: src/content/sources.ts). */
  sources: string[];
  /** Checked by a native Prishtina speaker. */
  verified: boolean;
};

const e = (entry: Omit<SlangEntry, "verified">): SlangEntry => ({ ...entry, verified: false });

/** The first words. More were added in December 2026: src/content/more/words.ts. */
export const firstWords: SlangEntry[] = [
  // ---------------------------------------------------------------- Kosovan everyday words
  e({
    slug: "qysh",
    kind: "kosovan",
    term: { text: "qysh", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "nasıl",
    sqStandard: "si",
    sqKosovo: "qysh",
    meaning: {
      tr: "Kosova'da \"nasıl\" demek için kullanılır; standart Arnavutçadaki \"si\" yerine.",
      sq: "Në Kosovë përdoret për \"si\", në vend të formës standarde.",
    },
    example: { sq: "Qysh je?", tr: "Nasılsın?" },
    sources: ["wikiGheg", "polychat"],
  }),
  e({
    slug: "cka",
    kind: "kosovan",
    term: { text: "çka", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "ne",
    sqStandard: "çfarë",
    sqKosovo: "çka",
    meaning: {
      tr: "Kosova'da \"ne\" anlamında; standarttaki \"çfarë\" yerine söylenir.",
      sq: "Në Kosovë për \"çfarë\".",
    },
    example: { sq: "Çka po bon?", tr: "Ne yapıyorsun?" },
    sources: ["polychat"],
  }),
  e({
    slug: "cka-ka",
    kind: "kosovan",
    term: { text: "Çka ka?", lang: "sq" },
    register: "casual",
    origin: "albanian",
    tr: "Naber? / Ne var ne yok?",
    sqStandard: "Si je? / Ç'ka të re?",
    sqKosovo: "Çka ka? / Ç'kemi?",
    meaning: {
      tr: "Arkadaşlar arasında \"naber, ne var ne yok\" selamı. \"Ç'kemi?\" de aynı anlamda çok kullanılır. Cevap genelde: \"Mirë, ti?\"",
      sq: "Përshëndetje mes shokëve: \"si je, çfarë ka të re\". Njësoj përdoret edhe \"Ç'kemi?\".",
    },
    example: { sq: "Çka ka, shok?", tr: "Naber dostum?" },
    sources: ["polychat"],
  }),
  e({
    slug: "tash",
    kind: "kosovan",
    term: { text: "tash", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "şimdi",
    sqStandard: "tani",
    sqKosovo: "tash",
    meaning: { tr: "Kosova'da \"şimdi\" demek.", sq: "Në Kosovë për \"tani\"." },
    example: { sq: "Po vij tash.", tr: "Şimdi geliyorum." },
    sources: ["team"],
  }),
  e({
    slug: "kurgjo",
    kind: "kosovan",
    term: { text: "kurgjo", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "hiçbir şey",
    sqStandard: "asgjë",
    sqKosovo: "kurgjo",
    meaning: { tr: "Kosova'da \"hiçbir şey\".", sq: "Në Kosovë për \"asgjë\"." },
    example: { sq: "S'ka kurgjo.", tr: "Bir şey yok / Önemli değil." },
    sources: ["team"],
  }),
  e({
    slug: "shpi",
    kind: "kosovan",
    term: { text: "shpi", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "ev",
    sqStandard: "shtëpi",
    sqKosovo: "shpi",
    meaning: { tr: "Kosova'da \"ev\" kelimesinin günlük söylenişi.", sq: "Forma e folur në Kosovë për \"shtëpi\"." },
    example: { sq: "Po shkoj në shpi.", tr: "Eve gidiyorum." },
    sources: ["team"],
  }),
  e({
    slug: "kerr",
    kind: "regional",
    term: { text: "kerr", lang: "sq" },
    register: "neutral",
    origin: "latin",
    tr: "araba",
    sqStandard: "veturë",
    sqKosovo: "kerr",
    meaning: {
      tr: "Günlük konuşmada \"araba\". Kosova'da resmî/yazılı kelime \"veturë\"dir; Arnavutluk'ta \"makinë\" denir.",
      sq: "Në të folur për \"veturë\" (në Shqipëri: \"makinë\").",
    },
    example: { sq: "Ku e ke kerrin?", tr: "Araban nerede?" },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "gepek",
    kind: "regional",
    term: { text: "gepek", lang: "sq" },
    register: "casual",
    origin: "german",
    tr: "bagaj (arabanın)",
    sqStandard: "bagazh",
    sqKosovo: "gepek",
    meaning: {
      tr: "Arabanın bagajı. Almanca \"Gepäck\"ten gelir; kuryeler için çok kullanışlı.",
      sq: "Bagazhi i veturës. Nga gjermanishtja \"Gepäck\".",
    },
    example: { sq: "Pakoja është në gepek.", tr: "Paket bagajda." },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "kompire",
    kind: "regional",
    term: { text: "kompirë", lang: "sq" },
    register: "neutral",
    origin: "serbian",
    tr: "patates",
    sqStandard: "patate",
    sqKosovo: "kompirë",
    meaning: { tr: "Kosova'da \"patates\"; markette ve pazarda duyarsın.", sq: "Në Kosovë për \"patate\"." },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "majice",
    kind: "regional",
    term: { text: "majicë", lang: "sq" },
    register: "neutral",
    origin: "serbian",
    tr: "tişört, bluz",
    sqStandard: "bluzë",
    sqKosovo: "majicë",
    meaning: { tr: "Kosova'da tişört ya da bluz.", sq: "Në Kosovë për \"bluzë\"." },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "bicikell",
    kind: "regional",
    term: { text: "bicikëll", lang: "sq" },
    register: "neutral",
    origin: "serbian",
    tr: "bisiklet",
    sqStandard: "biçikletë",
    sqKosovo: "bicikëll",
    meaning: { tr: "Kosova'da \"bisiklet\".", sq: "Në Kosovë për \"biçikletë\"." },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "arsimtar",
    kind: "regional",
    term: { text: "arsimtar", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "öğretmen",
    sqStandard: "mësues",
    sqKosovo: "arsimtar",
    meaning: {
      tr: "Kosova'da \"öğretmen\" için eskiden beri kullanılan kelime. Bugün resmî dilde \"mësimdhënës\", konuşmada en çok \"mësues/mësuese\" duyarsın.",
      sq: "Në Kosovë për \"mësues\"; zyrtarisht sot \"mësimdhënës\".",
    },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "gastarbajter",
    kind: "regional",
    term: { text: "gastarbajter", lang: "sq" },
    register: "casual",
    origin: "german",
    tr: "gurbetçi",
    sqStandard: "punëtor mysafir",
    sqKosovo: "gastarbajter",
    meaning: {
      tr: "Yurt dışında (özellikle Almanya, İsviçre) çalışan Kosovalı; Türkçedeki \"gurbetçi\" gibi.",
      sq: "Kosovar që punon jashtë vendit, sidomos në Gjermani e Zvicër.",
    },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "quze",
    kind: "slang",
    term: { text: "quzë", lang: "sq" },
    register: "casual",
    origin: "serbian",
    tr: "kodes, hapis",
    sqStandard: "burg",
    sqKosovo: "quzë",
    meaning: { tr: "Argoda \"hapishane\"; Türkçedeki \"kodes\" gibi.", sq: "Zhargon për \"burg\"." },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "nub",
    kind: "slang",
    term: { text: "nub", lang: "sq" },
    register: "casual",
    origin: "english",
    tr: "acemi, çaylak",
    sqStandard: "fillestar",
    sqKosovo: "nub",
    meaning: { tr: "Gençler arasında \"acemi\"; İngilizce \"noob\"dan.", sq: "Zhargon i të rinjve për \"fillestar\"." },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "fryfq",
    kind: "slang",
    term: { text: "fryfq", lang: "sq" },
    register: "vulgar",
    origin: "albanian",
    tr: "palavracı, şişirik",
    sqStandard: "mburravec",
    sqKosovo: "fryfq",
    meaning: { tr: "Övünüp duran kişi; aşağılayıcı, dikkatli kullan.", sq: "Njeri që mburret; fyese." },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "hosh-xhelden",
    kind: "loanword",
    term: { text: "hosh xheldën", lang: "sq" },
    register: "neutral",
    origin: "turkish",
    tr: "hoş geldin",
    sqStandard: "mirë se vjen",
    sqKosovo: "hosh xheldën",
    meaning: {
      tr: "Türkçe \"hoş geldin\"; Kosova Türkçesi üzerinden Arnavutçaya geçmiş.",
      sq: "Nga turqishtja \"hoş geldin\", përmes të folmeve turke të Kosovës.",
    },
    sources: ["wiktKosovo"],
  }),
  e({
    slug: "bre",
    kind: "kosovan",
    term: { text: "bre", lang: "sq" },
    register: "casual",
    origin: "turkish",
    tr: "be!, yahu",
    sqStandard: "more",
    sqKosovo: "bre",
    meaning: {
      tr: "Şaşkınlık veya sitem bildiren ünlem; Türkçedeki \"be!\" gibi. Arkadaşça ama sert tonda kaba durabilir.",
      sq: "Pasthirrmë habie ose qortimi, si \"be\" në turqisht.",
    },
    example: { sq: "Hajde bre!", tr: "Hadi be!" },
    sources: ["team"],
  }),
  e({
    // Context-dependent: never translate it word by word. Each use below has its own Turkish intent.
    slug: "bon",
    kind: "kosovan",
    term: { text: "bon", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "yapmak, olur mu, uyar, ne kadar tutar",
    sqStandard: "bën, është në rregull, mund",
    sqKosovo: "bon",
    meaning: {
      tr: "\"bën\" fiilinin Priştine söylenişi, ama anlamı bağlama göre değişir: \"Çka po bon?\" = Ne yapıyorsun? · \"A bon?\" = Olur mu? / Uyar mı? · \"A bon me hy?\" = Girebilir miyim? · \"Po bon, s'ka problem.\" = Olur, sorun değil. · \"Bon, bon.\" = Tamam, olur. · \"Sa bon?\" = Ne kadar tutuyor?",
      sq: "Forma prishtinase e \"bën\", por kuptimi varet nga konteksti: \"Çka po bon?\" (çfarë po bën), \"A bon?\" (a është në rregull), \"A bon me hy?\" (a mund të hyj), \"Bon, bon\" (në rregull), \"Sa bon?\" (sa kushton).",
    },
    example: { sq: "A bon me kartelë?", tr: "Kartla olur mu?" },
    sources: ["team"],
  }),
  e({
    slug: "kah",
    kind: "kosovan",
    term: { text: "kah", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "nereye, hangi yöne",
    sqStandard: "ku, nga",
    sqKosovo: "kah",
    meaning: {
      tr: "İki kullanımı var: yön sorar (\"Kah po shkon?\" = Nereye gidiyorsun?, \"Kah me shku?\" = Hangi yöne?) ya da şu an süren işi anlatır (\"Jam kah vij.\" = Geliyorum, yoldayım; \"A je kah vjen?\" = Geliyor musun?).",
      sq: "Dy përdorime: drejtimi (\"Kah po shkon?\" = ku po shkon) dhe veprimi që po ndodh (\"Jam kah vij\" = po vij).",
    },
    example: { sq: "Kah po shkon?", tr: "Nereye gidiyorsun?" },
    sources: ["team"],
  }),
  e({
    slug: "ma",
    kind: "kosovan",
    term: { text: "ma", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "daha, bana onu",
    sqStandard: "më",
    sqKosovo: "ma",
    meaning: {
      tr: "Kosova'da \"më\" (daha) yerine söylenir: \"ma mirë\" = daha iyi, \"ma ngadalë\" = daha yavaş. Bir de \"bana onu\" anlamı var: \"Ma jep.\" = Onu bana ver.",
      sq: "Në Kosovë për \"më\" (ma mirë, ma ngadalë); edhe \"më + e\" (ma jep).",
    },
    example: { sq: "Fol pak ma ngadalë.", tr: "Biraz daha yavaş konuş." },
    sources: ["team"],
  }),
  e({
    slug: "krejt",
    kind: "kosovan",
    term: { text: "krejt", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "hepsi, her şey, tamamen",
    sqStandard: "të gjitha, gjithçka",
    sqKosovo: "krejt",
    meaning: {
      tr: "Kosova'da \"hepsi, her şey\" demek için çok kullanılır: \"Krejt në rregull.\" = Her şey yolunda. \"Krejt\" standart dilde \"tamamen\" anlamında da vardır.",
      sq: "Në Kosovë për \"të gjitha, gjithçka\": \"Krejt në rregull\".",
    },
    example: { sq: "Krejt në rregull.", tr: "Her şey yolunda." },
    sources: ["team"],
  }),
  e({
    slug: "vec",
    kind: "kosovan",
    term: { text: "veç", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "sadece",
    sqStandard: "vetëm",
    sqKosovo: "veç",
    meaning: { tr: "Kosova'da \"sadece\" demek için \"vetëm\"den daha sık duyulur.", sq: "Në Kosovë shpesh për \"vetëm\"." },
    example: { sq: "Veç pak, të lutem.", tr: "Sadece biraz, lütfen." },
    sources: ["team"],
  }),
  e({
    slug: "naj",
    kind: "kosovan",
    term: { text: "naj", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "bir, herhangi bir",
    sqStandard: "ndonjë",
    sqKosovo: "naj",
    meaning: { tr: "Kosova'da \"ndonjë\" (herhangi bir) yerine: \"naj sen\" = bir şey.", sq: "Në Kosovë për \"ndonjë\": \"naj sen\" = diçka." },
    example: { sq: "A ke naj problem?", tr: "Bir sorunun mu var?" },
    sources: ["team"],
  }),
  e({
    slug: "apet",
    kind: "kosovan",
    term: { text: "apet", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "yine, tekrar",
    sqStandard: "përsëri",
    sqKosovo: "apet",
    meaning: { tr: "Kosova'da \"yine, tekrar\".", sq: "Në Kosovë për \"përsëri\"." },
    example: { sq: "Apet ti?", tr: "Yine mi sen?" },
    sources: ["team"],
  }),
  e({
    slug: "du",
    kind: "kosovan",
    term: { text: "du", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "istemek, sevmek",
    sqStandard: "dua",
    sqKosovo: "du",
    meaning: {
      tr: "\"dua\" fiilinin Kosova söylenişi. Bağlama bak: \"Du me shku.\" = Gitmek istiyorum; \"Të du.\" = Seni seviyorum.",
      sq: "Forma e folur e \"dua\": \"Du me shku\" (dua të shkoj), \"Të du\" (të dua).",
    },
    example: { sq: "Du me shku n'shpi.", tr: "Eve gitmek istiyorum." },
    sources: ["team"],
  }),
  e({
    slug: "muj",
    kind: "kosovan",
    term: { text: "muj", lang: "sq" },
    register: "casual",
    origin: "albanian",
    tr: "yapabilmek",
    sqStandard: "mundem",
    sqKosovo: "muj",
    meaning: { tr: "\"mundem\" (yapabilirim) fiilinin Kosova söylenişi.", sq: "Forma e folur e \"mundem\"." },
    example: { sq: "Sot s'po muj me ardhë.", tr: "Bugün gelemiyorum." },
    sources: ["team"],
  }),
  e({
    slug: "jom-kom",
    kind: "kosovan",
    term: { text: "jom / kom", lang: "sq" },
    register: "casual",
    origin: "albanian",
    tr: "olmak, sahip olmak",
    sqStandard: "jam / kam",
    sqKosovo: "jom / kom",
    meaning: {
      tr: "Priştine'de \"jam\" (-im) ve \"kam\" (var) böyle söylenir. Yazarken çoğu kişi yine \"jam, kam\" yazar; konuşurken \"jom, kom\" duyarsın.",
      sq: "Shqiptimi prishtinas i \"jam\" dhe \"kam\"; me shkrim zakonisht \"jam, kam\".",
    },
    example: { sq: "Kom me ardhë nesër.", tr: "Yarın geleceğim." },
    sources: ["team"],
  }),
  e({
    slug: "spo-di",
    kind: "kosovan",
    term: { text: "S'po di", lang: "sq" },
    register: "neutral",
    origin: "albanian",
    tr: "bilmiyorum",
    sqStandard: "Nuk e di",
    sqKosovo: "S'po di",
    meaning: {
      tr: "Kosova'da \"bilmiyorum\" demenin en doğal yolu. Aynı kalıp: \"S'po kuptoj.\" = Anlamıyorum.",
      sq: "Mënyra më e natyrshme në Kosovë për \"nuk e di\".",
    },
    example: { sq: "S'po di, pyete atë.", tr: "Bilmiyorum, ona sor." },
    sources: ["team"],
  }),
  e({
    slug: "ska-lidhje",
    kind: "kosovan",
    term: { text: "S'ka lidhje", lang: "sq" },
    register: "casual",
    origin: "albanian",
    tr: "fark etmez, önemli değil",
    sqStandard: "Nuk ka rëndësi",
    sqKosovo: "S'ka lidhje",
    meaning: {
      tr: "\"Fark etmez, sorun değil\". Özür dileyene ya da seçim sorana cevap olarak çok duyarsın.",
      sq: "\"Nuk ka rëndësi\"; përgjigje e zakonshme kur dikush kërkon falje ose pyet çka të zgjedhë.",
    },
    example: { sq: "Kafe apo çaj? — S'ka lidhje.", tr: "Kahve mi çay mı? — Fark etmez." },
    sources: ["team"],
  }),
  e({
    slug: "vlla",
    kind: "kosovan",
    term: { text: "vlla", lang: "sq" },
    register: "casual",
    origin: "albanian",
    tr: "kardeşim, kanka (hitap)",
    sqStandard: "vëlla",
    sqKosovo: "vlla",
    meaning: {
      tr: "\"vëlla\" (kardeş) kelimesinin konuşma hali; erkek arkadaşlar arasında Türkçedeki \"kardeşim, kanka\" gibi hitap.",
      sq: "Forma e folur e \"vëlla\"; thirrje mes shokëve.",
    },
    example: { sq: "Okej, vlla.", tr: "Tamam kardeşim." },
    sources: ["team"],
  }),
  e({
    slug: "mos-ta-nin",
    kind: "slang",
    term: { text: "Mos ta nin", lang: "sq" },
    register: "casual",
    origin: "albanian",
    tr: "takma kafana, boş ver",
    sqStandard: "Mos u shqetëso",
    sqKosovo: "Mos ta nin",
    meaning: {
      tr: "Argo: \"takma kafana, umursama\". Yakın arkadaşla kullanılır; büyüklere ya da resmî yerde söylenmez.",
      sq: "Zhargon: \"mos u shqetëso, mos ia ço mendjen\". Vetëm mes shokëve.",
    },
    example: { sq: "Mos ta nin, s'ka gajle.", tr: "Takma kafana, dert değil." },
    sources: ["team"],
  }),

  // ---------------------------------------------------------------- Turkish words used in Kosovo
  ...(
    [
      ["tamam", "tamam", "pikërisht, në rregull", "Tamam, nesër.", "Tamam, yarın."],
      ["hajde", "haydi, hadi", "eja", "Hajde, po vonohemi!", "Hadi, geç kalıyoruz!"],
      ["avash", "yavaş", "ngadalë", "Fol pak më avash.", "Biraz daha yavaş konuş."],
      ["nejse", "neyse", "sido që të jetë", "Nejse, s'ka gajle.", "Neyse, dert değil."],
      ["belesh", "beleş, bedava", "falas", null, null],
      ["badihava", "bedava", "falas", null, null],
      ["zor", "zor", "vështirë", "Është zor me gjetë banesë.", "Ev bulmak zor."],
      ["boll", "bol", "mjaft, shumë", "Ka boll.", "Bol bol var."],
      ["dembel", "tembel", "përtac", null, null],
      ["gajle", "kaygı, dert", "brengë", "S'ka gajle.", "Dert değil."],
      ["muhabet", "muhabbet, sohbet", "bisedë", "Bëmë muhabet.", "Muhabbet ettik."],
      ["sefte", "siftah", "fillimi, i pari", null, null],
      ["vallahi", "vallahi", "për besë", null, null],
      ["aferim", "aferin", "bravo", null, null],
      ["ejvallah", "eyvallah", "faleminderit", null, null],
      ["shyqyr", "şükür", "falë Zotit", null, null],
      ["inshalla", "inşallah", "shpresoj", null, null],
      ["qerrata", "kerata", "dredharak", null, null],
      ["taze", "taze", "i freskët", "Buka është taze.", "Ekmek taze."],
      ["rezil", "rezil", "i turpëruar", null, null],
      ["zaten", "zaten", "në të vërtetë", null, null],
      ["demek", "demek", "domethënë", null, null],
      ["bile", "bile", "madje", null, null],
      ["pishman", "pişman", "i penduar", null, null],
      ["axhami", "acemi", "i papërvojë", null, null],
      ["fukara", "fukara", "i varfër", null, null],
      ["xhep", "cep", "xhep", null, null],
      ["carshi", "çarşı", "qendra e qytetit", null, null],
      ["komshi", "komşu", "fqinj", null, null],
      ["bujrum", "buyrun", "urdhëroni", "Bujrëm, hyni!", "Buyrun, girin!"],
      ["ama", "ama", "por", null, null],
      ["hala", "hâlâ, daha", "ende", "Hala s'ka ardhë.", "Hâlâ gelmedi."],
    ] as const
  ).map(([word, tr, sqStandard, exampleSq, exampleTr]) => {
    const display: Record<string, string> = {
      carshi: "çarshi",
      bujrum: "bujrëm",
    };
    const text = display[word] ?? word;
    return e({
      slug: word,
      kind: "loanword",
      term: { text, lang: "sq" },
      register: ["qerrata", "rezil", "fukara"].includes(word) ? "casual" : "neutral",
      origin: "turkish",
      tr,
      sqStandard,
      sqKosovo: text,
      meaning: {
        tr: `Türkçe \"${tr.split(",")[0]}\" kelimesinden; Kosova'da günlük konuşmada kullanılır.`,
        sq: `Nga turqishtja; në standard: \"${sqStandard}\".`,
      },
      example: exampleSq && exampleTr ? { sq: exampleSq, tr: exampleTr } : undefined,
      sources: ["husaj2018"],
    });
  }),

  // ---------------------------------------------------------------- Turkish slang → Kosovan
  e({
    slug: "kanka",
    kind: "turkish_slang",
    term: { text: "kanka", lang: "tr" },
    register: "casual",
    tr: "kanka",
    sqStandard: "shok",
    sqKosovo: "shok, vlla",
    meaning: {
      tr: "Çok yakın arkadaş. Kosova'da \"shok\" ya da samimi \"vlla\" (kardeş) denir.",
      sq: "Shok shumë i ngushtë. Në Kosovë: \"shok\" ose \"vlla\".",
    },
    example: { sq: "Çka ka, vlla?", tr: "Naber kanka?" },
    sources: ["team"],
  }),
  e({
    slug: "abi",
    kind: "turkish_slang",
    term: { text: "abi", lang: "tr" },
    register: "neutral",
    tr: "abi, ağabey",
    sqStandard: "vëlla",
    sqKosovo: "vlla",
    meaning: {
      tr: "Saygılı \"ağabey\"; tanımadığın erkeğe de söylenir. Kosova'da en yakın karşılığı \"vlla\".",
      sq: "\"Vëlla\" me respekt; thirrje edhe për të panjohur.",
    },
    sources: ["team"],
  }),
  e({
    slug: "naber",
    kind: "turkish_slang",
    term: { text: "naber", lang: "tr" },
    register: "casual",
    tr: "naber, ne haber",
    sqStandard: "Si je?",
    sqKosovo: "Qysh je? / Çka ka? / Ç'kemi?",
    meaning: { tr: "\"Ne haber, nasılsın\" selamı.", sq: "Përshëndetje: \"si je, çfarë ka\"." },
    example: { sq: "Qysh je?", tr: "Naber?" },
    sources: ["polychat", "wikiGheg"],
  }),
  e({
    slug: "kolay-gelsin",
    kind: "turkish_slang",
    term: { text: "kolay gelsin", lang: "tr" },
    register: "neutral",
    tr: "kolay gelsin",
    sqStandard: "Punë të mbarë",
    meaning: {
      tr: "Çalışan birine iyi dilek. Arnavutçada birebir karşılığı yok; en yakını \"Punë të mbarë\".",
      sq: "Urim për dikë që punon; më i afërti në shqip: \"Punë të mbarë\".",
    },
    sources: ["team"],
  }),
  e({
    slug: "afiyet-olsun",
    kind: "turkish_slang",
    term: { text: "afiyet olsun", lang: "tr" },
    register: "neutral",
    tr: "afiyet olsun",
    sqStandard: "Të bëftë mirë",
    meaning: { tr: "Yemek yiyene iyi dilek.", sq: "Urim për dikë që ha." },
    sources: ["team"],
  }),
  e({
    slug: "gecmis-olsun",
    kind: "turkish_slang",
    term: { text: "geçmiş olsun", lang: "tr" },
    register: "neutral",
    tr: "geçmiş olsun",
    sqStandard: "Shërim të shpejtë",
    sqKosovo: "Shkoftë me të mirë",
    meaning: {
      tr: "Hastalık ya da kaza sonrası iyi dilek. Hastaya \"Shërim të shpejtë\" (çabuk iyileş) denir; Kosova'da \"Shkoftë me të mirë\" (hayırla geçsin) da çok duyulur.",
      sq: "Urim pas sëmundjes ose fatkeqësisë: \"Shërim të shpejtë\" ose \"Shkoftë me të mirë\".",
    },
    sources: ["team"],
  }),
  e({
    slug: "bos-ver",
    kind: "turkish_slang",
    term: { text: "boş ver", lang: "tr" },
    register: "casual",
    tr: "boş ver",
    sqStandard: "Lëre",
    sqKosovo: "Lëre, s'ka gajle",
    meaning: {
      tr: "\"Önemseme, unut gitsin\". Kosova'da Türkçe kökenli \"s'ka gajle\" (dert değil) da denir.",
      sq: "\"Mos u mërzit, lëre\". Në Kosovë edhe \"s'ka gajle\".",
    },
    sources: ["team", "husaj2018"],
  }),
  e({
    // Regression: the model once wrote "argë" (Albanianised Turkish) for this.
    slug: "argo",
    kind: "turkish_slang",
    term: { text: "argo", lang: "tr" },
    register: "neutral",
    tr: "argo",
    sqStandard: "zhargon",
    meaning: {
      tr: "Sokak dili, gündelik konuşma dili. Arnavutçası \"zhargon\"; \"argë\" diye bir kelime yok.",
      sq: "Gjuha e rrugës, e folura e përditshme. Në shqip: \"zhargon\".",
    },
    example: { sq: "Shqipja e Kosovës, edhe me zhargon", tr: "Kosova'da Arnavutça, argo dahil" },
    sources: ["team"],
  }),
];

export const slang: SlangEntry[] = [...firstWords.map((w) => (ghegWords[w.slug] ? { ...w, sqGheg: ghegWords[w.slug] } : w)), ...newWords];

export const slangBySlug: Record<string, SlangEntry> = Object.fromEntries(slang.map((s) => [s.slug, s]));
