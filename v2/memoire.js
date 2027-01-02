// Orvane V2, prototype — LA MÉMOIRE DES JOUEURS, MESURÉE (memoire.js ; le lot J, J3)
// La V2 ne calcule pas les dispositions : ses bêtes les apprennent (cognition.js, la peur et l'attrait appris en une fois ; monde.js, les
// troupeaux que des joueurs rencontrent). Ce module les MESURE, pour chaque troupeau, et les publie avec les noms et les échelles de la
// v1 (le dépôt orvane, moteur/memoire.js et docs/12) : de 0 à 1, la néophobie neutre à 0,5. Deux bêtes de la lignée, sur les mêmes graines :
//  - l'une grandit dans la tradition du troupeau, et passe avec les joueurs la part de son enfance qu'y passent ses jeunes ;
//  - l'autre, le témoin, grandit dans la tradition de l'habitat, sans joueurs : c'est la même lignée, là où personne ne vient.
// Puis, adultes et sans plus apprendre, chacune est éprouvée sur les mêmes scénarios, le jour et la nuit :
//  - devant un joueur qui approche et ne fait rien : LA MÉFIANCE, la part des épreuves où elle lui échappe de plus que le témoin
//    (rapportée à celles où le témoin ne s'échappe pas) ; L'HABITUATION, la part de moins ; L'AGRESSIVITÉ, la part des épreuves où elle
//    va au contact de lui, de plus que le témoin ;
//  - devant un joueur qui nourrit : L'ATTRAIT, les appâts qu'elle prend de plus que le témoin (rapportés à ce qu'il en laisse) ;
//  - devant un feu, sans joueur qui la frappe : LA NÉOPHOBIE, 0,5 si elle s'en tient comme le témoin ; plus, si elle s'en tient plus
//    loin ; moins, si elle s'en approche plus ;
//  - chez qui mange de la chair, devant un joueur qui se laisse abattre : LA TRAQUE, les épreuves où elle le fait tomber, de plus que le témoin.
// L'ATTITUDE se tire de ces nombres par la règle de la v1 (son code repris : moteur/memoire.js, attitude). Chaque mesure dit sur combien
// d'épreuves elle est faite. Rien ne change le monde.
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('./commun.js') : racine.V2Commun, K = N ? require('./cognition.js') : racine.V2Cognition, E = N ? require('./ecologie.js') : racine.V2Ecologie;
const { graineDe } = C;
const REGLES = { scenarios: 8, jeunes: 6 };   // les scénarios de chaque épreuve (le jour et la nuit) ; les jeunes qui grandissent dans chaque condition
// (repris de la v1) l'attitude, le mot qui résume une population ; null : rien de marqué
const ATTITUDES = { seuil: 0.4, mefiance: 0.4, craintive: 0.5, familiere: 0.5 };
function attitude(p) {
  const S = ATTITUDES, m = p.mefiance || 0, h = p.habituation || 0, a = p.attrait || 0, t = p.traque || 0, g = p.agressivite || 0;
  if (t >= S.seuil && m < S.mefiance) return 'traqueuse';
  if (g >= S.seuil) return m >= S.craintive ? 'defensive' : a >= S.seuil ? 'exigeante' : 'agressive';
  if ((t >= S.seuil || a >= S.seuil) && m >= S.mefiance) return 'rodeuse';
  if (a >= S.seuil) return 'quemandeuse';
  if (m >= S.craintive) return 'fuyante';
  if (h >= S.familiere) return 'familiere';
  return null;
}
const borner01 = x => Math.max(0, Math.min(1, x)), r3 = x => +x.toFixed(3);
// des bêtes adultes (des jeunes devenus grands), sans plus apprendre, devant un joueur qui fait « fait » : ce que chacune fait, sur les
// mêmes scénarios, le jour et la nuit
function eprouver(G, D, h, L, comm, cond, adultes, graines, fait, peur, n2) {
  return adultes.map(adulte => {
    const S = { epreuves: 0, echappe: 0, contact: 0, appats: 0, feu: 0, pas: 0, tombes: 0, decouvert: 0 };
    for (const g of graines) for (const nuit of [false, true]) {
      const j = K.experience(G, D, h, L, comm, g, nuit, { conditions: cond, poids: adulte.poids, peur, valeurs: adulte.valeurs, joueur: { fait }, ...(n2 ? n2 : {}) }).st.joueur;
      S.epreuves++; S.decouvert += j.decouvert || 0; if (j.echappe != null) S.echappe++; if (j.contact > 0) S.contact++; S.appats += j.appats; S.feu += j.feu; S.pas += j.n; S.tombes += j.tombes || 0;
    }
    return S;
  });
}
const somme = (L, k) => L.reduce((s, x) => s + x[k], 0);
// l'écart type de la moyenne d'une différence appariée (le jeune i du troupeau contre le jeune i du témoin : la même enfance)
const erreur = d => { const n = d.length; if (n < 2) return null; const m = d.reduce((s, x) => s + x, 0) / n; return Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1) / n); };
// mesurer un troupeau : la lignée l dans la zone z (M.joueurs) ; rend ses dispositions, ou null
function troupeau(M, k) {
  const [l, z] = k.split(':').map(Number), lieux = E.lieuxDe(M), x = M.joueurs[k];
  const vs = M.variantes.filter(v => !v.morte && v.lignee === l && v.N[z] > 0); if (!vs.length || !lieux[z]) return null;
  const v = vs.sort((a, b) => b.N[z] - a.N[z] || a.id - b.id)[0], h = lieux[z].habitat, L = M.L, comm = M.communautes[h] || [], cond = M.conditions[h];
  const W = N ? require('./monde.js') : racine.V2Monde;   // (tard : monde.js lit ce module)
  const peur = !!M.regles.peur, tL = W.traditionTroupeau(M, l, h, x), tH = M.traditions[l + ':' + h] || null;
  const graines = Array.from({ length: REGLES.scenarios }, (_, i) => graineDe(M.graine, 'memoire', l, z, i));
  // les jeunes : chacun son enfance (la même dans les trois conditions : le troupeau, le témoin, la tradition seule)
  // (le lot N) les gestes de la peur et le joueur sur la terre ferme, si le monde les a
  const n2 = M.regles.peur_gestes || M.regles.joueur_sec ? { ...(M.regles.peur_gestes ? { peurGestes: true } : {}), ...(M.regles.joueur_sec ? { joueurSec: true } : {}) } : null;
  const grandirTous = o => Array.from({ length: REGLES.jeunes }, (_, i) => K.grandir(v.genome, h, L, comm, graines, { conditions: cond, peur, enfance: [graineDe(M.graine, 'memoire', l, z, 'enfance', i)], ...(n2 || {}), ...o }));
  const a = grandirTous({ tradition: tL || tH, joueurLocal: { p: x.p, parts: x.parts } });   // le troupeau : sa tradition, et les joueurs
  const b = grandirTous({ tradition: tH });                                                  // le témoin : la tradition de l'habitat, sans joueurs
  const j = grandirTous({ tradition: tL || tH });                                            // la tradition seule : des jeunes qui n'ont jamais vu de joueur
  if (a.some(x => !x) || b.some(x => !x) || j.some(x => !x)) return null;
  const ep = (adultes, fait) => eprouver(v.genome, v.D, h, L, comm, cond, adultes, graines, fait, peur, n2);
  const A0 = ep(a, 'approche'), B0 = ep(b, 'approche'), J0 = ep(j, 'approche'), An = ep(a, 'nourrit'), Bn = ep(b, 'nourrit'), Af = ep(a, 'feu'), Bf = ep(b, 'feu');
  const n = somme(A0, 'epreuves'), eA = somme(A0, 'echappe') / n, eB = somme(B0, 'echappe') / n, eJ = somme(J0, 'echappe') / n, cA = somme(A0, 'contact') / n, cB = somme(B0, 'contact') / n;
  const qA = somme(Af, 'feu') / Math.max(1, somme(Af, 'pas')), qB = somme(Bf, 'feu') / Math.max(1, somme(Bf, 'pas')), aA = somme(An, 'appats'), aB = somme(Bn, 'appats'), maxAppats = 3 * n;
  const chair = v.D.digestion.chair > v.D.digestion.plantes;
  const p = {
    mefiance: r3(eA > eB ? (eA - eB) / Math.max(1e-9, 1 - eB) : 0),
    habituation: r3(eA < eB ? (eB - eA) / Math.max(1e-9, eB) : 0),
    attrait: r3(aA > aB ? (aA - aB) / Math.max(1, maxAppats - aB) : 0),
    agressivite: r3(cA > cB ? (cA - cB) / Math.max(1e-9, 1 - cB) : 0),
    neophobie: r3(0.5 + 0.5 * Math.max(-1, Math.min(1, (qB - qA) / Math.max(qB, qA, 0.05)))),
    traque: 0
  };
  if (chair) { const At = ep(a, 'tombe'), Bt = ep(b, 'tombe'), tA = somme(At, 'tombes'), tB = somme(Bt, 'tombes'); p.traque = r3(tA > tB ? (tA - tB) / Math.max(1, n - tB) : 0); }
  // la réplication : l'écart des échappées, jeune par jeune (la même enfance), et son erreur
  const dE = A0.map((s, i) => (s.echappe - B0[i].echappe) / s.epreuves), dJ = J0.map((s, i) => (s.echappe - B0[i].echappe) / s.epreuves);
  // (le lot N, M.regles.mefiance_mesure 'decouvert') la méfiance et l'habituation se lisent sur le temps qu'elle passe à moins de 1,5 m du
  // joueur qui approche, à découvert (ni loin de lui, ni enfouie) : de combien moins que le témoin, de combien plus. Les échappées
  // restent dans la réplication.
  const part = L => somme(L, 'decouvert') / Math.max(1, somme(L, 'pas')), pA = part(A0), pB = part(B0), pJ = part(J0);
  const dD = A0.map((s, i) => B0[i].decouvert / Math.max(1, B0[i].pas) - s.decouvert / Math.max(1, s.pas)), dDJ = J0.map((s, i) => B0[i].decouvert / Math.max(1, B0[i].pas) - s.decouvert / Math.max(1, s.pas));
  const parDecouvert = M.regles.mefiance_mesure === 'decouvert';
  if (parDecouvert) {
    p.mefiance = r3(pB > 0 ? Math.max(0, Math.min(1, 1 - pA / pB)) : 0);
    p.habituation = r3(pB > 0 ? Math.max(0, Math.min(1, pA / pB - 1)) : (pA > 0 ? 1 : 0));
  }
  const att = attitude(p);
  return { lignee: l, zone: z, habitat: h, exposition: r3(x.p), depuis: x.depuis, dernier: x.dernier, ...p, attitude: att, epreuves: n, jeunes: REGLES.jeunes,
    replication: { echappe: { troupeau: somme(A0, 'echappe'), temoin: somme(B0, 'echappe'), ecart: r3(eA - eB), erreur: erreur(dE) != null ? r3(erreur(dE)) : null },
      decouvert: { troupeau: r3(pA), temoin: r3(pB), ecart: r3(pB - pA), erreur: erreur(dD) != null ? r3(erreur(dD)) : null } },
    // (la tradition seule) la méfiance de jeunes qui n'ont jamais vu de joueur, contre le témoin
    jeune: parDecouvert ? { mefiance: r3(pB > 0 ? Math.max(0, Math.min(1, 1 - pJ / pB)) : 0), decouvert: r3(pJ), ecart: r3(pB - pJ), erreur: erreur(dDJ) != null ? r3(erreur(dDJ)) : null, echappe: somme(J0, 'echappe') }
      : { mefiance: r3(eJ > eB ? (eJ - eB) / Math.max(1e-9, 1 - eB) : 0), echappe: somme(J0, 'echappe'), ecart: r3(eJ - eB), erreur: erreur(dJ) != null ? r3(erreur(dJ)) : null },
    valeurs: a[0].valeurs ? [0, 1, 2, 3].map(c => r3(a.reduce((s, y) => s + y.valeurs[c], 0) / a.length)) : null,
    temoin: { echappe: somme(B0, 'echappe'), contact: somme(B0, 'contact'), appats: aB }, troupeau: { echappe: somme(A0, 'echappe'), contact: somme(A0, 'contact'), appats: aA } };
}
// toute la mémoire d'un monde : les troupeaux que des joueurs rencontrent (ou ont rencontrés, tant que leur tradition se distingue)
function mesurer(M) {
  if (!M.joueurs) return [];
  return Object.keys(M.joueurs).sort().map(k => troupeau(M, k)).filter(Boolean);
}
const API = { REGLES, ATTITUDES, attitude, troupeau, mesurer };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Memoire = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
