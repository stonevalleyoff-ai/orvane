// Orvane V2 — CE QUE COÛTE UN CYCLE (cout.js ; le lot G0, REMPLACER-LA-V1.md)
// Joue un monde quelques cycles et chronomètre chaque partie de chaque cycle : la physique de la carte, l'arène (les évaluations),
// le moteur des populations, le compilateur (ses fiches), le reste ; et la mémoire (le plus haut du processus, la taille de
// l'état gardé). Il dit aussi ce qui fait le coût : les zones, les habitats
// habités, les lignées, les variantes, les évaluations. C'est de quoi dire si un cycle par jour tient dans une tâche de GitHub
// Actions (six heures au plus), et fixer les budgets des lots suivants.
//   node v2/cout.js [--graine 1] [--cycles 40] [--lois '{"carte":"petite"}'] [--sortie x.json] [--etat x.etat.json]
// (un seul cœur : c'est ce que coûte le monde, pas ce que la machine en fait ; l'arène se répartit sur plusieurs cœurs, parallele.js)
'use strict';
const fs = require('fs');
const W = require('./monde.js'), P = require('./physique.js'), E = require('./ecologie.js');

function mesurer({ graine = 1, cycles = 40, lois = undefined, sur = null } = {}) {
  const t = { physique: 0, populations: 0, arene: 0, compilation: 0, total: 0, creation: 0 };
  const pasCarte = P.pasCarte, dynamique = E.dynamique;
  P.pasCarte = (...a) => { const t0 = process.hrtime.bigint(); const r = pasCarte(...a); t.physique += Number(process.hrtime.bigint() - t0) / 1e9; return r; };
  E.dynamique = (...a) => { const t0 = process.hrtime.bigint(); const r = dynamique(...a); t.populations += Number(process.hrtime.bigint() - t0) / 1e9; return r; };
  try {
    let t0 = Date.now();
    const M = sur || W.creerMonde({ graine, lois });
    t.creation = (Date.now() - t0) / 1000;
    let evaluations = 0, fiches = 0;
    const parCycle = [];
    for (let i = 0; i < cycles; i++) {
      const c0 = process.hrtime.bigint(), a0 = t.arene, p0 = t.physique, q0 = t.populations, f0 = t.compilation;
      const g = W.deroule(M, {});
      let r = g.next();
      while (!r.done) {
        const res = r.value.map(q => {
          const s = process.hrtime.bigint(), x = W.executer(M.L, q), d = Number(process.hrtime.bigint() - s) / 1e9;
          if (q.fiche) { t.compilation += d; fiches++; } else { t.arene += d; evaluations++; }
          return x;
        });
        r = g.next(res);
      }
      const d = Number(process.hrtime.bigint() - c0) / 1e9; t.total += d;
      const vivantes = M.variantes.filter(v => !v.morte);
      parCycle.push({ cycle: M.cycle, s: +d.toFixed(3), arene: +(t.arene - a0).toFixed(3), physique: +(t.physique - p0).toFixed(3), populations: +(t.populations - q0).toFixed(3),
        compilation: +(t.compilation - f0).toFixed(3), variantes: vivantes.length, lignees: M.lignees.filter(l => !l.eteinte).length });
    }
    const Z = M.carte.zones, habites = new Set(); for (const v of M.variantes) if (!v.morte) for (const h of Object.keys(E.repartition(M, v))) habites.add(h);
    const hab = {}; for (const z of Z) hab[z.habitat] = (hab[z.habitat] || 0) + 1;
    const n = cycles, moy = k => t[k] / n;
    return {
      graine, cycles: n, lois: lois || {}, zones: Z.length, habitats: hab, habitats_habites: habites.size,
      lignees: M.lignees.filter(l => !l.eteinte).length, variantes: M.variantes.filter(v => !v.morte).length,
      evaluations_par_cycle: +(evaluations / n).toFixed(1), fiches: fiches,
      secondes: { creation: +t.creation.toFixed(1), cycle: +moy('total').toFixed(3), physique: +moy('physique').toFixed(3), arene: +moy('arene').toFixed(3),
        populations: +moy('populations').toFixed(3), compilation: +moy('compilation').toFixed(3), reste: +(moy('total') - moy('physique') - moy('arene') - moy('populations') - moy('compilation')).toFixed(3) },
      par_evaluation_ms: evaluations ? +(1000 * t.arene / evaluations).toFixed(1) : null,
      populations_ms_par_variante_zone: +(1000 * moy('populations') / Math.max(1, M.variantes.filter(v => !v.morte).length * Z.length)).toFixed(4),
      // la mémoire : le plus haut que le processus ait tenu, et la taille de l'état gardé (reprise.js) ; les variantes mortes n'y
      // gardent que leur généalogie (monde.js, elaguer)
      memoire_max_mo: Math.round(process.resourceUsage().maxRSS / 1024), etat_mo: +(require('./reprise.js').garder(M).length / 1e6).toFixed(2),
      variantes_mortes: M.variantes.filter(v => v.morte).length,
      parCycle, monde: M
    };
  } finally { P.pasCarte = pasCarte; E.dynamique = dynamique; }
}

if (require.main === module) {
  const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const r = mesurer({ graine: +arg('--graine', 1), cycles: +arg('--cycles', 40), lois: arg('--lois') ? JSON.parse(arg('--lois')) : undefined });
  const M = r.monde; delete r.monde;
  if (arg('--etat')) fs.writeFileSync(arg('--etat'), require('./reprise.js').garder(M));
  const s = r.secondes;
  console.log(`graine ${r.graine}, ${r.zones} zones, ${r.habitats_habites} habitats habités, ${r.lignees} lignées, ${r.variantes} variantes :`);
  console.log(`  la création ${s.creation} s ; un cycle ${s.cycle} s : la physique ${s.physique}, l'arène ${s.arene} (${r.evaluations_par_cycle} évaluations, ${r.par_evaluation_ms} ms chacune), les populations ${s.populations}, la compilation ${s.compilation}, le reste ${s.reste}`);
  console.log(`  la mémoire : ${r.memoire_max_mo} Mo au plus haut ; l'état gardé ${r.etat_mo} Mo (${r.variantes_mortes} variantes mortes, élaguées)`);
  console.log('  habitats : ' + Object.entries(r.habitats).sort((x, y) => y[1] - x[1]).map(([h, n]) => `${h} ${n}`).join(', '));
  if (arg('--sortie')) fs.writeFileSync(arg('--sortie'), JSON.stringify(r, null, 1));
}
module.exports = { mesurer };
