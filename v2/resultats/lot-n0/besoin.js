// à la genèse (après un cycle), pour les fondatrices carnivores : leur besoin d'une semaine contre ce que leur capacité de prise leur donne
const D0 = require('path').resolve(__dirname, '../..') + '/', W = require(D0 + 'monde.js'), E = require(D0 + 'ecologie.js'), Li = require(D0 + 'loti.js');
const M = W.creerMonde({ graine: +(process.argv[2] || 1), mode: 'complet', regles: { budget: 120, ...W.LOT_J, ...(process.argv[3] ? JSON.parse(process.argv[3]) : {}) } });
W.cycle(M);
const lieux = E.lieuxDe(M), me = M.pop.mesures, sDe = new Map(M.pop.especes.map((e, s) => [e && e.variante && e.variante.id, s]));
const out = [];
for (const l of M.lignees.filter(l => !l.parent && l.v1 != null && M.ancetres[l.nom] && M.ancetres[l.nom].vegetal < 0.33)) {
  const v = M.variantes.filter(v => !v.morte && v.lignee === l.id).sort((a, b) => b.N.reduce((s, x) => s + x, 0) - a.N.reduce((s, x) => s + x, 0))[0]; if (!v) continue;
  const e = v._espece, z = v.N.map((n, i) => [n, i]).sort((a, b) => b[0] - a[0])[0][1], lieu = M.pop.lieux[z];
  if (!lieu || lieux[z].eau) continue;
  const besoin = e.fmr * 7;   // kJ par semaine (fmr par jour)
  const cI = e.capacite('insectes', lieu) * e.assim.insectes, cP = e.capacite('viande', lieu) * e.assim.viande, cV = e.capacite('feuilles', lieu) * e.assim.feuilles;
  const s = sDe.get(v.id);
  out.push({ nom: l.nom.split(' ')[0], m: +v.D.m.toFixed(3), veg: +v.genome.vegetal.toFixed(2), habitat: lieux[z].habitat, besoin: Math.round(besoin),
    insectes: +(cI / besoin).toFixed(2), proies: +(cP / besoin).toFixed(2), feuilles: +(cV / besoin).toFixed(2), diete: Object.fromEntries(Object.entries(e.diete).map(([k, x]) => [k, +x.toFixed(2)])),
    rassasie: s != null && me.demande ? +(me.demande.recu[s] / Math.max(1e-9, me.demande.besoin[s])).toFixed(2) : null, abondanceI: +(M._abondance.insectes[z] || 0).toFixed(2) });
}
out.sort((a, b) => a.m - b.m);
for (const x of out) console.log(`${x.nom.padEnd(10)} ${x.m} kg veg ${x.veg} ${x.habitat.padEnd(8)} besoin ${x.besoin} kJ/sem · capacité / besoin : insectes ${x.insectes}, proies ${x.proies}, feuilles ${x.feuilles} · rassasiée ${x.rassasie} · abondance insectes ${x.abondanceI} · diète ${JSON.stringify(x.diete)}`);
