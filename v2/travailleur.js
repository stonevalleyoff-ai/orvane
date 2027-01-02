// Orvane V2, prototype — LE MONDE, DANS UN WEB WORKER (travailleur.js)
// La page ne calcule rien : le monde tourne ici, par tranches (pour qu'on puisse l'arrêter), et la page reçoit l'historique, le
// journal et l'instantané (le contrat), comme un jeu le recevrait.
'use strict';
importScripts('commun.js', 'physique/lois.js', 'physique/carte.js', 'physique/mecanique.js', 'physique/ondes.js', 'physique.js', 'biologie.js', 'arene.js', 'cognition.js', 'populations.js', 'flore.js', 'ecologie.js', 'compilateur.js', 'monde.js', 'contrat.js');
const W = self.V2Monde, X = self.V2Compilateur, E = self.V2Ecologie, K = self.V2Cognition, B = self.V2Biologie, Ct = self.V2Contrat;
let M = null, arret = false, total = 0, envoyes = { h: 0, j: 0 }, enAttente = [];   // les pressions des jeux, pour le cycle suivant

function envoyer(fini) {
  const h = M.historique.slice(envoyes.h), j = M.journal.slice(envoyes.j);
  envoyes = { h: M.historique.length, j: M.journal.length };
  postMessage({ type: 'progres', cycle: M.cycle, total, historique: h, journal: j, instantane: X.instantane(M), fini, compteur: M.compteur });
}

function tranche() {
  if (arret) { envoyer(true); return; }
  const t0 = Date.now();
  while (M.cycle < total && Date.now() - t0 < 250) { const pressions = enAttente; enAttente = []; W.cycle(M, { compiler: M.cycle + 1 === total, pressions }); }
  const fini = M.cycle >= total;
  envoyer(fini);
  if (!fini) setTimeout(tranche, 0);
}

const film = (id, nuit) => W.filmer(M, id, nuit);

onmessage = e => {
  const m = e.data;
  if (m.type === 'lancer') {
    arret = false; total = m.cycles; envoyes = { h: 0, j: 0 };
    M = W.creerMonde({ graine: m.graine, mode: m.mode, lois: m.lois });
    envoyer(false);
    setTimeout(tranche, 0);
  } else if (m.type === 'arreter') arret = true;
  else if (m.type === 'film' && M) postMessage({ type: 'film', film: film(m.lignee, !!m.nuit) });
  // LES PRESSIONS d'un jeu (le contrat 1.0) : lues contre l'instantané du moment, appliquées au cycle suivant, par le tampon
  else if (m.type === 'pressions' && M) { const r = Ct.lirePressions(m.message, X.instantane(M)); enAttente.push(...r.pressions); postMessage({ type: 'pressions', acceptees: r.pressions, refusees: r.refusees, cycle: M.cycle + 1 }); }
};
