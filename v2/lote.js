// Orvane V2, prototype — LE JUGE DU LOT E (lote.js) : le compilateur
// Les critères du lot E sont écrits dans protocole.json (version 8) avant que tournent les séries qu'ils jugent. Ce script les
// applique, et fait les ablations du compilateur sur les états de fin des séries (le compilateur ne revient pas dans la dynamique :
// ses ablations n'ont pas besoin de refaire les mondes, seulement les fiches).
//   node v2/lote.js --series resultats/lot-e/graine-1.json,… --avant resultats/quete/graine-1.json,… [--notes x.md]
//   node v2/lote.js --ablations resultats/lot-e/graine-1.etat.json,… [--notes x.md]
'use strict';
const fs = require('fs');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const moy = v => v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0;
const sert = d => d.sens === 'sert' || d.sens === 'protège';

function juger(fs1, fs0) {
  const p = require('./protocole.js').charger(), S = fs1.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), S0 = fs0 ? fs0.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))) : null;
  const fiches = R => R.instantane.lignees.flatMap(l => l.fiches.map(f => ({ ...f, nom: l.nom, famille: l.famille })));
  const L = [`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`), séries : ${fs1.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  const ligne = (v, id, txt) => L.push(`| ${v} | ${id} | ${p.tests[id].nature} | ${txt} |`);
  // le compilateur ne change pas le monde : la biomasse de chaque cycle, au kilogramme près, contre les séries d'avant
  if (S0) {
    const d = S.map((R, i) => { const a1 = R.historique.map(h => h.biomasse), a0 = S0[i].historique.map(h => h.biomasse); return a1.length === a0.length && a1.every((x, k) => x === a0[k]); });
    ligne(d.every(Boolean) ? '✓' : '✗', 'compilateur-neutre', d.map((x, i) => `graine ${S[i].meta.graine} : ${x ? 'la même biomasse à chaque cycle' : 'différente'}`).join(' · '));
  }
  // hors échantillon : la part des prétentions qui se répliquent, sur les fiches du dernier cycle
  {
    let n = 0, r = 0; const par = S.map(R => { let a1 = 0, b1 = 0; for (const f of fiches(R)) if (f.replication) { a1 += f.replication.pretentions; b1 += f.replication.repliquees; } n += a1; r += b1; return `graine ${R.meta.graine} : ${b1} sur ${a1}`; });
    const t = n ? r / n : 0, s = p.tests['hors-echantillon'].seuils;
    ligne(t >= s.part_min ? '✓' : t >= s.part_presque ? '≈' : '✗', 'hors-echantillon', `${r} prétentions sur ${n} se répliquent (${Math.round(t * 100)} %) · ${par.join(' · ')}`);
  }
  // des dépendances nouvelles, que le catalogue ne nomme pas, et qui se répliquent
  {
    const par = S.map(R => ({ g: R.meta.graine, d: fiches(R).flatMap(f => (f.signature || []).filter(d => d.nouvelle && !d.nommee && d.replique === true && sert(d)).map(d => `${f.nom} : ${d.preuve}`)) }));
    const n = par.filter(x => x.d.length).length, s = p.tests['signatures-inedites'].seuils;
    ligne(n >= s.series_min ? '✓' : n >= 1 ? '≈' : '✗', 'signatures-inedites', par.map(x => `graine ${x.g} : ${x.d.length ? [...new Set(x.d)].slice(0, 3).join(' ; ') : 'aucune'}`).join(' · '));
  }
  // les arbres : leur fidélité, comparée à celle de la table entière
  {
    const fs2 = S.flatMap(fiches).filter(f => f.arbre && Number.isFinite(f.arbre.fidelite.ratio) && Number.isFinite(f.fidelite.ratio));
    const ra = moy(fs2.map(f => f.arbre.fidelite.ratio)), rt = moy(fs2.map(f => f.fidelite.ratio)), q = rt > 0 ? ra / rt : 0, s = p.tests['arbres-fideles'].seuils;
    const fe = moy(fs2.map(f => f.arbre.feuilles.length));
    ligne(q >= s.rapport_min ? '✓' : q >= s.rapport_presque ? '≈' : '✗', 'arbres-fideles', `${fs2.length} fiches : l'arbre (${fe.toFixed(1)} feuilles en moyenne) rapporte ${ra.toFixed(2)} de ce que rapporte le cerveau, la table ${rt.toFixed(2)} (${Math.round(q * 100)} %)`);
  }
  // des stratégies nouvelles qui se répliquent
  {
    const par = S.map(R => ({ g: R.meta.graine, q: fiches(R).flatMap(f => (f.strategies || []).filter(q => q.nouvelle && q.replique === true).map(q => `${f.nom} : « ${q.actes} » (${q.rapport} fois le hasard)`)) }));
    const n = par.filter(x => x.q.length).length, s = p.tests['strategies-nouvelles'].seuils;
    ligne(n >= s.series_min ? '✓' : n >= 1 ? '≈' : '✗', 'strategies-nouvelles', par.map(x => `graine ${x.g} : ${x.q.length ? [...new Set(x.q)].slice(0, 3).join(' ; ') : 'aucune'}`).join(' · '));
  }
  // des convergences, au journal
  {
    const par = S.map(R => ({ g: R.meta.graine, c: R.journal.filter(e => e.type === 'convergence') }));
    const n = par.filter(x => x.c.length).length;
    ligne(n >= 1 ? '✓' : '✗', 'convergences', par.map(x => `graine ${x.g} : ${x.c.length ? x.c.map(e => `${e.quoi} (${e.familles.join(' et ')}, cycle ${e.cycle})`).join(' ; ') : 'aucune'}`).join(' · '));
  }
  // les mesures (pas des critères) : le journal du lot E
  L.push('', '| graine | dépendances au journal | convergences | stratégies | capacités | structures | comportements |', '| --- | --- | --- | --- | --- | --- | --- |');
  for (const R of S) { const c = t => R.journal.filter(e => e.type === t).length; L.push(`| ${R.meta.graine} | ${c('dépendance')} | ${c('convergence')} | ${c('stratégie')} | ${c('nouveauté')} | ${c('structure')} | ${c('comportement')} |`); }
  return L.join('\n');
}

