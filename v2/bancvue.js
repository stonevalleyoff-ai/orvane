// Orvane V2 — LE BANC DE LA VUE V1 (bancvue.js ; le lot K, K4-K5 : REMPLACER-LA-V1.md, « Le lot K, en détail »)
// Un jeu branché sur la v1 joue-t-il la V2 sans changer une ligne ? Sur un monde publié par le service (un dossier : instantane.json,
// flore.json, v2.json, morceaux/), avec les outils de la v1 elle-même (le dépôt orvane) :
//  1. la vue passe le schéma de la v1 (outils/verifier.js) ; ses morceaux se réassemblent en la même vue (tampon/morceaux.js) ;
//  2. le banc générique des traducteurs de la v1 (outils/banc-traducteur.js) la lit comme le monde d'Orvane, avec le traducteur
//     d'exemple : il la lit, chaque créature est une lignée vivante là où elle vit, aucune n'est oubliée, deux lectures sont les mêmes,
//     ses lots sont conformes et le tampon de la v1 les lit en entier ; et le monde piège qu'il en tire (une forme et un organe
//     inconnus, une lignée sans corps, une lignée éteinte…) ;
//  3. ces mêmes lots, traduits vers la V2 (lotsv1.js) et agrégés par son tampon (tampon.js) : rien n'est écarté, sauf ce que la V2 ne
//     sait pas encore recevoir (dans les eaux), compté à part.
//   node v2/bancvue.js <dossier du monde publié> [--v1 .] [--sessions 20]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const D = a.find(x => !x.startsWith('--') && a[a.indexOf(x) - 1] !== '--v1' && a[a.indexOf(x) - 1] !== '--sessions');
const V1 = path.resolve(arg('--v1', path.join(__dirname, '..'))), S = +arg('--sessions', 20);
if (!D) { console.error('node v2/bancvue.js <dossier du monde publié> [--v1 .]'); process.exit(2); }
const lireJ = f => JSON.parse(fs.readFileSync(f, 'utf8'));
let ok = true; const verif = (c, m) => { ok = ok && !!c; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const P = lireJ(path.join(D, 'instantane.json')), liens = lireJ(path.join(D, 'v2.json'));

console.log(`La vue v1 de ${P.monde.id}, cycle ${P.cycle.n} (${P.taxons.length} taxons, ${P.biomes.length} biomes)`);
console.log('1. Le contrat de la v1');
{ const E = require(path.join(V1, 'outils', 'verifier.js')).verifier(P, 'instantane');
  verif(!E.length, E.length ? `${E.length} écart(s) au schéma de la v1 : ${E.slice(0, 3).join(' · ')}` : 'la vue passe le schéma de la v1');
  const Mo = require(path.join(V1, 'tampon', 'morceaux.js')), Dm = Mo.decouper(P), B = P.biomes.map(b => b.id);
  const R = Mo.assembler(Dm['index.json'], Object.fromEntries(B.map(b => [b, Dm['biomes/' + encodeURIComponent(b) + '.json']])));
  const n = t => t.populations.reduce((s, p) => s + p.effectif, 0), tous = new Map(P.taxons.map(t => [t.id, n(t)]));
  const ecarts = R.taxons.filter(t => Math.abs(n(t) - (tous.get(t.id) || 0)) > 1e-9);
  verif(R.taxons.length === P.taxons.length && !ecarts.length, `ses morceaux se réassemblent en la même vue : ${R.taxons.length} taxons sur ${P.taxons.length}, les mêmes effectifs`); }

console.log('2. Le banc générique des traducteurs de la v1 (le traducteur d\'exemple)');
const T = require(path.join(V1, 'traducteurs', 'exemple', 'traducteur.js'));
// (le banc lit ses mondes là où il est : on le pose dans un dossier où le monde d'Orvane est la vue V2, le reste du dépôt à côté)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-bancvue-'));
let lots = [];
try {
  fs.mkdirSync(path.join(tmp, 'outils')); fs.mkdirSync(path.join(tmp, 'mondes', 'orvane'), { recursive: true });
  fs.copyFileSync(path.join(V1, 'outils', 'banc-traducteur.js'), path.join(tmp, 'outils', 'banc-traducteur.js'));
  fs.symlinkSync(path.join(V1, 'outils', 'verifier.js'), path.join(tmp, 'outils', 'verifier.js'));
  for (const d of ['tampon', 'schemas', 'moteur', 'traducteurs', 'bancs']) fs.symlinkSync(path.join(V1, d), path.join(tmp, d));
  fs.copyFileSync(path.join(D, 'instantane.json'), path.join(tmp, 'mondes', 'orvane', 'instantane.json'));
  const { banc } = require(path.join(tmp, 'outils', 'banc-traducteur.js'));
  const R = banc(T, { sessions: S });
  for (const l of R.sortie) console.log('    ' + l.trim());
  verif(R.ok, R.ok ? 'le banc générique passe sur la vue, et sur le monde piège qu\'il en tire' : 'le banc générique ne passe pas');
  for (let s = 1; s <= S; s++) { const h = (g => () => { g = (Math.imul(g, 1664525) + 1013904223) >>> 0; return g / 4294967296; })((s * 2654435761) >>> 0 || 1); lots.push(T.jouer(P, h)); }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

console.log('3. Les mêmes lots, vers la V2');
{ const Lv = require('./lotsv1.js'), Tp = require('./tampon.js');
  const V2 = lireJ(path.join(D, 'v2', 'instantane.json')), n = lots.reduce((s, l) => s + l.evenements.length, 0);
  const r = Lv.traduire(lots.map((l, i) => ({ ...l, _id: 'banc-' + i })), liens, V2), ag = Tp.agreger(r.messages, V2, {});
  const eau = Object.entries(r.ecartes).filter(([k]) => k.startsWith('dans les eaux')).reduce((s, [, x]) => s + x, 0);
  const ecartes = Object.values(r.ecartes).reduce((s, x) => s + x, 0);
  verif(ecartes === eau && ag.rejetes.pressions === 0 && ag.rejetes.messages === 0,
    `${n} événements de ${lots.length} lots : ${n - ecartes} traduits en ${r.messages.reduce((s, m) => s + m.pressions.length, 0)} pressions de la V2, que son tampon lit en entier` + (ecartes ? ` ; ${ecartes} écartés (${Object.entries(r.ecartes).map(([k, x]) => `${k} : ${x}`).join(', ')})` : '')); }
console.log(`\n${ok ? 'tout passe' : 'ÉCHEC'}`);
process.exit(ok ? 0 : 1);
