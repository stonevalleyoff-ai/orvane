// Orvane V2, prototype — LE JUGE DU LOT J (lotj.js) : la mémoire des joueurs
// Les critères du lot J sont écrits dans protocole.json (version 13) avant que tournent les séries qu'ils jugent. Ce script les applique
// aux trois séries du monde du lot J (W.LOT_J : le monde du lot I, la peur apprise en une fois, les troupeaux des joueurs, le joueur
// écrit), d'après ce qu'elles gardent de la mémoire (lancer.js : le suivi de chaque troupeau, cycle après cycle, et ses dispositions
// mesurées tous les 50 cycles), et, s'il les a, aux mesures du coût (couti.js --troupeaux) et aux ablations.
//   node v2/lotj.js --series resultats/lot-j/graine-1.json,… [--couts c1.json,…] [--ablations resultats/lot-j/ablations] [--notes x.md]
'use strict';
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const f2 = x => x == null ? '—' : (Math.round(x * 100) / 100).toString();
const trois = (n, total = 3) => n === total ? '✓' : n === total - 1 ? '≈' : '✗';

// la mesure d'un troupeau à un cycle (ou la plus proche après lui), dans le suivi d'une série
function mesure(R, cible, c) {
  if (!cible) return null;
  const k = cible.lignee + ':' + cible.zone, M = (R.memoire && R.memoire.mesures) || [];
  const x = M.filter(m => m.c >= c).sort((p, q) => p.c - q.c)[0];
  return x ? { c: x.c, t: x.mesures.find(t => t.lignee === cible.lignee && t.zone === cible.zone) || null } : null;
}
// l'écart des échappées est-il plus grand que deux fois son erreur ?
const net = r => r && r.ecart != null && r.erreur != null && r.ecart > 2 * r.erreur;
// la demi-vie de l'écart des valeurs d'un troupeau (ce qui est grand) après le départ du joueur : le premier cycle où il n'est plus que la
// moitié de ce qu'il était au départ (cycle de départ : le dernier où il est venu) ; null s'il ne retombe pas
function demiVie(R, cible, depart) {
  const k = cible && cible.lignee + ':' + cible.zone, S = ((R.memoire && R.memoire.suivi) || []).filter(s => s.k === k && s.ecart);
  const d = S.find(s => s.c >= depart); if (!d) return null;
  const v0 = Math.abs(d.ecart[1]); if (!(v0 > 1e-3)) return { v0, demi: null };
  const apres = S.find(s => s.c > d.c && Math.abs(s.ecart[1]) <= v0 / 2);
  return { v0, demi: apres ? apres.c - d.c : null, fin: S.length ? S[S.length - 1].c : null, fondu: !S.some(s => s.c >= depart + 1 && s.c === (R.meta.cycles)) };
}