// LES ABLATIONS DU COMPILATEUR, sur les états de fin : les mêmes bêtes, compilées avec et sans chaque mécanisme. (L'état de fin garde les
// voisins publiés après la dernière compilation : les fiches refaites ne sont pas exactement celles des séries, mais toutes les
// conditions partent des mêmes.)
function ablations(etats) {
  const X = require('./compilateur.js'), P = require('./physique.js'), C = require('./commun.js'), B = require('./biologie.js');
  const CONDS = { complet: {}, sans_signatures: { signatures: false }, sans_sequences: { sequences: false }, sans_arbres: { arbres: false }, sans_hors_echantillon: { horsEchantillon: false } };
  const L = ['| graine | condition | évaluations | dépendances nouvelles hors catalogue | stratégies nouvelles | arbres | prétentions publiées · dont non répliquées | capacités | structures qui servent | comportements | épithètes |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
  for (const f of etats) {
    const S = JSON.parse(fs.readFileSync(f, 'utf8')), Ls = P.lois(S.lois || {});
    for (const [nom, opt] of Object.entries(CONDS)) {
      X.oublier();   // chaque condition paie l'épreuve des ancêtres (sinon le compte des évaluations la doit à la première)
      const Mx = { L: Ls, mode: S.mode, regles: { compilateur: opt }, communautes: S.communautes, conditions: S.conditions, traditions: {},
        scenariosCompilation: h => Array.from({ length: 8 }, (_, k) => C.graineDe(S.graine, 'compilation', h, k)), scenariosHors: h => Array.from({ length: 8 }, (_, k) => C.graineDe(S.graine, 'hors-echantillon', h, k)) };
      for (const lg of S.lignees) if (lg.tradition) Mx.traditions[lg.id + ':' + lg.habitat] = lg.tradition;
      let ev = 0, dep = 0, st = 0, arb = 0, pub = 0, nr = 0, caps = 0, strs = 0, obs = 0; const epi = [];
      for (const lg of S.lignees) {
        const v = { id: lg.variante, lignee: lg.id, genome: lg.genome, D: B.developper(lg.genome, Ls, 1, { env: B.milieu(S.conditions[lg.habitat] ? S.conditions[lg.habitat].temperature : null) }) };
        const x = X.eprouver(Mx, v, lg.habitat, S.ancetres[lg.famille]), fi = X.ficher(Mx, v, x, lg.habitat); ev += x.compte.n;
        dep += (fi.signature || []).filter(d => d.nouvelle && !d.nommee && d.replique !== false && sert(d)).length;
        st += (fi.strategies || []).filter(q => q.nouvelle && q.replique !== false).length; arb += fi.arbre ? 1 : 0;
        const pretentions = [...fi.capacites, ...fi.comportements, ...fi.structures.filter(s => s.sert && s.nouvelle), ...(fi.signature || []).filter(d => d.nouvelle), ...(fi.strategies || []).filter(q => q.nouvelle)];
        pub += pretentions.filter(c => c.replique !== false).length; nr += pretentions.filter(c => c.replique === false).length;
        caps += fi.capacites.filter(c => c.replique !== false).length; strs += fi.structures.filter(s => s.sert && s.nouvelle && s.replique !== false).length; obs += fi.comportements.filter(c => c.replique !== false).length;
        epi.push(`${lg.nom} : ${fi.epithete}`);
      }
      L.push(`| ${S.graine} | ${nom} | ${ev} | ${dep} | ${st} | ${arb} | ${pub} · ${nr} | ${caps} | ${strs} | ${obs} | ${epi.join(' ; ')} |`);
    }
  }
  return L.join('\n');
}

if (require.main === module) {
  let t = null;
  if (a.includes('--ablations')) t = ablations(arg('--ablations').split(','));
  else if (a.includes('--series')) t = juger(arg('--series').split(','), arg('--avant', null) ? arg('--avant').split(',') : null);
  else t = fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 7).join('\n');
  if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), t + '\n'); console.log(t);
}
module.exports = { juger, ablations };
