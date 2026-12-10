// Orvane V2, prototype — LE JUGE DU LOT P (lotp.js) : un chasseur tire peu des plantes
// Les critères du lot P sont écrits dans protocole.json (version 15) avant que tournent les séries qu'ils jugent. Ce script les applique
// aux trois séries du monde du lot P (lancer.js --lot-p : le monde du lot N, né sous la règle des chasseurs), d'après leurs rapports
// (l'historique, l'instantané, le suivi des troupeaux), leurs états gardés au cycle 2 000, le coût mesuré seul (couti.js --troupeaux),
// et les deux guides pour le monde en ligne : la suite de P0 sur la graine 3 (la règle mise au cycle 2 000, du cycle 2 200 au cycle
// 3 000) et la règle douce sur le même monde (du cycle 2 000 au cycle 2 600). Les séries du lot N, nées sans la règle (le même code,
// au bit près, sans la clé), sont la référence : --temoins.
//   node v2/lotp.js --series s1.json,… --etats e1.v2,… [--couts c1.json,…] [--en-ligne suite.json] [--douce douce.json]
//                   [--temoins n1.json,…] [--notes x.md]
'use strict';
const fs = require('fs'), path = require('path');
const Rp = require('./reprise.js'), Pa = require('./parite.js'), Ct = require('./contrat.js'), Lj = require('./lotj.js'), Ln = require('./lotn.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const f2 = x => x == null ? '—' : (Math.round(x * 100) / 100).toString().replace('.', ',');
const ent = x => x == null ? '—' : Math.round(x).toLocaleString('fr-FR').replace(/ | /g, ' ');
const trois = (n, total = 3) => n === total ? '✓' : n === total - 1 ? '≈' : '✗';
const net = r => !!(r && r.ecart != null && r.erreur != null && r.ecart > 2 * r.erreur);
const somme = t => (t || []).reduce((x, y) => x + y, 0);

// les nuits solides : dans chaque habitat de terre, le chasseur (régime carnivore de sa fiche, au moins masse_min kg) le plus nombreux
function solides(R, s) {
  const I = Ct.migrer(R.instantane), Z = I.carte.zones, hab = [...new Set(Z.map(z => z.habitat))].sort(), parH = {};
  let n = 0;
  const lignees = new Set();
  for (const h of hab) {
    let best = null;
    for (const l of I.lignees) {
      const f = (l.fiches || [])[0];
      if (!f || ((f.regime || {}).proies || 0) < 0.5 || (f.anatomie || {}).masse_kg < s.masse_min) continue;
      const k = Z.filter(z => z.habitat === h).reduce((t, z) => t + ((l.zones || [])[z.id] || 0), 0);
      if (k >= 1 && (!best || k > best.n)) best = { nom: l.nom, id: l.id, n: k };
    }
    parH[h] = best;
    if (best && best.n >= s.betes_min) { n++; lignees.add(best.id); }
  }
  return { habitats: hab.length, n, lignees: lignees.size, noms: [...new Set(Object.values(parH).filter(b => b && b.n >= s.betes_min).map(b => b.nom))], parH };
}
// la biomasse qui vit de proies (l'historique : regimes.proies) à un cycle, ou en moyenne sur une fenêtre
const proiesA = (R, c) => { const h = R.historique.find(x => x.c === c); return h && h.regimes ? h.regimes.proies : null; };
const proiesMoy = (R, c0, c1) => { const h = R.historique.filter(x => x.c >= c0 && x.c < c1 && x.regimes); return h.length ? h.reduce((t, x) => t + x.regimes.proies, 0) / h.length : null; };
const fin = R => R.historique[R.historique.length - 1];

function juger(fichiers, etats, couts) {
  const p = require('./protocole.js').charger(), S = fichiers.map(lire), Me = etats.map(f => Ln.lignees(Rp.reprendre(fs.readFileSync(f, 'utf8'))));
  const L = [`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`), séries : ${fichiers.map(f => path.basename(f)).join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  const ligne = (v, id, txt) => L.push(`| ${v} | ${id} | ${p.tests[id].nature} | ${txt} |`);
  const g = k => S[k].meta.graine;
  { const s = p.tests['chasseurs-p'].seuils, par = Me.map((m, k) => ({ g: g(k), n: m.n, part: m.part, ok: m.n >= s.lignees_min && m.part >= s.part_min && m.part <= s.part_max }));
    ligne(trois(par.filter(x => x.ok).length), 'chasseurs-p', par.map(x => `graine ${x.g} : ${x.n} lignées de chasseurs, ${f2(100 * x.part)} % de la biomasse des autres`).join(' · ') + ` (il en fallait ${s.lignees_min}, dans une fourchette de ${f2(100 * s.part_min)} à ${f2(100 * s.part_max)} %)`); }
  { const s = p.tests['chair-p'].seuils, par = S.map((R, k) => ({ g: g(k), n: Ln.chair(R, s) }));
    ligne(trois(par.filter(x => x.n >= s.lignees_min).length), 'chair-p', par.map(x => `graine ${x.g} : ${x.n} lignée${x.n > 1 ? 's' : ''} de terre qui vi${x.n > 1 ? 'vent' : 't'} de chair`).join(' · ') + ` (il en fallait ${s.lignees_min}, de ${s.betes_min} bêtes au moins)`); }
  { const s = p.tests['nuits-p'].seuils, par = fichiers.map((f, k) => { const m = Pa.lireV2(f); return { g: g(k), j: m.lisiere.jouables, n: m.lisiere.lieux }; });
    ligne(trois(par.filter(x => x.j / Math.max(1, x.n) >= s.part_min).length), 'nuits-p', par.map(x => `graine ${x.g} : ${x.j} habitat${x.j > 1 ? 's' : ''} de terre jouable${x.j > 1 ? 's' : ''} sur ${x.n}`).join(' · ') + ` (il en fallait ${f2(100 * s.part_min)} %)`); }
  { const s = p.tests['nuits-solides-p'].seuils, par = S.map((R, k) => ({ g: g(k), ...solides(R, s) }));
    const ok = x => x.n / Math.max(1, x.habitats) >= s.part_min && x.lignees >= s.lignees_min;
    ligne(trois(par.filter(ok).length), 'nuits-solides-p', par.map(x => `graine ${x.g} : un chasseur d'au moins ${s.betes_min} bêtes dans ${x.n} habitats sur ${x.habitats}, ${x.lignees} lignée${x.lignees > 1 ? 's' : ''} (${x.noms.join(', ') || 'aucune'})`).join(' · ') + ` (il fallait ${f2(100 * s.part_min)} % et ${s.lignees_min} lignées)`); }
  { const s = p.tests['tenue-p'].seuils, par = S.map((R, k) => { const m = proiesMoy(R, s.depuis, 2000), x = proiesA(R, 2000); return { g: g(k), m, x, r: m ? x / m : null }; });
    ligne(trois(par.filter(x => x.r != null && x.r >= s.part_min).length), 'tenue-p', par.map(x => `graine ${x.g} : ${ent(x.x / 1000)} t au cycle 2 000, ${f2(x.r)} fois la moyenne des cycles ${ent(s.depuis)} à 1 999`).join(' · ') + ` (il fallait ${f2(s.part_min)})`); }
  { const s = p.tests['fondateurs-p'].seuils, par = Me.map((m, k) => ({ g: g(k), n: m.fondateurs }));
    ligne(trois(par.filter(x => x.n >= s.fondateurs_min).length), 'fondateurs-p', par.map(x => `graine ${x.g} : ${x.n} fondatrices de la v1 avec une descendance`).join(' · ') + ` (il en fallait ${s.fondateurs_min})`); }
  { const s = p.tests['monde-p'].seuils, par = S.map((R, k) => { const h = fin(R); return { g: g(k), n: h.lignees, H: h.shannon }; });
    const v = par.every(x => x.n >= s.lignees_min && x.H >= s.shannon_min) ? '✓' : par.every(x => x.n >= s.lignees_presque && x.H >= s.shannon_presque) ? '≈' : '✗';
    ligne(v, 'monde-p', par.map(x => `graine ${x.g} : ${x.n} lignées, Shannon ${f2(x.H)}`).join(' · ')); }
  // la mémoire du lot N, sous la règle
  const JE = R => (R.memoire && R.memoire.joueur_ecrit) || {};
  const dec = t => t && t.replication && t.replication.decouvert;
  { const s = p.tests['peur-p'].seuils, par = S.map(R => { const m = Lj.mesure(R, JE(R).proie, s.cycle), t = m && m.t; return { g: R.meta.graine, t, ok: net(dec(t)) }; });
    ligne(trois(par.filter(x => x.ok).length), 'peur-p', par.map(x => x.t && dec(x.t) ? `graine ${x.g} : méfiance ${f2(x.t.mefiance)}, à découvert près du joueur ${f2(dec(x.t).troupeau)} contre ${f2(dec(x.t).temoin)} (écart ${f2(dec(x.t).ecart)} ± ${f2(dec(x.t).erreur)})` : `graine ${x.g} : pas de proie mesurée`).join(' · ')); }
  { const s = p.tests['tradition-p'].seuils, par = S.map(R => { const m = Lj.mesure(R, JE(R).proie, s.cycle), t = m && m.t; return { g: R.meta.graine, t, ok: !!(t && t.jeune && net(t.jeune)) }; });
    ligne(trois(par.filter(x => x.ok).length), 'tradition-p', par.map(x => x.t && x.t.jeune ? `graine ${x.g} : méfiance des jeunes ${f2(x.t.jeune.mefiance)} (écart ${f2(x.t.jeune.ecart)} ± ${f2(x.t.jeune.erreur)})` : `graine ${x.g} : —`).join(' · ')); }
  { const s = p.tests['oubli-p'].seuils;
    const par = S.map(R => { const c = JE(R).proie, a0 = Lj.mesure(R, c, s.depuis), a1 = Lj.mesure(R, c, s.cycle), dv = Lj.demiVie(R, c, s.depuis);
      const r0 = dec(a0 && a0.t), r1 = dec(a1 && a1.t), juge = net(r0);
      const retombe = juge && (!r1 || (a1 && a1.c > s.cycle + 50) || Math.abs(r1.ecart) <= Math.abs(r0.ecart) / 2);
      const demi = dv && dv.demi != null && dv.demi <= s.demi_vie_max;
      return { g: R.meta.graine, juge, ok: juge && retombe && demi, e0: r0 ? r0.ecart : null, e1: r1 ? r1.ecart : null, dv }; });
    const n = par.filter(x => x.juge).length, k = par.filter(x => x.ok).length;
    ligne(n >= 2 && k === n ? '✓' : n >= 2 && k === n - 1 ? '≈' : '✗', 'oubli-p', par.map(x => `graine ${x.g} : ${x.juge ? '' : '(rien à oublier) '}écart ${f2(x.e0)} au cycle ${s.depuis}, ${x.e1 == null ? 'fondu' : f2(x.e1)} au cycle ${ent(s.cycle)} ; demi-vie ${x.dv && x.dv.demi != null ? x.dv.demi + ' cycles' : '—'}`).join(' · ') + ` (il fallait moins de ${s.demi_vie_max})`); }
  { const par = S.map(R => { const J = JE(R), cibles = new Set(['proie', 'nourrie', 'chasseur'].map(r => J[r]).concat((J.remplaces || []).map(x => ({ lignee: x.lignee, zone: x.zone }))).filter(Boolean).map(c => c.lignee + ':' + c.zone));
      const vus = new Set(((R.memoire && R.memoire.suivi) || []).map(s => s.k)), hors = [...vus].filter(k => !cibles.has(k));
      return { g: R.meta.graine, n: vus.size, hors }; });
    ligne(trois(par.filter(x => !x.hors.length).length), 'lieu-p', par.map(x => `graine ${x.g} : ${x.n} troupeaux suivis, ${x.hors.length ? 'hors du joueur écrit : ' + x.hors.join(', ') : 'tous du joueur écrit'}`).join(' · ')); }
  { const s = p.tests['cout-p'].seuils;
    if (couts && couts.length) { const par = couts.map(lire).map(c => ({ g: c.graine, s: c.s_par_cycle, mo: c.memoire_max_mo, t: c.troupeaux }));
      ligne(par.every(x => x.s < s.s_max && x.mo < s.memoire_max_mo) ? '✓' : '✗', 'cout-p', par.map(x => `graine ${x.g} : ${f2(x.s)} s par cycle avec ${x.t} troupeaux, ${ent(x.mo)} Mo au plus haut`).join(' · ') + ` (il fallait moins de ${s.s_max} s et de ${ent(s.memoire_max_mo)} Mo)`); }
    else ligne('—', 'cout-p', 'pas encore mesuré (couti.js --troupeaux)'); }
  return L.join('\n');
}

// LES GUIDES POUR LE MONDE EN LIGNE : la suite de P0 (la règle mise au cycle 2 000 de la graine 3), et la règle douce
function guides(suite, douce) {
  const p = require('./protocole.js').charger(), L = ['| | guide | ce qu\'il a donné |', '| --- | --- | --- |'];
  for (const [id, f] of [['en-ligne-p', suite], ['douce-p', douce]]) {
    const s = p.tests[id].seuils;
    if (!f || !fs.existsSync(f)) { L.push(`| — | ${id} | pas encore fini |`); continue; }
    const R = lire(f), h = fin(R), P = Pa.lireV2(f), x0 = proiesA(R, s.debut), x1 = proiesA(R, Math.min(s.fin, h.c)), r = x0 && x1 != null ? x1 / x0 : null, ch = Ln.chair(R, { proies_min: 0.5, betes_min: 100 });
    const so = solides(R, { betes_min: 100, masse_min: 1 }), part = P.lisiere.jouables / Math.max(1, P.lisiere.lieux);
    const v = h.c < s.fin ? '…' : part >= s.part_min && r != null && r >= s.tenue_min ? '✓' : '✗';
    L.push(`| ${v} | ${id} | au cycle ${ent(h.c)} : ${P.lisiere.jouables} habitats jouables sur ${P.lisiere.lieux} ; la biomasse qui vit de proies, ${f2(r)} fois celle du cycle ${ent(s.debut)} ; ${ch} lignée${ch > 1 ? 's' : ''} de terre qui vi${ch > 1 ? 'vent' : 't'} de chair (100 bêtes au moins) ; un chasseur d'au moins 100 bêtes dans ${so.n} habitats sur ${so.habitats} (${so.noms.join(', ') || 'aucun'}) ; ${h.lignees} lignées, Shannon ${f2(h.shannon)} |`);
  }
  return L.join('\n');
}

// LA RÉFÉRENCE : les séries du lot P et celles du lot N (sans la règle), au cycle 2 000
function comparer(series, temoins) {
  const L = ['| graine | | lignées · Shannon | lignées de terre qui vivent de chair | habitats jouables | un chasseur de 100 bêtes au moins (habitats, lignées) | biomasse qui vit de proies |', '| --- | --- | --- | --- | --- | --- | --- |'];
  const une = (nom, f) => { const R = lire(f), h = fin(R), P = Pa.lireV2(f), so = solides(R, { betes_min: 100, masse_min: 1 });
    L.push(`| ${R.meta.graine} | ${nom} | ${h.lignees} · ${f2(h.shannon)} | ${Ln.chair(R, { proies_min: 0.5, betes_min: 100 })} | ${P.lisiere.jouables} sur ${P.lisiere.lieux} | ${so.n} sur ${so.habitats}, ${so.lignees} | ${ent(h.regimes.proies / 1000)} t |`); };
  series.forEach((f, k) => { une('avec la règle (le lot P)', f); if (temoins && temoins[k]) une('sans (le lot N)', temoins[k]); });
  return L.join('\n');
}

if (require.main === module) {
  const out = [], liste = k => arg(k) ? arg(k).split(',') : null;
  if (arg('--series')) out.push(juger(liste('--series'), liste('--etats') || [], liste('--couts')));
  if (arg('--en-ligne') || arg('--douce')) out.push(guides(arg('--en-ligne'), arg('--douce')));
  if (arg('--series') && arg('--temoins')) out.push(comparer(liste('--series'), liste('--temoins')));
  const txt = out.join('\n\n');
  console.log(txt);
  if (arg('--notes')) fs.writeFileSync(arg('--notes'), `# Le lot P, jugé\n\n${txt}\n`);
}
module.exports = { juger, guides, comparer, solides };
