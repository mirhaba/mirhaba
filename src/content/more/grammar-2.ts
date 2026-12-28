// Pronunciation lessons and the second level of both grammar courses. Added to the tracks in grammar-albanian.ts and
// grammar-turkish.ts. Pronunciation: docs/PRONUNCIATION.md (with sources).

import type { Lesson, Unit } from "../lessons";
import { grammar, unit } from "./lesson-kit.ts";

/** For the alphabet unit of the Albanian course. */
export const albanianPronunciation: Lesson[] = [
  grammar(
    "sq-stress",
    ["Vurgu nerede?", "Ku bie theksi?"],
    ["Kelimenin güçlü hecesi", "Rrokja e fortë e fjalës"],
    [
      `
Her kelimenin bir hecesi daha uzun ve güçlü söylenir. Yazıda gösterilmez, ama yanlış yerde olursa kelime tanınmaz. Burada büyük harfle gösteriyoruz.
| Kural | Örnek |
| Çoğu kelimede kökün **son** hecesi | qyTET (şehir), njeRI (insan), taNI (şimdi) |
| -oj fiillerinde **-oj** | puNOJ, mëSOJ, puNOJmë |
| -ë ve -e ile bitenlerde **bir önceki** hece | SHKOllë, MAce, driTAre |
| **-ër, -ur, -ull, -shëm** hiç vurgulanmaz | LIbër, BUkur, SHEMbull |
Ekler vurguyu **yerinden oynatmaz**:
> shtëPI, shtëPIa, shtëPIsë = ev, ev (belli olan), evin
> puNOJ, puNOnte, puNUar = çalışıyorum, çalışıyordu, çalışmış
! Ezberlenecekler: **FLUtura** (kelebek), **QUmësht** (süt), **ÇElës** (anahtar), **PAko** (paket).
`,
      `
Një rrokje e fjalës shqiptohet më gjatë dhe më fort. Në shkrim theksi nuk shënohet; këtu e tregojmë me shkronja të mëdha.
| Rregulla | Shembulli |
| Te shumica e fjalëve: rrokja **e fundit** e temës | qyTET, njeRI, taNI |
| Te foljet me -oj: **-oj** | puNOJ, mëSOJ, puNOJmë |
| Te fjalët me -ë dhe -e: rrokja **e parafundit** | SHKOllë, MAce, driTAre |
| **-ër, -ur, -ull, -shëm** nuk theksohen | LIbër, BUkur, SHEMbull |
Mbaresat **nuk e lëvizin** theksin:
> shtëPI, shtëPIa, shtëPIsë = ev, ev (belli olan), evin
> puNOJ, puNOnte, puNUar = çalışıyorum, çalışıyordu, çalışmış
! Për t'u mësuar përmendsh: **FLUtura**, **QUmësht**, **ÇElës**, **PAko**.
`,
    ],
    [
      ["qytet", "şehir", "qyTET", "qyTET"],
      ["njeri", "insan", "njeRI", "njeRI"],
      ["dritare", "pencere", "driTAre", "driTAre"],
      ["shembull", "örnek", "SHEMbull", "SHEMbull"],
      ["fluturat", "kelebekler (belli olan)", "FLUturat", "FLUturat"],
      ["qumësht", "süt", "QUmësht", "QUmësht"],
      ["pako", "paket", "PAko", "PAko"],
      ["bukuri", "güzellik", "bukuRI; ama \"i BUkur\" (güzel)", "bukuRI, por \"i BUkur\""],
    ],
  ),
  grammar(
    "sq-pronunciation-tips",
    ["Doğal konuşmak", "Shqiptimi i natyrshëm"],
    ["Sessiz ë, uzun ünlü, dil ucu sesleri", "Ë-ja e heshtur, zanorja e gjatë"],
    [
      `
## Sondaki ë
Yazılır ama duyulmaz. Önündeki ünsüz yumuşaksa (r, l, n, v, g, z…) vurgulu ünlü **uzar**:
| Yazılış | Söyleniş |
| derë | deer |
| rrugë | rruug |
| Kosovë | Kosoov |
| bukë | buk (k sert: uzamaz) |
## Dilini nereye koyacaksın?
- **th / dh**: dil ucu üst dişlere değer, hava sızar. "s" ya da "z" deme: **th**ikë, **dh**omë.
- **rr**: dil ucunu titret, Türkçedeki "Rabia"yı abartır gibi: **rr**ugë. Tek **r** tek bir vuruştur.
- **ll**: "bal"daki kalın l; **l**: "lale"deki ince l.
- **n + k / g**: "banka"daki gibi genizden.
## Kosova'da
**q** = ç ve **gj** = c gibi söylenir: qen = "çen", gjak = "cak". Böyle söylersen herkes anlar.
`,
      `
## Ë-ja në fund
Shkruhet, por nuk dëgjohet. Kur para saj ka bashkëtingëllore të zëshme (r, l, n, v, g, z…), zanorja e theksuar **zgjatet**:
| Shkruhet | Shqiptohet |
| derë | deer |
| rrugë | rruug |
| Kosovë | Kosoov |
| bukë | buk |
## Ku vihet gjuha?
- **th / dh**: maja e gjuhës prek dhëmbët e sipërm: **th**ikë, **dh**omë.
- **rr**: maja e gjuhës dridhet: **rr**ugë. **R**-ja e thjeshtë është një goditje e vetme.
- **ll** është e trashë, **l** është e hollë.
- **n para k / g** shqiptohet me hundë: ba**nk**ë.
## Në Kosovë
**q** tingëllon si ç dhe **gj** si xh: qen, gjak. Në standard dallohen.
`,
    ],
    [
      ["dhomë", "oda", "dh: dil dişlerde, \"z\" değil", "dh, jo \"z\""],
      ["thes", "çuval", "th: dil dişlerde, \"s\" değil", "th, jo \"s\""],
      ["rreth", "daire, çember", "rr titretilir, th dişlerde", "rr dhe th"],
      ["derisa", "-e kadar, -ince", "Vurgu: deriSA", "deriSA"],
      ["gjumë", "uyku", "Kosova'da \"cuum\"", "Në Kosovë si \"xhum\""],
      ["qiell", "gökyüzü", "Kosova'da \"çiel\"", "Në Kosovë si \"çiell\""],
      ["bankë", "banka", "n genizden, sondaki ë sessiz", "n me hundë"],
      ["hallë", "hala (babanın kız kardeşi)", "kalın ll, sondaki ë sessiz", "ll e trashë"],
    ],
  ),
];

