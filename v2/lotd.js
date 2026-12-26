// Orvane V2, prototype — LE JUGE DU LOT D (lotd.js)
// Les critères du lot D (l'écologie II et la biologie II) sont écrits dans protocole.json avant que tourne ce qu'ils jugent :
// la version 5 pour les maladies (l'Europe de la v1, avec et sans), les suivantes pour le reste. Ce script les applique.
//   node v2/lotd.js --europe dossier/   les maladies : dossier/avec-G.json et dossier/sans-G.json (node europe.js --ans 5
//                                              --graine G [--sans-maladies] --sortie …), et ir-avec-G.json, ir-sans-G.json (Isle Royale)
//   node v2/lotd.js --series resultats/graine-1.json,resultats/graine-2.json,resultats/graine-3.json   les séries du lot D
//   [--notes x.md]
'use strict';
const fs = require('fs'), path = require('path');
const PR = require('./protocole.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const lire = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;

// LES MALADIES, sur l'Europe : moins d'espèces hors du facteur, pas d'extinction de plus (les graines de validation)
function jugerMaladies(dossier, protocole) {
  const T = protocole.tests, G = protocole.graines, lignes = [];
  const toutes = [...G.conception, ...G.validation].map(g => ({ g, avec: lire(path.join(dossier, `avec-${g}.json`)), sans: lire(path.join(dossier, `sans-${g}.json`)),
    irA: lire(path.join(dossier, `ir-avec-${g}.json`)), irS: lire(path.join(dossier, `ir-sans-${g}.json`)) })).filter(x => x.avec && x.sans);
  const val = toutes.filter(x => G.validation.includes(x.g));
  const hors = x => x.tests.hors.mesure.nombre, eteintes = x => (x.tests.stabilite.mesure.eteintes || []).length;
  const mieux = val.filter(x => hors(x.avec) < hors(x.sans)).length, Th = T['maladies-hors'].seuils;
  const vH = val.length < 10 ? '—' : mieux >= Th.graines_min ? '✓' : mieux >= Th.graines_presque ? '≈' : '✗';
  const Te = T['maladies-extinctions'].seuils, tient = val.filter(x => eteintes(x.avec) <= eteintes(x.sans) + Te.en_plus_max).length;
  const vE = val.length < 10 ? '—' : tient === val.length ? '✓' : tient >= Te.graines_presque ? '≈' : '✗';
  const J = [
    { id: 'maladies-hors', nature: T['maladies-hors'].nature, verdict: vH, mesure: `moins d'espèces hors du facteur avec les maladies dans ${mieux} graines de validation sur ${val.length} (${val.map(x => `${hors(x.avec)} contre ${hors(x.sans)}`).join(', ')})` },
    { id: 'maladies-extinctions', nature: T['maladies-extinctions'].nature, verdict: vE, mesure: `pas plus d'une extinction de plus dans ${tient} graines sur ${val.length} (${val.map(x => `${eteintes(x.avec)} contre ${eteintes(x.sans)}`).join(', ')})` }];
  // tous les tests de l'Europe et d'Isle Royale, avec et sans, graine par graine
  const ids = Object.keys(toutes[0].avec.tests), idsIR = toutes[0].irA ? Object.keys(toutes[0].irA.tests) : [];
  const v = (R, id) => R && R.tests[id] ? R.tests[id].verdict : ' ';
  lignes.push('| test | nature | conception, avec · sans | validation, avec | validation, sans |', '| --- | --- | --- | --- | --- |');
  for (const id of ids) lignes.push(`| ${id} | ${T[id].nature} | ${toutes.filter(x => G.conception.includes(x.g)).map(x => v(x.avec, id)).join('')} · ${toutes.filter(x => G.conception.includes(x.g)).map(x => v(x.sans, id)).join('')} | ${val.map(x => v(x.avec, id)).join('')} | ${val.map(x => v(x.sans, id)).join('')} |`);
  for (const id of idsIR) lignes.push(`| ${id} (Isle Royale) | ${T[id].nature} | ${toutes.filter(x => G.conception.includes(x.g)).map(x => v(x.irA, id)).join('')} · ${toutes.filter(x => G.conception.includes(x.g)).map(x => v(x.irS, id)).join('')} | ${val.map(x => v(x.irA, id)).join('')} | ${val.map(x => v(x.irS, id)).join('')} |`);
  // ce que les maladies changent aux espèces : les plus touchées, en moyenne sur les graines de validation (l'effectif final, avec contre sans)
  const rap = {};
  for (const x of val) {
    const S = Object.fromEntries(x.sans.effectifs.map(e => [e.id, e])), A = x.avec.effectifs;
    for (const e of A) { const s = S[e.id]; if (!s || !(s.fin > 0) || !(e.depart > 0)) continue; (rap[e.id] = rap[e.id] || []).push({ r: e.fin / s.fin, avec: e.fin / e.depart, sans: s.fin / s.depart }); }
  }
  const moy = Object.entries(rap).map(([id, xs]) => ({ id, r: Math.exp(xs.reduce((t, x) => t + Math.log(Math.max(x.r, 1e-9)), 0) / xs.length), avec: Math.exp(xs.reduce((t, x) => t + Math.log(Math.max(x.avec, 1e-9)), 0) / xs.length), sans: Math.exp(xs.reduce((t, x) => t + Math.log(Math.max(x.sans, 1e-9)), 0) / xs.length) }));
  const fortes = moy.filter(x => x.r < 0.8 || x.r > 1.25).sort((p, q) => p.r - q.r);
  return { J, lignes, fortes, val, toutes };
}

// LES SÉRIES DU LOT D (le monde V2) : le bilan de la matière, les défenses des plantes, les tissus, l'aposématisme, la plasticité,
// le cerveau (la version 6 du protocole)
const rang = v => { const o = v.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = new Array(v.length); let i = 0; while (i < o.length) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2; i = j + 1; } return r; };
function spearman(x, y) {
  const a = rang(x), b = rang(y), n = x.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n;
  let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; }
  return va > 0 && vb > 0 ? c / Math.sqrt(va * vb) : 0;
}
function jugerSeries(series, protocole) {
  const T = protocole.tests, out = [], fin = R => R.instantane.lignees.map(l => ({ l, f: (l.fiches || [])[0] })).filter(x => x.f);
  // le bilan de la matière, à chaque cycle
  const ecarts = series.map(R => Math.max(0, ...R.historique.map(h => h.ecologie && h.ecologie.azote ? Math.abs(h.ecologie.azote.ecart_relatif || 0) : 0)));
  out.push({ id: 'matiere-bilan', nature: T['matiere-bilan'].nature, verdict: ecarts.every(e => e <= T['matiere-bilan'].seuils.ecart_max) ? '✓' : '✗', mesure: 'le pire écart d\'un cycle : ' + ecarts.map(e => e.toExponential(1)).join(' · ') });
  // les défenses des plantes, là où l'on broute
  const Sd = T['defenses-plantes'].seuils;
  const dp = series.map(R => { const Z = R.instantane.carte.zones.filter(z => z.defense != null); return { rho: spearman(Z.map(z => z.broutee), Z.map(z => z.defense)), max: Math.max(0, ...Z.map(z => z.defense)), broute: Math.max(0, ...Z.map(z => z.broutee)) }; });
  const okD = dp.filter(x => x.rho > Sd.rho_min && x.max >= Sd.defense_min).length;
  out.push({ id: 'defenses-plantes', nature: T['defenses-plantes'].nature, verdict: okD >= Sd.graines_min ? '✓' : okD >= 1 ? '≈' : '✗', mesure: dp.map(x => `ρ ${x.rho.toFixed(2)}, la défense la plus haute ${x.max.toFixed(3)}, la part broutée la plus haute ${x.broute.toFixed(4)}`).join(' · ') });
  // les tissus nouveaux qui servent
  const tissus = series.map(R => fin(R).flatMap(({ l, f }) => (f.structures || []).filter(s => s.tissu && s.tissu !== 'plasticite' && s.tissu !== 'reserve').map(s => ({ l, s }))));
  const sert = tissus.map(x => x.filter(y => y.s.sert)), nS = sert.filter(x => x.length).length, nT = tissus.filter(x => x.length).length;
  out.push({ id: 'organes-nouveaux', nature: T['organes-nouveaux'].nature, verdict: nS >= T['organes-nouveaux'].seuils.graines_min ? '✓' : nT ? '≈' : '✗',
    mesure: series.map((R, i) => `graine ${R.meta.graine} : ${tissus[i].length ? tissus[i].map(({ l, s }) => `${l.nom}, ${s.quoi}${s.sert ? ' (sert)' : ''}`).join(' ; ') : 'aucun'}`).join(' · ') });
  // l'aposématisme
  const Sa = T['aposematisme'].seuils, toutes = series.flatMap(R => fin(R).map(({ l, f }) => ({ nom: l.nom, g: R.meta.graine, t: f.anatomie.toxine || 0, c: f.anatomie.contraste ?? 1 })));
  const tox = toutes.filter(x => x.t >= Sa.toxine_min), non = toutes.filter(x => x.t < Sa.toxine_min), moy = v => v.length ? v.reduce((s, x) => s + x.c, 0) / v.length : null;
  out.push({ id: 'aposematisme', nature: T['aposematisme'].nature, verdict: !tox.length ? '✗' : moy(tox) > Sa.contraste_min && moy(tox) > (moy(non) ?? 0) ? '✓' : '≈',
    mesure: tox.length ? `${tox.length} lignées toxiques (${tox.map(x => `${x.nom}, graine ${x.g}, toxine ${x.t}, contraste ${x.c}`).join(' ; ')}), contraste moyen ${moy(tox).toFixed(2)} contre ${moy(non) != null ? moy(non).toFixed(2) : '—'}` : `aucune lignée toxique (la toxine la plus haute : ${Math.max(0, ...toutes.map(x => x.t))})` });
  // la plasticité qui sert
  const Sp = T['plasticite-sert'].seuils, plast = series.map(R => fin(R).filter(({ f }) => (f.anatomie.plasticite || 0) >= Sp.plasticite_min));
  const pServ = series.map(R => fin(R).filter(({ f }) => (f.structures || []).some(s => s.tissu === 'plasticite' && s.sert)));
  out.push({ id: 'plasticite-sert', nature: T['plasticite-sert'].nature, verdict: pServ.filter(x => x.length).length >= Sp.graines_min ? '✓' : plast.some(x => x.length) ? '≈' : '✗',
    mesure: series.map((R, i) => `graine ${R.meta.graine} : ${plast[i].length ? plast[i].map(({ l, f }) => `${l.nom} (${f.anatomie.plasticite}${pServ[i].some(x => x.l === l) ? ', sert' : ''})`).join(', ') : 'aucune'}`).join(' · ') });
  // le cerveau
  const Sc = T['cerveau-varie'].seuils, nn = series.map(R => fin(R).map(({ l, f }) => ({ nom: l.nom, n: f.anatomie.neurones ?? 10 })));
  const nC = nn.filter(x => x.some(y => Math.abs(y.n - 10) >= Sc.ecart_min)).length;
  out.push({ id: 'cerveau-varie', nature: T['cerveau-varie'].nature, verdict: nC >= Sc.graines_min ? '✓' : nC >= 1 ? '≈' : '✗', mesure: series.map((R, i) => `graine ${R.meta.graine} : ${nn[i].map(x => `${x.nom} ${x.n}`).join(', ')}`).join(' · ') });
  return out;
}
// les mesures des séries qui ne sont pas des critères : les maladies, les plantes, le sol, les tissus au fil du temps ; les extinctions
function mesuresSeries(series) {
  const L = [];
  for (const R of series) {
    const H = R.historique, pts = [0, 200, 500, 1000, 1500, H.length - 1].map(c => H[Math.min(c, H.length - 1)]).filter(h => h.ecologie);
    const ex = R.journal.filter(e => e.type === 'extinction'), sp = R.journal.filter(e => e.type === 'speciation'), st = R.journal.filter(e => e.type === 'structure');
    const fam = id => { const l = [...R.instantane.lignees, ...R.instantane.eteintes].find(x => x.id === id); return l ? l.famille : '?'; };
    L.push(`**Graine ${R.meta.graine}.** Au fil des cycles (${pts.map(h => h.c).join(', ')}) : les malades ${pts.map(h => (100 * h.ecologie.malades).toFixed(2) + ' %').join(' → ')} ; la défense des plantes ${pts.map(h => h.ecologie.defense).join(' → ')} ; la part de la pousse broutée ${pts.map(h => h.ecologie.broute).join(' → ')} ; ` +
      `la détoxication ${pts.map(h => h.ecologie.detox).join(' → ')} ; la toxine ${pts.map(h => h.biologie.toxine).join(' → ')} ; l'écart de couleur ${pts.map(h => h.biologie.contraste).join(' → ')} ; la panse ${pts.map(h => h.biologie.panse).join(' → ')} ; la réserve ${pts.map(h => h.biologie.reserve).join(' → ')} ; ` +
      `les neurones ${pts.map(h => h.biologie.neurones).join(' → ')} ; la plasticité ${pts.map(h => h.biologie.plasticite).join(' → ')}. ` +
      `Extinctions : ${ex.length ? ex.map(e => `${e.nom} (${fam(e.lignee)}, cycle ${e.cycle})`).join(', ') : 'aucune'}. Spéciations : ${sp.length ? sp.map(e => `${e.nom}, de ${e.nomParent} (cycle ${e.cycle}${e.sexuee ? ', sexuée' : ''}, distance ${e.distance})`).join(', ') : 'aucune'}. ` +
      `Structures et tissus nouveaux qui servent, au journal : ${st.length ? st.map(e => `${e.quoi} chez ${e.nom} (cycle ${e.cycle})`).join(' ; ') : 'aucun'}.`, '');
  }
  return L;
}

