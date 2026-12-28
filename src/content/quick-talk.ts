// Quick Talk seed content. Bundled with the app so it works offline from the first visit.
// Later this moves to Supabase (`phrase_categories`, `phrases`, `reply_buttons`) and is
// synced into IndexedDB; the shape here mirrors those tables.
//
// Language rule: `sq` is standard Albanian, `sqKosovo` what someone in Prishtina would actually say
// in that situation (qysh, çka, tash, "me + verb", "A bon…?", "s'po…"), written in normal spelling
// with ë and ç (not SMS style, not exaggerated slang). Strangers, officials and customers get the
// polite "ju" form, as they would in Prishtina. Leave `sqKosovo` out where both are the same.
// People choose which of the two they see (Preferences) and can switch on an open phrase.
//
// IMPORTANT: every Albanian line must be checked by native Prishtina speakers before launch.

import { ghegReplies, ghegTexts, newCategories, newPhrases, newReplies } from "./more/quick-talk.ts";

export type Bilingual = { tr: string; sq: string };

/**
 * One meaning, up to three kinds of Albanian. `sq` is standard; `sqGheg` is Gheg, the northern dialect in its general form
 * (asht, ban, nji, "me shkue"); `sqKosovo` is what people say in the streets of Prishtina (osht', bon, ni, "me shku").
 * The last two are only there where they differ from the standard text.
 */
export type WithKosovar = Bilingual & { sqKosovo?: string; sqGheg?: string };

export type Reply = WithKosovar & { id: string };

export type Phrase = WithKosovar & {
  id: string;
  /** Fill-in options. `{slot}` in `tr` / `sq` / `sqGheg` / `sqKosovo` is replaced by the chosen option. */
  slot?: WithKosovar[];
  /** Reply button ids the Kosovan can tap to answer. */
  replies?: string[];
  /** Recorded native audio of `sq` (public path). Falls back to generated audio, then device TTS. */
  audio?: string;
  /** The same for `sqKosovo` and `sqGheg`. */
  audioKosovo?: string;
  audioGheg?: string;
};

export type Category = {
  slug: string;
  name: Bilingual;
  /** Key into `categoryIcons` (src/components/icons.tsx). Stored as text in `phrase_categories.icon`. */
  icon: string;
  /** Included in the free "everyday basics" offline pack. */
  basic: boolean;
  phrases: Phrase[];
};

/** The first reply buttons and phrases. More were added in December 2026: src/content/more/quick-talk.ts. */
export const firstReplies: Record<string, Reply> = Object.fromEntries(
  (
    [
      { id: "yes", sq: "Po", tr: "Evet" },
      { id: "no", sq: "Jo", tr: "Hayır" },
      { id: "wait", sq: "Prit pak", tr: "Biraz bekle" },
      { id: "ok", sq: "Në rregull", tr: "Tamam" },
      { id: "dontUnderstand", sq: "Nuk kuptoj", sqKosovo: "S'po kuptoj", tr: "Anlamıyorum" },
      { id: "comeUp", sq: "Eja lart", sqKosovo: "Hajde lart", tr: "Yukarı gel" },
      { id: "comingDown", sq: "Po zbres", tr: "Aşağı iniyorum" },
      { id: "leaveAtDoor", sq: "Lëre te dera", tr: "Kapıya bırak" },
      { id: "floor1", sq: "Kati i parë", tr: "1. kat" },
      { id: "floor2", sq: "Kati i dytë", tr: "2. kat" },
      { id: "floor3", sq: "Kati i tretë", tr: "3. kat" },
      { id: "floor4", sq: "Kati i katërt", tr: "4. kat" },
      { id: "today", sq: "Sot", tr: "Bugün" },
      { id: "tomorrow", sq: "Nesër", tr: "Yarın" },
      { id: "card", sq: "Me kartë", sqKosovo: "Me kartelë", tr: "Kartla" },
      { id: "cash", sq: "Para në dorë", sqKosovo: "Kesh", tr: "Nakit" },
      { id: "left", sq: "Majtas", tr: "Sola" },
      { id: "right", sq: "Djathtas", tr: "Sağa" },
      { id: "straight", sq: "Drejt", tr: "Düz" },
      { id: "thanks", sq: "Faleminderit", tr: "Teşekkürler" },
    ] satisfies Reply[]
  ).map((r) => [r.id, r]),
);

