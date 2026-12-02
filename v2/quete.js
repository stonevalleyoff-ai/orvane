// Orvane V2, prototype — LA QUÊTE PARTAGÉE (quete.js) : le correctif d'après le lot D, et ses critères (protocole, version 7)
// L'arène ne mesure qu'un taux pour les plantes ; jusqu'au lot D, le moteur donnait toute la quête à chaque mets végétal (feuilles,
// graines, fruits), si bien qu'un mangeur de plantes avait trois fois sa quête. La quête est maintenant un temps qu'ils se partagent.
//   node v2/quete.js --calibrer [--sortie f.json]     la règle scellée du choix de la quête (graines 4, 5 et 6 ; pas 1, 2, 3)
//   node v2/quete.js --une Q G [--cycles 300]         une quête, une graine : les familles d'ancêtres vivantes (ce que --calibrer lance)
//   node v2/quete.js --jumelles [--quete Q]           deux jumelles, l'une trois fois meilleure dans l'arène : la quête partagée, puis par mets
//   node v2/quete.js --juger --series a,b,c --ablations dossier [--jumelles f.json] [--notes f.md]   les critères
'use strict';
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const FAMILLES = ['rampeur', 'brouteur', 'chasseur'];

// une quête, une graine : le monde complet, avec la quête partagée ; les familles d'ancêtres qui ont encore une lignée vivante
function une(Q, g, cycles) {
  const W = require('./monde.js'), E = require('./ecologie.js');
  E.REGLES.quete_jour = Q; E.REGLES.quete_mets = 'partagee';
  const M = W.creerMonde({ graine: g, mode: 'complet' });
  for (let i = 0; i < cycles; i++) W.cycle(M);
  const racine = l => { let x = l; while (x && x.parent) x = M.lignees.find(y => y.id === x.parent); return x ? x.ancetre : null; };
  const vivantes = new Set(M.lignees.filter(l => !l.eteinte && M.variantes.some(v => !v.morte && v.lignee === l.id)).map(racine));
  const h = M.historique[M.historique.length - 1];
  return { quete: Q, graine: g, cycles, familles: FAMILLES.filter(f => vivantes.has(f)), toutes: FAMILLES.every(f => vivantes.has(f)), biomasse_t: Math.round(h.biomasse / 1000), rassasie: h.ecologie.rassasie };
}

// la règle (protocole 7, « quete-calage ») : 150 s si les trois familles vivent au cycle 300 sur les graines 4, 5 et 6 ; sinon la plus
// petite valeur de 200, 300, 450 s qui le fait. Les graines s'éprouvent ensemble, une valeur après l'autre.
async function calibrer(sortie) {
  const p = require('./protocole.js').charger(), t = p.tests['quete-calage'];
  if (!t) throw new Error('le protocole n\'a pas de règle « quete-calage » : la sceller avant de calibrer');
  const { grille, graines, cycles } = t.seuils, essais = [];
  let retenue = null;
  for (const Q of grille) {
    const r = await Promise.all(graines.map(g => new Promise((ok, ko) => execFile(process.execPath, [__filename, '--une', String(Q), String(g), '--cycles', String(cycles)], { maxBuffer: 1 << 24 },
      (e, out) => e ? ko(e) : ok(JSON.parse(out.trim().split('\n').pop()))))));
    essais.push(...r); for (const x of r) console.error(`quête ${Q} s, graine ${x.graine} : ${x.familles.join(', ') || 'aucune famille'} au cycle ${cycles} (${x.biomasse_t} t, rassasiées à ${x.rassasie})`);
    if (r.every(x => x.toutes)) { retenue = Q; break; }
  }
  const res = { regle: t.note, protocole: p.version, retenue, monde_maigre: retenue ? retenue / 2 : null, essais };
  if (sortie) fs.writeFileSync(sortie, JSON.stringify(res, null, 1) + '\n');
  console.log(`quête retenue : ${retenue ?? 'aucune valeur de la grille'} s${retenue ? ` ; le monde maigre : ${retenue / 2} s` : ''}`);
  return res;
}

// deux jumelles au même corps et au même endroit, l'une prend dans l'arène trois fois moins que l'autre ; une année d'écologie seule
// (la carte et la dynamique, mois par mois, comme l'étalon des jumelles) ; ce que vaut, à la fin, la meilleure sur la moins bonne
function jumelles(Q, mode) {
  const W = require('./monde.js'), E = require('./ecologie.js'), P = require('./physique.js');
  const avant = { ...E.REGLES }; E.REGLES.quete_jour = Q; E.REGLES.quete_mets = mode;
  try {
    const Mx = W.creerMonde({ graine: 5 }); W.cycle(Mx);
    const v0 = Mx.variantes.find(v => !v.morte && v.lignee === 2), z = v0.N.indexOf(Math.max(...v0.N));
    const jumelle = (f, id) => {
      const evals = Object.fromEntries(Object.entries(v0.evals).map(([h, e]) => [h, { ...e, taux: { ...e.taux, jour: Object.fromEntries(Object.entries(e.taux.jour).map(([k, x]) => [k, x * f])), nuit: Object.fromEntries(Object.entries(e.taux.nuit).map(([k, x]) => [k, x * f])) } }]));
      const v = { ...v0, id, ne: Mx.cycle, evals, N: v0.N.map((n, i) => i === z ? 1000 : 0), pop: null, _espece: null, _sig: null };
      Mx.variantes.push(v); return v;
    };
    const bonne = jumelle(1, 90001), mauvaise = jumelle(0.3, 90002);
    for (let k = 0; k < 12; k++) { P.pasCarte(Mx.carte, Mx.L, Mx.vivant); Mx.vivant = E.dynamique(Mx, []).vivant; }
    const b = E.total(bonne), m = E.total(mauvaise);
    return { quete: Q, mode, bonne: Math.round(b), mauvaise: Math.round(m), rapport: m > 0 ? Math.round(b / m * 1000) / 1000 : (b > 0 ? Infinity : null) };
  } finally { Object.assign(E.REGLES, avant); }
}

