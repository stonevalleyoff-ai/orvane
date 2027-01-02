// La quête limite-t-elle ? Une mesure faite après les ablations (le lot D), sur une copie du moteur qui compte, semaine par semaine,
// ce que les bêtes demandent et ce qu'elles reçoivent, sans rien changer à la dynamique (populations.diff) :
//   mkdir /tmp/copie && cp -r orvane-v2 /tmp/copie/ && (cd /tmp/copie && patch -p0 < orvane-v2/resultats/ablations-d/quete/populations.diff)
//   node orvane-v2/resultats/ablations-d/quete/mesure.js /tmp/copie/orvane-v2 150 400 > quete-150.jsonl   (puis 75)
// recu_sur_demande : ce que les bêtes reçoivent sur ce qu'elles demandent ; coupe_par_la_quete et part_liee comptent mets par mets
// (la seconde passe redemande le reste à chaque mets : ces deux-là surestiment ce que la quête retire).
const dir = process.argv[2], quete = +process.argv[3], cycles = +process.argv[4];
const W = require(dir + '/monde.js'), E = require(dir + '/ecologie.js');
(async () => {
  E.REGLES.quete_jour = quete;
  const M = W.creerMonde({ graine: 1, mode: 'complet' });
  for (let i = 1; i <= cycles; i++) {
    globalThis.__quete = { demande: 0, permis: 0, servi: 0, n: 0, lie: 0, besoin: 0, recu: 0, want: 0 };
    await W.cycleParallele(M, { compiler: false });
    if (i % 25 === 0) { const C = globalThis.__quete, h = M.historique[M.historique.length - 1];
      console.log(JSON.stringify({ quete, cycle: i, biomasse_t: Math.round(h.biomasse / 1000), coupe_par_la_quete: +(1 - C.permis / C.demande).toFixed(3), part_liee: +(C.lie / C.n).toFixed(3), recu_sur_demande: +(C.recu / C.want).toFixed(3), recu_sur_entretien_et_croissance: +(C.recu / C.besoin).toFixed(3) })); }
  }
  process.exit(0);
})();
