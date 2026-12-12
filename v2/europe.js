// Orvane V2, prototype — L'ÉTALON EUROPE (europe.js)
// L'Europe de la v1 (europe/europe.json : ses lieux, son climat, ses espèces et leur état de départ), sur le moteur des populations
// de la V2 (populations.js), sans cerveaux et sans joueurs. Il note le moteur sur ce que la réalité sait, avec les cibles, les
// tolérances et la nature des tests du protocole (protocole.json, repris de la v1) : il refuse de tourner si le protocole a changé
// sans nouvelle version.
//   node v2/europe.js [--ans 5] [--graine 1] [--sans-annees] [--sans-maladies] [--sortie r.json] [--notes r.md]
//   node v2/europe.js --experience isle-royale [--graine 1] [--sortie r.json] [--notes r.md]
// Un échec est un renseignement, pas une panne : il dit ce que le moteur ne sait pas encore faire, et où chercher.
'use strict';
const fs = require('fs'), path = require('path');
const P = require('./populations.js'), PR = require('./protocole.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const DONNEES = path.join(__dirname, 'europe', 'europe.json');
const r = (x, n = 3) => x == null || !Number.isFinite(x) ? null : +x.toFixed(n);
const median = v => { const s = v.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
const GRANDS = ['loup', 'ours-brun', 'lynx-boreal', 'lynx-pardelle', 'glouton'];

// une année : 52 pas ; ses mesures sont gardées
function annee(W) { W.mesures = P.nouvellesMesures(W); for (let k = 0; k < 52; k++) P.pas(W); return W.mesures; }
function shannonLieux(W) {
  let tot = 0, n = 0;
  for (const l of W.lieux) {
    const b = W.especes.map((e, s) => (W.A[s][l.i] * e.m + W.J[s][l.i] * e.mJ)), t = b.reduce((x, y) => x + y, 0);
    if (t <= 0) continue;
    tot += -b.reduce((h, x) => h + (x > 0 ? (x / t) * Math.log(x / t) : 0), 0); n++;
  }
  return n ? tot / n : 0;
}
// la pente de Damuth : le logarithme de la densité (par km² des lieux qu'elle occupe) contre celui de la masse, pour les mammifères
function damuth(W) {
  const pts = [];
  W.especes.forEach((e, s) => {
    if (e.g !== 'mammifere') return;
    let n = 0, aire = 0;
    for (const l of W.lieux) { const x = W.A[s][l.i] + W.J[s][l.i]; if (x >= 1) { n += x; aire += l.surface_km2; } }
    if (n >= 1 && aire > 0) pts.push([Math.log10(e.m), Math.log10(n / aire)]);
  });
  const mx = pts.reduce((t, p) => t + p[0], 0) / pts.length, my = pts.reduce((t, p) => t + p[1], 0) / pts.length;
  const b = pts.reduce((t, p) => t + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((t, p) => t + (p[0] - mx) ** 2, 0);
  return { pente: b, especes: pts.length };
}
// la loi des prédateurs (Carbone et Gittleman 2002) : les carnivores par 10 000 kg de leurs proies, là où ils vivent
function predateurs(W, seuils) {
  const out = [];
  W.especes.forEach((e, s) => {
    if (e.g !== 'mammifere' || e.regime !== 'carnivore' || e.m < 0.5) return;
    let n = 0, proies = 0;
    for (const l of W.lieux) {
      const x = W.A[s][l.i] + W.J[s][l.i]; if (x < 1e-6) continue;
      n += x;
      for (const q of W.possibles[l.i]) {
        const p = W.especes[q]; if (!p.vertebre || q === s) continue;
        proies += P.gamme(e, p.m) * W.A[q][l.i] * p.m + P.gamme(e, p.mJ) * W.J[q][l.i] * p.mJ;
      }
    }
    if (n <= 0 || proies <= 0) return;
    const obs = n / (proies / 10000), loi = seuils.a * e.m ** seuils.b;
    out.push({ espece: e.id, masse: r(e.m, 2), par_10000_kg: r(obs, 4), loi: r(loi, 4), rapport: r(obs / loi, 3), a_part: GRANDS.includes(e.id) });
  });
  return out;
}
const fenetreJours = (j, t) => { const ok = j != null && j >= t.seuils.de && j <= t.seuils.a, pres = j != null && j >= t.seuils.de - t.seuils.tolerance_jours && j <= t.seuils.a + t.seuils.tolerance_jours; return PR.verdict(ok, pres); };
const jourMedian = sem => { const t = sem.reduce((x, y) => x + y, 0); if (!t) return null; let c = 0; for (let w = 0; w < 52; w++) { c += sem[w]; if (c >= t / 2) return 7 * w + 4; } return null; };

function europe(protocole, opt) {
  const T = protocole.tests, donnees = JSON.parse(fs.readFileSync(DONNEES, 'utf8'));
  const t0 = Date.now(), W = P.creer(donnees, { graine: opt.graine, annees: opt.annees, maladies: opt.maladies, depart: 321 });   // le 17 novembre, comme la v1
  const sid = id => W.especes.findIndex(e => e.id === id);
  const h0 = shannonLieux(W), d0 = damuth(W), ans = [];
  for (let y = 0; y < opt.ans; y++) { const M = annee(W); ans.push({ effectif: Array.from(M.effectif, x => x / M.semaines), naissances: M.naissances, departs: M.departs, retours: M.retours, mange: M.mange, produit: M.produit }); if (opt.dire) process.stderr.write(`  an ${y + 1} (${Math.round((Date.now() - t0) / 1000)} s)\n`); }
  const der = ans[ans.length - 1], avant = ans[ans.length - 2], prem = ans[0], fin = P.effectifs(W), res = {};
  // la stabilité, et les espèces hors du facteur
  const rap = W.especes.map((e, s) => ({ id: e.id, rapport: der.effectif[s] / Math.max(avant.effectif[s], 1e-12), fin: fin[s] }));
  const eteintes = rap.filter(x => x.fin < 1).map(x => x.id), dedans = rap.filter(x => x.rapport <= T.stabilite.seuils.facteur && x.rapport >= 1 / T.stabilite.seuils.facteur);
  const part = dedans.length / rap.length;
  res.stabilite = { mesure: { part: r(part), eteintes }, verdict: eteintes.length ? '✗' : PR.verdict(part >= T.stabilite.seuils.part, part >= T.stabilite.seuils.part - T.stabilite.seuils.marge_limite) };
  const hors = rap.filter(x => !dedans.includes(x)).sort((x, y) => Math.abs(Math.log(y.rapport || 1e-12)) - Math.abs(Math.log(x.rapport || 1e-12)));
  res.hors = { mesure: { nombre: hors.length, especes: hors.slice(0, 15).map(x => `${x.id} ×${r(x.rapport, 2)}`) }, verdict: PR.verdict(hors.length === 0, hors.length <= T.hors.seuils.limite_max) };
  // les naissances du chevreuil et du cerf (le jour médian de la dernière année)
  for (const [k, id] of [['naissances-chevreuil', 'chevreuil'], ['naissances-cerf-elaphe', 'cerf-elaphe']]) { const j = jourMedian(der.naissances[sid(id)]); res[k] = { mesure: { jour: j }, verdict: fenetreJours(j, T[k]) }; }
  // les cigognes : le premier départ d'automne, le premier retour de printemps (de la dernière année)
  const ci = sid('cigogne-blanche'), dep = der.departs[ci].map(x => x[0]).filter(j => j >= 172), ret = der.retours[ci].map(x => x[0]);
  const jd = dep.length ? Math.min(...dep) : null, jr = ret.length ? Math.min(...ret) : null;
  res['cigogne-depart'] = { mesure: { jour: jd }, verdict: fenetreJours(jd, T['cigogne-depart']) };
  res['cigogne-retour'] = { mesure: { jour: jr }, verdict: fenetreJours(jr, T['cigogne-retour']) };
  // la loi des prédateurs
  const pr = predateurs(W, T.carnivores.seuils), notes = pr.filter(x => !x.a_part);
  const ecart = Math.exp(median(notes.map(x => Math.abs(Math.log(x.rapport)))) || 0);
  res.carnivores = { mesure: { ecart_median: r(ecart, 2), especes: pr }, verdict: PR.verdict(ecart <= T.carnivores.seuils.facteur, ecart <= T.carnivores.seuils.facteur_limite) };
  // les grands carnivores remontent
  const cr = GRANDS.map(id => { const s = sid(id); return { id, croissance_par_an: r((der.effectif[s] / Math.max(prem.effectif[s], 1e-12)) ** (1 / Math.max(1, opt.ans - 1)) - 1) }; });
  const ok = cr.filter(x => x.croissance_par_an >= T['grands-carnivores'].seuils.croissance_par_an).length;
  res['grands-carnivores'] = { mesure: { especes: cr }, verdict: PR.verdict(ok === cr.length, ok >= cr.length / 2) };
  // le rendement des vrais carnivores, à sang chaud et à sang froid (la chair qu'ils font naître, rapportée à ce qu'ils ont mangé)
  const rend = { chaud: [0, 0], froid: [0, 0] };
  W.especes.forEach((e, s) => { if (e.regime !== 'carnivore') return; const k = e.endo ? 'chaud' : 'froid'; rend[k][0] += der.produit[s]; rend[k][1] += der.mange[s]; });
  const rc = rend.chaud[0] / Math.max(rend.chaud[1], 1e-12), rf = rend.froid[0] / Math.max(rend.froid[1], 1e-12), sr = T.rendement.seuils;
  const dansR = (x, f) => x >= f.de && x <= f.a, presR = (x, f) => x >= f.de / 2 && x <= f.a * 2;
  res.rendement = { mesure: { chaud: r(rc, 4), froid: r(rf, 4) }, verdict: PR.verdict(dansR(rc, sr.chaud) && dansR(rf, sr.froid), presR(rc, sr.chaud) && presR(rf, sr.froid)) };
  // la diversité des lieux, Damuth
  const h1 = shannonLieux(W), dv = h1 / h0;
  res.diversite = { mesure: { rapport: r(dv), depart: r(h0), fin: r(h1) }, verdict: PR.verdict(dv >= T.diversite.seuils.min, dv >= 2 * T.diversite.seuils.min - 1) };
  const d1 = damuth(W), ed = Math.abs(d1.pente - T.damuth.seuils.pente);
  res.damuth = { mesure: { pente: r(d1.pente), depart: r(d0.pente), especes: d1.especes }, verdict: PR.verdict(ed <= T.damuth.seuils.tolerance, ed <= 2 * T.damuth.seuils.tolerance) };
  return { quoi: 'europe', graine: opt.graine, ans: opt.ans, annees_variables: opt.annees, protocole: { version: protocole.version, empreinte: protocole.empreinte }, duree_s: Math.round((Date.now() - t0) / 1000),
    tests: Object.fromEntries(Object.entries(res).map(([k, v]) => [k, { nature: T[k].nature, ...v }])), effectifs: W.especes.map((e, s) => ({ id: e.id, depart: r(ans[0].effectif[s], 1), fin: r(der.effectif[s], 1) })) };
}

// ISLE ROYALE : l'île, ses normales, l'orignal (l'élan), le loup, et le renard, le castor et le lièvre variable de l'Europe ; rien de
// calé sur l'île. Le castor, le lièvre et le renard d'abord seuls, jusqu'à leur équilibre ; puis l'hiver 1980 : 664 orignaux, 50 loups.
function isleRoyale(protocole, opt) {
  const T = protocole.tests, d = JSON.parse(fs.readFileSync(DONNEES, 'utf8')), ir = d.isle_royale, il = ir.ile;
  const lieu = { id: 'isle-royale', nom: 'Isle Royale', type: 'taiga', milieu: 'terrestre', cellule: 'ir', lat: il.lat, lon: il.lon, surface_km2: il.surface_km2, altitude_m: il.altitude_m,
    couvert: il.couvert, t: il.normales.t, p: il.normales.p, voisins: [] };
  const ids = ['elan', 'loup', 'renard-roux', 'castor', 'lievre-variable'];
  const especes = ids.map(id => ({ ...d.especes.find(e => e.id === id), cellules: null, habitats: ['taiga'] }));
  const t0 = Date.now(), W = P.creer({ lieux: [lieu], especes, vegetation: d.vegetation }, { graine: opt.graine, annees: opt.annees, maladies: opt.maladies, depart: 15 });
  const s = id => ids.indexOf(id);
  // la mise à l'équilibre du castor, du lièvre et du renard : dix ans sans orignal ni loup
  for (const id of ['elan', 'loup']) { W.A[s(id)][0] = 0; W.J[s(id)][0] = 0; }
  for (let y = 0; y < 10; y++) annee(W);
  const debut = ir.comptes[0];
  W.A[s('elan')][0] = debut.orignaux * 0.8; W.J[s('elan')][0] = debut.orignaux * 0.2; W.A[s('loup')][0] = debut.loups * 0.8; W.J[s('loup')][0] = debut.loups * 0.2;
  W.depart[s('elan')][0] = debut.orignaux * W.especes[s('elan')].m;   // le refuge des proies se mesure sur ce départ
  const an0 = debut.an, fin = 2018, comptes = [], tues = [], hiver = [];
  for (let an = an0; an <= fin; an++) {
    W.mesures = P.nouvellesMesures(W);
    let compte = null, kill0 = 0, kill1 = 0, loupsHiver = 0, semH = 0;
    for (let k = 0; k < 52; k++) {
      const j = W.jour;
      if (j >= 15 && j < 22) { kill0 = W.mesures.tues[s('elan')]; }
      P.pas(W);
      if (j >= 15 && j < 60) { loupsHiver += W.A[s('loup')][0] + W.J[s('loup')][0]; semH++; }
      if (j >= 53 && j < 60) { kill1 = W.mesures.tues[s('elan')]; compte = { orignaux: W.A[s('elan')][0] + W.J[s('elan')][0], loups: W.A[s('loup')][0] + W.J[s('loup')][0] }; }
    }
    comptes.push({ an, ...compte }); tues.push(W.mesures.tues[s('elan')]);
    if (an <= 2011 && semH) hiver.push((kill1 - kill0) / Math.max(1e-9, loupsHiver / semH) / ((60 - 15) / 30.4));   // par loup et par mois, du 15 janvier au 1er mars
  }
  const vrais = ir.comptes.filter(c => c.an >= an0 && c.an <= fin), moy = (v, k) => v.reduce((t, x) => t + x[k], 0) / v.length;
  const mo = moy(comptes, 'orignaux'), ml = moy(comptes, 'loups'), vo = moy(vrais, 'orignaux'), vl = moy(vrais, 'loups');
  const facteur = (x, y) => Math.max(x / y, y / x);
  const sd = Math.sqrt(comptes.reduce((t, c) => t + (c.orignaux - mo) ** 2, 0) / comptes.length), cv = sd / mo;
  const pred = tues.map((t, i) => t / Math.max(1e-9, comptes[i].orignaux)), mp = pred.reduce((x, y) => x + y, 0) / pred.length, kill = hiver.reduce((x, y) => x + y, 0) / hiver.length;
  const res = {
    'ir-orignaux': { mesure: { moyenne: r(mo, 0), vraie: r(vo, 0), facteur: r(facteur(mo, vo), 2) }, verdict: PR.verdict(facteur(mo, vo) <= T['ir-orignaux'].seuils.facteur, facteur(mo, vo) <= T['ir-orignaux'].seuils.facteur_limite) },
    'ir-loups': { mesure: { moyenne: r(ml, 1), vraie: r(vl, 1), facteur: r(facteur(ml, vl), 2) }, verdict: PR.verdict(facteur(ml, vl) <= T['ir-loups'].seuils.facteur, facteur(ml, vl) <= T['ir-loups'].seuils.facteur_limite) },
    'ir-predation': { mesure: { part_par_an: r(mp, 3) }, verdict: PR.verdict(mp >= T['ir-predation'].seuils.de && mp <= T['ir-predation'].seuils.a, mp >= T['ir-predation'].seuils.de / 2 && mp <= T['ir-predation'].seuils.a * 2) },
    'ir-kill': { mesure: { par_loup_et_par_mois: r(kill, 3), cible: T['ir-kill'].seuils.cible }, verdict: PR.verdict(facteur(Math.max(kill, 1e-9), T['ir-kill'].seuils.cible) <= T['ir-kill'].seuils.facteur, facteur(Math.max(kill, 1e-9), T['ir-kill'].seuils.cible) <= T['ir-kill'].seuils.facteur_limite) },
    'ir-fluctuations': { mesure: { cv: r(cv, 3), vrai: 0.44 }, verdict: PR.verdict(cv >= T['ir-fluctuations'].seuils.part * 0.44, cv >= T['ir-fluctuations'].seuils.part_limite * 0.44) }
  };
  return { quoi: 'isle-royale', graine: opt.graine, annees_variables: opt.annees, protocole: { version: protocole.version, empreinte: protocole.empreinte }, duree_s: Math.round((Date.now() - t0) / 1000),
    tests: Object.fromEntries(Object.entries(res).map(([k, v]) => [k, { nature: T[k].nature, ...v }])), comptes: comptes.map(c => ({ an: c.an, orignaux: r(c.orignaux, 0), loups: r(c.loups, 1) })) };
}

function notes(R) {
  const L = [`# L'étalon ${R.quoi === 'europe' ? 'Europe' : 'Isle Royale'} sur le moteur des populations de la V2`, '',
    `Graine ${R.graine}${R.ans ? `, ${R.ans} ans` : ''}, années ${R.annees_variables ? 'qui varient' : 'toutes pareilles'} ; protocole version ${R.protocole.version} (\`${R.protocole.empreinte.slice(0, 12)}\`) ; ${R.duree_s} s.`, '',
    '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  for (const [k, t] of Object.entries(R.tests)) {
    const m = { ...t.mesure }; delete m.especes;
    L.push(`| ${t.verdict} | ${k} | ${t.nature} | ${Object.entries(m).map(([x, v]) => `${x} ${Array.isArray(v) ? (v.length ? v.join(', ') : 'aucune') : v}`).join(' ; ')} |`);
  }
  const ok = Object.values(R.tests).filter(t => t.verdict === '✓').length;
  L.push('', `${ok} sur ${Object.keys(R.tests).length} dans la tolérance. Un échec est un renseignement, pas une panne.`);
  return L.join('\n') + '\n';
}

if (require.main === module) {
  const protocole = PR.charger(), opt = { graine: +arg('--graine', 1), ans: +arg('--ans', 5), annees: !a.includes('--sans-annees'), maladies: !a.includes('--sans-maladies'), dire: true };
  const R = arg('--experience', null) === 'isle-royale' ? isleRoyale(protocole, opt) : europe(protocole, opt);
  if (arg('--sortie', null)) fs.writeFileSync(arg('--sortie'), JSON.stringify(R));
  const t = notes(R); if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), t);
  process.stdout.write(t);
}

module.exports = { europe, isleRoyale, notes };
