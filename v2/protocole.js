// Orvane V2, prototype — LE PROTOCOLE (protocole.js)
// Les cibles et les tolérances des étalons sont écrites dans protocole.json AVANT qu'on les lance, et scellées par une empreinte.
// Un étalon qui juge (l'Europe, Isle Royale) refuse de tourner si le protocole a changé sans nouvelle version : on ne peut pas
// déplacer une cible après avoir vu un résultat sans que cela se voie.
//   node v2/protocole.js                                  vérifie l'empreinte, et dit ce que contient le protocole
//   node v2/protocole.js --nouvelle-version "la raison"   scelle une nouvelle version (après avoir modifié protocole.json)
// Le protocole reprend celui de la v1 (stonevalleyoff-ai/orvane, etalon/protocole.json) : ses données, ses cibles, ses tolérances,
// la nature de chaque test (une validation, un guide, un réglage, un garde-fou, le calage) et ses tests réservés.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const FICHIER = path.join(__dirname, 'protocole.json');
const SCELLE = ['principes', 'natures', 'graines', 'donnees', 'tests', 'reserves'];

// une écriture canonique : les clés dans l'ordre, sans espaces (deux protocoles égaux ont la même empreinte)
const canon = o => Array.isArray(o) ? '[' + o.map(canon).join(',') + ']'
  : o && typeof o === 'object' ? '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + canon(o[k])).join(',') + '}' : JSON.stringify(o);
const empreinte = p => crypto.createHash('sha256').update(canon(Object.fromEntries(SCELLE.map(k => [k, p[k]])))).digest('hex');

function charger() {
  const p = JSON.parse(fs.readFileSync(FICHIER, 'utf8')), e = empreinte(p);
  if (e !== p.empreinte) throw new Error(`le protocole a changé sans nouvelle version (empreinte ${e.slice(0, 12)}, scellée ${String(p.empreinte).slice(0, 12)}) : node v2/protocole.js --nouvelle-version "la raison"`);
  return p;
}

// le verdict d'une mesure contre une fenêtre : ✓ dedans, ≈ à moins de deux fois la tolérance, ✗ au-delà
const verdict = (ok, limite) => ok ? '✓' : limite ? '≈' : '✗';

if (require.main === module) {
  const a = process.argv.slice(2), i = a.indexOf('--nouvelle-version');
  const p = JSON.parse(fs.readFileSync(FICHIER, 'utf8')), e = empreinte(p);
  if (i >= 0) {
    const raison = a[i + 1];
    if (!raison) { console.error('il faut dire pourquoi : --nouvelle-version "la raison"'); process.exit(2); }
    if (e === p.empreinte) { console.error('rien n\'a changé dans ce que le protocole scelle'); process.exit(2); }
    p.version += 1; p.date = new Date().toISOString().slice(0, 10); p.empreinte = e;
    p.historique.push({ version: p.version, date: p.date, empreinte: e, pourquoi: raison });
    fs.writeFileSync(FICHIER, JSON.stringify(p, null, 1) + '\n');
    console.log(`version ${p.version} scellée (${e.slice(0, 12)})`);
  } else {
    const t = Object.entries(p.tests), app = t.filter(([, x]) => x.v2 && x.v2.applicable);
    console.log(`${p.protocole}, version ${p.version} du ${p.date} : ${e === p.empreinte ? 'scellé, intact' : 'MODIFIÉ SANS NOUVELLE VERSION'} (${e.slice(0, 12)})`);
    console.log(`${t.length} tests, dont ${app.length} applicables à la V2 ; ${p.reserves.length} tests réservés ; graines de conception ${p.graines.conception.join(', ')}, de validation ${p.graines.validation.join(', ')}`);
    const par = {}; for (const [k, x] of app) (par[x.nature] = par[x.nature] || []).push(k);
    for (const [n, ks] of Object.entries(par)) console.log(`  ${n} : ${ks.join(', ')}`);
    for (const [k, x] of t.filter(([, x]) => !(x.v2 && x.v2.applicable))) console.log(`  (pas encore : ${k}, ${x.v2.pourquoi})`);
    if (e !== p.empreinte) process.exit(1);
  }
}

module.exports = { charger, empreinte, canon, verdict, FICHIER };
