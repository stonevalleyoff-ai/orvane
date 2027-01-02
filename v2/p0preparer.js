// Orvane V2 — LE LOT P, P0 : PRÉPARER UN ESSAI (p0preparer.js)
// Un monde gardé (un état du lot N au cycle 2 000), repris ; ses lois reçoivent une clé de plus (par défaut, digestion_chasseur :
// un chasseur tire peu des plantes, biologie.js), et chaque corps déjà fait reçoit la règle (la part végétale se relit sur la
// digestion de la chair). Les bêtes qui naîtront ensuite la recevront de leur développement. Le monde est gardé de nouveau : à sa
// reprise (lancer.js --reprendre), les espèces du moteur des populations sont refaites d'après les corps changés.
//   node v2/p0preparer.js --etat graine-3-2000.v2 --sortie essai.v2 [--lois '{"digestion_chasseur":{"seuil":0.5}}']
'use strict';
const fs = require('fs');
const Rp = require('./reprise.js'), Cl = require('./changerlois.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const ETAT = arg('--etat'), SORTIE = arg('--sortie'), AJOUT = JSON.parse(arg('--lois', '{"digestion_chasseur":{}}'));
if (!ETAT || !SORTIE) { console.error('node v2/p0preparer.js --etat x.v2 --sortie y.v2 [--lois {...}]'); process.exit(2); }

const M = Rp.reprendre(fs.readFileSync(ETAT, 'utf8'));
// (changerlois.js : les lois, toutes leurs références, et chaque corps déjà fait)
const r = Cl.appliquer(M, AJOUT) || { lois: 0, corps: 0, moins: 0 };
console.log(`cycle ${M.cycle} : ${r.lois} référence(s) aux lois changée(s), ${r.corps} corps (dont ${r.moins} qui tirent moins des plantes), lois : ${JSON.stringify(AJOUT)}`);
fs.writeFileSync(SORTIE, Rp.garder(M));
console.log(`gardé : ${SORTIE}`);
