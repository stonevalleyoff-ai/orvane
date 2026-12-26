// Orvane V2, prototype — LE COÛT D'UN CYCLE DU LOT I, MESURÉ SEUL (couti.js ; le critère cout-i du protocole 12)
// Reprend un monde gardé (reprise.js : ses règles de l'écologie et de la flore reviennent avec lui), joue N cycles sur un cœur (une
// compilation tous les 50 cycles, comme une série), et écrit ce que coûte un cycle en moyenne et le plus haut de la mémoire.
//   node v2/couti.js --etat graine-1.v2 [--cycles 50] [--troupeaux 50] --sortie cout-1.json   (--troupeaux : le lot J, le critère cout-j)
// (à lancer seul sur la machine : c'est ce que coûte le monde, pas ce que d'autres processus en laissent)
'use strict';
const fs = require('fs');
const W = require('./monde.js'), Rp = require('./reprise.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const ETAT = arg('--etat'), N = +arg('--cycles', 50), SORTIE = arg('--sortie'), TROUPEAUX = +arg('--troupeaux', 0);
if (!ETAT) { console.error('il faut --etat <monde gardé>'); process.exit(2); }
const M = Rp.reprendre(fs.readFileSync(ETAT, 'utf8')), debut = M.cycle;
// (le lot J, le critère cout-j) --troupeaux 50 : cinquante troupeaux que des joueurs rencontrent, chaque cycle (les cinquante populations
// de terre les plus nombreuses, chacune dans sa zone la plus peuplée ; un compte à l'activité normale de la v1), la peur allumée
let vecu = {};
if (TROUPEAUX > 0) {
  M.regles.peur = true; M.regles.joueur = true;
  const JE = require('./joueurecrit.js'), E = require('./ecologie.js'), lieux = E.lieuxDe(M), pops = [];
  for (const [id, z] of JE.effectifs(M)) for (let i = 0; i < z.length; i++) if (lieux[i] && !lieux[i].eau && z[i] >= 1000) pops.push({ k: id + ':' + i, n: z[i] });
  for (const x of pops.sort((p, q) => q.n - p.n || (p.k < q.k ? -1 : 1)).slice(0, TROUPEAUX)) vecu[x.k] = { rencontres: 40, prises: 2, blessures: 3, effarouchements: 8, dispositif: 1, nourrissages: 4 };
}
let mo = 0; const temps = [];
for (let i = 0; i < N; i++) {
  const t = process.hrtime.bigint(); W.cycle(M, TROUPEAUX > 0 ? { vecu } : {}); temps.push(Number(process.hrtime.bigint() - t) / 1e9);
  mo = Math.max(mo, process.memoryUsage().rss / 1e6);
}
const r = { graine: M.graine, depuis: debut, cycles: N, s_par_cycle: +(temps.reduce((x, y) => x + y, 0) / N).toFixed(3), s_max: +Math.max(...temps).toFixed(2),
  memoire_max_mo: Math.round(mo), lignees: M.lignees.filter(l => !l.eteinte).length, variantes: M.variantes.filter(v => !v.morte).length, troupeaux: Object.keys(M.joueurs || {}).length };
console.log(JSON.stringify(r));
if (SORTIE) fs.writeFileSync(SORTIE, JSON.stringify(r, null, 1) + '\n');
