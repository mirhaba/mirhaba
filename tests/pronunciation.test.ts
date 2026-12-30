// npm test: Albanian spelling → sound, compared with published pronunciations. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { isHard, isShort, markStress, numberInWords, sentenceBefore, toSpokenIpa, wordIpa, type Variety } from "../src/lib/pronunciation/albanian.ts";

/** Different transcribers, one notation: [ɽ ɹ] = ɾ, [lˠ] = ɫ, [ɜ] = ə, [e o] = ɛ ɔ, /c ɟ/ = tɕ dʑ; ties, dots and (optional) sounds left out. */
const same = (ipa: string) =>
  ipa
    .replace(/[͡.̃ʲ]/g, "").replace(/cɕ/g, "c").replace(/c/g, "tɕ").replace(/ɟʝ|ɟ/g, "dʑ")
    .replace(/[ɽɹ]/g, "ɾ").replace(/lˠ/g, "ɫ").replace(/ɜ/g, "ə").replace(/e/g, "ɛ").replace(/o/g, "ɔ").replace(/ɪ/g, "i").replace(/g/g, "ɡ");
/** A final ë may or may not be written in the source; ours is silent. Length is only compared where the source gives it. */
const variants = (ipa: string) => {
  const s = same(ipa).replace(/\((.)\)$/, "$1");
  return new Set([s, s.replace(/ə$/, "")]);
};

const check = (variety: Variety, list: string, onlyStressIfGiven = true) => {
  const wrong: string[] = [];
  for (const line of list.trim().split("\n")) {
    const [word, ...sources] = line.trim().split(/\s+/);
    const ours = wordIpa(word, variety);
    const ok = sources.some((source) => {
      const expected = variants(source);
      const forms = [ours, ours.replace(/ː/g, "")].flatMap((o) => (onlyStressIfGiven && !source.includes("ˈ") ? [o.replace("ˈ", "")] : [o, o.replace(/^ˈ/, "")]));
      // One syllable: marking the stress or not says the same.
      if (!ours.includes("ˈ")) forms.push(`ˈ${ours}`);
      return forms.some((o) => expected.has(o) || expected.has(o.replace("ˈ", "")) && !source.includes("ˈ"));
    });
    if (!ok) wrong.push(`${word}: ${ours}, published ${sources.join(" ")}`);
  }
  return wrong;
};

test("standard words sound as published (JIPA 2023, Wikipedia, Wiktionary)", () => {
  assert.deepEqual(
    check(
      "standard",
      `
      pata pata
      bari baɽi
      tapa tapa
      data data
      kati kati
      gati ɡati
      çaji tʃaji
      xhaja dʒaja
      njerka ɲeɽka
      rrapi rapi
      rashë ɽaʃɜ
      fati fati
      thatë θatɜ
      dhatë ðatɜ
      salla salˠa
      zalli zalˠi
      shava ʃava
      zhaba ʒaba
      hanë hanɜ
      janë janɜ
      lava lava
      llava lˠava
      xixa dzidza
      pikë pikɜ
      pykë pykɜ
      peri peɽi
      për pɜɽ
      por pɔɽ
      liri liˈɽi
      mulliri muˈlˠiɽi
      flutura ˈflutuɽa
      gjahtar ɟahˈtaɾ
      qen cɛn
      gjuhë ˈɟuhə
      shqip ʃcip
      çelës ˈtʃɛləs
      xhami dʒaˈmi
      mal mal
      mall maɫ
      rrugë ˈruɡə
      derë deːɾ
      shtëpi ʃtəˈpi
      ujë ˈujə
      qytet cyˈtet
      libër ˈlibəɾ
      nënë nənə
      vajzë ˈvajzə
      faleminderit falɛminˈdɛɹit
      zog zɔɡ
      diell ˈdi.eɫ
      një ɲə
      dy dy
      tre tɾe
      katër ˈkatəɾ
      pesë pɛs
      gjashtë ɟaʃt
      shtatë ˈʃtat
      tetë tɛt
      nëntë nənt
      dhjetë ðjetə
      yll yɫ
      hënë ˈhən
      kafe ˈkafɛ
      shkollë ˈʃkoɫ
      njeri ɲeˈɾi
      xixë ˈdziːdz
      punoj puˈnɔj
      mirë ˈmiɾə
      Shqipëri ʃcipəˈɾi
      Prishtinë pɾiˈʃtinə
      Kosovë kɔˈsoːv
      është ˈəʃtə
      jam ˈjam
      kam kam
      kompjuter komˈpjuteɾ kompjuˈteɾ
      telefon teleˈfon
      mësues məˈsues
      këtu kəˈtu
      tani taˈni
      sot sot
      ëndërr ˈəndər
      vëlla vəˈɫa
      babai baˈbai
      kala kaˈla
      dhe ðe
      `,
    ),
    [],
  );
});

