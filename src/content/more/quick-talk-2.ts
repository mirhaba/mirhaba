// Quick Talk, third part: more everyday phrases and categories. Same lines as in quick-talk.ts: id, Turkish, standard, Gheg, Prishtina.
// IMPORTANT: written by the team, a native speaker still has to check every Albanian line. Correct them in the admin.

import type { PhraseLine } from "./quick-talk.ts";

const yesNo = { replies: ["yes", "no", "wait", "dontUnderstand"] };
const fine = { replies: ["ok", "noProblem"] };
const where = { replies: ["left", "right", "straight", "dontKnow"] };

export const morePhrases: Record<string, PhraseLine[]> = {
  greetings: [
    ["g41", "Uzun zamandır görüşmedik!", "Kemi kohë pa u parë!", "Kemi kohë pa u pa!", "Shumë kohë s'jena pa!"],
    ["g42", "Aileniz nasıl?", "Si e keni familjen?", "Qysh e keni familjen?", "Qysh i ki t'shpis?"],
    ["g43", "Kendine iyi bak.", "Kujdesu për veten.", "Ruju mirë.", "Ruju mir."],
    ["g44", "Çok teşekkür ederim, çok naziksiniz.", "Shumë faleminderit, jeni shumë i sjellshëm.", "Shumë faleminderit, jeni shumë i mirë.", "Shumë faleminderit, je shumë i mir."],
  ],
  delivery: [
    ["d41", "Yanlış sipariş mi geldi?", "A ka ardhur porosi e gabuar?", "A ka ardhë porosi e gabueme?", "A t'ka ardh gabim porosia?", yesNo],
    ["d42", "Sizi arıyorum ama açmıyorsunuz.", "Ju telefonoj, por nuk përgjigjeni.", "Po ju thërras, por nuk po lajmëroheni.", "Po t'thirri, po s'po lajmrohesh."],
    ["d43", "Köpek ısırır mı?", "A kafshon qeni?", "", "A t'han qeni?", { replies: ["yes", "no"] }],
    ["d44", "Buzdolabına koymanız gerekiyor.", "Duhet ta vendosni në frigorifer.", "Duhet me e vendosë në frigorifer.", "Duhet me qit n'frigorifer.", { replies: ["ok", "thanks"] }],
  ],
  work: [
    ["w41", "Bu ağır, birlikte kaldıralım.", "Kjo është e rëndë, ta ngremë bashkë.", "Kjo asht e randë, hajde e çojmë bashkë.", "Qikjo osht' e ron, hajde e çojna bashk.", { replies: ["ok", "wait"] }],
    ["w42", "Alet nerede?", "Ku është vegla?", "Ku asht vegla?", "Ku osht' alati?", { replies: ["here", "there", "dontKnow"] }],
    ["w43", "Bunu yapmayı bilmiyorum.", "Nuk di ta bëj këtë.", "Nuk dij me e ba këtë.", "Qit s'di me bo.", fine],
    ["w44", "İş kazası oldu.", "Ka ndodhur një aksident në punë.", "Ka ndodhë nji aksident në punë.", "Ka ndodh ni aksident n'pun."],
    ["w45", "Bugün ne kadar kazandım?", "Sa kam fituar sot?", "Sa kam fitue sot?", "Sa kom fitu sot?"],
  ],
  doctor: [
    ["m41", "Uyuyamıyorum.", "Nuk mund të fle.", "S'mundem me fjetë.", "S'muj me fjet."],
    ["m42", "Ne zamandan beri ağrıyor?", "Prej kur ju dhemb?", "Prej kur ju dhemb?", "Qe sa po t'dhem?", { replies: ["today", "dontKnow"] }],
    ["m43", "Sonuçlar ne zaman çıkar?", "Kur dalin rezultatet?", "", "Kur dalin rezultatet?", { replies: ["today", "tomorrow", "dontKnow"] }],
    ["m44", "Bebeğim çok ağlıyor.", "Bebja ime po qan shumë.", "Bebja jeme po kan shumë.", "Bebja jem po kan shumë."],
    ["m45", "Diş doktoru arıyorum.", "Kërkoj dentist.", "Po lyp dentist.", "Po lypi dentist."],
  ],
  shopping: [
    ["p41", "Bu ne işe yarıyor?", "Për çfarë shërben kjo?", "Për çka asht kjo?", "Për çka osht' qikjo?"],
    ["p42", "Son kullanma tarihi ne zaman?", "Kur i skadon afati?", "Kur i kalon afati?", "Kur i skadon?"],
    ["p43", "Hediye paketi yapar mısınız?", "A mund ta paketoni si dhuratë?", "A mundeni me e paketue për dhuratë?", "A munesh me ma paketu për dhuratë?", { replies: ["yes", "wait"] }],
    ["p44", "Kaçta açıyorsunuz?", "Në ç'orë hapni?", "Në sa orë e çelni?", "N'sa po çelni?"],
  ],
  home: [
    ["h41", "Isıtma nasıl çalışıyor?", "Si funksionon ngrohja?", "Qysh punon ngrohja?", "Qysh punon ngrohja?"],
    ["h42", "Kapı kilitlenmiyor.", "Dera nuk mbyllet me çelës.", "Dera s'po mbyllet me çelës.", "Dera s'po mshelet me çelës."],
    ["h43", "Duvarda nem var.", "Ka lagështi në mur.", "Ka lagështi në mur.", "Ka lagshti n'mur."],
    ["h44", "Bu ay kirayı biraz geç ödeyebilir miyim?", "A mund ta paguaj qiranë pak më vonë këtë muaj?", "A mundem me e pague qiranë pak ma vonë këtë muej?", "A muj me pagu qiranë pak ma von qit muj?", { replies: ["yes", "no", "ok"] }],
  ],
};

