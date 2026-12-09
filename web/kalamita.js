/* Vánoční kalamita: body, opevnění, zamrznutí a vypadávání obcí. Čistá funkce: stejné vstupy = stejný výsledek, ať se stav dá kdykoli přepočítat.
   Vstup: world (obce[].hraci, obce[].body_dny = {den uzávěrky: počet bodů}, bigfoot = {den: {obec: hlasů}}), `ted` = čas posledního uzávěrkového řezu.
   Den plánu D: díl vyjde D v 9:00, uzávěrka je D v 17:00 a kalamita dne D zasáhne po uzávěrce (je vidět v dílu D+1). */
(function (root, factory) { if (typeof module !== 'undefined' && module.exports) module.exports = factory(); else root.KALAMITA = factory(); })(typeof window !== 'undefined' ? window : globalThis, function () {
// Začátek hry. Dny plánu se počítají od něj, takže posun startu = změna jednoho řádku (a START_DATE ve workflow).
const START = '2026-12-10';
const denPlus = n => new Date(Date.parse(START + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
/* 10 dílů: úvod, pak se střídá vánice (vyřadí nejslabší) a příšera (vyřadí přesně jednu obec, kterou vyhlasují diváci).
   podil = jaký díl z obcí určených k vyřazení vánicemi padne v téhle vlně (roste: 17, 24, 28 %, poslední vlna zbytek).
   Po poslední příšeře zbývají 3 obce, finále nechá 1. Co se stane večer dne D, je vidět v dílu D+1. */
const PLAN = [
  { typ: 'nabor', nazev: 'Nábor', mraz: 0 },
  { typ: 'kalamita', nazev: 'První vánice', mraz: 1, podil: 0.17 },
  { typ: 'bigfoot', prisera: 'bigfoot', nazev: 'Bigfoot', mraz: 2 },
  { typ: 'kalamita', nazev: 'Druhá vánice', mraz: 2, podil: 0.24 },
  { typ: 'bigfoot', prisera: 'snehulak', nazev: 'Zlý sněhulák', mraz: 3 },
  { typ: 'kalamita', nazev: 'Třetí vánice', mraz: 3, podil: 0.28 },
  { typ: 'bigfoot', prisera: 'kapr', nazev: 'Obří kapr', mraz: 4 },
  { typ: 'kalamita', nazev: 'Čtvrtá vánice', mraz: 4, podil: 0.31 },
  { typ: 'bigfoot', prisera: 'golem', nazev: 'Ledový golem', mraz: 5 },
  { typ: 'finale', nazev: 'Finále', mraz: 5, nechat: 1 },
].map((p, i) => ({ den: denPlus(i), ...p }));
// Opevnění se odemyká počtem obyvatel (hráčů) obce: 1 plot, 2 zeď, 3 věž, 4 hrad, 5 vánoční pevnost. Ladí se podle skutečného počtu hráčů.
/* Stupně obce: jediné místo, kde jsou prahy a názvy (hra, aplikace i počítání vánic berou odsud).
   První tři prahy platí od začátku. Hrad a pevnost se určí až po prvním dni podle zájmu:
   zítra večer stačí přepsat dvě poslední čísla v PRAHY_PLNE a PRAHY_ZNAME dát na 5. */
const PRAHY_PLNE = [5, 15, 40, 100, 250];
const PRAHY_ZNAME = 3;                                   // kolik prahů je už vyhlášených
const PRAHY = PRAHY_PLNE.map((p, i) => (i < PRAHY_ZNAME ? p : Infinity));
const STUPNE = [
  { typ: 'Opuštěná obec', opevneni: 'Bez opevnění', ram: 'šedý erb', klic: 'wood' },
  { typ: 'Osada', opevneni: 'Plot', ram: 'dřevěný rám', klic: 'wood' },
  { typ: 'Vesnice', opevneni: 'Zeď', ram: 'bronzový rám', klic: 'bronze' },
  { typ: 'Městys', opevneni: 'Tvrz', ram: 'stříbrný rám', klic: 'silver' },
  { typ: 'Město', opevneni: 'Hrad', ram: 'zlatý rám', klic: 'gold' },
  { typ: 'Velkoměsto', opevneni: 'Pevnost', ram: 'diamantový rám', klic: 'plat' },
];
const OPEVNENI_OCHRANA = [0, 1, 2, 4, 6, 8];   // body ochrany za úroveň opevnění 0…5
// Doplňky se odemykají komentáři (body obce) v tomto pořadí; cena = zaklad + naHlavu × obyvatel. Každý dává body ochrany.
const DOPLNKY = [
  { id: 'bundy', emoji: '🧥', nazev: 'Bundy', popis: 'Každý obyvatel dostane péřovku.', zaklad: 10, naHlavu: 1, ochrana: 2 },
  { id: 'zatepleni', emoji: '🧱', nazev: 'Zateplení', popis: 'Izolace do střech a oken.', zaklad: 20, naHlavu: 2, ochrana: 3 },
  { id: 'ohen', emoji: '🔥', nazev: 'Oheň', popis: 'Z komínů se kouří, v oknech svítí.', zaklad: 35, naHlavu: 3, ochrana: 3 },
  { id: 'svarak', emoji: '🍷', nazev: 'Svařák', popis: 'Hrnky pro celou obec.', zaklad: 50, naHlavu: 4, ochrana: 2 },
  { id: 'svetla', emoji: '✨', nazev: 'Světýlka', popis: 'Světelné řetězy mezi domky.', zaklad: 70, naHlavu: 5, ochrana: 2 },
  { id: 'freza', emoji: '🚜', nazev: 'Rolba', popis: 'Silnice zůstanou průjezdné.', zaklad: 100, naHlavu: 7, ochrana: 3 },
  { id: 'kamna', emoji: '🏕️', nazev: 'Táborák', popis: 'Oheň na návsi, kde se ohřeje celá obec.', zaklad: 140, naHlavu: 9, ochrana: 3 },
  { id: 'duch', emoji: '🌟', nazev: 'Betlém', popis: 'Betlém na návsi, koledy a dobrá nálada.', zaklad: 200, naHlavu: 12, ochrana: 2 },
];
const POTREBA = [0, 4, 8, 13, 19, 26];   // ochrana potřebná k odolání mrazu 1…5 (POTREBA[0] = bez mrazu)
const BIGFOOT_PRAH = 99;                // příšera vezme vyhlasovanou obec vždy (rozhodnutí 8. 12.); nižší číslo = obec s touto odolností se ubrání
const HODINA = 17;

const PRAHA = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const vPraze = d => { const o = {}; for (const p of PRAHA.formatToParts(d)) o[p.type] = p.value; return o; };
function prahaCas(den, hodina) {
  const cil = Date.parse(`${den}T${String(hodina).padStart(2, '0')}:00:00Z`); let t = cil;
  for (let i = 0; i < 3; i++) { const p = vPraze(new Date(t)); t -= Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`) - cil; }
  return new Date(t);
}
const bezMs = d => d.toISOString().replace(/\.\d{3}Z$/, 'Z');
const uzaverka = den => bezMs(prahaCas(den, HODINA));
// komentář patří k dni, jehož uzávěrka je nejbližší po něm (po 17:00 už k dalšímu dni)
function denUzaverky(datumIso) {
  const d = new Date(datumIso); if (isNaN(d)) return null;
  const p = vPraze(d); let den = `${p.year}-${p.month}-${p.day}`;
  if (prahaCas(den, HODINA) <= d) den = new Date(Date.parse(den + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
  return den;
}
const uroven = (obyvatel, prahy = PRAHY) => prahy.reduce((n, p) => n + (obyvatel >= p ? 1 : 0), 0);
// které doplňky obec má při daném počtu bodů a obyvatel (odemykají se popořadě)
function doplnky(body, obyvatel) {
  let zbyva = body; const mam = [];
  for (const d of DOPLNKY) { const cena = d.zaklad + d.naHlavu * Math.max(1, obyvatel); if (zbyva < cena) break; zbyva -= cena; mam.push(d.id); }
  return mam;
}
const ochrana = (obyvatel, body) => OPEVNENI_OCHRANA[uroven(obyvatel)] + doplnky(body, obyvatel).reduce((s, id) => s + DOPLNKY.find(d => d.id === id).ochrana, 0);
// největší úroveň mrazu, které obec s touto ochranou odolá
const odolnost = och => POTREBA.reduce((r, p, i) => (och >= p ? i : r), 0);

/* stav hry k okamžiku `ted` (ISO): započítají se jen dny plánu, jejichž uzávěrka už nastala */
function stavKalamity(world, ted, opts = {}) {
  const plan = opts.plan || PLAN, prahy = opts.prahy || PRAHY, bfPrah = opts.bigfootPrah == null ? BIGFOOT_PRAH : opts.bigfootPrah;
  const obce = (world.obce || []).filter(o => (o.hraci || []).length);
  const uzavrene = plan.filter(p => uzaverka(p.den) <= ted);
  const stav = new Map(obce.map(o => [o.id, { id: o.id, body: 0, hracu: 0, vypadla: null, duvod: '' }]));
  const prvni = o => (o.hraci || []).reduce((m, h) => (!m || (h.datum && h.datum < m) ? h.datum : m), '') || '';
  const udalosti = [];
  let vitez = null, mrazDnes = 0, bazen = null;
  const body = (o, doDne) => Object.entries(o.body_dny || {}).reduce((s, [d, n]) => s + (d <= doDne ? n : 0), 0);
  const hracuDo = (o, cas) => (o.hraci || []).filter(h => !h.datum || h.datum <= cas).length;
  const och = (o, den) => { const s = stav.get(o.id); s.body = body(o, den); s.hracu = Math.max(1, hracuDo(o, uzaverka(den))); s.ochrana = ochrana(s.hracu, s.body); return s.ochrana; };
  const profil = den => obce.filter(o => prvni(o) && prvni(o) <= uzaverka(den));
  for (const p of uzavrene) {
    mrazDnes = p.mraz;
    const zive = profil(p.den).filter(o => !stav.get(o.id).vypadla);
    for (const o of zive) och(o, p.den);
    if (p.typ === 'bigfoot') {
      const hl = (world.bigfoot || {})[p.den] || {}, poradi = Object.entries(hl).filter(([id]) => zive.some(o => o.id === id)).sort((a, b) => b[1] - a[1] || (stav.get(a[0]).body - stav.get(b[0]).body) || a[0].localeCompare(b[0]));
      if (poradi.length && zive.length > 1) {
        const [id, n] = poradi[0], o = obce.find(x => x.id === id), lvl = odolnost(och(o, p.den));
        if (lvl < bfPrah) { stav.get(id).vypadla = p.den; stav.get(id).duvod = 'bigfoot'; udalosti.push({ den: p.den, typ: 'bigfoot', obec: id, hlasu: n, vypadla: true }); }
        else udalosti.push({ den: p.den, typ: 'bigfoot', obec: id, hlasu: n, vypadla: false });
      } else if (zive.length > 1) {      // nikdo nehlasoval: příšera vezme nejslabší obec, ať každá příšera vyřadí právě jednu
        const o = [...zive].sort((a, b) => stav.get(a.id).ochrana - stav.get(b.id).ochrana || stav.get(a.id).body - stav.get(b.id).body || stav.get(a.id).hracu - stav.get(b.id).hracu || a.id.localeCompare(b.id))[0];
        stav.get(o.id).vypadla = p.den; stav.get(o.id).duvod = 'bigfoot'; udalosti.push({ den: p.den, typ: 'bigfoot', prisera: p.prisera || 'bigfoot', obec: o.id, hlasu: 0, vypadla: true });
      } else udalosti.push({ den: p.den, typ: 'bigfoot', obec: null, hlasu: 0, vypadla: false });
      continue;
    }
    let cilPodil = null;
    if (p.podil != null) {     // vlny si dělí obce určené k vyřazení: vše kromě 3 finalistů a obcí, které vezmou příšery
      const i = plan.indexOf(p), priserPo = plan.slice(i + 1).filter(x => x.typ === 'bigfoot').length, dalsiVlna = plan.slice(i + 1).some(x => x.podil != null), dno = 3 + priserPo;
      if (bazen == null) bazen = Math.max(0, zive.length - 3 - plan.filter(x => x.typ === 'bigfoot').length + plan.slice(0, i).filter(x => x.typ === 'bigfoot').length);
      cilPodil = dalsiVlna ? Math.max(dno, zive.length - Math.round(bazen * p.podil)) : Math.min(zive.length, dno);
    }
    const cil = cilPodil != null ? cilPodil : p.nechat != null ? p.nechat : p.pozustane != null ? Math.max(1, Math.min(zive.length - 1, Math.floor(zive.length * p.pozustane))) : null;
    if (cil == null || zive.length <= cil) continue;
    // nejslabší (nejnižší body na obyvatele, pak méně hráčů, pak id) vypadnou
    const slabi = [...zive].sort((a, b) => stav.get(a.id).ochrana - stav.get(b.id).ochrana || stav.get(a.id).body - stav.get(b.id).body || stav.get(a.id).hracu - stav.get(b.id).hracu || a.id.localeCompare(b.id)).slice(0, zive.length - cil);
    for (const o of slabi) { stav.get(o.id).vypadla = p.den; stav.get(o.id).duvod = p.typ; }
    udalosti.push({ den: p.den, typ: p.typ, nazev: p.nazev, vypadly: slabi.map(o => o.id) });
  }
  const posledniDen = uzavrene.length ? uzavrene[uzavrene.length - 1].den : null;
  const vysledek = {};
  for (const o of obce) {
    const s = stav.get(o.id), den = posledniDen || plan[0].den;
    const ochr = och(o, den), odol = odolnost(ochr);
    vysledek[o.id] = { body: s.body, hracu: s.hracu, opevneni: uroven(s.hracu), doplnky: doplnky(s.body, s.hracu), ochrana: ochr, odolnost: odol, zamrznuti: s.vypadla ? 5 : Math.max(0, Math.min(5, mrazDnes - odol)), zije: !s.vypadla, ...(s.vypadla ? { vypadla: s.vypadla, duvod: s.duvod } : {}) };
  }
  const zijiciIds = Object.keys(vysledek).filter(id => vysledek[id].zije);
  const konec = plan[plan.length - 1];
  if (uzavrene.includes(konec) && zijiciIds.length === 1) vitez = zijiciIds[0];
  const dnes = plan.find(p => uzaverka(p.den) > ted) || null;     // nejbližší nezavřený den = co se právě připravuje
  return { dnes: dnes ? { den: dnes.den, typ: dnes.typ, nazev: dnes.nazev, mraz: dnes.mraz } : null, mraz: mrazDnes, posledni_den: posledniDen, obce: vysledek, udalosti, zivych: zijiciIds.length, vitez };
}
return { START, PLAN, PRAHY, PRAHY_PLNE, PRAHY_ZNAME, STUPNE, OPEVNENI_OCHRANA, DOPLNKY, POTREBA, BIGFOOT_PRAH, uzaverka, denUzaverky, uroven, doplnky, ochrana, odolnost, stavKalamity };
});
