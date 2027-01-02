// diagnostic : la même bête (le témoin adulte), éprouvée avec des valeurs imposées pour « grand » : de 0 à −1 ; échappées et distance au joueur
// (orvane-v2 : node resultats/lot-j/diagnostic/fuite-max.js <état gardé .v2> <lignée:zone>)
const fs = require('fs'), D0 = require('path').resolve(__dirname, '../../..') + '/';
const Rp = require(D0 + 'reprise.js'), K = require(D0 + 'cognition.js'), E = require(D0 + 'ecologie.js'), C = require(D0 + 'commun.js');
const M = Rp.reprendre(fs.readFileSync(process.argv[2], 'utf8')), k = process.argv[3] || '2:9';
const [l, z] = k.split(':').map(Number), lieux = E.lieuxDe(M);
const v = M.variantes.filter(v => !v.morte && v.lignee === l && v.N[z] > 0).sort((a, b) => b.N[z] - a.N[z] || a.id - b.id)[0];
const h = lieux[z].habitat, L = M.L, comm = M.communautes[h] || [], cond = M.conditions[h];
const graines = Array.from({ length: 8 }, (_, i) => C.graineDe(M.graine, 'memoire', l, z, i));
const tH = M.traditions[l + ':' + h] || null;
const b = K.grandir(v.genome, h, L, comm, graines, { conditions: cond, peur: true, enfance: [C.graineDe(M.graine, 'memoire', l, z, 'enfance', 0)], tradition: tH });
console.log(k, h, 'masse', v.D.m.toFixed(3), 'vmax', v.D.vmax.toFixed(2), 'yeux', v.D.yeux.toFixed(2), 'oreilles', v.D.oreilles.toFixed(2));
for (const vg of [0, -0.2, -0.4, -0.7, -1]) {
  let ech = 0, d = 0, n = 0, fu = 0;
  for (const g of graines) for (const nuit of [false, true]) {
    const va = b.valeurs.slice(); va[1] = vg;
    const j = K.experience(v.genome, v.D, h, L, comm, g, nuit, { conditions: cond, poids: b.poids, peur: true, valeurs: va, joueur: { fait: 'approche' } }).st.joueur;
    n++; if (j.echappe != null) ech++; d += j.d / j.n; if (j.fuite != null) fu++;
  }
  console.log(`grand = ${vg} : échappées ${ech}/${n}, distance moyenne au joueur ${(d / n).toFixed(2)} m, fuites ${fu}`);
}
