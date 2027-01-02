// Orvane V2, prototype — L'ARÈNE SUR PLUSIEURS CŒURS (parallele.js), dans Node
// Les évaluations d'une étape du cycle sont indépendantes : chacune ne dépend que de sa demande (monde.js, `demande`). Un BASSIN
// de travailleurs (worker_threads) les prend une à une, chacun la suivante dès qu'il a fini, et rend les résultats dans l'ordre des
// demandes. Le monde qui en sort est le même, au bit près, que si tout s'était fait sur un seul cœur (un étalon le vérifie).
//   const bassin = creerBassin(4); await W.cycleParallele(M, {}, bassin); ... ; bassin.fermer();
// Dans le navigateur, le monde tourne dans un seul Web Worker (travailleur.js), sans bassin.
'use strict';
const { Worker, isMainThread, parentPort } = require('worker_threads');
const os = require('os');

if (!isMainThread && parentPort) {
  // LE TRAVAILLEUR : il évalue ce qu'on lui donne
  const W = require('./monde.js');
  parentPort.on('message', m => {
    try { parentPort.postMessage({ i: m.i, ev: W.executer(m.L, m.q) }); }
    catch (e) { parentPort.postMessage({ i: m.i, erreur: String(e && e.stack || e) }); }
  });
}

// n : le nombre de travailleurs (par défaut, un par cœur)
function creerBassin(n = os.cpus().length) {
  const travailleurs = Array.from({ length: Math.max(1, n) }, () => new Worker(__filename));
  for (const t of travailleurs) t.unref();
  return {
    taille: travailleurs.length,
    // évaluer une liste de demandes ; rend leurs résultats, dans le même ordre
    evaluer(L, demandes) {
      return new Promise((resoudre, rejeter) => {
        const res = new Array(demandes.length);
        let suivante = 0, faites = 0, echec = null;
        const donner = t => {
          if (suivante >= demandes.length) return;
          const i = suivante++;
          t.postMessage({ i, L, q: demandes[i] });
        };
        for (const t of travailleurs) {
          t.removeAllListeners('message');
          t.on('message', m => {
            if (m.erreur) echec = echec || new Error(m.erreur); else res[m.i] = m.ev;
            if (++faites === demandes.length) { if (echec) rejeter(echec); else resoudre(res); }
            else donner(t);
          });
        }
        if (!demandes.length) return resoudre(res);
        for (const t of travailleurs) donner(t);
      });
    },
    fermer() { for (const t of travailleurs) t.terminate(); }
  };
}

module.exports = { creerBassin };