const yesNo = ["yes", "no", "wait", "dontUnderstand"];

export const firstCategories: Category[] = [
  {
    slug: "greetings",
    name: { tr: "Selamlaşma", sq: "Përshëndetje" },
    icon: "hand",
    basic: true,
    phrases: [
      { id: "g1", tr: "Merhaba", sq: "Përshëndetje", sqKosovo: "Tung" },
      { id: "g2", tr: "Selam (samimi)", sq: "Ç'kemi", sqKosovo: "Tung" },
      { id: "g3", tr: "Günaydın", sq: "Mirëmëngjes" },
      { id: "g4", tr: "İyi günler", sq: "Mirëdita" },
      { id: "g5", tr: "Teşekkürler", sq: "Faleminderit" },
      { id: "g6", tr: "Özür dilerim", sq: "Më falni" },
      { id: "g7", tr: "Arnavutçam iyi değil.", sq: "Nuk di mirë shqip.", sqKosovo: "S'di mirë shqip.", replies: ["ok", "thanks"] },
      { id: "g8", tr: "Türkçe biliyor musunuz?", sq: "A dini turqisht?", replies: ["yes", "no"] },
    ],
  },
  {
    slug: "delivery",
    name: { tr: "Teslimat", sq: "Dërgesa" },
    icon: "package",
    basic: true,
    phrases: [
      { id: "d1", tr: "Merhaba, siparişiniz geldi.", sq: "Mirëdita, ju ka ardhur porosia.", sqKosovo: "Mirëdita, ju ka ardhë porosia.", replies: ["comingDown", "comeUp", "wait", "leaveAtDoor"] },
      { id: "d2", tr: "Kapıdayım.", sq: "Jam te dera.", sqKosovo: "Jom te dera.", replies: ["comingDown", "comeUp", "wait"] },
      {
        id: "d3",
        tr: "{slot} girişindeyim.",
        sq: "Jam te hyrja {slot}.",
        sqKosovo: "Jom te hyrja {slot}.",
        slot: [
          { tr: "A", sq: "A" },
          { tr: "B", sq: "B" },
          { tr: "C", sq: "C" },
        ],
        replies: ["comingDown", "comeUp", "wait"],
      },
      {
        id: "d4",
        tr: "{slot} dakika içinde oradayım.",
        sq: "Për {slot} minuta jam aty.",
        sqKosovo: "Për {slot} minuta jom aty.",
        slot: [
          { tr: "5", sq: "5" },
          { tr: "10", sq: "10" },
          { tr: "15", sq: "15" },
        ],
        replies: ["ok", "thanks"],
      },
      { id: "d5", tr: "Kaçıncı kat?", sq: "Në cilin kat jeni?", replies: ["floor1", "floor2", "floor3", "floor4"] },
      { id: "d6", tr: "Kapıyı açar mısınız?", sq: "A ma hapni derën?", replies: ["yes", "wait"] },
      { id: "d7", tr: "Siparişi kapıya bırakayım mı?", sq: "A ta lë porosinë te dera?", replies: ["yes", "no"] },
      { id: "d8", tr: "Kartla mı, nakit mi ödeyeceksiniz?", sq: "A paguani me kartë apo me para në dorë?", sqKosovo: "A paguani me kartelë apo kesh?", replies: ["card", "cash"] },
      { id: "d9", tr: "Adresi bulamıyorum, konum gönderir misiniz?", sq: "Nuk po e gjej adresën. A mund të ma dërgoni vendndodhjen?", sqKosovo: "S'po e gjej adresën. A mundeni me ma dërgu lokacionin?", replies: ["yes", "ok"] },
    ],
  },
  {
    slug: "home",
    name: { tr: "Ev ve ev sahibi", sq: "Shtëpia dhe pronari" },
    icon: "house",
    basic: true,
    phrases: [
      { id: "h1", tr: "Evi görebilir miyim?", sq: "A mund ta shoh banesën?", sqKosovo: "A mundem me e pa banesën?", replies: ["yes", "tomorrow", "no"] },
      { id: "h2", tr: "Kira ne kadar?", sq: "Sa është qiraja?", sqKosovo: "Sa osht' qiraja?" },
      { id: "h3", tr: "Depozito ne kadar?", sq: "Sa është depozita?", sqKosovo: "Sa osht' depozita?" },
      { id: "h4", tr: "Kirayı ne zaman ödeyeyim?", sq: "Kur duhet ta paguaj qiranë?", sqKosovo: "Kur duhet me e pagu qiranë?", replies: ["today", "tomorrow"] },
      { id: "h5", tr: "Sözleşme yapabilir miyiz?", sq: "A e bëjmë me kontratë?", sqKosovo: "A e bojmë me kontratë?", replies: ["yes", "no"] },
      {
        id: "h6",
        tr: "Sorun var: {slot}.",
        sq: "Kemi problem me {slot}.",
        slot: [
          { tr: "su", sq: "ujin" },
          { tr: "elektrik", sq: "rrymën" },
          { tr: "ısıtma", sq: "ngrohjen" },
        ],
        replies: ["today", "tomorrow", "ok"],
      },
      { id: "h7", tr: "Elektrik faturasını kim ödüyor?", sq: "Kush e paguan faturën e rrymës?" },
    ],
  },
  {
    slug: "work",
    name: { tr: "İş", sq: "Puna" },
    icon: "hammer",
    basic: true,
    phrases: [
      { id: "w1", tr: "Bugün kaçta başlıyoruz?", sq: "Në ç'orë fillojmë sot?", sqKosovo: "Në sa fillojmë sot?" },
      { id: "w2", tr: "Ne yapmam gerekiyor?", sq: "Çfarë duhet të bëj?", sqKosovo: "Çka duhet me bë?" },
      { id: "w3", tr: "Anlamadım, tekrar eder misiniz?", sq: "Nuk e kuptova. A mund ta thoni edhe një herë?", sqKosovo: "S'e kuptova. A e thoni edhe një herë?", replies: ["ok"] },
      { id: "w4", tr: "Biraz daha yavaş konuşur musunuz?", sq: "A mund të flisni pak më ngadalë?", sqKosovo: "A mundeni me fol pak ma ngadalë?", replies: ["ok"] },
      { id: "w5", tr: "Bitirdim.", sq: "E mbarova.", sqKosovo: "E kreva.", replies: ["thanks", "ok"] },
      { id: "w6", tr: "Maaşımı ne zaman alırım?", sq: "Kur e marr rrogën?" },
      { id: "w7", tr: "Bugün iyi hissetmiyorum, gelemiyorum.", sq: "Sot nuk ndihem mirë, nuk mund të vij.", sqKosovo: "Sot s'po ndihem mirë, s'mundem me ardhë.", replies: ["ok"] },
    ],
  },
  {
    slug: "doctor",
    name: { tr: "Doktor ve eczane", sq: "Mjeku dhe barnatorja" },
    icon: "stethoscope",
    basic: true,
    phrases: [
      { id: "m1", tr: "Doktora ihtiyacım var.", sq: "Më duhet një mjek.", sqKosovo: "Më duhet një doktor." },
      { id: "m2", tr: "Burası ağrıyor.", sq: "Më dhemb këtu." },
      {
        id: "m3",
        tr: "{slot} ağrıyor.",
        sq: "Më dhemb {slot}.",
        slot: [
          { tr: "Başım", sq: "koka" },
          { tr: "Karnım", sq: "barku" },
          { tr: "Dişim", sq: "dhëmbi" },
          { tr: "Boğazım", sq: "fyti" },
        ],
      },
      { id: "m4", tr: "Ateşim var.", sq: "Kam temperaturë.", sqKosovo: "Kom temperaturë." },
      { id: "m5", tr: "İlaç alerjim var.", sq: "Kam alergji ndaj barnave.", sqKosovo: "Kom alergji ndaj barnave." },
      { id: "m6", tr: "Bu ilacı nasıl kullanmalıyım?", sq: "Si përdoret ky bar?", sqKosovo: "Qysh përdoret ky bar?" },
      { id: "m7", tr: "Reçetesiz alabilir miyim?", sq: "A mund ta marr pa recetë?", sqKosovo: "A bon me e marrë pa recetë?", replies: yesNo },
      { id: "m8", tr: "Ne kadar ödemem gerekiyor?", sq: "Sa duhet të paguaj?", sqKosovo: "Sa duhet me pagu?" },
    ],
  },
  {
    slug: "bank",
    name: { tr: "Banka", sq: "Banka" },
    icon: "banknote",
    basic: false,
    phrases: [
      { id: "b1", tr: "Hesap açmak istiyorum.", sq: "Dua të hap një llogari.", sqKosovo: "Dua me hapë një llogari." },
      { id: "b2", tr: "Para göndermek istiyorum.", sq: "Dua të dërgoj para.", sqKosovo: "Dua me dërgu para." },
      { id: "b3", tr: "Kartım çalışmıyor.", sq: "Nuk më punon karta.", sqKosovo: "S'po më punon kartela." },
      { id: "b4", tr: "Hangi belgeler gerekli?", sq: "Cilat dokumente më duhen?" },
      { id: "b5", tr: "Türkçe ya da İngilizce konuşan biri var mı?", sq: "A flet dikush këtu turqisht ose anglisht?", sqKosovo: "A flet kush këtu turqisht a anglisht?", replies: yesNo },
    ],
  },
  {
    slug: "municipality",
    name: { tr: "Belediye ve oturma izni", sq: "Komuna dhe leja e qëndrimit" },
    icon: "landmark",
    basic: false,
    phrases: [
      { id: "r1", tr: "Oturma izni için geldim.", sq: "Kam ardhur për lejen e qëndrimit.", sqKosovo: "Kom ardhë për lejen e qëndrimit." },
      { id: "r2", tr: "Hangi belgeler gerekli?", sq: "Cilat dokumente më duhen?" },
      { id: "r3", tr: "Sıra numarasını nereden alıyorum?", sq: "Ku e marr numrin e radhës?" },
      { id: "r4", tr: "Başvurum ne zaman hazır olur?", sq: "Kur bëhet gati aplikimi im?" },
      { id: "r5", tr: "Nereyi imzalamalıyım?", sq: "Ku duhet të nënshkruaj?", sqKosovo: "Ku duhet me nënshkru?" },
      { id: "r6", tr: "Tercüman getirebilir miyim?", sq: "A mund të vij me përkthyes?", sqKosovo: "A bon me ardhë me përkthyes?", replies: yesNo },
    ],
  },
  {
    slug: "school",
    name: { tr: "Okul", sq: "Shkolla" },
    icon: "school",
    basic: false,
    phrases: [
      { id: "s1", tr: "Çocuğumu okula kaydettirmek istiyorum.", sq: "Dua ta regjistroj fëmijën në shkollë.", sqKosovo: "Dua me e regjistru fëmijën në shkollë." },
      { id: "s2", tr: "Ders kaçta bitiyor?", sq: "Në ç'orë mbaron mësimi?", sqKosovo: "Në sa mbaron mësimi?" },
      { id: "s3", tr: "Çocuğum bugün gelmeyecek.", sq: "Sot fëmija nuk vjen në shkollë.", sqKosovo: "Sot fëmija s'po vjen në shkollë.", replies: ["ok"] },
      { id: "s4", tr: "Öğretmenle konuşmak istiyorum.", sq: "Dua të flas me mësuesin.", sqKosovo: "Dua me fol me mësuesin.", replies: ["today", "tomorrow", "wait"] },
    ],
  },
  {
    slug: "shopping",
    name: { tr: "Alışveriş", sq: "Pazari" },
    icon: "basket",
    basic: true,
    phrases: [
      { id: "p1", tr: "Bu ne kadar?", sq: "Sa kushton kjo?" },
      { id: "p2", tr: "Kartla ödeyebilir miyim?", sq: "A mund të paguaj me kartë?", sqKosovo: "A bon me kartelë?", replies: ["yes", "no"] },
      {
        id: "p3",
        tr: "{slot} istiyorum.",
        sq: "Ma jepni {slot}, ju lutem.",
        slot: [
          { tr: "Ekmek", sq: "një bukë" },
          { tr: "Su", sq: "një ujë" },
          { tr: "Süt", sq: "një qumësht" },
        ],
      },
      { id: "p4", tr: "Daha ucuzu var mı?", sq: "A keni diçka më të lirë?", sqKosovo: "A keni diçka ma lirë?", replies: ["yes", "no"] },
      { id: "p5", tr: "Poşet alabilir miyim?", sq: "A ma jepni një qese?", replies: ["yes"] },
      { id: "p6", tr: "Fiş alabilir miyim?", sq: "A ma jepni kuponin?", replies: ["yes"] },
    ],
  },
  {
    slug: "taxi",
    name: { tr: "Taksi", sq: "Taksi" },
    icon: "taxi",
    basic: true,
    phrases: [
      { id: "t1", tr: "Beni bu adrese götürür müsünüz?", sq: "A më çoni te kjo adresë?", replies: ["yes", "no"] },
      { id: "t2", tr: "Ne kadar tutar?", sq: "Sa bën?", sqKosovo: "Sa bon?" },
      { id: "t3", tr: "Taksimetreyi açar mısınız?", sq: "A e ndizni taksimetrin?", replies: ["yes", "ok"] },
      { id: "t4", tr: "Beni burada indirin, lütfen.", sq: "Më lini këtu, ju lutem.", replies: ["ok"] },
      { id: "t5", tr: "Havalimanına, lütfen.", sq: "Në aeroport, ju lutem.", replies: ["ok"] },
      { id: "t6", tr: "Hangi yöne?", sq: "Nga duhet të shkoj?", sqKosovo: "Kah me shku?", replies: ["left", "right", "straight"] },
    ],
  },
  {
    slug: "emergency",
    name: { tr: "Acil durum", sq: "Urgjenca" },
    icon: "siren",
    basic: true,
    phrases: [
      { id: "e1", tr: "Yardım edin!", sq: "Ndihmë!" },
      { id: "e2", tr: "Ambulans çağırın!", sq: "Thirrni ambulancën!" },
      { id: "e3", tr: "Polis çağırın!", sq: "Thirrni policinë!" },
      { id: "e4", tr: "Bir kaza oldu.", sq: "Ka ndodhur një aksident.", sqKosovo: "Ka ndodhë një aksident." },
      { id: "e5", tr: "Kayboldum.", sq: "Kam humbur rrugën.", sqKosovo: "Kom humbë rrugën." },
      { id: "e6", tr: "Türk vatandaşıyım, lütfen büyükelçiliği arayın.", sq: "Jam shtetas i Turqisë. Ju lutem, thirrni ambasadën turke.", sqKosovo: "Jom shtetas i Turqisë. Ju lutem, thirrni ambasadën turke." },
    ],
  },
];

