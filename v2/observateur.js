// Orvane V2, prototype — L'OBSERVATEUR (observateur.js)
// Un regard extérieur sur ce que le moteur rend : il ne change rien, il signale. Deux usages :
//   node v2/observateur.js --rapport resultats/graine-1.json [--notes x.md]
//       les anomalies d'une série : des nombres qui ne sont plus des nombres, des bilans physiques qui ne se referment plus, une
//       biomasse qui saute d'un cycle à l'autre, un monde qui se vide, un budget dépassé, un cycle anormalement long ;
//   node v2/observateur.js --comparer avant.json apres.json [--notes x.md]
//       deux versions (ou deux réglages) d'un même monde : ce qui a changé à la fin, et le premier cycle où ils diffèrent.
// Les seuils des garde-fous viennent du protocole (protocole.json).
'use strict';
const fs = require('fs');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const PR = require('./protocole.js');

const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const pasUnNombre = o => { let n = 0; const voir = x => { if (typeof x === 'number' && !Number.isFinite(x)) n++; else if (x && typeof x === 'object') for (const v of Object.values(x)) voir(v); }; voir(o); return n; };

function anomalies(R, protocole) {
  const H = R.historique, out = [], ecartMax = protocole.tests['bilans-physiques'].seuils.ecart_max;
  const signaler = (garde, quoi, preuve) => out.push({ garde, quoi, preuve });
  const nan = H.reduce((s, h) => s + pasUnNombre(h), 0);
  if (nan) signaler('nombres', 'des valeurs qui ne sont pas des nombres', `${nan} dans l'historique`);
  const ecarts = H.filter(h => h.climat && Math.abs(h.climat.ecart) > ecartMax);
  if (ecarts.length) signaler('bilans-physiques', 'les bilans de la carte ne se referment plus', `${ecarts.length} cycles au-delà de ${ecartMax} (le premier : cycle ${ecarts[0].c}, écart ${ecarts[0].climat.ecart})`);
  const sauts = [];
  for (let i = 1; i < H.length; i++) { const r = H[i].biomasse / Math.max(1, H[i - 1].biomasse); if (H[i - 1].biomasse > 1000 && (r > 5 || r < 0.2)) sauts.push(`cycle ${H[i].c} : ×${r.toFixed(2)}`); }
  if (sauts.length) signaler('biomasse', 'la biomasse animale saute d\'un cycle à l\'autre (plus de ×5 ou moins de ×0,2)', sauts.slice(0, 5).join(' ; ') + (sauts.length > 5 ? ` … (${sauts.length})` : ''));
  const vide = H.find(h => h.lignees === 0);
  if (vide) signaler('vie', 'le monde se vide', `plus aucune lignée au cycle ${vide.c}`);
  const budget = R.meta && R.meta.budget;
  if (budget) { const trop = H.filter(h => h.evaluations > budget); if (trop.length) signaler('budget', 'des cycles dépassent leur budget d\'évaluations', `${trop.length} (le premier : cycle ${trop[0].c}, ${trop[0].evaluations} pour ${budget})`); }
  const ms = H.map(h => h.ms).filter(x => x > 0).sort((x, y) => x - y), med = ms[Math.floor(ms.length / 2)] || 0;
  const lents = H.filter(h => med && h.ms > 8 * med);
  if (lents.length) signaler('temps', 'des cycles anormalement longs (plus de huit fois la médiane)', `${lents.length} ; médiane ${med} ms ; le plus long : cycle ${lents.sort((x, y) => y.ms - x.ms)[0].c}`);
  const fiches = (R.instantane ? R.instantane.lignees : []).flatMap(l => l.fiches || []), basses = fiches.filter(f => f.fidelite && f.fidelite.ratio < 0.5);
  if (basses.length) signaler('compilation', 'des règles compilées qui perdent plus de la moitié de ce que fait le cerveau', `${basses.length} fiches sur ${fiches.length}`);
  return out;
}

function resumeFin(R) {
  const H = R.historique, h = H[H.length - 1], nb = t => R.journal.filter(e => e.type === t).length;
  const moyShannon = H.slice(-100).reduce((s, x) => s + x.shannon, 0) / Math.min(100, H.length);
  return { cycles: h.c, lignees: h.lignees, shannon: +moyShannon.toFixed(3), biomasse: h.biomasse, speciations: nb('speciation'), extinctions: nb('extinction'),
    capacites: [...new Set(R.journal.filter(e => e.type === 'nouveauté').map(e => e.capacite))].sort().join(', ') || 'aucune',
    apprentissage: h.apprendre ? h.apprendre.apprentissage : '—', ms: Math.round(H.slice(1).reduce((s, x) => s + x.ms, 0) / Math.max(1, H.length - 1)), empreinte: R.meta ? R.meta.empreinte : '—' };
}

function comparer(A, B) {
  const a = resumeFin(A), b = resumeFin(B), L = ['| | avant | après |', '| --- | --- | --- |'];
  for (const k of Object.keys(a)) L.push(`| ${k} | ${a[k]} | ${b[k]} |`);
  // le premier cycle où les deux historiques diffèrent (pour une même graine : là où un changement du moteur a pris effet)
  const n = Math.min(A.historique.length, B.historique.length), cle = h => JSON.stringify([h.lignees, h.variantes, h.biomasse, h.climat]);
  let i = 0; while (i < n && cle(A.historique[i]) === cle(B.historique[i])) i++;
  L.push('', i >= n ? `Les deux historiques sont identiques sur ${n} cycles.` : `Ils diffèrent à partir du cycle ${A.historique[i].c}.`);
  return L.join('\n');
}

if (require.main === module) {
  const protocole = PR.charger(), sortie = [];
  if (arg('--rapport', null)) {
    const R = lire(arg('--rapport')), an = anomalies(R, protocole);
    sortie.push(`# L'observateur : ${arg('--rapport')}`, '', `Graine ${R.meta ? R.meta.graine : '?'}, ${R.historique.length - 1} cycles, protocole version ${protocole.version}.`, '');
    if (!an.length) sortie.push('Rien à signaler.');
    for (const x of an) sortie.push(`- **${x.quoi}** (${x.garde}) : ${x.preuve}`);
  } else if (a.includes('--comparer')) {
    const i = a.indexOf('--comparer'), A = lire(a[i + 1]), B = lire(a[i + 2]);
    sortie.push(`# L'observateur : ${a[i + 1]} contre ${a[i + 2]}`, '', comparer(A, B));
  } else { console.error('usage : --rapport r.json | --comparer a.json b.json [--notes x.md]'); process.exit(2); }
  const t = sortie.join('\n') + '\n';
  if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), t);
  process.stdout.write(t);
}

module.exports = { anomalies, comparer, resumeFin };