if (require.main === module) {
  const protocole = PR.charger(), L = [`Protocole version ${protocole.version} (\`${protocole.empreinte.slice(0, 12)}\`).`, ''];
  if (arg('--europe', null)) {
    const R = jugerMaladies(arg('--europe'), protocole), r2 = x => x.toFixed(2);
    L.push('| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |', ...R.J.map(j => `| ${j.verdict} | ${j.id} | ${j.nature} | ${j.mesure} |`), '');
    L.push(`Les tests de l'étalon, graine par graine (${R.toutes.length} graines : conception ${protocole.graines.conception.join(', ')}, validation ${protocole.graines.validation.join(', ')}) :`, '', ...R.lignes, '');
    L.push(`Les espèces que les maladies changent le plus (l'effectif au bout de cinq ans avec, rapporté à sans ; moyennes géométriques sur les graines de validation ; entre parenthèses, la fin sur le départ, avec et sans) :`, '');
    L.push('| espèce | avec / sans | avec : fin / départ | sans : fin / départ |', '| --- | --- | --- | --- |', ...R.fortes.map(x => `| ${x.id} | ${r2(x.r)} | ${r2(x.avec)} | ${r2(x.sans)} |`), '');
  }
  if (arg('--series', null)) {
    const fichiers = arg('--series').split(','), series = fichiers.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), J = jugerSeries(series, protocole);
    L.push(`Les séries : ${fichiers.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |', ...J.map(j => `| ${j.verdict} | ${j.id} | ${j.nature} | ${j.mesure} |`), '', ...mesuresSeries(series));
  }
  const t = L.join('\n') + '\n';
  if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), t);
  process.stdout.write(t);
}
module.exports = { jugerMaladies, jugerSeries, mesuresSeries, spearman };