function juger(fichiers, couts) {
  const p = require('./protocole.js').charger(), S = fichiers.map(lire);
  const L = [`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`), séries : ${fichiers.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  const ligne = (v, id, txt) => L.push(`| ${v} | ${id} | ${p.tests[id].nature} | ${txt} |`);
  const JE = R => (R.memoire && R.memoire.joueur_ecrit) || {};
  // la peur : la proie chassée au feu, à la fin de la chasse
  { const s = p.tests['peur-j'].seuils;
    const par = S.map(R => { const m = mesure(R, JE(R).proie, s.cycle), t = m && m.t; return { g: R.meta.graine, t, ok: !!(t && net(t.replication.echappe)) }; });
    ligne(trois(par.filter(x => x.ok).length), 'peur-j', par.map(x => x.t ? `graine ${x.g} : méfiance ${f2(x.t.mefiance)}, échappées ${x.t.replication.echappe.troupeau} contre ${x.t.replication.echappe.temoin} sur ${x.t.epreuves} (écart ${f2(x.t.replication.echappe.ecart)} ± ${f2(x.t.replication.echappe.erreur)})` : `graine ${x.g} : pas de proie mesurée`).join(' · ')); }
  // la tradition : des jeunes qui n'ont jamais vu le joueur
  { const s = p.tests['tradition-j'].seuils;
    const par = S.map(R => { const m = mesure(R, JE(R).proie, s.cycle), t = m && m.t; return { g: R.meta.graine, t, ok: !!(t && t.jeune && net(t.jeune)) }; });
    ligne(trois(par.filter(x => x.ok).length), 'tradition-j', par.map(x => x.t && x.t.jeune ? `graine ${x.g} : méfiance des jeunes ${f2(x.t.jeune.mefiance)} (écart ${f2(x.t.jeune.ecart)} ± ${f2(x.t.jeune.erreur)})` : `graine ${x.g} : —`).join(' · ')); }
  // l'attrait : la lignée nourrie, à la fin des nourrissages
  { const s = p.tests['attrait-j'].seuils;
    const par = S.map(R => { const m = mesure(R, JE(R).nourrie, s.cycle), t = m && m.t; return { g: R.meta.graine, t, ok: !!(t && t.attrait >= s.attrait_min) }; });
    ligne(trois(par.filter(x => x.ok).length), 'attrait-j', par.map(x => x.t ? `graine ${x.g} : attrait ${f2(x.t.attrait)} (appâts ${x.t.troupeau.appats} contre ${x.t.temoin.appats})` : `graine ${x.g} : pas de lignée nourrie mesurée`).join(' · ')); }
  // l'oubli : la méfiance de la proie retombe quand le joueur ne vient plus
  { const s = p.tests['oubli-j'].seuils;
    const par = S.map(R => { const c = JE(R).proie, a0 = mesure(R, c, s.depuis), a1 = mesure(R, c, s.cycle), dv = demiVie(R, c, s.depuis);
      const e0 = a0 && a0.t ? a0.t.replication.echappe.ecart : null, e1 = a1 && a1.t ? a1.t.replication.echappe.ecart : null;
      // fondu (le troupeau ne se distingue plus : plus mesuré) ou l'écart retombé de moitié
      const ok = e0 != null && (e1 == null || (a1 && a1.c > s.cycle + 50) || Math.abs(e1) <= Math.abs(e0) / 2);
      return { g: R.meta.graine, e0, e1, ok, dv }; });
    ligne(trois(par.filter(x => x.ok).length), 'oubli-j', par.map(x => `graine ${x.g} : écart des échappées ${f2(x.e0)} au cycle ${s.depuis}, ${x.e1 == null ? 'fondu' : f2(x.e1)} au cycle ${s.cycle} ; l'écart des valeurs (ce qui est grand) ${x.dv && x.dv.v0 != null ? f2(-x.dv.v0) : '—'}, demi-vie ${x.dv && x.dv.demi != null ? x.dv.demi + ' cycles' : 'non atteinte'} (la v1 : de 6 à 20)`).join(' · ')); }
  // le lieu : rien ne change là où personne n'est venu
  { const par = S.map(R => { const J = JE(R), cibles = new Set(['proie', 'nourrie', 'chasseur'].map(r => J[r]).filter(Boolean).map(c => c.lignee + ':' + c.zone));
      const vus = new Set(((R.memoire && R.memoire.suivi) || []).map(s => s.k)), hors = [...vus].filter(k => !cibles.has(k));
      return { g: R.meta.graine, n: vus.size, hors }; });
    ligne(trois(par.filter(x => !x.hors.length).length), 'lieu-j', par.map(x => `graine ${x.g} : ${x.n} troupeaux suivis, ${x.hors.length ? 'hors du joueur écrit : ' + x.hors.join(', ') : 'tous du joueur écrit'}`).join(' · ')); }
  // le monde : la diversité du lot I tient
  { const s = p.tests['monde-j'].seuils, par = S.map(R => { const h = R.historique[R.historique.length - 1]; return { g: R.meta.graine, n: h.lignees, H: h.shannon }; });
    const v = par.every(x => x.n >= s.lignees_min && x.H >= s.shannon_min) ? '✓' : par.every(x => x.n >= s.lignees_presque && x.H >= s.shannon_presque) ? '≈' : '✗';
    ligne(v, 'monde-j', par.map(x => `graine ${x.g} : ${x.n} lignées, Shannon ${f2(x.H)}`).join(' · ')); }
  // le coût, mesuré seul, avec des troupeaux
  { const s = p.tests['cout-j'].seuils;
    if (couts && couts.length) { const par = couts.map(lire).map(c => ({ g: c.graine, s: c.s_par_cycle, mo: c.memoire_max_mo, t: c.troupeaux }));
      ligne(par.every(x => x.s < s.s_max && x.mo < s.memoire_max_mo) ? '✓' : '✗', 'cout-j', par.map(x => `graine ${x.g} : ${f2(x.s)} s par cycle avec ${x.t} troupeaux, ${x.mo} Mo au plus haut`).join(' · ')); }
    else ligne('—', 'cout-j', 'pas encore mesuré (couti.js --troupeaux)'); }
  return L.join('\n');
}

// LES ABLATIONS : chaque condition, au cycle 1 000, la méfiance de la proie à la fin de la chasse, et la diversité
function ablations(dossier, refs) {
  const R0 = (refs || []).map(lire), fichiers = fs.existsSync(dossier) ? fs.readdirSync(dossier).filter(f => f.endsWith('.json')).sort() : [];
  const L = ['| condition | graine | la proie, au cycle 700 : méfiance (échappées) | lignées au cycle 1 000 | Shannon |', '| --- | --- | --- | --- | --- |'];
  const ecrire = (nom, R) => { const J = (R.memoire && R.memoire.joueur_ecrit) || {}, m = mesure(R, J.proie, 700), t = m && m.t, h = R.historique.find(x => x.c === 1000) || R.historique[R.historique.length - 1];
    L.push(`| ${nom} | ${R.meta.graine} | ${t ? `${f2(t.mefiance)} (${t.replication.echappe.troupeau} contre ${t.replication.echappe.temoin})` : '—'} | ${h.lignees} | ${f2(h.shannon)} |`); };
  for (const R of R0) ecrire('le lot J (la référence)', R);
  for (const f of fichiers) ecrire(f.replace(/-graine-\d+\.json$/, ''), lire(path.join(dossier, f)));
  return L.join('\n');
}

if (require.main === module) {
  const out = [], liste = k => arg(k) ? arg(k).split(',') : null;
  if (arg('--series')) out.push(juger(liste('--series'), liste('--couts')));
  if (arg('--ablations')) out.push(ablations(arg('--ablations'), liste('--series')));
  const txt = out.join('\n\n');
  console.log(txt);
  if (arg('--notes')) fs.writeFileSync(arg('--notes'), `# Le lot J, jugé\n\n${txt}\n`);
}
module.exports = { juger, ablations, mesure, demiVie };
