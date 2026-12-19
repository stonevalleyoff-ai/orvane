// Orvane V2, prototype — LE TAMPON DES JEUX (tampon.js ; le lot J, J4)
// Entre les jeux et le monde. Des messages de pressions (CONTRAT.md, « Les pressions »), venus de tous les jeux et de tous leurs
// joueurs, deviennent ce que le monde applique au cycle suivant. Les règles sont celles du tampon de la v1, et leur code est repris
// là où il vaut pour la V2 (le dépôt orvane, tampon/tampon.js, commit cfe8552 : VECU, CLES_VECU, plafondPart, la règle de l'activité) :
//  - LES RETRAITS (un prélèvement, une capture : une part d'une lignée dans une zone, ou un compte de bêtes) : au plus
//    par_compte_cycle bêtes par compte et par population ; puis aucun compte au-delà de part_max_compte de ce qu'une population perd,
//    aucun jeu au-delà de part_max_jeu (plafondPart, avec son plancher). Le monde en prend ensuite au plus 2 % par cycle et par
//    population, tous les jeux ensemble (ecologie.js, REGLES.tampon) : la V2 a des cycles d'un mois, la v1 d'un jour ;
//  - CE QUE CHAQUE POPULATION A VÉCU DES JOUEURS (« vecu ») : les rencontres, les prises (une capture pour moitié), les blessures, le
//    mal venu d'un dispositif (un piège, le feu, la lumière, le bruit) ou de loin, les effarouchements, les nourrissages, les pillages,
//    les attaques, les joueurs tombés. Par compte : au plus VECU de chaque, puis toute son activité ramenée à une activité normale
//    (exposition_ref), ses proportions gardées ; puis aucun jeu au-delà de part_max_jeu de ce que vit la population, avec son
//    plancher. Rien n'y est lissé : c'est ce qui entre dans l'arène (le lot J, J2) ;
//  - LES LIBÉRATIONS : des bêtes rendues à une population, au plus part_max_liberation de son effectif ;
//  - un lot renvoyé avec le même identifiant par le même jeu ne compte qu'une fois, et un lot est une donnée, jamais une instruction :
//    ce qui ne se lit pas (une action inconnue, un compte qui n'est pas un nombre fini de 0 à 10 000, une lignée qui n'est pas vivante,
//    une zone qui n'existe pas) est écarté et compté ; le reste du lot est lu. Un lot qui ne se lit pas n'arrête jamais le cycle.
// Sans dépendance, dans Node comme dans un navigateur (globalThis.V2Tampon).
'use strict';
(function (racine) {
const ACTIONS = new Set(['rencontre', 'prelevement', 'capture', 'liberation', 'nourrissage', 'blessure', 'effarouchement', 'pillage', 'attaque', 'joueur_tombe']);
const MOYENS = new Set(['melee', 'distance', 'piege', 'feu', 'lumiere', 'bruit']), DISPOSITIFS = new Set(['piege', 'feu', 'lumiere', 'bruit']);
// (repris de la v1) ce qu'un compte fait compter au plus, par cycle et par population, de ce que les bêtes vivent ; l'activité normale
// d'un compte ; le plancher d'un jeu dans la règle des parts
const VECU = { tombes: 2, pillages: 5, prises: 4, blessures: 3, nourrissages: 12, activite: 60, plancher_jeu: 3000 };
const CLES_VECU = ['rencontres', 'prises', 'blessures', 'dispositif', 'distance', 'effarouchements', 'nourrissages', 'pillages', 'attaques', 'tombes'];
const VECUES = { rencontre: 'rencontres', prelevement: 'prises', capture: 'prises', blessure: 'blessures', effarouchement: 'effarouchements', nourrissage: 'nourrissages', pillage: 'pillages', attaque: 'attaques', joueur_tombe: 'tombes' };
const N_MAX = 1e4;
// les plafonds du monde (ceux du monde publié de la v1 : mondes/orvane/profil.json, au cycle 67) ; exposition_ref : l'activité normale
// d'un compte. echelle : combien de cycles de la v1 (de jours de jeu) un cycle de la V2 représente pour les joueurs. Les plafonds d'un
// compte (par_compte_cycle, VECU, exposition_ref, le plancher d'un jeu) en sont multipliés ; les parts ne changent pas. À 1, ce sont
// ceux de la v1 ; le lot K le règle sur la cadence du monde en ligne (un cycle par heure : 1/24).
const REGLES = { par_compte_cycle: 30, part_max_compte: 0.15, part_max_jeu: 0.5, part_max_liberation: 0.02, exposition_ref: VECU.activite, echelle: 1, ids_gardes: 10000 };
const INTERDITS = new Set(['__proto__', 'constructor', 'prototype']);
const dico = () => Object.create(null);
const chaine = (x, max = 200) => typeof x === 'string' && x.length > 0 && x.length <= max && !INTERDITS.has(x);
const fini = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;
const estObjet = x => x != null && typeof x === 'object' && !Array.isArray(x);
const entier = x => Number.isInteger(x) && x >= 0;

// (repris de la v1) les plafonds de part : c = p · Σ min(v_j, c) (un contributeur ne pèse jamais plus que p du total, plafonds
// compris), tant que les contributeurs sont assez nombreux pour que ce soit possible (n · p ≥ 1) ; sinon, p fois le total brut. Un
// contributeur garde toujours au moins « plancher ». v : [[clé, valeur ≥ 0]] → clé → facteur (1 : rien ne change)
function plafondPart(v, p, plancher = 0) {
  const f = dico(); for (const [c] of v) f[c] = 1;
  const n = v.length; if (p == null || n < 2) return f;
  const tri = v.map(x => x[1]).sort((a, b) => a - b), S0 = tri.reduce((a, x) => a + x, 0); let c = p * S0;
  if (n * p >= 1) { let S = 0; for (let k = 0; k <= n; k++) { const den = 1 - p * (n - k);
      if (den > 0) { const ck = p * S / den, lo = k > 0 ? tri[k - 1] : 0, hi = k < n ? tri[k] : Infinity; if (ck >= lo - 1e-9 && ck <= hi + 1e-9) { c = ck; break; } }
      if (k < n) S += tri[k]; } }
  const cap = Math.max(c, plancher);
  for (const [k, x] of v) if (x > cap && x > 0) f[k] = cap / x;
  return f;
}

// l'effectif d'une lignée dans une zone, d'après l'instantané qu'a lu le jeu (lignees[].zones)
const effectifDe = (X, lignee, zone) => { const l = X.lignees.get(lignee); return l && Array.isArray(l.zones) ? +l.zones[zone] || 0 : 0; };
// une pression telle qu'elle compte, ou null (une raison) : elle ne garde que des champs vérifiés
function valider(p, X) {
  if (!estObjet(p)) return 'une pression qui n\'est pas un objet';
  const type = p.type;
  if (!ACTIONS.has(type)) return `une action inconnue (${String(type).slice(0, 40)})`;
  if (!entier(p.lignee) || !X.lignees.has(p.lignee)) return `la lignée ${String(p.lignee).slice(0, 20)} n'est pas vivante`;
  if (!entier(p.zone) || p.zone >= X.nz) return `la zone ${String(p.zone).slice(0, 20)} n'existe pas (${X.nz} zones)`;
  const o = { type, lignee: p.lignee, zone: p.zone };
  // un retrait se dit en part (les contrats 1.0 à 1.4) ou en bêtes ; le reste, en bêtes (ou en fois)
  if ((type === 'prelevement' || type === 'capture') && p.n == null) { if (!fini(p.part, 0, 1)) return 'une part qui n\'est pas un nombre de 0 à 1'; o.part = p.part; o.n = p.part * effectifDe(X, p.lignee, p.zone); }
  else { if (!fini(p.n, 0, N_MAX)) return `un compte qui n'est pas un nombre de 0 à ${N_MAX}`; o.n = p.n; }
  if (MOYENS.has(p.moyen)) o.moyen = p.moyen;
  return o;
}

// AGRÉGER : les messages d'un cycle, de tous les jeux → ce que le monde applique. instantane : celui que le monde publiait (ses lignées
// vivantes et leurs effectifs par zone) ; etat : ce que le tampon garde d'un cycle à l'autre (les identifiants déjà lus) ; regles :
// par-dessus REGLES. Rend { pressions : les retraits, réunis par lignée et par zone ({ type: 'prelevement', lignee, zone, part }, ce
// que lit le monde, W.cycle(M, { pressions })), vecu : 'lignee:zone' → ce que la population a vécu, liberations : [{ lignee, zone, n }],
// rejetes : { messages, pressions, raisons }, doublons, etat }
function agreger(messages, instantane, etat = {}, regles = {}) {
  const R = { ...REGLES, ...regles };
  const X = { lignees: new Map((instantane && instantane.lignees || []).map(l => [l.id, l])), nz: instantane && instantane.carte ? instantane.carte.zones.length : 0 };
  const vus = new Set(etat.ids || []), ordre = (etat.ids || []).slice(), rejetes = { messages: 0, pressions: 0, raisons: dico() };
  let doublons = 0;
  const rejeter = r => { rejetes.pressions++; rejetes.raisons[r] = (rejetes.raisons[r] || 0) + 1; };
  // par compte : C[compte] = { jeu, pop: 'l:z' → { retrait (bêtes), liberation (bêtes), V (ce qu'elle a vécu) } }
  const parCompte = new Map();
  for (const msg of Array.isArray(messages) ? messages : []) {
    try {
      if (!estObjet(msg) || !Array.isArray(msg.pressions)) { rejetes.messages++; continue; }
      const jeu = chaine(msg.jeu, 120) ? msg.jeu : '';
      // un compte opaque ; sans lui (les messages 1.0 à 1.4), le jeu est son seul compte, et ses retraits gardent les règles d'avant
      // (leurs parts réunies, puis les 2 % du monde)
      const avecCompte = chaine(msg.compte, 300) || (typeof msg.compte === 'number' && Number.isFinite(msg.compte));
      const compte = avecCompte ? String(msg.compte) : '\u0000' + jeu;
      if (chaine(msg.id, 64)) { const k = jeu + '\u0000' + msg.id; if (vus.has(k)) { doublons++; continue; } vus.add(k); ordre.push(k); }
      // d'abord tout vérifier, puis compter : un message ne s'applique jamais à moitié
      const P = []; for (const p of msg.pressions) { const v = valider(p, X); if (typeof v === 'string') rejeter(v); else P.push(v); }
      const C = parCompte.get(compte) || { jeu, pop: new Map(), sans: !avecCompte }; parCompte.set(compte, C);
      for (const p of P) {
        const k = p.lignee + ':' + p.zone, T = C.pop.get(k) || { lignee: p.lignee, zone: p.zone, retrait: 0, liberation: 0, V: Object.fromEntries(CLES_VECU.map(c => [c, 0])) }; C.pop.set(k, T);
        if (p.type === 'prelevement' || p.type === 'capture') T.retrait += p.n;
        if (p.type === 'liberation') { T.liberation += p.n; continue; }
        const cle = VECUES[p.type], n = p.type === 'capture' ? 0.5 * p.n : p.n;
        T.V[cle] += n;
        if (cle === 'prises' || cle === 'blessures') { if (DISPOSITIFS.has(p.moyen)) T.V.dispositif += n; else if (p.moyen === 'distance') T.V.distance += n; }
      }
    } catch (e) { rejetes.messages++; }
  }
  // LES RETRAITS : par compte, au plus par_compte_cycle bêtes par population ; puis la part d'un compte, la part d'un jeu
  const e = R.echelle > 0 ? R.echelle : 1, capC = R.par_compte_cycle != null ? R.par_compte_cycle * e : Infinity;
  const retraits = new Map(), anciens = new Map();   // 'l:z' → [{ compte, jeu, n }] ; ce que demandent les messages sans compte
  const liberations = new Map();
  for (const [compte, C] of parCompte) for (const [k, T] of C.pop) {
    if (T.retrait > 0 && C.sans) { const x = anciens.get(k) || { T, n: 0 }; x.n += T.retrait; anciens.set(k, x); }
    else if (T.retrait > 0) { const L = retraits.get(k) || []; L.push({ compte, jeu: C.jeu, n: Math.min(T.retrait, capC), T }); retraits.set(k, L); }
    if (T.liberation > 0) { const x = liberations.get(k) || { lignee: T.lignee, zone: T.zone, n: 0 }; x.n += C.sans ? T.liberation : Math.min(T.liberation, capC); liberations.set(k, x); }
  }
  const pressions = [];
  for (const k of [...new Set([...retraits.keys(), ...anciens.keys()])].sort()) {
    const L = retraits.get(k) || [], A = anciens.get(k), { lignee, zone } = (L[0] || A).T, eff = effectifDe(X, lignee, zone);
    let n = A ? A.n : 0;
    if (L.length) {
      const fc = plafondPart(L.map(x => [x.compte, x.n]), R.part_max_compte);
      const parJeu = dico(); for (const x of L) parJeu[x.jeu] = (parJeu[x.jeu] || 0) + x.n * fc[x.compte];
      const fj = plafondPart(Object.entries(parJeu), R.part_max_jeu);
      n += L.reduce((s, x) => s + x.n * fc[x.compte] * fj[x.jeu], 0);
    }
    if (n > 0 && eff > 0) pressions.push({ type: 'prelevement', lignee, zone, part: Math.min(1, n / eff) });
  }
  // CE QUE LES POPULATIONS ONT VÉCU (repris de la v1, « vecu »)
  const pop = new Map();
  for (const [compte, C] of parCompte) for (const [k, T] of C.pop) {
    const V = { ...T.V };
    V.tombes = Math.min(V.tombes, VECU.tombes * e); V.pillages = Math.min(V.pillages, VECU.pillages * e); V.nourrissages = Math.min(V.nourrissages, VECU.nourrissages * e);
    { const mal0 = V.prises + V.blessures; V.prises = Math.min(V.prises, VECU.prises * e); V.blessures = Math.min(V.blessures, VECU.blessures * e); const q = mal0 > 0 ? (V.prises + V.blessures) / mal0 : 1; V.dispositif *= q; V.distance *= q; }
    V.dispositif = Math.min(V.dispositif, V.prises + V.blessures); V.distance = Math.min(V.distance, V.prises + V.blessures - V.dispositif);
    const tot = Math.max(V.rencontres, V.prises + V.blessures + V.effarouchements + V.nourrissages + V.pillages + V.attaques + V.tombes);
    if (!(tot > 0) || !Number.isFinite(tot)) continue;
    const ref = R.exposition_ref * e, a = tot > ref ? ref / tot : 1;
    const x = pop.get(k) || { L: [] }; x.L.push({ jeu: C.jeu, poids: tot * a, a, V }); pop.set(k, x);
  }
  const vecu = dico();
  for (const k of [...pop.keys()].sort()) {
    const { L } = pop.get(k), parJeu = dico(); for (const x of L) parJeu[x.jeu] = (parJeu[x.jeu] || 0) + x.poids;
    const fj = R.part_max_jeu != null ? plafondPart(Object.entries(parJeu), R.part_max_jeu, VECU.plancher_jeu * e) : null, K = Object.fromEntries(CLES_VECU.map(c => [c, 0]));
    for (const x of L) { const f = x.a * (fj ? fj[x.jeu] : 1); for (const c of CLES_VECU) K[c] += x.V[c] * f; }
    for (const c of CLES_VECU) K[c] = +K[c].toFixed(2);
    if (CLES_VECU.some(c => K[c] > 0)) vecu[k] = { ...K, comptes: L.length, jeux: Object.keys(parJeu).length };
  }
  // LES LIBÉRATIONS : au plus part_max_liberation de l'effectif
  const libs = [...liberations.keys()].sort().map(k => { const x = liberations.get(k), eff = effectifDe(X, x.lignee, x.zone); return { lignee: x.lignee, zone: x.zone, n: Math.min(x.n, R.part_max_liberation * eff) }; }).filter(x => x.n > 0);
  const ids = ordre.slice(-R.ids_gardes);
  const raisons = Object.keys(rejetes.raisons).length ? { ...rejetes.raisons } : {};
  return { pressions, vecu: { ...vecu }, liberations: libs, rejetes: { messages: rejetes.messages, pressions: rejetes.pressions, raisons }, doublons, etat: { ids } };
}

const API = { ACTIONS, MOYENS, DISPOSITIFS, VECU, CLES_VECU, REGLES, N_MAX, plafondPart, valider, agreger };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Tampon = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
