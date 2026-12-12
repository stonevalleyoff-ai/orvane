// Orvane V2, prototype — LE JUGE DU LOT C (lotc.js)
// Les critères du lot C (la biologie : un génome de développement, deux âges, deux parents) sont écrits dans protocole.json
// (version 4) avant que ses séries tournent. Ce script les applique aux trois séries de 2 000 cycles, et rassemble les mesures
// qui ne sont pas des critères (le sexe, la métamorphose, la diète des jeunes, les spéciations).
//   node v2/lotc.js [--series resultats/graine-1.json,resultats/graine-2.json,resultats/graine-3.json] [--notes x.md]
'use strict';
const fs = require('fs');
const PR = require('./protocole.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };

function juger(series, protocole) {
  const T = protocole.tests, out = [];
  // un développement viable, dans chaque série
  const viab = series.map(R => { const c = (R.meta && R.meta.compteur) || {}, n = (c.essais || 0) + (c.non_viables || 0); return n ? 1 - c.non_viables / n : null; });
  const sv = T['developpement-viable'].seuils.part_min, okV = viab.every(x => x != null && x >= sv), presV = viab.every(x => x != null && x >= 1 - 2 * (1 - sv));
  out.push({ id: 'developpement-viable', nature: T['developpement-viable'].nature, verdict: PR.verdict(okV, presV), mesure: viab.map(x => x == null ? '—' : x.toFixed(4)).join(' · ') });
  // une structure nouvelle qui sert, à la fin
  const fin = R => R.instantane.lignees.flatMap(l => (l.fiches || []).map(f => ({ l, f })));
  const sert = series.map(R => fin(R).filter(({ f }) => (f.structures || []).some(s => s.nouvelle && s.sert)));
  const nouv = series.map(R => fin(R).filter(({ f }) => (f.structures || []).some(s => s.nouvelle)));
  const gs = T['innovation-anatomique'].seuils.graines_min, nS = sert.filter(x => x.length).length, nN = nouv.filter(x => x.length).length;
  out.push({ id: 'innovation-anatomique', nature: T['innovation-anatomique'].nature, verdict: nS >= gs ? '✓' : nN >= 1 ? '≈' : '✗',
    mesure: series.map((R, i) => `graine ${R.meta.graine} : ${sert[i].length ? sert[i].map(({ l, f }) => `${l.nom} (${f.structures.filter(s => s.nouvelle && s.sert).map(s => `${s.quoi}, ${Math.round(s.effet * 100)} %`).join(' ; ')})`).join(', ') : nouv[i].length ? 'nouvelle sans effet mesurable' : 'aucune'}`).join(' · ') });
  // plusieurs plans de corps, à la fin
  const plans = series.map(R => { const h = R.historique[R.historique.length - 1]; return h.biologie ? h.biologie.plans : 0; });
  const pm = T['plans-anatomiques'].seuils.plans_min, gm = T['plans-anatomiques'].seuils.graines_min, nP = plans.filter(p => p >= pm).length;
  out.push({ id: 'plans-anatomiques', nature: T['plans-anatomiques'].nature, verdict: nP >= gm ? '✓' : nP >= 1 ? '≈' : '✗', mesure: plans.join(' · ') + ' plans' });
  return out;
}

function mesures(series) {
  const L = [];
  for (const R of series) {
    const H = R.historique, pts = [0, 200, 500, 1000, 1500, H.length - 1].map(c => H[Math.min(c, H.length - 1)]).filter(h => h.biologie);
    const sp = R.journal.filter(e => e.type === 'speciation'), st = R.journal.filter(e => e.type === 'structure');
    L.push(`**Graine ${R.meta.graine}.** Le sexe (la part des petits nés de deux parents, pesée par l'effectif) : ${pts.map(h => `${h.biologie.sexe} au cycle ${h.c}`).join(', ')}. ` +
      `La métamorphose : ${pts.map(h => h.biologie.metamorphose).join(' → ')}. Le plan moyen à la fin : ${H[H.length - 1].biologie.segments} segments, ${H[H.length - 1].biologie.membres} membres, ${H[H.length - 1].biologie.fourches} fourches. ` +
      `Spéciations : ${sp.length} (dont ${sp.filter(e => e.sexuee).length} de lignées sexuées qui ne se croisent plus). Structures nouvelles qui servent, au journal : ${st.length ? st.map(e => `${e.quoi} chez ${e.nom} (cycle ${e.cycle})`).join(' ; ') : 'aucune'}. ` +
      `Génomes nouveaux : ${(R.meta.compteur.essais || 0) + (R.meta.compteur.non_viables || 0)}, dont ${R.meta.compteur.croises} nés de deux parents.`);
    const jeunes = R.instantane.lignees.flatMap(l => (l.fiches || []).slice(0, 1).map(f => ({ l, f }))).filter(({ f }) => f.stades);
    if (jeunes.length) L.push('', '| lignée | masse adulte | plan adulte | le jeune (masse, membres) | métamorphose | ce que mange l\'adulte | ce que mange le jeune | sexe |', '| --- | --- | --- | --- | --- | --- | --- | --- |',
      ...jeunes.map(({ l, f }) => `| ${l.nom} ${l.epithete || ''} | ${f.anatomie.masse_kg} kg | ${f.anatomie.plan.segments} segments, ${f.anatomie.appendices.filter(x => !x.fourche).length} membres, ${f.anatomie.appendices.filter(x => x.fourche).length} fourches | ${f.stades.jeune.masse_kg} kg, ${f.stades.jeune.membres} | ${f.stades.metamorphose} | ${Object.entries(f.regime).map(([k, p]) => `${k} ${Math.round(p * 100)} %`).join(', ')} | ${f.stades.diete_jeune ? Object.entries(f.stades.diete_jeune).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, p]) => `${k} ${Math.round(p * 100)} %`).join(', ') : 'comme l\'adulte'} | ${f.anatomie.sexe} |`), '');
  }
  return L;
}

if (require.main === module) {
  const protocole = PR.charger();
  const fichiers = arg('--series', 'resultats/graine-1.json,resultats/graine-2.json,resultats/graine-3.json').split(',');
  const series = fichiers.map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  const J = juger(series, protocole);
  const L = [`Protocole version ${protocole.version} (\`${protocole.empreinte.slice(0, 12)}\`), séries : ${fichiers.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |',
    ...J.map(j => `| ${j.verdict} | ${j.id} | ${j.nature} | ${j.mesure} |`), '', ...mesures(series)];
  const t = L.join('\n') + '\n';
  if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), t);
  process.stdout.write(t);
}
module.exports = { juger, mesures };
