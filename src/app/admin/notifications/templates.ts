import type { Kind, Texts } from "@/lib/notifications/model";

export type Template = Texts & { key: string; label: string; kind: Kind; link: string; for_newcomers?: boolean };

/** Ready-made texts to start from. The parts in […] are for the admin to fill in: the form refuses to send them. */
export const TEMPLATES: Template[] = [
  {
    key: "feature",
    label: "New feature",
    kind: "news",
    link: "/learn",
    title_tr: "Yeni: [özelliğin adı]",
    title_sq: "E re: [emri i veçorisë]",
    body_tr: "Mirhaba'ya yeni bir şey ekledik: [kısaca anlat]. Dene ve ne düşündüğünü bize yaz!",
    body_sq: "Kemi shtuar diçka të re në Mirhaba: [shpjego shkurt]. Provoje dhe na shkruaj çfarë mendon!",
  },
  {
    key: "fix",
    label: "Something is fixed",
    kind: "fix",
    link: "/feedback",
    title_tr: "Düzelttik: [sorun]",
    title_sq: "E rregulluam: [problemi]",
    body_tr: "[Sorun] artık düzgün çalışıyor. Bize yazan herkese teşekkürler! Başka bir şey görürsen haber ver.",
    body_sq: "[Problemi] tani punon siç duhet. Faleminderit të gjithëve që na shkruan! Nëse sheh diçka tjetër, na trego.",
  },
  {
    key: "beta",
    label: "We're still in beta",
    kind: "tip",
    link: "/feedback",
    title_tr: "Her gün biraz daha iyi",
    title_sq: "Çdo ditë pak më mirë",
    body_tr: "Mirhaba hâlâ beta aşamasında: bazı şeyler henüz gerektiği gibi çalışmayabilir. Her gün üzerinde çalışıyoruz. Bir sorun görürsen bize yaz, hemen bakalım. Sabrın için teşekkürler!",
    body_sq: "Mirhaba është ende në fazën beta: disa gjëra mund të mos punojnë ende siç duhet. Po punojmë çdo ditë për to. Nëse sheh ndonjë problem, na shkruaj dhe e shikojmë menjëherë. Faleminderit për durimin!",
  },
  {
    key: "app",
    label: "Phone app",
    kind: "news",
    link: "/help",
    title_tr: "Telefon uygulamamız geliyor",
    title_sq: "Aplikacioni ynë për telefon po vjen",
    body_tr: "Çok soranınız oldu: evet, telefon uygulaması üzerinde çalışıyoruz. Tarihini henüz söyleyemiyoruz. O zamana kadar Mirhaba'yı ana ekranına ekleyebilirsin: uygulama gibi açılır, internetsiz de çalışır.",
    body_sq: "Shumë prej jush na pyetën: po, po punojmë për aplikacionin për telefon. Datën ende nuk mund ta themi. Deri atëherë mund ta shtosh Mirhaba-n në ekranin kryesor: hapet si aplikacion dhe punon edhe pa internet.",
  },
  {
    key: "welcome",
    label: "Welcome (new members)",
    kind: "gift",
    link: "/learn",
    for_newcomers: true,
    title_tr: "Mirhaba'ya hoş geldin! 👋",
    title_sq: "Mirë se erdhe në Mirhaba! 👋",
    body_tr: "İlk kullanıcılarımızdan birisin, teşekkürler! İlk dersinle başla; aklına takılan her şeyi bize yazabilirsin.",
    body_sq: "Je ndër përdoruesit tanë të parë, faleminderit! Fillo me mësimin e parë; për çdo gjë mund të na shkruash.",
  },
  {
    key: "maintenance",
    label: "Short break",
    kind: "warning",
    link: "",
    title_tr: "Kısa bir ara: [gün ve saat]",
    title_sq: "Pushim i shkurtër: [dita dhe ora]",
    body_tr: "Mirhaba [gün ve saat] arasında kısa süre çalışmayabilir. Hızlı Konuş bu sırada internetsiz olarak kullanılabilir.",
    body_sq: "Mirhaba mund të mos punojë për pak kohë [dita dhe ora]. Bisedën e shpejtë mund ta përdorësh ndërkohë edhe pa internet.",
  },
];