export const albanianLevel2: Unit = unit("sq-level-2", ["6. Bir adım ileri", "6. Një hap më tej"], [
  grammar(
    "sq-conditional",
    ["-erdim, -seydim: do të punoja", "Mënyra kushtore: do të punoja"],
    ["Olsaydı ne olurdu?", "Po të kisha kohë…"],
    [
      `
**do të** + geçmiş 3 (imperfekt) = "yapardım, yapacaktım".
| Kişi | punoj | shkoj | jam |
| unë | do të punoja | do të shkoja | do të isha |
| ti | do të punoje | do të shkoje | do të ishe |
| ai / ajo | do të punonte | do të shkonte | do të ishte |
| ne | do të punonim | do të shkonim | do të ishim |
Şart cümlesi **po të** ya da **sikur të** ile kurulur:
> **Po të kisha** kohë, **do të vija**. = Vaktim olsaydı gelirdim.
> **Sikur të ishe** këtu! = Keşke burada olsaydın!
! Kibar istek de böyle söylenir: "**Do të doja** një informatë" = Bir bilgi rica edecektim.
`,
      `
**do të** + e pakryera. Në turqisht: **-erdi / -ardı** (gelirdim) ose **-ecekti**.
| Veta | punoj | shkoj | jam |
| unë | do të punoja | do të shkoja | do të isha |
| ti | do të punoje | do të shkoje | do të ishe |
| ai / ajo | do të punonte | do të shkonte | do të ishte |
| ne | do të punonim | do të shkonim | do të ishim |
Kushti fillon me **po të** ose **sikur të**:
> **Po të kisha** kohë, **do të vija**. = Vaktim olsaydı gelirdim.
> **Sikur të ishe** këtu! = Keşke burada olsaydın!
`,
    ],
    [
      ["Do të vija.", "Gelirdim."],
      ["Po të kisha kohë…", "Vaktim olsaydı…"],
      ["Do të doja një informatë.", "Bir bilgi rica edecektim."],
      ["Çfarë do të bëje ti?", "Sen ne yapardın?"],
      ["Sikur të ishe këtu!", "Keşke burada olsaydın!"],
      ["Do të ishte mirë.", "İyi olurdu."],
      ["Po të mundja, do të të ndihmoja.", "Yapabilseydim sana yardım ederdim."],
      ["sikur", "keşke, sanki"],
    ],
  ),
  grammar(
    "sq-pluperfect",
    ["-mişti: kisha punuar", "Më se e kryera: kisha punuar"],
    ["Geçmişten önceki geçmiş", "Para një veprimi tjetër"],
    [
      `
**kisha** (kam'ın geçmişi) + pjesore = "yapmıştım".
| Kişi | punoj | shkoj |
| unë | kisha punuar | kisha shkuar |
| ti | kishe punuar | kishe shkuar |
| ai / ajo | kishte punuar | kishte shkuar |
| ne | kishim punuar | kishim shkuar |
> Kur arrita, autobusi **ishte nisur**. = Vardığımda otobüs kalkmıştı.
> Nuk e **kisha parë** kurrë. = Onu hiç görmemiştim.
! Dönüşlü fiiller **isha** ile kurulur: isha zgjuar (uyanmıştım), ishte nisur (kalkmıştı).
`,
      `
**kisha** + pjesore. Në turqisht: **-mişti**.
| Veta | punoj | shkoj |
| unë | kisha punuar | kisha shkuar |
| ti | kishe punuar | kishe shkuar |
| ai / ajo | kishte punuar | kishte shkuar |
| ne | kishim punuar | kishim shkuar |
> Kur arrita, autobusi **ishte nisur**. = Vardığımda otobüs kalkmıştı.
> Nuk e **kisha parë** kurrë. = Onu hiç görmemiştim.
! Foljet vetvetore marrin **isha**: isha zgjuar, ishte nisur.
`,
    ],
    [
      ["Autobusi ishte nisur.", "Otobüs kalkmıştı."],
      ["Kisha harruar.", "Unutmuştum."],
      ["Nuk e kisha parë kurrë.", "Onu hiç görmemiştim."],
      ["Kishim ngrënë.", "Yemek yemiştik."],
      ["Kur arrita…", "Vardığımda…"],
      ["Ishte bërë vonë.", "Geç olmuştu."],
      ["Ma kishte thënë.", "Bana söylemişti."],
      ["para se të vija", "ben gelmeden önce"],
    ],
  ),
  grammar(
    "sq-passive",
    ["Edilgen: hapet, u hap", "Forma pësore: hapet, u hap"],
    ["Açılıyor, satılır, yapıldı", "Hapet, shitet, u ndërtua"],
    [
      `
Dönüşlü fiillerin ekleri edilgen de yapar: hap (açıyor) → **hapet** (açılıyor).
| Etken | Edilgen şimdiki | Edilgen geçmiş |
| hap (açar) | hap**et** (açılır) | **u** hap (açıldı) |
| shes (satar) | shit**et** (satılır) | **u** shit (satıldı) |
| bëj (yapar) | bë**het** (yapılır, olur) | **u** bë (yapıldı, oldu) |
| ndërtoj (inşa eder) | ndërto**het** | **u** ndërtua |
Kimin yaptığı **nga** ya da **prej** ile söylenir:
> Shkolla **u ndërtua nga** komuna. = Okul belediye tarafından yapıldı.
Tabelalarda: **Shitet** (Satılık), **Jepet me qira** (Kiralık), **Ndalohet** duhani (Sigara içmek yasaktır).
`,
      `
Mbaresat vetvetore formojnë edhe pësoren. Në turqisht: **-l, -n** (açılmak, yapılmak).
| Veprore | Pësore, e tashme | Pësore, e kryer |
| hap | hap**et** | **u** hap |
| shes | shit**et** | **u** shit |
| bëj | bë**het** | **u** bë |
| ndërtoj | ndërto**het** | **u** ndërtua |
Vepruesi vjen me **nga** ose **prej**; në turqisht **tarafından**:
> Shkolla **u ndërtua nga** komuna. = Okul belediye tarafından yapıldı.
`,
    ],
    [
      ["Shitet.", "Satılık. (Satılır.)"],
      ["Jepet me qira.", "Kiralık."],
      ["Ndalohet duhani.", "Sigara içmek yasaktır."],
      ["Dyqani hapet në tetë.", "Dükkân sekizde açılıyor."],
      ["U bë vonë.", "Geç oldu."],
      ["Si quhet kjo?", "Bunun adı ne?"],
      ["U ndërtua nga komuna.", "Belediye tarafından yapıldı."],
      ["Flitet shqip.", "Arnavutça konuşulur."],
    ],
  ),
  grammar(
    "sq-admirative",
    ["Şaşırma kipi: qenka!", "Mënyra habitore: qenka!"],
    ["\"Meğer … -miş!\"", "Kur habitesh"],
    [
      `
Arnavutçanın Türkçeye en çok benzeyen kipi: **-mış!** (şaşırma). Beklemediğin bir şeyi görünce kullanılır.
| Kişi | jam | kam |
| unë | qenkam | paskam |
| ti | qenke | paske |
| ai / ajo | **qenka** | **paska** |
| ne | qenkemi | paskemi |
| ata / ato | qenkan | paskan |
Diğer fiillerde: kısalan pjesore + **-kam, -ke, -ka**: ditka (biliyormuş), ardhka… Geçmiş: **paska** + pjesore.
> Sa e bukur **qenka**! = Ne kadar güzelmiş!
> Ti **ditke** shqip! = Sen Arnavutça biliyormuşsun!
> **Paska ardhur**! = Gelmiş!
`,
      `
**Habitorja** tregon habi për diçka që nuk e prisje. Në turqisht: **-miş** (güzelmiş!, biliyormuş!).
| Veta | jam | kam |
| unë | qenkam | paskam |
| ti | qenke | paske |
| ai / ajo | **qenka** | **paska** |
| ne | qenkemi | paskemi |
| ata / ato | qenkan | paskan |
> Sa e bukur **qenka**! = Ne kadar güzelmiş!
> Ti **ditke** shqip! = Sen Arnavutça biliyormuşsun!
> **Paska ardhur**! = Gelmiş!
`,
    ],
    [
      ["Sa e bukur qenka!", "Ne kadar güzelmiş!"],
      ["Ti ditke shqip!", "Sen Arnavutça biliyormuşsun!"],
      ["Paska ardhur!", "Gelmiş!"],
      ["Qenke këtu!", "Buradaymışsın!"],
      ["S'paska njeri.", "Kimse yokmuş."],
      ["Paske të drejtë.", "Haklıymışsın."],
      ["Qenka ftohtë!", "Hava soğukmuş!"],
    ],
  ),
  grammar(
    "sq-gerund",
    ["-erek, -mek için, -meden", "Duke, për të, pa"],
    ["Yaparak, yapmak için, yapmadan", "Duke punuar, për të punuar, pa punuar"],
    [
      `
Pjesore'den üç kullanışlı kalıp çıkar:
| Kalıp | Anlamı | Örnek |
| **duke** + pjesore | -erek, -ken | **duke** punuar (çalışarak, çalışırken) |
| **për të** + pjesore | -mek için | **për të** mësuar (öğrenmek için) |
| **pa** + pjesore | -meden | **pa** ngrënë (yemeden) |
> Mësoj shqip **duke folur**. = Konuşarak Arnavutça öğreniyorum.
> Kam ardhur **për të punuar**. = Çalışmak için geldim.
> Iku **pa thënë** asgjë. = Hiçbir şey demeden gitti.
! Gegcede: **tue** folë, **me** punue, **pa** thanë.
`,
      `
| Ndërtimi | Turqisht | Shembulli |
| **duke** + pjesore | -erek, -ken | **duke** punuar |
| **për të** + pjesore | -mek için | **për të** mësuar |
| **pa** + pjesore | -meden | **pa** ngrënë |
> Mësoj shqip **duke folur**. = Konuşarak Arnavutça öğreniyorum.
> Kam ardhur **për të punuar**. = Çalışmak için geldim.
> Iku **pa thënë** asgjë. = Hiçbir şey demeden gitti.
! Në gegërisht: **tue** folë, **me** punue, **pa** thanë.
`,
    ],
    [
      ["duke folur", "konuşarak"],
      ["duke pritur", "beklerken"],
      ["për të punuar", "çalışmak için"],
      ["për të mësuar", "öğrenmek için"],
      ["pa ngrënë", "yemeden"],
      ["pa u vonuar", "gecikmeden"],
      ["Kam ardhur për të punuar.", "Çalışmak için geldim."],
      ["Iku pa thënë asgjë.", "Hiçbir şey demeden gitti."],
    ],
  ),
  grammar(
    "sq-indirect-speech",
    ["Dedi ki…", "Ligjërata e zhdrejtë"],
    ["Birinin sözünü aktarmak", "Tregon çfarë tha dikush"],
    [
      `
Türkçede "geleceğini söyledi"; Arnavutçada **tha se / tha që** + normal cümle.
| Doğrudan | Aktarma |
| "Jam i lodhur." | Tha **se** është i lodhur. |
| "Do të vij." | Tha **se** do të vijë. |
| "A ke kohë?" | Pyeti **nëse** kam kohë. |
| "Ku banon?" | Pyeti **ku** banoj. |
| "Prit!" | Më tha **të** pres. |
- Bildirme: **se** ya da **që**
- Evet – hayır sorusu: **nëse**
- Emir: **të** + fiil
`,
      `
Në turqisht fjalia e varur kthehet në emër: "geleceğini söyledi" (tha se do të vijë).
| Ligjërata e drejtë | E zhdrejtë |
| "Jam i lodhur." | Tha **se** është i lodhur. |
| "Do të vij." | Tha **se** do të vijë. |
| "A ke kohë?" | Pyeti **nëse** kam kohë. |
| "Ku banon?" | Pyeti **ku** banoj. |
| "Prit!" | Më tha **të** pres. |
`,
    ],
    [
      ["Tha se do të vijë.", "Geleceğini söyledi."],
      ["Pyeti nëse kam kohë.", "Vaktim olup olmadığını sordu."],
      ["Më tha të pres.", "Bana beklememi söyledi."],
      ["Mendoj se po.", "Sanırım evet."],
      ["Shpresoj që të vish.", "Umarım gelirsin."],
      ["E di se ke punë.", "İşin olduğunu biliyorum."],
      ["Nuk e di ku banon.", "Nerede oturduğunu bilmiyorum."],
      ["Më duket se bie shi.", "Bana yağmur yağıyor gibi geliyor."],
    ],
  ),
  grammar(
    "sq-relative",
    ["i cili, e cila", "Përemrat lidhorë: i cili, e cila"],
    ["\"-en, -diği\"nin yazı dili", "Që, i cili, të cilin"],
    [
      `
Konuşmada **që** her yerde yeter. Yazıda ve edattan sonra **i cili** kullanılır; isme uyar.
| | Eril | Dişil | Çoğul |
| özne | **i cili** | **e cila** | **të cilët / të cilat** |
| nesne | **të cilin** | **të cilën** | **të cilët / të cilat** |
> burri **që** erdhi = burri **i cili** erdhi = gelen adam
> shoqja **me të cilën** punoj = birlikte çalıştığım arkadaş
> qyteti **në të cilin** jetoj = yaşadığım şehir
! Edattan sonra "që" olmaz: "me që punoj" yanlış, "**me të cilën** punoj" doğru.
`,
      `
**Që** përdoret kudo; pas parafjalëve duhet **i cili**, që përshtatet me emrin.
| | Mashkullore | Femërore | Shumës |
| emërore | **i cili** | **e cila** | **të cilët / të cilat** |
| kallëzore | **të cilin** | **të cilën** | **të cilët / të cilat** |
> burri **i cili** erdhi dje = dün gelen adam
> shoqja **me të cilën** punoj = birlikte çalıştığım arkadaş
> qyteti **në të cilin** jetoj = yaşadığım şehir
`,
    ],
    [
      ["burri që erdhi dje", "dün gelen adam"],
      ["qyteti në të cilin jetoj", "yaşadığım şehir"],
      ["shoqja me të cilën punoj", "birlikte çalıştığım arkadaş"],
      ["ajo që thashë", "söylediğim şey"],
      ["gjithçka që di", "bildiğim her şey"],
      ["vendi ku u linda", "doğduğum yer"],
      ["arsyeja pse erdha", "geliş sebebim"],
      ["dita kur u njohëm", "tanıştığımız gün"],
    ],
  ),
]);

