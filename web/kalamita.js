/* Vánoční kalamita: body, opevnění, zamrznutí a vypadávání obcí. Čistá funkce: stejné vstupy = stejný výsledek, ať se stav dá kdykoli přepočítat.
   Vstup: world (obce[].hraci, obce[].body_dny = {den uzávěrky: počet bodů}, bigfoot = {den: {obec: hlasů}}), `ted` = čas posledního uzávěrkového řezu.
   Den plánu D: díl vyjde D v 9:00, uzávěrka je D v 17:00 a kalamita dne D zasáhne po uzávěrce (je vidět v dílu D+1). */
(function (root, factory) { if (typeof module !== 'undefined' && module.exports) module.exports = factory(); else root.KALAMITA = factory(); })(typeof window !== 'undefined' ? window : globalThis, function () {
const PLAN = [
  { den: '2026-12-08', typ: 'nabor', nazev: 'Nábor', mraz: 0 },
  { den: '2026-12-09', typ: 'priprava', nazev: 'Příprava', mraz: 1 },
  { den: '2026-12-10', typ: 'kalamita', nazev: 'Vánice', mraz: 1, pozustane: 0.9 },
  { den: '2026-12-11', typ: 'bigfoot', nazev: 'Bigfoot', mraz: 2 },
  { den: '2026-12-12', typ: 'kalamita', nazev: 'Grinch', mraz: 2, pozustane: 0.8 },
  { den: '2026-12-13', typ: 'kalamita', nazev: 'Mráz', mraz: 3, pozustane: 0.85 },
  { den: '2026-12-14', typ: 'kalamita', nazev: 'Závěje', mraz: 3, pozustane: 0.8 },
  { den: '2026-12-15', typ: 'bigfoot', nazev: 'Bigfoot podruhé', mraz: 4 },
  { den: '2026-12-16', typ: 'kalamita', nazev: 'Vánoční bouře', mraz: 4, pozustane: 0.5 },
  { den: '2026-12-17', typ: 'kalamita', nazev: 'Apokalypsa', mraz: 5, nechat: 3 },
  { den: '2026-12-18', typ: 'finale', nazev: 'Finále', mraz: 5, nechat: 1 },
];
// Opevnění se odemyká počtem obyvatel (hráčů) obce: 1 plot, 2 zeď, 3 věž, 4 hrad, 5 vánoční pevnost. Ladí se podle skutečného počtu hráčů.
const PRAHY = [5, 15, 40, 100, 250];
const OPEVNENI_OCHRANA = [0, 1, 2, 4, 6, 8];   // body ochrany za úroveň opevnění 0…5
// Doplňky se odemykají komentáři (body obce) v tomto pořadí; cena = zaklad + naHlavu × obyvatel. Každý dává body ochrany.
const DOPLNKY = [
  { id: 'bundy', emoji: '🧥', nazev: 'Bundy pro všechny', popis: 'Každý obyvatel dostane péřovku.', zaklad: 10, naHlavu: 1, ochrana: 2 },
  { id: 'zatepleni', emoji: '🧱', nazev: 'Zateplení domů', popis: 'Izolace do střech a oken.', zaklad: 20, naHlavu: 2, ochrana: 3 },
  { id: 'ohen', emoji: '🔥', nazev: 'Oheň v každém domě', popis: 'Z komínů se kouří, v oknech svítí.', zaklad: 35, naHlavu: 3, ochrana: 3 },
  { id: 'svarak', emoji: '🍷', nazev: 'Společný svařák', popis: 'Hrnky pro celou obec.', zaklad: 50, naHlavu: 4, ochrana: 2 },
  { id: 'svetla', emoji: '✨', nazev: 'Vánoční světýlka', popis: 'Světelné řetězy mezi domky.', zaklad: 70, naHlavu: 5, ochrana: 2 },
  { id: 'freza', emoji: '🚜', nazev: 'Sněhová fréza', popis: 'Silnice zůstanou průjezdné.', zaklad: 100, naHlavu: 7, ochrana: 3 },
  { id: 'kamna', emoji: '🪵', nazev: 'Kamna na návsi', popis: 'Místo, kde se ohřeje celá obec.', zaklad: 140, naHlavu: 9, ochrana: 3 },
  { id: 'duch', emoji: '🎅', nazev: 'Vánoční duch obce', popis: 'Sněhuláci, koledy a dobrá nálada.', zaklad: 200, naHlavu: 12, ochrana: 2 },
];
const POTREBA = [0, 4, 8, 13, 19, 26];   // ochrana potřebná k odolání mrazu 1…5 (POTREBA[0] = bez mrazu)
const BIGFOOT_PRAH = 2;                 // odolnost (úroveň mrazu, které obec odolá), od které se obec Bigfootovi ubrání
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
  let vitez = null, mrazDnes = 0;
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
      } else udalosti.push({ den: p.den, typ: 'bigfoot', obec: null, hlasu: 0, vypadla: false });
      continue;
    }
    const cil = p.nechat != null ? p.nechat : p.pozustane != null ? Math.max(1, Math.min(zive.length - 1, Math.floor(zive.length * p.pozustane))) : null;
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
return { PLAN, PRAHY, OPEVNENI_OCHRANA, DOPLNKY, POTREBA, BIGFOOT_PRAH, uzaverka, denUzaverky, uroven, doplnky, ochrana, odolnost, stavKalamity };
});