// LE JUGE : les critères de la version 7, sur les séries (le monde à quête partagée) et les ablations (par mets, le monde maigre)
const POINTS = [200, 400, 600, 800, 1000];
const moyenne = v => v.reduce((s, x) => s + x, 0) / v.length;
const rassasieSerie = R => moyenne(POINTS.map(c => R.historique.find(h => h.c === c).ecologie.rassasie));
const rassasieAbl = r => moyenne(POINTS.map(c => r.points.find(p => p.c === c).ecologie.rassasie));
const compte = (n, tous) => n === tous ? '✓' : n === tous - 1 ? '≈' : '✗';
function juger(series, dossier, fJumelles) {
  const p = require('./protocole.js').charger(), L = [];
  const S = series.map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  const abl = (c, g) => { const f = path.join(dossier, `${c}-${g}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
  L.push(`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`). La part de leur demande que les bêtes reçoivent : la moyenne des cycles ${POINTS.join(', ')}.`, '',
    '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |');
  // quete-mord : la quête partagée nourrit moins que la quête par mets
  {
    const d = S.map(R => { const g = R.meta.graine, x = abl('quete_par_mets', g); return x ? { g, part: rassasieSerie(R), mets: rassasieAbl(x) } : null; }).filter(Boolean);
    const n = d.filter(x => x.part < x.mets).length;
    L.push(`| ${d.length === 3 ? compte(n, 3) : '?'} | quete-mord | ${p.tests['quete-mord'].nature} | ${d.map(x => `graine ${x.g} : ${x.part.toFixed(4)} partagée, ${x.mets.toFixed(4)} par mets`).join(' · ')} |`);
  }
  // maigre-mord : le monde maigre nourrit moins que la référence
  {
    const d = S.map(R => { const g = R.meta.graine, x = abl('monde_maigre', g); return x ? { g, ref: rassasieSerie(R), maigre: rassasieAbl(x) } : null; }).filter(Boolean);
    const n = d.filter(x => x.maigre < x.ref).length;
    L.push(`| ${d.length === 3 ? compte(n, 3) : '?'} | maigre-mord | ${p.tests['maigre-mord'].nature} | ${d.map(x => `graine ${x.g} : ${x.maigre.toFixed(4)} maigre, ${x.ref.toFixed(4)} référence`).join(' · ')} |`);
  }
  // jumelles-quete : avec la quête retenue et partagée, la jumelle meilleure l'emporte (plus de 1,2 fois), et plus que par mets
  if (fJumelles) {
    const J = JSON.parse(fs.readFileSync(fJumelles, 'utf8')), sp = J.find(x => x.mode === 'partagee'), sm = J.find(x => x.mode === 'par_mets'), s = p.tests['jumelles-quete'].seuils;
    const v = sp.rapport > s.rapport_min && sp.rapport > sm.rapport ? '✓' : sp.rapport > sm.rapport ? '≈' : '✗';
    L.push(`| ${v} | jumelles-quete | ${p.tests['jumelles-quete'].nature} | à ${sp.quete} s, partagée : ${sp.bonne} contre ${sp.mauvaise} (${sp.rapport}) ; par mets : ${sm.bonne} contre ${sm.mauvaise} (${sm.rapport}) |`);
  }
  // maigre-ecart : le monde maigre s'écarte plus de ses ancêtres que la référence, au cycle 1 000
  {
    const d = S.map(R => { const g = R.meta.graine, x = abl('monde_maigre', g); if (!x) return null; const ref = R.historique.find(h => h.c === 1000).biologie.ecart, m = x.points.find(q => q.c === 1000).biologie.ecart; return { g, ref, m }; }).filter(Boolean);
    const n = d.filter(x => x.m > x.ref).length, s = p.tests['maigre-ecart'].seuils;
    L.push(`| ${d.length === 3 ? (n >= s.graines_min ? '✓' : n === s.graines_min - 1 ? '≈' : '✗') : '?'} | maigre-ecart | ${p.tests['maigre-ecart'].nature} | ${d.map(x => `graine ${x.g} : ${x.m} maigre, ${x.ref} référence`).join(' · ')} |`);
  }
  return L.join('\n');
}

if (require.main === module) (async () => {
  if (a.includes('--une')) { const i = a.indexOf('--une'); console.log(JSON.stringify(une(+a[i + 1], +a[i + 2], +arg('--cycles', 300)))); }
  else if (a.includes('--calibrer')) await calibrer(arg('--sortie', null));
  else if (a.includes('--juger')) {
    const t = juger(arg('--series').split(','), arg('--ablations'), arg('--jumelles', null));
    if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), t + '\n'); console.log(t);
  } else if (a.includes('--jumelles')) {
    const Q = +arg('--quete', require('./ecologie.js').REGLES.quete_jour), r = [jumelles(Q, 'partagee'), jumelles(Q, 'par_mets')];
    if (arg('--sortie', null)) fs.writeFileSync(arg('--sortie'), JSON.stringify(r, null, 1) + '\n');
    for (const x of r) console.log(`quête ${x.quete} s, ${x.mode} : la meilleure ${x.bonne}, l'autre ${x.mauvaise} (rapport ${x.rapport})`);
  } else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 7).join('\n'));
})().catch(e => { console.error(e); process.exit(1); });

module.exports = { une, jumelles, juger };