export const moreCategories: { slug: string; name: { tr: string; sq: string }; icon: string; basic: boolean; lines: PhraseLine[] }[] = [
  {
    slug: "police-border",
    name: { tr: "Polis ve sınır", sq: "Policia dhe kufiri" },
    icon: "siren",
    basic: true,
    lines: [
      ["po1", "Pasaportum burada.", "Ja pasaporta ime.", "Qe pasaporta jeme.", "Qe pasaporta."],
      ["po2", "Turist olarak geldim.", "Kam ardhur si turist.", "Kam ardhë si turist.", "Kom ardh si turist."],
      ["po3", "Burada çalışıyorum, iznim var.", "Punoj këtu, kam leje.", "Punoj këtu, kam leje.", "Qitu punoj, kom leje."],
      ["po4", "Beyan edecek bir şeyim yok.", "Nuk kam asgjë për të deklaruar.", "S'kam kurrgja për me deklarue.", "S'kom kurgjo me deklaru."],
      ["po5", "Neyi yanlış yaptım?", "Çfarë kam gabuar?", "Çka kam gabue?", "Çka kom gabu?"],
      ["po6", "Tercüman istiyorum.", "Dua një përkthyes.", "Due nji përkthyes.", "Po du ni përkthyes.", { replies: ["yes", "wait"] }],
      ["po7", "Hırsızlık bildirmek istiyorum.", "Dua të denoncoj një vjedhje.", "Due me lajmërue nji vjedhje.", "Po du me lajmru ni vjedhje."],
      ["po8", "Tutanağın bir kopyasını alabilir miyim?", "A mund ta marr një kopje të procesverbalit?", "A mundem me e marrë nji kopje të procesverbalit?", "A muj me marr ni kopje t'procesverbalit?", yesNo],
      ["po9", "Avukatımla konuşmak istiyorum.", "Dua të flas me avokatin tim.", "Due me folë me avokatin tem.", "Po du me fol me avokatin tem."],
    ],
  },
  {
    slug: "post",
    name: { tr: "Posta ve kargo", sq: "Posta dhe dërgesat" },
    icon: "package",
    basic: false,
    lines: [
      ["ps1", "Türkiye'ye paket göndermek istiyorum.", "Dua të dërgoj një pako në Turqi.", "Due me dërgue nji pako në Turqi.", "Po du me dërgu ni pako n'Turqi."],
      ["ps2", "Kaç günde ulaşır?", "Për sa ditë arrin?", "Për sa ditë mërrin?", "Për sa dit po mrrin?"],
      ["ps3", "Takip numarası var mı?", "A ka numër për ta ndjekur dërgesën?", "A ka numër me e përcjellë pakon?", "A ka numër me përcjell pakon?", { replies: ["yes", "no"] }],
      ["ps4", "Paketimi almaya geldim.", "Erdha të marr pakon time.", "Kam ardhë me e marrë pakon teme.", "Kom ardh me marr pakon.", { replies: ["ok", "wait"] }],
      ["ps5", "Bir zarf ve pul, lütfen.", "Një zarf dhe një pullë, ju lutem.", "Nji zarf e nji pullë, ju lutem.", "Ni zarf e ni pullë, t'lutna."],
      ["ps6", "İçinde kırılacak eşya var.", "Brenda ka gjëra të thyeshme.", "Mbrenda ka gjana që thyhen.", "Mrena ka gjona që thehen.", fine],
    ],
  },
  {
    slug: "gym-beauty",
    name: { tr: "Spor ve sağlık", sq: "Sporti dhe palestra" },
    icon: "hammer",
    basic: false,
    lines: [
      ["gy1", "Aylık üyelik ne kadar?", "Sa kushton anëtarësimi mujor?", "Sa asht anëtarsimi mujor?", "Sa osht' anëtarsimi për muj?"],
      ["gy2", "Bir kez deneyebilir miyim?", "A mund ta provoj një herë?", "A mundem me e provue nji herë?", "A muj me provu niher?", yesNo],
      ["gy3", "Soyunma odası nerede?", "Ku është dhoma e zhveshjes?", "Ku asht dhoma e zhveshjes?", "Ku osht' zhveshtorja?", where],
      ["gy4", "Bu alet boş mu?", "A është i lirë ky aparat?", "A asht i lirë ky aparat?", "A osht' i lir qiky aparat?", { replies: ["yes", "no", "wait"] }],
      ["gy5", "Birlikte futbol oynayalım mı?", "A luajmë futboll bashkë?", "A lujmë futboll bashkë?", "A po lujna futboll?", { replies: ["yes", "later", "no"] }],
      ["gy6", "Saat kaçta kapanıyor?", "Në ç'orë mbyllet?", "Në sa orë mbyllet?", "N'sa po mshelet?"],
    ],
  },
  {
    slug: "sightseeing",
    name: { tr: "Gezi", sq: "Shëtitje dhe turizëm" },
    icon: "bus",
    basic: false,
    lines: [
      ["si1", "Burada görülecek ne var?", "Çfarë mund të shohim këtu?", "Çka ka me pa këtu?", "Çka ka me pa qitu?"],
      ["si2", "Giriş ücretli mi?", "A paguhet hyrja?", "A paguhet hymja?", "A paguhet hyrja?", { replies: ["yes", "no"] }],
      ["si3", "Bizim fotoğrafımızı çeker misiniz?", "A mund të na bëni një fotografi?", "A mundeni me na ba nji fotografi?", "A munesh me na bo ni foto?", { replies: ["yes", "ok"] }],
      ["si4", "Kaleye nasıl gidilir?", "Si shkohet te kalaja?", "Qysh shkohet te kalaja?", "Qysh po shkohet te kalaja?", where],
      ["si5", "Rehber var mı?", "A ka udhërrëfyes?", "", "A ka guid?", { replies: ["yes", "no"] }],
      ["si6", "Çok güzel bir yer!", "Vend shumë i bukur!", "Vend shumë i bukur!", "Shumë vend i mir!"],
      ["si7", "Yürüyerek ne kadar sürer?", "Sa zgjat në këmbë?", "Sa zgjat në kambë?", "Sa zgjat n'komë?"],
    ],
  },
  {
    slug: "friends-going-out",
    name: { tr: "Arkadaşlarla", sq: "Me shokë" },
    icon: "party",
    basic: true,
    lines: [
      ["fr1", "Bu akşam ne yapıyoruz?", "Çfarë bëjmë sonte?", "Çka bajmë sonte?", "Çka po bojna sonte?"],
      ["fr2", "Seni saat sekizde alırım.", "Të marr në orën tetë.", "Të marr në orën tetë.", "T'marr n'tetë.", { replies: ["ok", "later"] }],
      ["fr3", "Bana konum at.", "Ma dërgo vendndodhjen.", "Ma çue vendndodhjen.", "Qitma lokacionin.", { replies: ["ok"] }],
      ["fr4", "Çok eğlendim.", "U argëtova shumë.", "Jam dëfrye shumë.", "Shumë qef pata."],
      ["fr5", "Şaka yapıyorum!", "Po bëj shaka!", "Po baj shaka!", "Po boj hajgare!"],
      ["fr6", "Seni özledim.", "Më ka marrë malli për ty.", "M'ka marrë malli për ty.", "M'ka marr malli për ty."],
      ["fr7", "Haklısın.", "Ke të drejtë.", "Ke hak.", "E ki mir."],
      ["fr8", "Boş ver, önemli değil.", "Lëre, s'ka rëndësi.", "Lene, s'ka gja.", "Le se s'ka lidhje."],
      ["fr9", "Yarın sana haber veririm.", "Të njoftoj nesër.", "Të lajmëroj nesër.", "Nesër t'kallxoj.", { replies: ["ok"] }],
    ],
  },
];
