// Orvane V2 — CHANGER LES LOIS D'UN MONDE EN COURS (changerlois.js ; le lot P)
// Un monde repris (reprise.js) reçoit des lois changées : chaque clé de « ajout » remplace celle du monde, et null l'ôte. Ce que fait
// le service en ligne quand le profil d'un monde porte monde.lois (service.js), et l'essai P0 (p0preparer.js).
//  - toutes les références aux lois d'avant (le monde, et ce qui les garde) vont aux nouvelles, gelées ;
//  - chaque corps déjà fait reçoit la règle des chasseurs nouvelle (lois.digestion_chasseur, biologie.js) : ce qu'il tire des plantes
//    est refait d'après sa part végétale, relue sur sa digestion de la chair. Un corps dont la règle ne change rien reste le même au
//    bit près ; un corps qui ne tirait rien des plantes retrouve, si la règle s'adoucit ou s'ôte, ce que son génome en tire ;
//  - les bêtes qui naîtront ensuite reçoivent la règle de leur développement ;
//  - les espèces du moteur des populations se refont d'après les corps à la reprise : changer() garde le monde et le reprend.
// Les mêmes lois une seconde fois ne changent rien (appliquer rend null).
'use strict';
const B = require('./biologie.js'), Lo = require('./physique/lois.js'), Rp = require('./reprise.js');

const egal = (x, y) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);
// les clés de « ajout » dont la valeur n'est pas celle du monde
const ecarts = (L, ajout) => Object.keys(ajout || {}).filter(k => !egal(L[k], ajout[k]));

// ce qu'un corps tire des plantes sans la règle : sa digestion, divisée par ce que la règle d'avant en laissait ; ou, si elle n'en
// laissait rien, refait de sa part végétale (biologie.js, developper et developperPlat : la panse n'est que dans les corps du graphe)
function plantesSansRegle(o, P0) {
  const v = B.vegetalDe(o.digestion), f0 = B.facteurChasseur(v, P0);
  if (f0 > 0) return o.digestion.plantes / f0;
  return o.panse != null ? Math.min(0.95, (0.15 + 0.6 * v) * (1 + 0.6 * o.panse)) : 0.15 + 0.6 * v;
}

// change les lois du monde M, en place ; rend ce qui a changé, ou null si rien
function appliquer(M, ajout) {
  const L0 = M.L, cles = ecarts(L0, ajout);
  if (!cles.length) return null;
  const nouv = JSON.parse(JSON.stringify(L0));
  for (const k of cles) { if (ajout[k] == null) delete nouv[k]; else nouv[k] = JSON.parse(JSON.stringify(ajout[k])); }
  const L1 = Lo.geler(nouv), P0 = L0.digestion_chasseur, P1 = L1.digestion_chasseur;
  const vus = new Set();
  let lois = 0, corps = 0, moins = 0, plus = 0;
  (function parcourir(o) {
    if (!o || typeof o !== 'object' || vus.has(o) || ArrayBuffer.isView(o)) return;
    vus.add(o);
    if (o === L0) return;
    if (o.digestion && typeof o.digestion.plantes === 'number' && typeof o.digestion.chair === 'number' && !Object.isFrozen(o)) {
      const v = B.vegetalDe(o.digestion), f0 = B.facteurChasseur(v, P0), f1 = B.facteurChasseur(v, P1);
      if (f0 !== f1) {
        const p = f0 === 1 ? o.digestion.plantes : plantesSansRegle(o, P0);
        o.digestion = { plantes: p * f1, chair: o.digestion.chair };
        corps++; if (f1 < f0) moins++; else plus++;
      }
    }
    const ks = o instanceof Map ? [...o.keys()] : Object.keys(o);
    for (const k of ks) {
      const v = o instanceof Map ? o.get(k) : o[k];
      if (v === L0) { if (o instanceof Map) o.set(k, L1); else if (!Object.isFrozen(o)) o[k] = L1; lois++; continue; }
      if (k === '_espece') continue;
      parcourir(v);
    }
    if (o instanceof Set) for (const v of o) parcourir(v);
  })(M);
  return { cles, lois, corps, moins, plus, avant: Object.fromEntries(cles.map(k => [k, L0[k] ?? null])), apres: Object.fromEntries(cles.map(k => [k, L1[k] ?? null])) };
}

// change les lois, puis garde et reprend le monde (les espèces du moteur des populations se refont d'après les corps) ;
// rend { M, change } : le monde à jouer (le même objet si rien n'a changé), et ce qui a changé (null si rien)
function changer(M, ajout) {
  const change = appliquer(M, ajout);
  return change ? { M: Rp.reprendre(Rp.garder(M)), change } : { M, change: null };
}

// ce qu'un profil peut demander (service.js, --verifier-profil) : les clés connues, et leur forme
const CLES = { digestion_chasseur: { seuil: 'nombre', plancher: 'nombre', puissance: 'nombre' } };
function verifier(ajout) {
  const E = [];
  if (!ajout || typeof ajout !== 'object' || Array.isArray(ajout)) return ['monde.lois : un objet'];
  for (const [k, v] of Object.entries(ajout)) {
    const forme = CLES[k];
    if (!forme) { E.push(`monde.lois : loi inconnue « ${k} » (connues : ${Object.keys(CLES).join(', ')})`); continue; }
    if (v === null) continue;
    if (typeof v !== 'object' || Array.isArray(v)) { E.push(`monde.lois.${k} : un objet, ou null pour l'ôter`); continue; }
    for (const [c, x] of Object.entries(v)) {
      if (!forme[c]) E.push(`monde.lois.${k} : champ inconnu « ${c} »`);
      else if (typeof x !== 'number' || !Number.isFinite(x)) E.push(`monde.lois.${k}.${c} : un nombre`);
    }
    if (k === 'digestion_chasseur' && (v.seuil ?? 0.5) <= (v.plancher ?? 0.1)) E.push('monde.lois.digestion_chasseur : le seuil doit dépasser le plancher');
  }
  return E;
}

module.exports = { appliquer, changer, verifier, ecarts, CLES };
