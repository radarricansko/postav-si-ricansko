#!/usr/bin/env node
/* Vyplní šablonu dílu hodnotami a uloží hotový scénář:
   node tools/video/vypln.js tools/video/sablony/vysledky-vanice-prisera.json tools/video/sablony/priklad-dil-3.json tools/video/dily/dil-3x.json
   Hodnoty = JSON { klíč: "text" }; volitelně "actor": { … } přepíše nastavení postavy (příšery bez snímků chůze). Chybějící klíč = chyba. */
const fs = require('fs');
const [, , sab, hod, out] = process.argv;
if (!sab || !hod) { console.error('použití: vypln.js šablona.json hodnoty.json [výstup.json]'); process.exit(2); }
const v = JSON.parse(fs.readFileSync(hod, 'utf8')); const chybi = new Set();
const txt = fs.readFileSync(sab, 'utf8').replace(/\{\{([^}]+)\}\}/g, (m, k) => { if (v[k] == null) { chybi.add(k); return m; } return String(v[k]).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); });
if (chybi.size) { console.error('chybí hodnoty: ' + [...chybi].join(', ')); process.exit(1); }
const def = JSON.parse(txt);
if (v.actor) def.shots.forEach(s => { [].concat(s.actor || []).forEach(a => { Object.assign(a, v.actor); if (v.actor.hop) delete a.loop; }); });   // příšera bez snímků chůze: jeden obrázek s poskokem
const slov = def.shots.reduce((n, s) => n + (s.vo ? s.vo.split(/\s+/).length : 0), 0);
const json = JSON.stringify(def, null, 1);
if (out) { fs.writeFileSync(out, json); console.error(`${out}: ${def.shots.length} záběrů, ${slov} slov hlasu`); } else process.stdout.write(json);
