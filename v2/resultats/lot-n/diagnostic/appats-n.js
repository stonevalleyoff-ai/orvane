// le témoin adulte devant un joueur qui nourrit (monde du lot N : les gestes de la peur, le joueur sur la terre ferme), ses valeurs
// « objet » et « grand » imposées de 0 à +1 : les appâts qu'il prend, sa distance au joueur. (orvane-v2 : node resultats/lot-n/diagnostic/appats-n.js <état gardé .v2> <lignée:zone> …)
const fs = require('fs'), D0 = require('path').resolve(__dirname, '../../..') + '/';
const Rp = require(D0 + 'reprise.js'), K = require(D0 + 'cognition.js'), E = require(D0 + 'ecologie.js'), C = require(D0 + 'commun.js');
const M = Rp.reprendre(fs.readFileSync(process.argv[2], 'utf8'));
for (const k of process.argv.slice(3)) {
  const [l, z] = k.split(':').map(Number), lieux = E.lieuxDe(M);
  const v = M.variantes.filter(v => !v.morte && v.lignee === l && v.N[z] > 0).sort((a, b) => b.N[z] - a.N[z] || a.id - b.id)[0];
  const h = lieux[z].habitat, L = M.L, comm = M.communautes[h] || [], cond = M.conditions[h];
  const graines = Array.from({ length: 8 }, (_, i) => C.graineDe(M.graine, 'memoire', l, z, i));
  const tH = M.traditions[l + ':' + h] || null, n2 = { peurGestes: true, joueurSec: true };
  const b = K.grandir(v.genome, h, L, comm, graines, { conditions: cond, peur: true, enfance: [C.graineDe(M.graine, 'memoire', l, z, 'enfance', 0)], tradition: tH, ...n2 });
  console.log(k, h, 'masse', v.D.m.toFixed(3), 'vmax', v.D.vmax.toFixed(2), 'yeux', v.D.yeux.toFixed(2), 'oreilles', v.D.oreilles.toFixed(2), 'valeurs', b.valeurs.slice(0, 4).map(x => x.toFixed(2)).join(' '));
  for (const vg of [0, 0.2, 0.5, 1]) for (const quoi of ['grand', 'objet', 'les deux']) {
    if (vg === 0 && quoi !== 'grand') continue;
    let ech = 0, d = 0, n = 0, ap = 0, dmin = 0, voit = 0;
    for (const g of graines) for (const nuit of [false, true]) {
      const va = b.valeurs.slice(); if (quoi !== 'objet') va[1] = vg; if (quoi !== 'grand') va[3] = vg;
      const j = K.experience(v.genome, v.D, h, L, comm, g, nuit, { conditions: cond, poids: b.poids, peur: true, valeurs: va, joueur: { fait: 'nourrit' }, ...n2 }).st.joueur;
      n++; if (j.echappe != null) ech++; d += j.d / j.n; ap += j.appats; dmin += j.dmin != null ? j.dmin : 0;
    }
    console.log(`  ${quoi} = ${vg >= 0 ? '+' : ''}${vg} : échappées ${ech}/${n}, distance moyenne au joueur ${(d / n).toFixed(2)} m, appâts pris ${ap}`);
  }
}
