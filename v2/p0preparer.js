// Orvane V2 — LE LOT P, P0 : PRÉPARER UN ESSAI (p0preparer.js)
// Un monde gardé (un état du lot N au cycle 2 000), repris ; ses lois reçoivent une clé de plus (par défaut, digestion_chasseur :
// un chasseur tire peu des plantes, biologie.js), et chaque corps déjà fait reçoit la règle (la part végétale se relit sur la
// digestion de la chair). Les bêtes qui naîtront ensuite la recevront de leur développement. Le monde est gardé de nouveau : à sa
// reprise (lancer.js --reprendre), les espèces du moteur des populations sont refaites d'après les corps changés.
//   node v2/p0preparer.js --etat graine-3-2000.v2 --sortie essai.v2 [--lois '{"digestion_chasseur":{"seuil":0.5}}']
'use strict';
const fs = require('fs');
const Rp = require('./reprise.js'), B = require('./biologie.js'), Lo = require('./physique/lois.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const ETAT = arg('--etat'), SORTIE = arg('--sortie'), AJOUT = JSON.parse(arg('--lois', '{"digestion_chasseur":{}}'));
if (!ETAT || !SORTIE) { console.error('node v2/p0preparer.js --etat x.v2 --sortie y.v2 [--lois {...}]'); process.exit(2); }

const M = Rp.reprendre(fs.readFileSync(ETAT, 'utf8'));
const L0 = M.L, L1 = Lo.geler({ ...JSON.parse(JSON.stringify(L0)), ...AJOUT });
// toutes les références aux lois d'avant (le monde, et ce qui les garde) vont aux nouvelles ; chaque digestion change une fois
const vus = new Set();
let lois = 0, corps = 0;
const avant = [], apres = [];
(function parcourir(o) {
  if (!o || typeof o !== 'object' || vus.has(o) || ArrayBuffer.isView(o)) return;
  vus.add(o);
  if (o === L0) return;
  if (o.digestion && typeof o.digestion.plantes === 'number' && typeof o.digestion.chair === 'number' && !Object.isFrozen(o)) {
    const d = B.digestionChasseur(o.digestion, L1);
    if (d !== o.digestion) { avant.push(o.digestion.plantes); apres.push(d.plantes); o.digestion = d; corps++; }
  }
  const cles = o instanceof Map ? [...o.keys()] : Object.keys(o);
  for (const k of cles) {
    const v = o instanceof Map ? o.get(k) : o[k];
    if (v === L0) { if (o instanceof Map) o.set(k, L1); else if (!Object.isFrozen(o)) o[k] = L1; lois++; continue; }
    if (k === '_espece') continue;
    parcourir(v);
  }
  if (o instanceof Set) for (const v of o) parcourir(v);
})(M);
const chasseurs = apres.filter((x, i) => x < avant[i] - 1e-9).length;
console.log(`cycle ${M.cycle} : ${lois} référence(s) aux lois changée(s), ${corps} corps (dont ${chasseurs} qui tirent moins des plantes), lois : ${JSON.stringify(AJOUT)}`);
fs.writeFileSync(SORTIE, Rp.garder(M));
console.log(`gardé : ${SORTIE}`);
