// diagnostic : pourquoi les jeunes du troupeau chassé n'échappent pas au joueur qui approche (lot J, série 1)
// (orvane-v2 : node resultats/lot-j/diagnostic/fuite.js <état gardé .v2> <lignée:zone>)
const fs = require('fs'), D0 = require('path').resolve(__dirname, '../../..') + '/';
const Rp = require(D0 + 'reprise.js'), K = require(D0 + 'cognition.js'), E = require(D0 + 'ecologie.js'), W = require(D0 + 'monde.js'), C = require(D0 + 'commun.js');
const M = Rp.reprendre(fs.readFileSync(process.argv[2], 'utf8')), k = process.argv[3] || '2:9';
const [l, z] = k.split(':').map(Number), x = M.joueurs[k], lieux = E.lieuxDe(M);
const v = M.variantes.filter(v => !v.morte && v.lignee === l && v.N[z] > 0).sort((a, b) => b.N[z] - a.N[z] || a.id - b.id)[0];
const h = lieux[z].habitat, L = M.L, comm = M.communautes[h] || [], cond = M.conditions[h], peur = true;
console.log('habitat', h, 'masse', v.D.m, 'vmax', v.D.vmax, 'yeux', v.D.yeux, 'oreilles', v.D.oreilles, 'creuse', v.D.peutCreuser, 'PAS', K.PAS);
const graines = Array.from({ length: 8 }, (_, i) => C.graineDe(M.graine, 'memoire', l, z, i));
const tL = W.traditionTroupeau(M, l, h, x), tH = M.traditions[l + ':' + h] || null;
const gr = (o, i) => K.grandir(v.genome, h, L, comm, graines, { conditions: cond, peur, enfance: [C.graineDe(M.graine, 'memoire', l, z, 'enfance', i)], ...o });
for (let i = 0; i < 2; i++) {
  const a = gr({ tradition: tL || tH, joueurLocal: { p: x.p, parts: x.parts } }, i), b = gr({ tradition: tH }, i);
  for (const [nom, ad] of [['troupeau', a], ['temoin', b]]) {
    console.log(`jeune ${i} ${nom} valeurs`, ad.valeurs && ad.valeurs.map(y => y.toFixed(2)).join(' '));
    for (const g of graines.slice(0, 4)) for (const nuit of [false, true]) {
      const r = K.experience(v.genome, v.D, h, L, comm, g, nuit, { conditions: cond, poids: ad.poids, peur, valeurs: ad.valeurs, joueur: { fait: 'approche' }, trace: true });
      const im = r.film.images, j = r.st.joueur, x0 = im[0][0], xs = im.map(q => q[0]);
      const jx = im.map(q => (q[5].find(m => m[3] === 0.3) || [null])[0]);
      const enf = im.filter(q => q[2]).length / im.length;
      console.log(`  ${nuit ? 'nuit' : 'jour'} paroi ${r.film.paroi} bête ${x0} → ${xs[xs.length - 1]} (min ${Math.min(...xs)}, max ${Math.max(...xs)}) joueur ${jx[0]} → ${jx[jx.length - 1]} ; enfouie ${(100 * enf).toFixed(0)} % ; d moyen ${(j.d / j.n).toFixed(2)} ; proche ${j.proche} ; contact ${j.contact} ; fuite ${j.fuite} ; échappe ${j.echappe} ; mort ${r.st.mort}`);
    }
  }
}