export const turkishLevel2: Unit = unit("tr-level-2", ["5. Bir adım ileri", "5. Një hap më tej"], [
  grammar(
    "tr-conditional",
    ["Şart: -se, -sa", "Kushtorja: -se, -sa"],
    ["Gelirsen, olsaydı", "Nëse vjen, po të ishte"],
    [
      `
| Anlam | Yapı | Örnek |
| gerçek şart | geniş zaman + **-se** | gel**irsen** (gelirsen haber ver) |
| isim | **-(y)se** | hazır**sa**, evde**yse** |
| gerçekleşmemiş | **-seydi** | vaktim ol**saydı** |
| dilek | **keşke … -se** | keşke gel**se** |
`,
      `
| Kuptimi | Ndërtimi | Shembulli |
| nëse (e mundshme) | -ir + **-se** | gel**irsen** (nëse vjen) |
| nëse është | **-(y)se** | hazır**sa** (nëse është gati), evde**yse** |
| po të (e parealizuar) | **-seydi** | vaktim ol**saydı** (po të kisha kohë) |
| sikur, ah sikur | **keşke … -se** | keşke gel**se** (ah sikur të vinte) |
> Vaktim **olsaydı gelirdim**. = Po të kisha kohë, do të vija.
Fjala **eğer** (nëse) mund të vihet në fillim, por mbaresa mbetet: **eğer** gel**irsen**.
`,
    ],
    [
      ["Nëse vjen, më telefono.", "Gelirsen beni ara."],
      ["Nëse ke kohë…", "Vaktin varsa…"],
      ["Po të kisha kohë, do të vija.", "Vaktim olsaydı gelirdim."],
      ["Nëse do, shkojmë.", "İstersen gidelim."],
      ["Ah sikur të ishe këtu!", "Keşke burada olsan!"],
      ["Nëse bie shi, rrimë në shtëpi.", "Yağmur yağarsa evde kalırız."],
      ["Nëse është gati, e marr.", "Hazırsa alıyorum."],
      ["nëse mundet", "mümkünse"],
    ],
  ),
  grammar(
    "tr-participles",
    ["-en ve -diği", "Që: -en dhe -diği"],
    ["Gelen adam, aldığım kitap", "Njeriu që erdhi, libri që bleva"],
    [
      `
| Kim yapıyor? | Ek | Örnek |
| isim kendisi yapıyor | **-en / -an** | gel**en** adam |
| başkası yapıyor | **-dik** + iyelik | (benim) al**dığım** kitap |
| gelecek | **-ecek** + iyelik | gid**eceğimiz** yer |
`,
      `
Fjala **që** në turqisht bëhet mbaresë e foljes dhe e gjithë fjalia vjen **para** emrit.
| Kush vepron? | Mbaresa | Shembulli |
| vetë emri | **-en / -an** | gel**en** adam (njeriu që vjen / erdhi) |
| dikush tjetër | **-dik** + pronësia | al**dığım** kitap (libri që bleva unë) |
| në të ardhmen | **-ecek** + pronësia | gid**eceğimiz** yer (vendi ku do të shkojmë) |
Mbaresa -dik ndryshon me vetën: aldığ**ım**, aldığ**ın**, aldığ**ı**, aldığ**ımız**, aldığ**ınız**, aldık**ları**.
> Dün **gördüğüm** film çok iyiydi. = Filmi që pashë dje ishte shumë i mirë.
`,
    ],
    [
      ["njeriu që erdhi", "gelen adam"],
      ["libri që bleva", "aldığım kitap"],
      ["vendi ku do të shkojmë", "gideceğimiz yer"],
      ["filmi që pashë dje", "dün gördüğüm film"],
      ["shtëpia ku jetoj", "yaşadığım ev"],
      ["ajo që thatë", "söylediğiniz şey"],
      ["fëmija që qan", "ağlayan çocuk"],
      ["njerëzit që punojnë këtu", "burada çalışan insanlar"],
    ],
  ),
  grammar(
    "tr-converbs",
    ["-ip, -erek, -meden, -ince", "Duke, pa, pasi, kur"],
    ["İki işi bağlamak", "Lidh dy veprime"],
    [
      `
| Ek | Anlam | Örnek |
| **-ip** | ve (sonra) | gel**ip** oturdu |
| **-erek** | nasıl | gül**erek** girdi |
| **-meden** | yapmadan / önce | ye**meden** çıktı |
| **-ince** | o zaman | gel**ince** ara |
| **-ken** | o sırada | uyur**ken** |
| **-dikten sonra** | ardından | yedik**ten sonra** |
`,
      `
| Mbaresa | Shqip | Shembulli |
| **-ip** | dhe (pastaj) | gel**ip** oturdu (erdhi dhe u ul) |
| **-erek** | duke (mënyra) | gül**erek** girdi (hyri duke qeshur) |
| **-meden** | pa / para se të | ye**meden** çıktı (doli pa ngrënë) |
| **-ince** | kur, sapo | gel**ince** ara (kur të vish, më telefono) |
| **-ken** | kur, ndërsa | uyur**ken** (kur flija) |
| **-dikten sonra** | pasi | yedik**ten sonra** (pasi hëngra) |
Këto mbaresa nuk marrin vetë: veta duket te folja e fundit.
`,
    ],
    [
      ["Erdhi dhe u ul.", "Gelip oturdu."],
      ["Hyri duke qeshur.", "Gülerek girdi."],
      ["Doli pa ngrënë.", "Yemeden çıktı."],
      ["kur flija", "uyurken"],
      ["pasi hëngra", "yedikten sonra"],
      ["para se të vish", "gelmeden önce"],
      ["Mësoj duke folur.", "Konuşarak öğreniyorum."],
      ["Kur mbaron puna, eja.", "İş bitince gel."],
    ],
  ),
  grammar(
    "tr-passive-causative",
    ["-il, -in; -dir, -t", "Pësorja dhe shkakorja"],
    ["Yapıldı, yaptırdım", "U bë, e dhashë të bëhet"],
    [
      `
| Yapı | Ek | Örnek |
| edilgen | **-il** (l ve ünlüden sonra **-in / -n**) | yap**ıl**dı, al**ın**dı, oku**n**du |
| ettirgen | **-dir**, ünlüden sonra **-t** | yap**tır**dım, bekle**t**tim |
| işteş | **-iş** | gör**üş**tük, anla**ş**tık |
`,
      `
| Kuptimi | Mbaresa | Shembulli |
| pësore (u bë) | **-il**; pas l dhe zanores **-in / -n** | yap**ıl**dı (u bë), al**ın**dı (u mor), oku**n**du (u lexua) |
| shkakore (e bëra dikë ta bëjë) | **-dir**; pas zanores **-t** | yap**tır**dım (e dhashë ta bëjnë), bekle**t**tim (e lashë të presë) |
| e ndërsjellë (njëri-tjetrin) | **-iş** | gör**üş**tük (u pamë, u takuam) |
> Saçımı **kestirdim**. = I shkurtova flokët (te floktari).
! Në tabela: **Satılık** (Shitet), **Kiralık** (Jepet me qira), **Sigara içilmez** (Ndalohet duhani).
`,
    ],
    [
      ["U bë.", "Yapıldı."],
      ["Shitet. (tabelë)", "Satılık"],
      ["Jepet me qira. (tabelë)", "Kiralık"],
      ["Ndalohet duhani.", "Sigara içilmez."],
      ["I shkurtova flokët te floktari.", "Saçımı kestirdim."],
      ["E lashë të presë.", "Onu beklettim."],
      ["Dera u hap.", "Kapı açıldı."],
      ["U takuam dje.", "Dün görüştük."],
    ],
  ),
  grammar(
    "tr-reported-speech",
    ["Dedi ki: -diğini söyledi", "Ligjërata e zhdrejtë"],
    ["Birinin sözünü aktarmak", "Tha se do të vijë"],
    [
      `
| Doğrudan | Aktarma |
| "Yorgunum." | Yorgun **olduğunu** söyledi. |
| "Geleceğim." | Gel**eceğini** söyledi. |
| "Vaktin var mı?" | Vaktim **olup olmadığını** sordu. |
| "Bekle!" | Bekle**memi** söyledi. |
Konuşmada daha kolay: "Yorgunum **dedi**."
`,
      `
Në turqisht fjalia pas "tha se" kthehet në emër me mbaresa.
| E drejtë | E zhdrejtë | Shqip |
| "Yorgunum." | Yorgun **olduğunu** söyledi. | Tha se është i lodhur. |
| "Geleceğim." | Gel**eceğini** söyledi. | Tha se do të vijë. |
| "Vaktin var mı?" | Vaktim **olup olmadığını** sordu. | Pyeti nëse kam kohë. |
| "Bekle!" | Bekle**memi** söyledi. | Më tha të pres. |
! Në bisedë ka rrugë më të lehtë: thuaj fjalinë dhe shto **dedi**: "Yorgunum **dedi**" (Tha: "Jam i lodhur").
`,
    ],
    [
      ["Tha se do të vijë.", "Geleceğini söyledi."],
      ["Tha se është i lodhur.", "Yorgun olduğunu söyledi."],
      ["Pyeti nëse kam kohë.", "Vaktim olup olmadığını sordu."],
      ["Më tha të pres.", "Bana beklememi söyledi."],
      ["Mendoj se po.", "Sanırım evet."],
      ["Shpresoj të vish.", "Umarım gelirsin."],
      ["Nuk e di ku banon.", "Nerede oturduğunu bilmiyorum."],
      ["E di që ke punë.", "İşin olduğunu biliyorum."],
    ],
  ),
  grammar(
    "tr-pronunciation",
    ["Doğal telaffuz", "Shqiptimi i natyrshëm"],
    ["Vurgu, ğ ve uzun ünlüler", "Theksi, ğ dhe zanoret e gjata"],
    [
      `
- Vurgu genelde **son** hecededir: ara**BA**, kita**BIM**.
- Yer adlarında çoğu zaman başa doğru: **AN**kara, İs**TAN**bul.
- **-me** olumsuzluk ekinden önceki hece vurgulanır: **GEL**me!, **BİL**miyorum.
- **ğ** önündeki ünlüyü uzatır: dağ [da:], öğretmen [ö:retmen].
- "-yorum" konuşurken çoğu zaman "-yom" gibi duyulur; yazıda hep **-yorum**.
`,
      `
- Theksi bie zakonisht te rrokja **e fundit**: ara**BA**, kita**BIM**. Kur shtohen mbaresa, lëviz bashkë me to (në shqip nuk lëviz).
- Te emrat e vendeve shpesh më përpara: **AN**kara, İs**TAN**bul.
- Para mohimit **-me** theksohet rrokja para tij: **GEL**me! (mos eja), **BİL**miyorum (nuk e di).
- **ğ** e zgjat zanoren: dağ lexohet "daa", öğretmen "ööretmen".
- **ı** shqiptohet më prapa se ë-ja jonë; **ö** dhe **ü** kërkojnë buzë të rrumbullakosura.
- Në bisedë "-yorum" dëgjohet shpesh si "-yom"; në shkrim gjithmonë **-yorum**.
`,
    ],
    [
      ["veturat e mia", "arabalarım", "vurgu sonda: arabalaRIM", "theksi në fund: arabalaRIM"],
      ["Mos eja!", "Gelme!", "GELme", "GELme"],
      ["Nuk e di.", "Bilmiyorum.", "BİLmiyorum", "BİLmiyorum"],
      ["ushtar", "asker", "asKER", "asKER"],
      ["djalosh", "oğlan", "ğ uzatır: oolan", "ğ zgjat: \"oolan\""],
      ["i vakët", "ılık", "ı – ı", "ı – ı"],
      ["ëndërr", "rüya", "ü = y", "ü = y"],
      ["zog", "kuş", "ş = sh", "ş = sh"],
    ],
  ),
]);