/** The Gheg text of a first phrase, where there is one for exactly this meaning. */
function withGheg(phrase: Phrase): Phrase {
  const g = ghegTexts.find((x) => x.id === phrase.id && x.tr.includes(phrase.tr));
  if (!g) return phrase;
  return {
    ...phrase,
    ...(g.gheg ? { sqGheg: g.gheg } : {}),
    ...(g.slot && phrase.slot ? { slot: phrase.slot.map((o) => (g.slot![o.sq] ? { ...o, sqGheg: g.slot![o.sq] } : o)) } : {}),
  };
}

export const replies: Record<string, Reply> = {
  ...Object.fromEntries(
    Object.values(firstReplies).map((r) => {
      const gheg = ghegReplies.find((g) => g.id === r.id)?.gheg;
      return [r.id, gheg ? { ...r, sqGheg: gheg } : r];
    }),
  ),
  ...newReplies,
};

export const categories: Category[] = [
  ...firstCategories.map((c) => ({ ...c, phrases: [...c.phrases.map(withGheg), ...(newPhrases[c.slug] ?? [])] })),
  ...newCategories,
];

export const phraseById: Record<string, { phrase: Phrase; category: Category }> = Object.fromEntries(
  categories.flatMap((category) => category.phrases.map((phrase) => [phrase.id, { phrase, category }])),
);

export function fillSlot(text: string, option?: string): string {
  return option === undefined ? text.replace("{slot}", "…") : text.replace("{slot}", option);
}