test("Kosovo: q = ç, gj = xh, and the short forms of Prishtina", () => {
  assert.deepEqual(
    check(
      "gheg",
      `
      shqip ʃtʃip
      qen tʃɛn
      gjumë dʒumə
      asht aʃt ˈaːʃt
      një ɲɔ ɲə
      `,
    ),
    [],
  );
  const prishtina = (w: string) => wordIpa(w, "prishtina");
  assert.equal(prishtina("Qysh"), "tʃyʃ");
  assert.equal(prishtina("jom"), "jɔm");
  assert.equal(prishtina("osht'"), "ɔːʃt");
  assert.equal(prishtina("punu"), "puˈnuː");
  assert.equal(prishtina("n'qytet"), "ntʃyˈtɛt");
  assert.equal(prishtina("t'lutna"), "ˈtlutna");
});

test("stress stays on the stem when endings are added", () => {
  for (const row of [
    "shtëpI shtëpIa shtëpInë shtëpIsë",
    "shOk shOku shOkun shOkut shOkë",
    "qytEt qytEti qytEtit qytEte",
    "punOj punOn punOjmë punOni punOjnë punUar punOva punOi",
    "flUtur flUtura",
    "mësUes mësUesi mësUese",
    "me shkUe me pagUe",
    "tregO tregOni tregOj",
    "qUmësht qUmështi",
    "mirupAfshim",
  ]) {
    for (const marked of row.split(" ")) {
      const word = marked.toLocaleLowerCase("sq");
      if ((word.match(/[aeëiouy]/g) ?? []).length > 1) assert.equal(markStress(word), marked);
    }
  }
});

test("the stress mark stands before the whole start of the syllable", () => {
  for (const [word, ipa] of [["shqipe", "ˈʃtɕipɛ"], ["mëngjes", "mənˈdʑɛs"], ["ambasadë", "ambaˈsaːd"], ["kontratë", "kɔnˈtɾat"], ["dëshmitar", "dəʃmiˈtaɾ"]]) {
    assert.equal(wordIpa(word), ipa);
  }
});

test("sentences for a voice: numbers, names of things and punctuation stay", () => {
  assert.equal(toSpokenIpa("Si je?"), "/si/ /jɛ/?");
  assert.equal(toSpokenIpa("Si je, Agim?", { mode: "phrase" }), "/si jɛ/, /aˈɡim/?");
  assert.equal(toSpokenIpa("Sa kushton kjo?", { mode: "hard" }), "Sa kushton /kjɔ/?");
  assert.equal(toSpokenIpa("Për 10 minuta jam aty.", { mode: "phrase" }), "/pəɾ/ 10 /miˈnuta jam aˈty/.");
  assert.match(toSpokenIpa("Cili është fjalëkalimi i Wi-Fi-t?"), /Wi-Fi-/);
  // before / money
  assert.match(toSpokenIpa("para derës"), /ˈpaɾa/);
  assert.match(toSpokenIpa("Dua të dërgoj para."), /paˈɾa/);
  assert.ok(isHard("jam") && isHard("Qysh") && !isHard("banka"));
});

