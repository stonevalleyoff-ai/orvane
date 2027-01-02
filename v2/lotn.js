// Orvane V2, prototype — LE JUGE DU LOT N (lotn.js) : les chasseurs et la mémoire, repris
// Les critères du lot N sont écrits dans protocole.json (version 14) avant que tournent les séries qu'ils jugent. Ce script les applique
// aux trois séries du monde du lot N (W.LOT_N), d'après leurs rapports (lancer.js : l'historique, l'instantané, le suivi des troupeaux et
// leurs dispositions mesurées), leurs états gardés au cycle 2 000 (les lignées et leurs fondatrices), le coût mesuré seul (couti.js
// --troupeaux) et la chasse au feu de Lisière (lisierej.js).
//   node v2/lotn.js --series s1.json,… --etats e1.v2,… [--couts c1.json,…] [--lisiere l1.json] [--ablations dossier] [--notes x.md]
'use strict';
const fs = require('fs'), path = require('path');
const Rp = require('./reprise.js'), Li = require('./loti.js'), Pa = require('./parite.js'), Ct = require('./contrat.js'), Lj = require('./lotj.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const f2 = x => x == null ? '—' : (Math.round(x * 100) / 100).toString();
const trois = (n, total = 3) => n === total ? '✓' : n === total - 1 ? '≈' : '✗';
const net = r => !!(r && r.ecart != null && r.erreur != null && r.ecart > 2 * r.erreur);

// les chasseurs d'un monde gardé : les lignées sous un tiers végétal, leur biomasse en part de celle des autres ; les fondatrices de la v1
function lignees(M) {
  const L = Li.lignees(M), ch = L.filter(x => x.regime === 'chasseur'), bio = x => x.reduce((s, y) => s + y.bio, 0);
  return { n: ch.length, part: bio(ch) / Math.max(1e-9, bio(L) - bio(ch)), fondateurs: new Set(L.filter(x => x.v1 != null).map(x => x.fondatrice)).size };
}
// les lignées de terre qui vivent de chair, d'après leur fiche (ce qu'elles ont mangé)
function chair(R, s) {
  const I = Ct.migrer(R.instantane), somme = t => (t || []).reduce((x, y) => x + y, 0);
  return I.lignees.filter(l => { const f = (l.fiches || [])[0] || {}, reg = f.regime || {}, terre = somme(l.zones), eau = l.eaux ? somme(l.eaux.douces) + somme(l.eaux.mers) : 0;
    return (reg.proies || 0) >= s.proies_min && terre + eau >= s.betes_min && terre > eau; }).length;
}

function juger(fichiers, etats, couts, lisiere) {
  const p = require('./protocole.js').charger(), S = fichiers.map(lire), Me = etats.map(f => lignees(Rp.reprendre(fs.readFileSync(f, 'utf8'))));
  const L = [`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`), séries : ${fichiers.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  const ligne = (v, id, txt) => L.push(`| ${v} | ${id} | ${p.tests[id].nature} | ${txt} |`);
  const g = k => S[k].meta.graine;
  // les chasseurs
  { const s = p.tests['chasseurs-n'].seuils, par = Me.map((m, k) => ({ g: g(k), n: m.n, part: m.part, ok: m.n >= s.lignees_min && m.part >= s.part_min && m.part <= s.part_max }));
    ligne(trois(par.filter(x => x.ok).length), 'chasseurs-n', par.map(x => `graine ${x.g} : ${x.n} lignées de chasseurs, ${f2(100 * x.part)} % de la biomasse des autres`).join(' · ')); }
  { const s = p.tests['chair-n'].seuils, par = S.map((R, k) => ({ g: g(k), n: chair(R, s) }));
    ligne(trois(par.filter(x => x.n >= s.lignees_min).length), 'chair-n', par.map(x => `graine ${x.g} : ${x.n} lignées de terre qui vivent de chair`).join(' · ')); }
  { const s = p.tests['nuits-n'].seuils, par = fichiers.map((f, k) => { const m = Pa.lireV2(f); return { g: g(k), j: m.lisiere.jouables, n: m.lisiere.lieux }; });
    ligne(trois(par.filter(x => x.j / Math.max(1, x.n) >= s.part_min).length), 'nuits-n', par.map(x => `graine ${x.g} : ${x.j} habitats de terre jouables sur ${x.n}`).join(' · ')); }
  { const s = p.tests['fondateurs-n'].seuils, par = Me.map((m, k) => ({ g: g(k), n: m.fondateurs }));
    ligne(trois(par.filter(x => x.n >= s.fondateurs_min).length), 'fondateurs-n', par.map(x => `graine ${x.g} : ${x.n} fondatrices de la v1 avec une descendance`).join(' · ')); }
  { const s = p.tests['monde-n'].seuils, par = S.map((R, k) => { const h = R.historique[R.historique.length - 1]; return { g: g(k), n: h.lignees, H: h.shannon }; });
    const v = par.every(x => x.n >= s.lignees_min && x.H >= s.shannon_min) ? '✓' : par.every(x => x.n >= s.lignees_presque && x.H >= s.shannon_presque) ? '≈' : '✗';
    ligne(v, 'monde-n', par.map(x => `graine ${x.g} : ${x.n} lignées, Shannon ${f2(x.H)}`).join(' · ')); }
  // la mémoire (la mesure 'decouvert' : l'écart est ce que le témoin passe de plus que le troupeau près du joueur, à découvert)
  const JE = R => (R.memoire && R.memoire.joueur_ecrit) || {};
  const dec = t => t && t.replication && t.replication.decouvert;
  { const s = p.tests['peur-n'].seuils, par = S.map(R => { const m = Lj.mesure(R, JE(R).proie, s.cycle), t = m && m.t; return { g: R.meta.graine, t, ok: net(dec(t)) }; });
    ligne(trois(par.filter(x => x.ok).length), 'peur-n', par.map(x => x.t ? `graine ${x.g} : méfiance ${f2(x.t.mefiance)}, à découvert près du joueur ${f2(dec(x.t).troupeau)} contre ${f2(dec(x.t).temoin)} (écart ${f2(dec(x.t).ecart)} ± ${f2(dec(x.t).erreur)})` : `graine ${x.g} : pas de proie mesurée`).join(' · ')); }
  { const s = p.tests['tradition-n'].seuils, par = S.map(R => { const m = Lj.mesure(R, JE(R).proie, s.cycle), t = m && m.t; return { g: R.meta.graine, t, ok: !!(t && t.jeune && net(t.jeune)) }; });
    ligne(trois(par.filter(x => x.ok).length), 'tradition-n', par.map(x => x.t && x.t.jeune ? `graine ${x.g} : méfiance des jeunes ${f2(x.t.jeune.mefiance)} (écart ${f2(x.t.jeune.ecart)} ± ${f2(x.t.jeune.erreur)})` : `graine ${x.g} : —`).join(' · ')); }
  { const s = p.tests['attrait-n'].seuils, par = S.map(R => { const m = Lj.mesure(R, JE(R).nourrie, s.cycle), t = m && m.t; return { g: R.meta.graine, t, ok: !!(t && t.attrait >= s.attrait_min) }; });
    ligne(trois(par.filter(x => x.ok).length), 'attrait-n', par.map(x => x.t ? `graine ${x.g} : attrait ${f2(x.t.attrait)} (appâts ${x.t.troupeau.appats} contre ${x.t.temoin.appats})` : `graine ${x.g} : pas de lignée nourrie mesurée`).join(' · ')); }
  { const s = p.tests['oubli-n'].seuils;
    const par = S.map(R => { const c = JE(R).proie, a0 = Lj.mesure(R, c, s.depuis), a1 = Lj.mesure(R, c, s.cycle), dv = Lj.demiVie(R, c, s.depuis);
      const r0 = dec(a0 && a0.t), r1 = dec(a1 && a1.t), juge = net(r0);
      const retombe = juge && (!r1 || (a1 && a1.c > s.cycle + 50) || Math.abs(r1.ecart) <= Math.abs(r0.ecart) / 2);
      const demi = dv && dv.demi != null && dv.demi <= s.demi_vie_max;
      return { g: R.meta.graine, juge, ok: juge && retombe && demi, e0: r0 ? r0.ecart : null, e1: r1 ? r1.ecart : null, dv }; });
    const n = par.filter(x => x.juge).length, k = par.filter(x => x.ok).length;
    ligne(n >= 2 && k === n ? '✓' : n >= 2 && k === n - 1 ? '≈' : '✗', 'oubli-n', par.map(x => `graine ${x.g} : ${x.juge ? '' : '(rien à oublier) '}écart ${f2(x.e0)} au cycle ${s.depuis}, ${x.e1 == null ? 'fondu' : f2(x.e1)} au cycle ${s.cycle} ; l'écart des valeurs (ce qui est grand) ${x.dv && x.dv.v0 != null ? f2(-x.dv.v0) : '—'}, demi-vie ${x.dv && x.dv.demi != null ? x.dv.demi + ' cycles' : 'non atteinte'}`).join(' · ')); }
  { const par = S.map(R => { const J = JE(R), cibles = new Set(['proie', 'nourrie', 'chasseur'].map(r => J[r]).concat((J.remplaces || []).map(x => ({ lignee: x.lignee, zone: x.zone }))).filter(Boolean).map(c => c.lignee + ':' + c.zone));
      const vus = new Set(((R.memoire && R.memoire.suivi) || []).map(s => s.k)), hors = [...vus].filter(k => !cibles.has(k));
      return { g: R.meta.graine, n: vus.size, hors }; });
    ligne(trois(par.filter(x => !x.hors.length).length), 'lieu-n', par.map(x => `graine ${x.g} : ${x.n} troupeaux suivis, ${x.hors.length ? 'hors du joueur écrit : ' + x.hors.join(', ') : 'tous du joueur écrit'}`).join(' · ')); }
  { const s = p.tests['cout-n'].seuils;
    if (couts && couts.length) { const par = couts.map(lire).map(c => ({ g: c.graine, s: c.s_par_cycle, mo: c.memoire_max_mo, t: c.troupeaux }));
      ligne(par.every(x => x.s < s.s_max && x.mo < s.memoire_max_mo) ? '✓' : '✗', 'cout-n', par.map(x => `graine ${x.g} : ${f2(x.s)} s par cycle avec ${x.t} troupeaux, ${x.mo} Mo au plus haut`).join(' · ')); }
    else ligne('—', 'cout-n', 'pas encore mesuré (couti.js --troupeaux)'); }
  { if (lisiere) { const r = lire(lisiere), d = r.decouvert || {};
      ligne(r.ok ? '✓' : '✗', 'lisiere-n', `graine ${r.graine} : la lignée ${r.lignee} (zone ${r.zone}), à découvert près du joueur ${f2(d.troupeau)} contre ${f2(d.temoin)} (écart ${f2(d.ecart)} ± ${f2(d.erreur)}), méfiance ${f2(r.mefiance)}, ${r.publie ? 'publiée' : 'non publiée'}`); }
    else ligne('—', 'lisiere-n', 'pas encore jouée (lisierej.js)'); }
  return L.join('\n');
}

// LES ABLATIONS : chaque condition, au cycle 1 000 : les chasseurs, Lisière, la proie au cycle 700
function ablations(dossier, refs) {
  const fichiers = fs.existsSync(dossier) ? fs.readdirSync(dossier).filter(f => f.endsWith('.json')).sort() : [];
  const L = ['| condition | graine | lignées au cycle 1 000 · Shannon | habitats jouables | la proie au cycle 700 : à découvert près du joueur (troupeau, témoin) |', '| --- | --- | --- | --- | --- |'];
  const ecrire = (nom, f) => { const R = lire(f), J = (R.memoire && R.memoire.joueur_ecrit) || {}, m = Lj.mesure(R, J.proie, 700), d = m && m.t && m.t.replication && m.t.replication.decouvert;
    const h = R.historique.find(x => x.c === 1000) || R.historique[R.historique.length - 1], P = Pa.lireV2(f);
    L.push(`| ${nom} | ${R.meta.graine} | ${h.lignees} · ${f2(h.shannon)} | ${P.lisiere.jouables} sur ${P.lisiere.lieux} | ${d ? `${f2(d.troupeau)}, ${f2(d.temoin)} (écart ${f2(d.ecart)} ± ${f2(d.erreur)})` : '—'} |`); };
  for (const f of refs || []) ecrire('le lot N (la référence)', f);
  for (const f of fichiers) ecrire(f.replace(/-graine-\d+\.json$/, ''), path.join(dossier, f));
  return L.join('\n');
}

if (require.main === module) {
  const out = [], liste = k => arg(k) ? arg(k).split(',') : null;
  if (arg('--series')) out.push(juger(liste('--series'), liste('--etats') || [], liste('--couts'), arg('--lisiere')));
  if (arg('--ablations')) out.push(ablations(arg('--ablations'), liste('--series')));
  const txt = out.join('\n\n');
  console.log(txt);
  if (arg('--notes')) fs.writeFileSync(arg('--notes'), `# Le lot N, jugé\n\n${txt}\n`);
}
module.exports = { juger, ablations, lignees, chair };
