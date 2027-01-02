// qui mange la chair ? un cycle repris, puis les plus gros mangeurs de chair du monde (ce qu'ils ont reçu, leur part de chair, leur masse)
const fs = require('fs'), D0 = require('path').resolve(__dirname, '../..') + '/';
const Rp = require(D0 + 'reprise.js'), W = require(D0 + 'monde.js'), Li = require(D0 + 'loti.js');
const M = Rp.reprendre(fs.readFileSync(process.argv[2], 'utf8')); W.cycle(M);
const T = process.argv[3] === 'insectes' ? ['insectes', 'recueI'] : ['viande', 'recue'];
const me = M.pop.mesures, E = M.pop.especes, veg = new Map(Li.lignees(M).map(x => [x.id, x]));
let tot = 0, totDem = 0; const L = [];
E.forEach((e, s) => { if (!e || !e.variante) return; const r = me.demande[T[1]][s], d = me.demande[T[0]][s]; tot += r; totDem += d; if (r > 0 || d > 0) L.push({ s, nom: (veg.get(e.variante.lignee) || {}).nom || e.nom, m: e.m, veg: e.variante.genome.vegetal, viande: e.diete.viande || 0, r, d, n: me.effectif ? me.effectif[s] : null }); });
L.sort((a, b) => b.r - a.r);
console.log(T[0], 'reçue en tout', tot.toExponential(2), 'demandée', totDem.toExponential(2), 'part', (tot / totDem).toFixed(3));
const gen = x => x.veg < 0.33 ? 'chasseur' : x.veg < 0.66 ? 'omnivore' : 'herbivore';
const parGen = {}; for (const x of L) { const g = gen(x); parGen[g] = parGen[g] || { r: 0, d: 0, n: 0 }; parGen[g].r += x.r; parGen[g].d += x.d; parGen[g].n++; }
for (const [g, x] of Object.entries(parGen)) console.log(g, 'espèces', x.n, 'reçoit', (x.r / tot * 100).toFixed(1) + ' % de la chair', 'demande', (x.d / totDem * 100).toFixed(1) + ' %', 'satisfaite à', (x.r / x.d).toFixed(2));
for (const x of L.slice(0, 15)) console.log(`${x.nom.split(' ')[0]} ${x.m.toFixed(3)} kg, génome ${x.veg.toFixed(2)} végétal (${gen(x)}), diète viande ${x.viande.toFixed(2)} : reçoit ${(x.r / tot * 100).toFixed(1)} % de la chair, satisfaite à ${(x.r / x.d).toFixed(2)}`);