test("light spelling only touches what the voice says wrong by itself (listened to on 2026-12-28)", () => {
  const light = (text: string, variety: Variety = "standard") => toSpokenIpa(text, { variety, mode: "light" });
  // Right as plain text: stays plain.
  for (const text of ["Mirëdita, si jeni?", "Dua një çaj pa sheqer, ju lutem.", "Shtëpia ime është afër xhamisë.", "Kam me ardhë nesër në mëngjes."])
    assert.equal(light(text), text);
  // Right with help.
  assert.equal(light("Jam te dera."), "/jam/ te dera.");
  assert.equal(light("Nalu qitu, t'lutna.", "prishtina"), "/ˈnalu/ /tʃiˈtuː/, t'lutna.");
  // The versions the owner chose in the second round.
  const letters = (text: string, variety: Variety = "standard") => toSpokenIpa(text, { variety, mode: "letters" });
  assert.equal(letters("Qysh je? Çka po bon?", "prishtina"), "Çysh je? Çka po /bɔːn/?");
  assert.equal(letters("Nalu qitu, t'lutna.", "prishtina"), "/ˈnalʲu/ çitú, t'lutna!");
  assert.equal(wordIpa("nalu", "prishtina"), "ˈnalu"); // the dictionary shows the real pronunciation
  assert.equal(letters("A munesh me m'qu n'qit adresë?", "prishtina"), "A munesh me m'çú n'çit adresë?");
  assert.equal(letters("Jo, jam prej Turqisë."), "Yo, yam prej Turçisë.");
  assert.equal(letters("Majtas, pastaj djathtas."), "Maytas, pastaj djathtas.");
  // Third round: gj.
  assert.equal(letters("Gjithë ditën jam në punë."), "Gjithë ditën yam në punë.");
  assert.equal(letters("Gjuha shqipe është e bukur."), "Đuha shçipe është e bukur.");
  assert.equal(letters("Gjysmë kile djathë, ju lutem."), "/ˈdʑysm/ kile djathë, ju lutem.");
  assert.equal(letters("në mëngjes"), "në mëngjes");
  // Single words (29 December): right as text after an Albanian sentence, or only in IPA.
  for (const word of ["flutur", "gur", "lule", "llambë", "nuse", "orë", "rrush", "sy", "thikë", "zog", "derë", "bletë", "shi"]) assert.equal(letters(word), word);
  assert.equal(letters("cirk"), "tsirk");
  assert.equal(letters("xixëllonjë"), "dzidzëllonjë");
  assert.equal(letters("xhaketë"), "xhaketë");
  assert.equal(letters("qen"), "çen");
  assert.equal(letters("jetoj"), "yetoj");
  assert.equal(letters("lexoj"), "ledzoj");
  assert.equal(letters("erë"), "/ˈɛːɾ/");
  assert.equal(letters("gjel"), "/dʑɛlʲ/");
  assert.equal(letters("gjarpër"), "/ˈdʑaɾpəɾ/");
  assert.equal(letters("gjithë"), "gjithë");
  assert.equal(letters("ujk"), "/ujk/");
  assert.equal(letters("Flm", "prishtina"), "/fələˈmə/");
  assert.equal(letters("Sps.", "prishtina"), "/səpəˈsə/.");
  assert.equal(letters("Tung", "gheg"), "Tung!");
  assert.equal(letters("Po du me caktu ni termin.", "prishtina"), "Po du me tsaktú ni termín.");
  assert.equal(letters("Dua të caktoj një termin."), "Dua të tsaktoj një termín.");
  assert.equal(letters("Diçka u prish: uji."), "Diçka u prish uji.");
  assert.equal(letters("Kërkoj banesë me qira."), "Kërkoj banesë me çerá.");
  assert.equal(letters("Sa është qiraja?"), "Sa është çiraja?");
  assert.equal(letters("A munesh me ma kallxu?", "prishtina"), "A munesh me ma kalldzú?");
  assert.equal(letters("Dua të dërgoj para."), "Dua të dërgoj parah.");
  assert.equal(letters("Jam para derës."), "Yam para derës.");
  assert.equal(letters("E kam harruar PIN-in."), "E kam harruar pinin.");
  assert.equal(letters("i gjelbër, e gjelbër"), "i /ˈdʑɛlʲbəɾ/, e /ˈdʑɛlʲbəɾ/");
  assert.equal(letters("Ora është tre e gjysmë."), "Ora është tre e /ˈdʑysm/.");
  assert.deepEqual([letters("skijim"), letters("kontratë me shkrim")], ["/skiˈjiːm/", "kontratë me shkrím"]);
  assert.equal(sentenceBefore("Luanim çdo ditë."), "Kur ishim fëmijë, luanim në rrugë me shokët.");
  assert.equal(letters("Le kusurin."), "/lɛ/ kusurin.");
  // The letters of the alphabet, stored under their names.
  assert.deepEqual(["bë", "gjë", "a", "i", "o", "ë"].map((w) => letters(w)), ["/bə/", "/dʑə/", "/aː/", "/iː/", "o.", "ë."]);
  assert.equal(sentenceBefore("bë"), undefined);
  assert.ok(sentenceBefore("o") && sentenceBefore("a"));
  assert.equal(letters("zogj"), "zođ");
  // Lessons, third part.
  assert.equal(letters("Maje kusurin.", "prishtina"), "/ˈmajɛ/ kusurin."); // "Maye" was heard as "Meje"
  assert.equal(sentenceBefore("Kqyr qitu!"), "Hajde çitú.");
  assert.deepEqual(["parking", "hekuros", "trokas", "Kallxom!", "Sa t'kom borgj?", "T'lumshin durt'!", "A munesh ma lir'?", "fjali", "fjali të shkurtra"].map((w) => letters(w, "prishtina")), ["/paɾˈkiːŋɡ/", "hekurós", "trokás", "Kallëdzom!", "Sa t'kom borđ?", "T'lumshin durt!", "A munesh ma lir?", "fjalí", "fjalíí të shkurtra"]);
  // Lessons, second part.
  assert.deepEqual(["ai", "shoku", "shoku im", "gjuha shqipe", "Hamë bashkë.", "Luanim çdo ditë.", "Kur të vish, më telefono.", "Jepet me qira."].map((w) => letters(w)), ["aí", "/ˈʃɔku/", "/ˈʃɔku/ im", "đuha shçipe", "/ˈhaːm/ bashkë.", "/ˈluanim/ çdo ditë.", "Kur të vish, më telefonó.", "Yepet me çerá."]);
  assert.deepEqual(["Ai është mësues.", "me shokun", "gjithë", "gjumë"].map((w) => letters(w)), ["Ai është mësues.", "me shokun", "gjithë", "/ˈdʑuːm/"]);
  // Lessons, first part.
  assert.deepEqual(["qytet", "bukuri", "portokalli", "Turqi", "Shqipëri", "maj", "vit", "Majtas"].map((w) => letters(w)), ["çytét", "bukurí", "portokallí", "Turçí", "Shçipërí", "/maj/", "/viːt/", "Maytas"]);
  assert.deepEqual(["dhi", "ti", "libri", "tani", "Urdhëroni."].map((w) => letters(w)), ["dhi", "ti", "libri", "taní", "Urdhëroni."]);
  assert.deepEqual(["gjeografi", "Gjermani"].map((w) => letters(w)), ["/dʑɛɔɡɾaˈfi/", "/dʑɛɾˈmani/"]);
  // Deliveries, second round.
  assert.equal(letters("Pakon e lash te kojshia.", "prishtina"), "Pákon e lash te kojshia.");
  assert.equal(letters("M'fal se kom mu vonu pak.", "prishtina"), "M'fal se kom mu vonú pak.");
  assert.equal(letters("A ke me pagu me kartelë a kesh?", "prishtina"), "A ke me pagu me kartelë, a kesh?");
  assert.equal(letters("Jom te dera.", "prishtina"), "Yom te dera.");
  assert.equal(letters("Jam te hyrja C."), "Yam te hyrja Tsë.");
  assert.equal(letters("Cili osht' kodi i hymjes?", "prishtina"), "Tsili osht kodi i hymjes?");
  // Digits and single letters.
  const inWords = { 0: "zero", 11: "njëmbëdhjetë", 15: "pesëmbëdhjetë", 20: "njëzet", 25: "njëzet e pesë", 40: "dyzet", 112: "njëqind e dymbëdhjetë", 5000: "pesë mijë" };
  for (const [n, words] of Object.entries(inWords)) assert.equal(numberInWords(+n), words);
  assert.equal(letters("Krejt bahen 10 euro.", "gheg"), "Krejt bahen dhjetë euro.");
  assert.equal(letters("A bon n'ora 14:00?", "prishtina"), "A /bɔːn/ n'ora katërmbëdhjetë?");
  assert.equal(letters("Kushton 5,99 euro."), "Kushton 5,99 euro.");
  assert.equal(letters("Jam te hymja C.", "gheg"), "Yam te hymja Tsë.");
  assert.equal(letters("A mungon diçka?"), "A mungon diçka?");
  assert.equal(letters("Sjena pa moti", "prishtina"), "S'jena pa moti");
  assert.equal(letters("i sjellshëm"), "i sjellshëm");
  assert.equal(letters("yll"), "üll");
  // The last ë after j: right as text, never in IPA.
  for (const text of ["mijë", "ujë", "nevojë", "Kushton pesë mijë euro."]) assert.equal(letters(text), text);
  assert.equal(letters("një mijë"), "një mijëë");
  assert.equal(wordIpa("mijë"), "ˈmijə");
  assert.match(sentenceBefore("re") ?? "", /qiellin/);
  assert.ok(sentenceBefore("Ruju mirë.") && sentenceBefore("Ruju për veti.") && sentenceBefore("Shihemi më vonë"));
  assert.ok(sentenceBefore("Qysh duhet me përdor këtë ilaç?") && sentenceBefore("Nuk po e gjej adresën. A mundeni me ma çue vendndodhjen?"));
  assert.equal(sentenceBefore("Nalu qitu, t'lutna."), undefined);
  assert.ok(isShort("lule") && isShort("jam / kam") && !isShort("Jam te dera."));
});
