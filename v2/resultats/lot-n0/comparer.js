// les fondatrices carnivores de la v1 et les chasseurs, dans des mondes gardés : node comparer.js a.v2 b.v2 …
const fs = require('fs'), D0 = require('path').resolve(__dirname, '../..') + '/';
const Rp = require(D0 + 'reprise.js'), Li = require(D0 + 'loti.js');
for (const f of process.argv.slice(2)) {
  const M = Rp.reprendre(fs.readFileSync(f, 'utf8'));
  const par = new Map(M.lignees.map(l => [l.id, l])), fond = lg => { let l = lg; while (l && l.parent) l = par.get(l.parent); return l; };
  const carnF = new Set(M.lignees.filter(l => !l.parent && l.v1 != null && M.ancetres[l.nom] && M.ancetres[l.nom].vegetal < 0.33).map(l => l.id));
  const viv = Li.lignees(M), deCarn = viv.filter(x => carnF.has((fond(par.get(x.id)) || {}).id));
  const fondViv = new Set(deCarn.map(x => fond(par.get(x.id)).id));
  const ch = viv.filter(x => x.regime === 'chasseur'), bioCh = ch.reduce((s, x) => s + x.bio, 0), bio = viv.reduce((s, x) => s + x.bio, 0);
  const terre = x => x.N.slice(0, M.carte ? M.carte.zones.length : 190).reduce((s, n) => s + n, 0) / Math.max(1, x.tot);
  const chT = ch.filter(x => terre(x) > 0.5 && x.tot >= 100);
  console.log(`${f.split('/').pop()} cycle ${M.cycle} : ${viv.length} lignées ; fondatrices carnivores avec descendance ${fondViv.size}/${carnF.size} ; lignées qui en descendent ${deCarn.length} ; chasseurs (génome) ${ch.length}, de terre et 100 bêtes au moins ${chT.length} ; biomasse des chasseurs ${(100 * bioCh / bio).toFixed(2)} % de celle des bêtes`);
}
