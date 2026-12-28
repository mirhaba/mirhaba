// More vocabulary by topic (standard Albanian, both directions), for the "words" track.
// IMPORTANT: written by the team, a native speaker still has to check them. Correct them in the admin.

import { lesson, track, unit } from "./lesson-kit.ts";

export const wordsTrack = track(
  "words-by-topic",
  "map",
  ["Konu konu kelimeler", "Fjalë sipas temave"],
  ["Kelime hazneni büyüt: fiiller, zıtlar, doğa, hayvanlar, teknoloji, atasözleri.", "Pasuro fjalorin: folje, të kundërta, natyrë, kafshë, teknologji, fjalë të urta."],
  [
    unit("core-words", ["En çok kullanılanlar", "Më të përdorurat"], [
      lesson("common-verbs-1", ["En sık fiiller 1", "Foljet më të shpeshta 1"], ["Her gün yaptıkların", "Çfarë bën çdo ditë"], [
        ["ha", "yiyorum"], ["pi", "içiyorum"], ["fle", "uyuyorum"], ["shkoj", "gidiyorum"], ["vij", "geliyorum"], ["bëj", "yapıyorum"], ["shoh", "görüyorum"], ["flas", "konuşuyorum"], ["marr", "alıyorum"], ["jap", "veriyorum"],
      ]),
      lesson("common-verbs-2", ["En sık fiiller 2", "Foljet më të shpeshta 2"], ["Bilmek, istemek, bulmak", "Di, dua, gjej"], [
        ["di", "biliyorum"], ["dua", "istiyorum, seviyorum"], ["gjej", "buluyorum"], ["pres", "bekliyorum"], ["kuptoj", "anlıyorum"], ["harroj", "unutuyorum"], ["ndihmoj", "yardım ediyorum"], ["paguaj", "ödüyorum"], ["blej", "satın alıyorum"], ["pyes", "soruyorum"],
      ]),
      lesson("common-verbs-3", ["En sık fiiller 3", "Foljet më të shpeshta 3"], ["Açmak, kapatmak, değiştirmek", "Hap, mbyll, ndërroj"], [
        ["hap", "açıyorum"], ["mbyll", "kapatıyorum"], ["ndërroj", "değiştiriyorum"], ["dërgoj", "gönderiyorum"], ["sjell", "getiriyorum"], ["ndalem", "duruyorum"], ["filloj", "başlıyorum"], ["mbaroj", "bitiriyorum"], ["përsëris", "tekrarlıyorum"], ["provoj", "deniyorum"],
      ]),
      lesson("opposites-1", ["Zıt anlamlılar 1", "Të kundërtat 1"], ["Büyük – küçük, sıcak – soğuk", "I madh – i vogël, i nxehtë – i ftohtë"], [
        ["i nxehtë", "sıcak (çok)"], ["i ftohtë", "soğuk"], ["i lirë", "ucuz, serbest"], ["i shtrenjtë", "pahalı"], ["i hapur", "açık"], ["i mbyllur", "kapalı"], ["i lehtë", "hafif, kolay"], ["i vështirë", "zor (güç)"], ["i pastër", "temiz"], ["i ndotur", "kirli"],
      ]),
      lesson("opposites-2", ["Zıt anlamlılar 2", "Të kundërtat 2"], ["Hızlı – yavaş, dolu – boş", "I shpejtë – i ngadalshëm, plot – bosh"], [
        ["i shpejtë", "hızlı (sıfat)"], ["i ngadalshëm", "yavaş (sıfat)"], ["plot", "dolu"], ["bosh", "boş"], ["i njëjtë", "aynı"], ["ndryshe", "farklı, başka türlü"], ["herët", "erken"], ["vonë", "geç"], ["afër", "yakın"], ["larg", "uzak"],
      ]),
      lesson("connectors", ["Konuşmayı bağlayan sözler", "Fjalët që lidhin bisedën"], ["Yani, aslında, belki", "Pra, në fakt, ndoshta"], [
        ["ndoshta", "belki"], ["në fakt", "aslında"], ["për shembull", "örneğin"], ["sigurisht", "elbette"], ["megjithatë", "yine de"], ["së paku", "en azından"], ["sidomos", "özellikle"], ["zakonisht", "genellikle"], ["papritur", "aniden"], ["fatkeqësisht", "ne yazık ki"], ["për fat të mirë", "neyse ki"],
      ]),
      lesson("quantities", ["Miktarlar", "Sasitë"], ["Biraz, yarım, bir düzine", "Pak, gjysmë, një kuti"], [
        ["gjysmë", "yarım"], ["një çerek", "çeyrek"], ["një çift", "bir çift"], ["një shishe", "bir şişe"], ["një kuti", "bir kutu"], ["një gotë", "bir bardak"], ["një copë", "bir parça"], ["mjaft", "yeter, yeterince"], ["tepër", "fazla"], ["asnjë", "hiçbiri"],
      ]),
    ]),
    unit("nature-animals", ["Doğa ve hayvanlar", "Natyra dhe kafshët"], [
      lesson("farm-animals", ["Çiftlik hayvanları", "Kafshët e fermës"], ["Köyde", "Në fshat"], [
        ["lopë", "inek"], ["dele", "koyun"], ["pulë", "tavuk"], ["derr", "domuz"], ["kalë i bardhë", "beyaz at"], ["gomar", "eşek"], ["lepur", "tavşan"], ["rosë", "ördek"], ["fshat", "köy"], ["stallë", "ahır"],
      ]),
      lesson("wild-animals", ["Yabani hayvanlar", "Kafshët e egra"], ["Dağda ve ormanda", "Në mal dhe në pyll"], [
        ["ari", "ayı"], ["dhelpër", "tilki"], ["shqiponjë", "kartal", "Arnavut bayrağındaki çift başlı kuş", "Zogu i flamurit"], ["gjarpër", "yılan"], ["luan", "aslan"], ["majmun", "maymun"], ["mi", "fare"], ["breshkë", "kaplumbağa"], ["pyll", "orman"],
      ]),
      lesson("nature", ["Doğa", "Natyra"], ["Yürüyüşte", "Në shëtitje"], [
        ["lumë", "nehir"], ["liqen", "göl"], ["fushë", "ova, saha"], ["kodër", "tepe"], ["bar i gjelbër", "yeşil çim"], ["gjethe", "yaprak"], ["guri i madh", "büyük taş"], ["ujëvarë", "şelale"], ["ajër i pastër", "temiz hava"], ["shteg", "patika"],
      ]),
      lesson("garden", ["Bahçede", "Në kopsht"], ["Ekmek ve biçmek", "Mbjell dhe korr"], [
        ["kopsht", "bahçe"], ["farë", "tohum"], ["tokë", "toprak"], ["mbjell", "ekiyorum, dikiyorum"], ["ujit", "suluyorum"], ["trëndafil", "gül"], ["dardhë", "armut"], ["kumbull", "erik"], ["qershi", "kiraz"], ["pjeshkë", "şeftali"],
      ]),
    ]),
    unit("modern-life", ["Modern hayat", "Jeta moderne"], [
      lesson("technology", ["Teknoloji", "Teknologjia"], ["Bilgisayar ve uygulamalar", "Kompjuteri dhe aplikacionet"], [
        ["kompjuter", "bilgisayar"], ["ekran", "ekran"], ["tastierë", "klavye"], ["skedar", "dosya"], ["shkarkoj", "indiriyorum"], ["ngarkoj", "yüklüyorum"], ["aplikacion", "uygulama"], ["rrjet", "ağ"], ["Nuk po hapet.", "Açılmıyor."], ["Rinise!", "Yeniden başlat!"],
      ]),
      lesson("sports", ["Spor", "Sporti"], ["Maç ve antrenman", "Ndeshja dhe stërvitja"], [
        ["ndeshje", "maç"], ["ekip", "takım"], ["gol", "gol"], ["fitoj", "kazanıyorum"], ["humbas", "kaybediyorum"], ["lojtar", "oyuncu"], ["stërvitje", "antrenman"], ["palestër", "spor salonu"], ["xhudo", "judo", "Kosova'nın olimpiyat altınları judodan", "Sporti i medaljeve olimpike të Kosovës"], ["Kush po fiton?", "Kim kazanıyor?"],
      ]),
      lesson("news-society", ["Haber ve toplum", "Lajmet dhe shoqëria"], ["Haberleri anlamak", "Kupto lajmet"], [
        ["lajm", "haber"], ["qeveri", "hükûmet"], ["zgjedhje", "seçim"], ["ligj", "kanun"], ["të drejta", "haklar"], ["paqe", "barış"], ["luftë", "savaş"], ["ekonomi", "ekonomi"], ["çmimet u rritën", "fiyatlar arttı"], ["popull", "halk"],
      ]),
      lesson("environment", ["Çevre", "Mjedisi"], ["Temiz şehir", "Qyteti i pastër"], [
        ["mjedis", "çevre"], ["ndotje", "kirlilik"], ["riciklim", "geri dönüşüm"], ["qese plastike", "plastik poşet"], ["kursej", "tasarruf ediyorum"], ["energji", "enerji"], ["Mos hidh mbeturina!", "Çöp atma!"], ["ujë i pijshëm", "içme suyu"],
      ]),
      lesson("studies", ["Okul ve üniversite", "Shkolla dhe universiteti"], ["Dersler ve sınavlar", "Lëndët dhe provimet"], [
        ["universitet", "üniversite"], ["provim", "sınav"], ["lëndë", "ders (konu)"], ["matematikë", "matematik"], ["histori", "tarih, hikâye"], ["gjeografi", "coğrafya"], ["diplomë", "diploma"], ["bursë", "burs"], ["E kalova provimin.", "Sınavı geçtim."], ["profesor", "profesör, hoca"],
      ]),
      lesson("money-shopping", ["Para ve alışveriş", "Paraja dhe blerjet"], ["İndirim, taksit, iade", "Zbritje, këste, kthim"], [
        ["zbritje", "indirim"], ["me këste", "taksitle"], ["garanci", "garanti"], ["çmim", "fiyat"], ["faturë blerjeje", "alışveriş faturası"], ["monedhë", "bozuk para"], ["kartëmonedhë", "banknot"], ["Dua ta kthej.", "İade etmek istiyorum."], ["radhë e gjatë", "uzun sıra"], ["arkë", "kasa"],
      ]),
      lesson("travel-hotel", ["Tatil ve otel", "Pushimet dhe hoteli"], ["Deniz, oda, rezervasyon", "Deti, dhoma, rezervimi"], [
        ["pushime", "tatil"], ["plazh", "plaj"], ["dhomë dyshe", "çift kişilik oda"], ["rezervim", "rezervasyon"], ["mëngjesi i përfshirë", "kahvaltı dahil"], ["çelësi i dhomës", "oda anahtarı"], ["pishinë", "havuz"], ["hartë", "harita"], ["turist", "turist"], ["suvenir", "hediyelik eşya"],
      ]),
    ]),
    unit("feel-the-language", ["Dilin tadı", "Shija e gjuhës"], [
      lesson("proverbs-1", ["Atasözleri 1", "Fjalë të urta 1"], ["Türkçede de var!", "Edhe turqishtja i ka!"], [
        ["Pika-pika bëhet lumi.", "Damlaya damlaya göl olur."],
        ["Kush kërkon, gjen.", "Arayan bulur."],
        ["Fillimi është gjysma e punës.", "Başlamak, işin yarısıdır."],
        ["Më mirë vonë se kurrë.", "Geç olsun, güç olmasın."],
        ["Miku i mirë njihet në ditë të vështirë.", "Dost kara günde belli olur."],
        ["Gjuha kocka s'ka e kocka thyen.", "Dilin kemiği yok ama kemik kırar."],
        ["Çfarë të mbjellësh, do të korrësh.", "Ne ekersen onu biçersin."],
        ["Uji fle, hasmi s'fle.", "Su uyur, düşman uyumaz."],
      ]),
      lesson("proverbs-2", ["Atasözleri 2", "Fjalë të urta 2"], ["Arnavut bilgeliği", "Mençuria shqiptare"], [
        ["Bashkimi bën fuqinë.", "Birlikten kuvvet doğar."],
        ["Fjala e mirë hap dyer.", "İyi söz kapı açar."],
        ["Mësimi s'ka moshë.", "Öğrenmenin yaşı yoktur."],
        ["Puna është nder.", "Çalışmak onurdur."],
        ["Fjala plagos më shumë se shpata.", "Söz, kılıçtan daha derin yaralar."],
        ["Dardha bie nën dardhë.", "Armut dibine düşer."],
        ["Dardha e ka bishtin prapa.", "Armudun sapı arkadadır. (İşin sonu sonradan belli olur.)"],
        ["Shtëpia e shqiptarit është e Zotit dhe e mikut.", "Arnavut'un evi Tanrı'nın ve misafirindir."],
      ]),
      lesson("idioms", ["Deyimler", "Shprehje frazeologjike"], ["Kelimesi kelimesine çevrilmez", "Nuk përkthehen fjalë për fjalë"], [
        ["Më ra ndër mend.", "Aklıma geldi."],
        ["Ma hëngri kokën.", "Başımın etini yedi."],
        ["Mbaje gojën mbyllur.", "Ağzını sıkı tut."],
        ["me gjithë zemër", "canı gönülden"],
        ["Më shkoi mendja te ti.", "Aklıma sen geldin."],
        ["Nuk më hyn në punë.", "İşime yaramaz."],
        ["për një fije floku", "kıl payı"],
        ["S'ma mbush mendjen.", "Aklıma yatmıyor."],
        ["Hap sytë!", "Gözünü aç!"],
      ]),
      lesson("exclamations", ["Ünlemler", "Pasthirrmat"], ["Şaşkınlık, sevinç, acı", "Habi, gëzim, dhimbje"], [
        ["Uau!", "Vay!"], ["Oh, sa keq!", "Ah, ne yazık!"], ["Sa mirë!", "Ne iyi!"], ["Mos më thuaj!", "Deme!"], ["O Zot!", "Aman Tanrım!"], ["Ah!", "Ah!"], ["Hajde, hajde!", "Hadi hadi!"], ["Mjaft!", "Yeter!"], ["Gjynah!", "Yazık!"],
      ]),
    ]),
  ],
);
