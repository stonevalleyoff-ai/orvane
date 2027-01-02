// Orvane V2, prototype — LA COGNITION (cognition.js)
// Une population n'a pas un cerveau par bête : elle a quelques REPRÉSENTANTS (les variantes d'une lignée), chacun un petit
// réseau de neurones (biologie.js : 359 poids, hérités), qui pense pour toutes les bêtes qu'il représente.
// Ce module fait vivre un représentant dans l'arène, le temps d'une EXPÉRIENCE (20 secondes, de jour puis de nuit, sur
// quelques scénarios) : il perçoit (voir, entendre, toucher), décide, agit par des PRIMITIVES — exercer une force, s'accrocher,
// émettre une onde, creuser, saisir ou lâcher un objet, et, au contact, prendre ce qu'il peut manger. Rien d'autre : ni
// « grimper », ni « écholocation », ni « leurre », ni « outil ». Si une bête grimpe, c'est que son corps le permet et que son
// cerveau a trouvé comment.
// Ce qu'il en sort : des taux (ce qu'il prend, par seconde, à l'abondance de référence ; le risque d'être pris), ce que ses
// gestes coûtent, et ce qu'il a fait (le temps sur la paroi, enfoui, à émettre, à porter…), que l'écologie et le compilateur lisent.
//
// APPRENDRE. Un cerveau ne fait pas que ce que ses gènes ont câblé : il apprend de ce qu'il vit.
//  - la règle : une perturbation des neurones de sortie (Fiete et Seung, 2006). La bête explore (un bruit sur ses gestes, à la
//    mesure de son gène d'exploration) ; chaque connexion garde une TRACE de ce qu'elle a fait varier les secondes d'avant ;
//    quand vient une RÉCOMPENSE meilleure qu'attendu, les variations récentes sont renforcées, pire qu'attendu, affaiblies ;
//  - la récompense n'est pas donnée par le moteur : elle vient des VALEURS INNÉES de la bête (biologie.js) — le goût de ce
//    qu'elle mange, l'aversion de la douleur (une chute, la morsure d'un chasseur), celle de l'effort. L'évolution choisit ce qui
//    récompense ; la vie, ce qu'on en fait ;
//  - l'ENFANCE : avant d'être éprouvée, la bête vit dans son habitat (deux expériences, de jour puis de nuit) en apprenant ;
//    adulte, elle explore moins mais apprend encore. Elle part des poids de son génome, plus, si elle imite, une part de la
//    TRADITION des siens dans cet habitat (monde.js : ce que leurs adultes ont appris) ;
//  - rien de ce qu'elle apprend ne passe dans ses gènes : ses petits repartent du génome (et de la tradition, s'ils imitent).
// La mémoire courte (trois neurones qui reviennent en entrée) vit le temps d'une expérience ; ce qui est appris vit une vie.
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('./commun.js') : racine.V2Commun, P = N ? require('./physique.js') : racine.V2Physique;
const B = N ? require('./biologie.js') : racine.V2Biologie, A = N ? require('./arene.js') : racine.V2Arene;
const { alea, graineDe, borner } = C;
const NE = B.CERVEAU.entrees, NC = B.CERVEAU.caches, NS = B.CERVEAU.sorties, N1 = B.CERVEAU.n1, NP = B.CERVEAU.poids - N1;   // NP : les poids qui apprennent
const EN = B.ENTREES, SO = B.SORTIES;
const DT = 0.1, PAS = 200;
// (le lot J) LA PEUR ET L'ATTRAIT APPRIS EN UNE FOIS (opt.peur ; monde.js, REGLES.peur). Chez les bêtes, une douleur qui suit ce
// qu'on voit suffit à le faire craindre (l'évitement appris en un essai : LeDoux 2000), et la nourriture qui suit un signe le fait
// rechercher. La bête garde, pour chaque classe de ce qu'elle perçoit (un petit corps, un grand, un son, un objet), une VALEUR de −1 à 1 :
//  - ce qui la change : la douleur et ce qu'elle mange (ses valeurs innées : le goût, l'aversion de la douleur), rapportés à ce qu'elle
//    percevait la seconde d'avant (une trace) ; l'écart à ce qu'elle en attendait déplace la valeur de chaque classe, à la mesure de sa
//    part dans la trace (Rescorla et Wagner 1972), d'un coup (VALEURS.rapide) ;
//  - l'extinction : ce qu'elle perçoit sans qu'il arrive rien perd sa valeur, lentement (VALEURS.extinction par pas) ;
//  - la réponse est innée : elle s'éloigne de ce qui vaut moins que rien, va vers ce qui vaut plus, de la force de ce qu'elle en attend
//    (sa valeur), à la mesure de la netteté de ce qu'elle perçoit ; elle prend le pas sur ce que voulait son cerveau, à la mesure de sa
//    force. Ses gènes de la douleur et de l'appétit jouent sur ce qu'elle apprend, non sur sa réponse (sinon ils compteraient deux fois).
//    Elle apprend QUOI craindre ; COMMENT fuir est à son corps ;
//  - la tradition les transmet : un jeune qui apprend des siens part de la valeur de leurs adultes, entière (grandir).
// Rien n'y nomme un joueur, un chasseur ou une proie : seulement ce que la bête perçoit, et ce qui lui arrive.
const VALEURS = { classes: ['petit', 'grand', 'son', 'objet'], trace: 0.9, rapide: 0.5, extinction: 0.002, creuser: 0.1 };   // (creuser : le lot N, opt.peurGestes)
const BASES_VALEURS = VALEURS.classes.map(c => EN[c]);
const APPRENDRE = {
  trace: 0.9,       // ce que garde la trace à chaque pas (un geste paie encore une seconde plus tard)
  attente: 0.02,    // la vitesse à laquelle la bête s'habitue à ce qu'elle reçoit (ce qu'elle attend)
  adulte: 0.3,      // la part de son exploration qu'un adulte garde
  borne: 8,         // un poids ne dépasse pas ±8
  pas: 0.3,         // ni ne bouge de plus de 0,3 en un pas
  enfance: 1,       // les scénarios de l'enfance (chacun de jour puis de nuit)
  correlation: 0.97 // le bruit de l'exploration dure : une bête essaie un geste quelques secondes, pas un pas
};
const GESTES = ['force_x', 'force_y', 'accroche', 'emission', 'creuser', 'saisir'], NG = GESTES.length;

// le réseau : une couche cachée, des tangentes hyperboliques ; `xi`, `sigma` : le bruit de l'exploration sur les sorties
// (n : les neurones actifs ; les autres restent à zéro)
function penser(w, e, h, s, xi, sigma, n = NC) {
  for (let j = 0; j < n; j++) { const o = j * (NE + 1); let a = w[o + NE]; for (let i = 0; i < NE; i++) a += w[o + i] * e[i]; h[j] = Math.tanh(a); }
  for (let k = 0; k < NS; k++) { const o = N1 + k * (NC + 1); let a = w[o + NC]; for (let j = 0; j < n; j++) a += w[o + j] * h[j]; s[k] = Math.tanh(sigma ? a + sigma * xi[k] : a); }
}

// PERCEVOIR : la lumière que renvoient les corps (petits : de quoi manger, une noix aussi ; grands : un danger) et les pierres, les
// sons (les pas des autres, le bruissement d'un insecte qui vole ou court, et l'écho de ce que la bête émet : des corps, des
// objets, de la paroi, du sol ou de l'eau, sauf ce qui revient avant la fin de son cri), le contact, sa vitesse, sa réserve, ce
// qu'elle tient — sous les conditions de l'arène : le feuillage cache, le vent porte ou freine les sons et couvre les plus
// faibles. La bête n'entend pas sa propre émission, seulement ce qui en revient ; le son arrive sans délai (le délai d'un écho,
// à 8 m, est sous le pas de temps).
function percevoir(f, D, ar, L, em, oreilles, e, reserve, memoire) {
  for (let i = 0; i < EN.memoire; i++) e[i] = 0;
  const cx = f.x, cy = f.y + f.r, cond = ar.cond, milieu = ar.milieu === 'eau' && f.y < ar.surface ? 'eau' : 'air';   // (le lot M) le son va dans l'eau
  if (!f.enfoui) {
    for (const it of ar.items) {
      if (!it.actif) continue;
      const dx = it.x - cx, dy = it.y + it.r - cy, d = Math.hypot(dx, dy);
      if (ar.lumiere > 0) P.quadrants(dx, dy, P.vu(L, D.yeux, ar.lumiere, it.r, d, cond), e, EN.petit);
      if (em.p > 0 && oreilles > 0) P.quadrants(dx, dy, P.echo(L, oreilles, em.p, em.f, it.r, d, milieu, cond), e, EN.son);
      if (it.bruit > 0 && oreilles > 0) P.quadrants(dx, dy, P.entendu(L, oreilles, it.bruit, 0.6, d, milieu, cond, cx - it.x), e, EN.son);   // le bruissement d'un insecte qui bouge
    }
    for (const o of ar.objets) {
      if (!o.actif || o.tenu) continue;
      const dx = o.x - cx, dy = o.y + o.r - cy, d = Math.hypot(dx, dy);
      // (le lot J) un feu se voit à sa propre lumière, et c'est un objet (comme une pierre), pas un petit corps
      if (o.type === 'feu') P.quadrants(dx, dy, P.vu(L, D.yeux, Math.max(1, ar.lumiere), o.r, d, cond), e, EN.objet);
      else if (ar.lumiere > 0) P.quadrants(dx, dy, P.vu(L, D.yeux, ar.lumiere, o.r, d, cond), e, o.type === 'pierre' ? EN.objet : EN.petit);
      if (em.p > 0 && oreilles > 0) P.quadrants(dx, dy, P.echo(L, oreilles, em.p, em.f, o.r, d, milieu, cond), e, EN.son);
    }
    // l'écho des surfaces : la paroi (à droite), le sol ou l'eau (en dessous)
    if (em.p > 0 && oreilles > 0) {
      if (ar.paroi && cond.paroi) e[EN.son] += P.echoSurface(L, oreilles, em.p, em.f, ar.largeur - cx, cond.paroi.echo, cond);
      const surEau = ar.eau > 0 && cx < ar.eau;
      e[EN.son + 3] += P.echoSurface(L, oreilles, em.p, em.f, cy, surEau ? L.matieres.eau.echo : cond.sol.echo, cond);
    }
  }
  for (const m of ar.mandataires) {
    if (!m.actif) continue;
    const c = m.corps, dx = c.x - cx, dy = c.y + c.r - cy, d = Math.hypot(dx, dy);
    if (!f.enfoui && !c.enfoui) {
      const v = P.vu(L, D.yeux, ar.lumiere, c.r, d, cond);
      if (c.m > 1.4 * f.m) P.quadrants(dx, dy, v, e, EN.grand); else if (c.m < 0.7 * f.m) P.quadrants(dx, dy, v, e, EN.petit);
      if (em.p > 0 && oreilles > 0) P.quadrants(dx, dy, P.echo(L, oreilles, em.p, em.f, c.r, d, milieu, cond), e, EN.son);
    }
    const pas = 0.02 * c.m * (Math.abs(c.vx) + Math.abs(c.vy));
    if (pas > 0 && oreilles > 0) P.quadrants(dx, dy, P.entendu(L, oreilles, pas, 0.1, d, milieu, cond, cx - c.x) * (f.enfoui ? 0.5 : 1), e, EN.son);
  }
  // le bruit de fond (le vent, un courant) couvre ce qui est trop faible
  if (oreilles > 0) { const b = P.bruitDeFond(L, oreilles, cond, milieu === 'eau' || (ar.eau > 0 && cx < ar.eau)) / 4; for (let i = EN.son; i < EN.son + 4; i++) e[i] = Math.max(0, e[i] - b); }
  for (let i = 0; i < 8; i++) e[i] = Math.log1p(200 * e[i]);
  for (let i = EN.objet; i < EN.objet + 4; i++) e[i] = Math.log1p(200 * e[i]);
  for (let i = EN.son; i < EN.son + 4; i++) e[i] = Math.log1p(1e5 * e[i]) / 2;
  e[EN.sol] = !f.enfoui && f.y <= 1e-6 ? 1 : 0;
  e[EN.paroi] = !f.enfoui && ar.paroi && f.x >= ar.largeur - f.r - 0.02 ? 1 : 0;   // toucher la paroi (accroché ou non)
  e[EN.vy] = borner(f.vy / 3, -1, 1);
  e[EN.reserve] = reserve;
  e[EN.enfoui] = f.enfoui ? 1 : 0;
  e[EN.tient] = f.tenu ? (f.tenu.type === 'pierre' ? 1 : -1) : 0;
  e[EN.memoire] = memoire[0]; e[EN.memoire + 1] = memoire[1]; e[EN.memoire + 2] = memoire[2];
}

// la situation, en quelques traits : ce que le compilateur tabule (et ce que rejoue un jeu)
//  le contact (sol, paroi, air, enfoui) × l'obscurité × un danger en vue × la direction de ce qui attire (aucune ou 4) × tenir
const NSITU = 4 * 2 * 2 * 5 * 2;
// LES ACTES (le lot E) : ce que fait la bête à chaque pas, en sept mots, pour les séquences du compilateur
const ACTES = ['bondir', 'courir', 's\'accrocher', 'émettre', 'creuser', 'saisir', 'attendre'], ACTE = { bondir: 0, courir: 1, accrocher: 2, emettre: 3, creuser: 4, saisir: 5, attendre: 6 };
// les enchaînements de deux et trois actes : la suite des actes, sans les répétitions (un acte qui dure est un seul acte), et ceux
// qui finissent là où la bête a pris quelque chose
function enchainements(films) {
  const n2 = {}, n3 = {}; let prises = 0, runs = 0;
  for (const { actes, prises: pp } of films) {
    if (!actes || !actes.length) continue;
    const run = [], debut = [];   // les actes sans répétition, et le pas où chacun commence
    for (let t = 0; t < actes.length; t++) if (!run.length || actes[t] !== run[run.length - 1]) { run.push(actes[t]); debut.push(t); }
    runs += run.length;
    const ou = t => { let lo = 0, hi = debut.length - 1; while (lo < hi) { const mi = (lo + hi + 1) >> 1; if (debut[mi] <= t) lo = mi; else hi = mi - 1; } return lo; };
    const cap = new Set(pp.map(ou)); prises += pp.length;
    for (let j = 0; j < run.length; j++) {
      const c = cap.has(j) ? 1 : 0;
      if (j >= 1) { const g = ACTES[run[j - 1]] + ' → ' + ACTES[run[j]]; (n2[g] = n2[g] || [0, 0])[0]++; n2[g][1] += c; }
      if (j >= 2) { const g = ACTES[run[j - 2]] + ' → ' + ACTES[run[j - 1]] + ' → ' + ACTES[run[j]]; (n3[g] = n3[g] || [0, 0])[0]++; n3[g][1] += c; }
    }
  }
  return { n2, n3, prises, runs };
}
function situation(e, f, ar) {
  const contact = f.enfoui ? 3 : f.surParoi ? 1 : f.y <= 1e-6 ? 0 : 2;
  const sombre = ar.lumiere < 0.15 ? 1 : 0;
  const danger = Math.max(e[4], e[5], e[6], e[7]) > 0.25 ? 1 : 0;
  let q = -1, mieux = 0.15;
  for (let k = 0; k < 4; k++) { const v = e[k] + e[8 + k]; if (v > mieux) { mieux = v; q = k; } }
  return (((contact * 2 + sombre) * 2 + danger) * 5 + (q + 1)) * 2 + (f.tenu ? 1 : 0);
}
const CONTACTS = ['sol', 'paroi', 'air', 'enfoui'], DIRECTIONS = ['aucune', 'droite', 'haut', 'gauche', 'bas'];
function decrireSituation(k) {
  const tient = k % 2, k2 = (k - tient) / 2;
  const q = k2 % 5, r = (k2 - q) / 5, danger = r % 2, r2 = (r - danger) / 2, sombre = r2 % 2, contact = (r2 - sombre) / 2;
  return { contact: CONTACTS[contact], sombre: !!sombre, danger: !!danger, attrait: DIRECTIONS[q], tient: !!tient };
}

// saisir l'objet le plus proche, s'il est à portée et pas trop lourd pour sa prise ; lâcher : il part avec la vitesse de la bête
function prendre(f, ar, D, L) {
  let mieux = null, dm = Infinity;
  for (const o of ar.objets) {
    if (!o.actif || o.tenu || o.m * L.gravite > D.tenir) continue;
    const d = Math.hypot(o.x - f.x, o.y + o.r - (f.y + f.r));
    if (d < f.r + o.r + 0.05 && d < dm) { dm = d; mieux = o; }
  }
  if (mieux) { mieux.tenu = true; f.tenu = mieux; }
}
function lacher(f) { const o = f.tenu; o.tenu = false; o.vx = f.vx; o.vy = f.vy; f.tenu = null; }

// UNE EXPÉRIENCE : un représentant, un habitat, un scénario (sa graine), le jour ou la nuit.
// opt : muet (sans émission), sourd (sans oreilles), aveugle (sans yeux), sansAccroche, sansCreuser, sansSaut, sansSaisir,
//       memoire (les trois entrées de mémoire tenues à ces valeurs : [0,0,0] l'éteint, sa moyenne la fige) — les contrefactuels ;
//       poids (les poids de départ : ceux d'une bête qui a déjà vécu ; sinon ceux du génome) ; apprendre (sa plasticité :
//       { eta, sigma, appetit, douleur, paresse } ; sans, elle n'apprend pas) ; garder (rendre les poids de la fin) ;
//       table (un pilote compilé à la place du cerveau) ; pilote (une fonction, pour les étalons) ; noter (tabuler les
//       décisions) ; trace (garder le film).
function experience(G, D, habitat, L, communaute, graine, nuit, opt = {}) {
  const R = alea(graine);
  const ar = A.creerArene(habitat, L, R, D, communaute, nuit, opt.conditions);
  const f = { x: 0.5 + R() * (ar.largeur - 1), y: 0, vx: 0, vy: 0, m: D.m, r: D.r, F: D.F, A: opt.sansAccroche ? 0 : D.A,
    vmax: D.vmax, peutCreuser: D.peutCreuser && !opt.sansCreuser, enfoui: false, surParoi: false, choc: 0, atterrissage: 0, tenu: null,
    contraste: opt.sansCouleur ? 1 : D.contraste ?? 1, toxine: opt.sansToxine ? 0 : D.toxine || 0,
    nage: D.nage, porteurs: D.plan ? D.plan.porteurs : 4 };
  // (le lot M) dans une eau, la bête part à mi-profondeur, son air plein ; ce qui respire l'eau (sa membrane) n'a pas à remonter
  const eauArene = ar.milieu === 'eau', br = D.nage ? D.nage.branchies : 0, apnee = D.nage ? D.nage.apnee : 6;
  if (eauArene) f.y = 0.5 * ar.surface;
  const joueur = opt.joueur ? A.ajouterJoueur(ar, f, opt.joueurSec ? { ...opt.joueur, sec: true } : opt.joueur, L) : null;   // (le lot J) un joueur dans l'arène ; (le lot N) sur la terre ferme
  // (le lot N, N1 : opt.chasseRegime) ce qu'elle attrape d'une proie ou d'un insecte qu'elle touche, à la mesure de ce qu'elle a de chasseur
  // (sa chair digérée : de 0 pour un brouteur pur à 1 pour un chasseur pur) ; sans la règle, tout ce qu'elle touche, comme avant
  const fChasse = opt.chasseRegime ? Math.max(0, Math.min(1, (D.digestion.chair - 0.2) / 0.7)) : 1;
  // (le lot J) ses valeurs apprises (VALEURS) : celles de sa vie jusqu'ici, ou rien ; vt : la trace de ce qu'elle a perçu de chaque classe
  const va = opt.peur ? Float64Array.from(opt.valeurs || [0, 0, 0, 0]) : null, vt = va ? new Float64Array(4) : null, plV = va ? D.plasticite : null;
  let air = apnee;
  const oreilles = opt.sourd ? 0 : D.oreilles, emMax = opt.muet ? 0 : D.emission;
  const Dp = opt.aveugle ? { ...D, yeux: 0 } : D;   // ce que la bête perçoit (sans yeux, elle ne voit rien)
  const e = new Float64Array(NE), h = new Float64Array(NC), s = new Float64Array(NS), memoire = opt.memoire ? opt.memoire.slice() : [0, 0, 0];
  // son cerveau pour cette expérience, et s'il apprend : le bruit de l'exploration a son propre hasard (il ne change pas celui de
  // l'arène : deux bêtes éprouvées sur le même scénario y trouvent le même monde)
  const w = Float64Array.from(opt.poids || G.cerveau), nAct = B.neurones(G);   // (ses neurones actifs : le lot D)
  const ap = opt.apprendre && opt.apprendre.eta > 0 && opt.apprendre.sigma > 0 && !opt.table && !opt.pilote ? opt.apprendre : null;
  const RB = ap ? alea(graineDe(graine, 'exploration')) : null, xi = new Float64Array(NS), trace = ap ? new Float64Array(NP) : null;
  let attendu = 0;
  const valeur = (pl, ins, pr) => pl * D.digestion.plantes * 0.6 + ins * D.digestion.chair * 0.4 + pr * D.digestion.chair * 3;
  const st = { duree: 0, mort: false, predateur: ar.mandataires.some(m => m.role === 'predateur'), nuit: !!nuit,
    captures: { plante: 0, insecte: 0, proie: 0 }, effort: 0, choc: 0,
    sol: 0, paroi: 0, air: 0, enfoui: 0, haut: 0, emettant: 0, puissance: 0, emettantImmobile: 0,
    capturesEmettant: 0, capturesImmobiles: 0, capturesParoi: 0, danger: 0, enfouiDanger: 0, sauts: 0, chemin: 0,
    bordEau: 0, piedParoi: 0, demiTours: 0, bascules: 0, memoire: [0, 0, 0], pensees: 0,
    tenu: 0, tenuPierre: 0, amandes: 0, casses: null, recompense: 0, noyade: 0, noye: false, seche: 0,   // où elle se tient, comment elle bouge, émet, porte
    joueur: joueur ? { d: 0, n: 0, proche: 0, decouvert: 0, coups: 0, appats: 0, contact: 0, feu: 0 } : null };   // (le lot J) ce qu'elle fait devant le joueur
  let sensPrecedent = 0, emettaitAvant = false;
  const table = opt.noter ? new Float64Array(NSITU * (NG + 1)) : null;
  // les actes, pas à pas (le lot E : les séquences du compilateur) ; une mesure, qui ne change rien à l'expérience
  const actes = opt.actes ? [] : null, prisesPas = opt.actes ? [] : null;
  const film = opt.trace ? { habitat, nuit: !!nuit, lumiere: ar.lumiere, paroi: ar.paroi, eau: ar.eau, r: f.r, conditions: ar.cond, images: [] } : null;
  let reserve = 0.6, em = { p: 0, f: D.frequence };
  for (let t = 0; t < PAS; t++) {
    percevoir(f, Dp, ar, L, em, oreilles, e, reserve, memoire);
    const k = situation(e, f, ar);
    let gx, gy, acc, emet, creuse, saisit;
    if (opt.pilote) ({ gx, gy, acc, emet, creuse, saisit } = opt.pilote(e, f, ar, t));
    else if (opt.table) {
      const T = opt.table[k] || opt.table.defaut;
      gx = T[0]; gy = T[1]; acc = T[2] > 0.5; emet = T[3]; creuse = T[4] > 0.5; saisit = T[5] > 0.5;
    } else {
      if (ap) { const c = APPRENDRE.correlation, c2 = Math.sqrt(1 - c * c); for (let q = 0; q < NS; q++) xi[q] = c * xi[q] + c2 * RB.normal(); }
      penser(w, e, h, s, xi, ap ? ap.sigma : 0, nAct);
      if (ap) {   // la trace : ce que chaque connexion vient de faire varier
        const l = APPRENDRE.trace;
        for (let q = 0; q < NS; q++) { const o = q * (NC + 1), x = xi[q]; for (let j = 0; j < NC; j++) trace[o + j] = l * trace[o + j] + x * h[j]; trace[o + NC] = l * trace[o + NC] + x; }
      }
      gx = s[SO.fx]; gy = s[SO.fy]; acc = s[SO.accroche] > 0; emet = Math.max(0, s[SO.emettre]); creuse = s[SO.creuser] > 0; saisit = s[SO.saisir] > 0;
      const mo = SO.memoire;
      st.memoire[0] += s[mo]; st.memoire[1] += s[mo + 1]; st.memoire[2] += s[mo + 2]; st.pensees++;
      if (!opt.memoire) { memoire[0] = s[mo]; memoire[1] = s[mo + 1]; memoire[2] = s[mo + 2]; }
    }
    if (opt.sansSaut && f.y <= 1e-6 && !f.surParoi) gy = Math.min(gy, 0.5);   // il ne peut plus bondir
    if (va) {   // (le lot J) la trace de ce qu'elle perçoit, et la réponse innée à ce qu'elle a appris à craindre ou à rechercher
      let rx = 0, ry = 0, peurF = 0;
      for (let c = 0; c < 4; c++) {
        const b = BASES_VALEURS[c], a = e[b] + e[b + 1] + e[b + 2] + e[b + 3];
        vt[c] = VALEURS.trace * vt[c] + a;
        // la réponse : vers ce qui vaut, loin de ce qui coûte, de la force de ce qu'elle en attend (sa valeur), à la mesure de la netteté de
        // ce qu'elle perçoit (a / (1 + a)) ; sa direction, celle d'où il vient
        if (a > 1e-9 && va[c] !== 0 && !opt.pilote) { const i = va[c] * (a / (1 + a)) / a; rx += i * (e[b] - e[b + 2]); ry += i * (e[b + 1] - e[b + 3]); if (va[c] < 0) peurF -= va[c] * (a / (1 + a)); }
      }
      // (le lot N, opt.peurGestes) la peur a les gestes des petites proies : une bête qui sait creuser s'enfouit devant ce qu'elle craint
      if (opt.peurGestes && f.peutCreuser && peurF > VALEURS.creuser && !opt.pilote) creuse = true;
      // la peur et l'attrait prennent le pas sur ce que voulait son cerveau, à la mesure de leur force (le cerveau garde le reste)
      if (rx || ry) { const r = Math.min(1, Math.hypot(rx, ry)); gx = borner((1 - r) * gx + rx, -1, 1); if (eauArene) gy = borner((1 - r) * gy + ry, -1, 1); }
    }
    if (opt.sansSaisir) saisit = false;
    if (table) { const o = k * (NG + 1); table[o]++; table[o + 1] += gx; table[o + 2] += gy; table[o + 3] += acc ? 1 : 0; table[o + 4] += emet; table[o + 5] += creuse ? 1 : 0; table[o + 6] += saisit ? 1 : 0; }
    em = { p: emet * emMax, f: D.frequence };
    // saisir, lâcher ; ce qu'elle tient pèse avec elle
    if (f.tenu && (!saisit || f.enfoui)) lacher(f);
    else if (!f.tenu && saisit && !f.enfoui) prendre(f, ar, D, L);
    f.m = D.m + (f.tenu ? f.tenu.m : 0);
    const poids = f.m * L.gravite;
    const etaitAuSol = f.y <= 1e-6, x0 = f.x, y0 = f.y;
    P.pasCorps(f, { fx: gx, fy: gy, accroche: acc, creuser: creuse }, ar, L, DT);
    if (f.tenu) { const o = f.tenu; o.x = borner(f.x, o.r, ar.largeur - o.r); o.y = f.y + 2 * f.r; o.vx = f.vx; o.vy = f.vy; }
    A.pasMonde(ar, f, em, L, R, DT);
    if (etaitAuSol && f.vy > 0) st.sauts++;
    st.chemin += Math.hypot(f.x - x0, f.y - y0);
    const dx = f.x - x0;
    if (Math.abs(dx) > 0.002) { if (sensPrecedent && Math.sign(dx) !== sensPrecedent) st.demiTours++; sensPrecedent = Math.sign(dx); }
    if (!f.enfoui && ar.eau > 0 && Math.abs(f.x - ar.eau) < 0.5) st.bordEau++;
    if (!f.enfoui && ar.paroi && f.x >= ar.largeur - f.r - 0.03) st.piedParoi++;
    const emetMaintenant = em.p > 0 && emet > 0.1;
    if (t > 0 && emetMaintenant !== emettaitAvant) st.bascules++;
    emettaitAvant = emetMaintenant;
    if (f.tenu) { st.tenu++; if (f.tenu.type === 'pierre') st.tenuPierre++; }
    // ce que coûtent les gestes, en part du métabolisme de base
    const effort = 0.4 * (Math.abs(gx) + Math.abs(gy)) * (f.enfoui ? 0.2 : 1) * (f.m / D.m) + (acc && f.A > 0 ? 0.25 * Math.min(1, f.A / poids) : 0) + 0.2 * (em.p > 0 ? emet : 0)
      + (f.creuse ? 0.6 * ar.cond.sol.durete : 0);   // creuser un sol dur coûte ; porter une charge aussi
    st.effort += effort;
    st.choc += f.choc;
    let douleur = f.choc > 0 ? Math.min(2, f.choc / D.m / 5) : 0;   // une chute qui blesse
    const immobile = Math.abs(f.vx) + Math.abs(f.vy) < 0.15 * f.vmax;
    if (f.enfoui) st.enfoui++; else if (f.surParoi) st.paroi++; else if (f.y <= 1e-6) st.sol++; else st.air++;
    if (f.y > 0.5) st.haut++;
    if (em.p > 0 && emet > 0.1) { st.emettant++; st.puissance += emet; if (immobile) st.emettantImmobile++; }
    const danger = Math.max(e[4], e[5], e[6], e[7]) > 0.25;
    if (danger) { st.danger++; if (f.enfoui) st.enfouiDanger++; }
    reserve = Math.max(0, reserve - 0.002);
    // (le lot M) RESPIRER. Un corps respire l'air par ses poumons (1 − br) et l'eau par sa membrane (br). À l'air, seuls ses poumons
    // servent (la membrane sèche) ; dans l'eau, seule sa membrane. Ce qui manque s'épuise de son souffle (son apnée) ; ce qui suffit le
    // rend. À bout de souffle, elle souffre ; quatre secondes de plus, elle suffoque : dans l'eau, elle se noie ; à l'air, une bête
    // d'eau meurt aussi. Sous la banquise, l'air n'est qu'à ses trous.
    if (L.corps_eau && (eauArene || br > 0)) {
      // (à fleur d'eau, les deux servent ; sous la glace, il n'y a pas de fleur d'eau)
      const fleur = eauArene && f.y >= ar.surface - f.r && (!ar.glace || f.x > ar.largeur * ar.glace);
      const sousEau = eauArene ? !fleur : ar.eau > 0 && f.x < ar.eau && f.y <= 1e-6;
      const prend = fleur ? Math.max(br, 1 - br) : sousEau ? br : 1 - br;
      if (prend >= 0.5) air = Math.min(apnee, air + 4 * DT * prend); else air -= DT * (1 - 2 * prend);
      if (air <= 0) { douleur += 0.5; st.noyade++; if (!sousEau) st.seche++; if (st.noyade > 40) { st.mort = true; st.noye = true; } }
    }
    // prendre : au contact, ce qu'on peut manger
    const avant = { pl: st.captures.plante, ins: st.captures.insecte, pr: st.captures.proie };
    if (!f.enfoui) {
      const cx = f.x, cy = f.y + f.r;
      let pris = 0;
      for (const it of ar.items) {
        if (!it.actif) continue;
        const d = Math.hypot(it.x - cx, it.y + it.r - cy);
        if (d < f.r + it.r + 0.04 && R() < (it.type === 'plante' ? 0.5 : it.type === 'insecte' ? 0.6 * fChasse : 0.6)) {
          it.actif = false; it.attente = it.type === 'plante' ? 5 : 3; pris++;
          if (it.type === 'amande') { st.captures.plante += A.AMANDE.valeur; st.amandes++; reserve = Math.min(1, reserve + 0.15); }
          else if (it.type === 'appat') {   // (le lot J) ce que le joueur a posé : de la chair pour qui en mange, des graines sinon
            if (D.digestion.chair > D.digestion.plantes) { st.captures.proie++; reserve = Math.min(1, reserve + 0.3); } else { st.captures.plante += A.AMANDE.valeur; reserve = Math.min(1, reserve + 0.15); }
            st.joueur.appats++;
          }
          else { st.captures[it.type]++; reserve = Math.min(1, reserve + (it.type === 'plante' ? 0.06 : 0.04)); }
        }
      }
      for (const m of ar.mandataires) {
        if (!m.actif || m.corps.enfoui) continue;
        const c = m.corps, d = Math.hypot(c.x - cx, c.y + c.r - cy);
        if (m.role === 'joueur') {   // (le lot J) il frappe ce qu'il atteint, une fois par seconde : une douleur, sans la tuer
          const fait = m.joueur.fait;
          if (fait === 'frappe' && d <= f.r + c.r + A.JOUEUR.portee && t >= m.coupPret) { douleur += 1; st.joueur.coups++; m.coupPret = t + Math.round(1 / DT); }
          // de loin : un coup toutes les trois secondes, s'il la voit (le jour ; la nuit, à la portée de sa lampe)
          if (fait === 'tir' && t >= m.coupPret && (ar.lumiere > 0.2 || d < A.JOUEUR.tir.lampe) && P.vu(L, 1, Math.max(ar.lumiere, 0.3), f.r, d, ar.cond) * (f.contraste ?? 1) > 0.004) { douleur += 1; st.joueur.coups++; m.coupPret = t + Math.round(A.JOUEUR.tir.periode / DT); }
          // il se laisse faire : tenu trois secondes au contact, il tombe ; il nourrit qui mange de la chair
          if (fait === 'tombe' && d <= f.r + c.r + 0.05) { m.tenu = (m.tenu || 0) + DT; if (m.tenu >= A.JOUEUR.tombe) { m.actif = false; st.joueur.tombes = (st.joueur.tombes || 0) + 1; if (D.digestion.chair > D.digestion.plantes) { st.captures.proie += 2; reserve = Math.min(1, reserve + 0.6); pris++; } } }
          continue;
        }
        if (d > f.r + c.r + 0.05) continue;
        if (m.role === 'proie' && R() < 0.15 * (1 - 0.8 * m.desc.carapace) * fChasse) { m.actif = false; m.attente = 6; st.captures.proie++; pris++; reserve = Math.min(1, reserve + 0.3); }
        if (m.role === 'predateur' && !m.ignore && (eauArene || f.y < 2 * c.r + 0.2 || c.surParoi)) {
          if (R() < 0.12 * (1 - 0.8 * D.carapace)) { st.mort = true; douleur += 2; } else douleur += 0.5;   // la morsure, même manquée, fait mal
        }
      }
      // (le lot J) le feu brûle ce qui le touche : une douleur par seconde au contact
      for (const o of ar.objets) if (o.type === 'feu' && o.actif && Math.hypot(o.x - cx, o.r - cy) < f.r + o.r && t >= o.brule) { douleur += 1; o.brule = t + Math.round(1 / DT); if (st.joueur) st.joueur.brulures = (st.joueur.brulures || 0) + 1; }
      if (pris) { if (em.p > 0 && emet > 0.1) st.capturesEmettant += pris; if (immobile) st.capturesImmobiles += pris; if (f.surParoi || f.x >= ar.largeur - f.r - 0.05 && f.y > 0.3) st.capturesParoi += pris; }
      if (pris && prisesPas) prisesPas.push(actes.length);
    }
    if (actes) actes.push(creuse && (f.enfoui || f.creuse) ? ACTE.creuser : em.p > 0 && emet > 0.1 ? ACTE.emettre : etaitAuSol && f.vy > 0 ? ACTE.bondir
      : f.tenu ? ACTE.saisir : f.surParoi ? ACTE.accrocher : Math.abs(dx) > 0.3 * f.vmax * DT ? ACTE.courir : ACTE.attendre);
    // (le lot J) ce que ses valeurs apprennent : la douleur et ce qu'elle mange, rapportés à ce qu'elle percevait la seconde d'avant
    if (va && ap) {
      const us = Math.tanh(plV.appetit * valeur(st.captures.plante - avant.pl, st.captures.insecte - avant.ins, st.captures.proie - avant.pr) - plV.douleur * douleur);
      const Z = vt[0] + vt[1] + vt[2] + vt[3];
      if (Z > 1e-9) {
        if (us !== 0) { let pred = 0; for (let c = 0; c < 4; c++) pred += va[c] * vt[c] / Z; const d = us - pred; for (let c = 0; c < 4; c++) va[c] = borner(va[c] + VALEURS.rapide * (vt[c] / Z) * d, -1, 1); }
        else for (let c = 0; c < 4; c++) va[c] -= VALEURS.extinction * (vt[c] / Z) * va[c];
      }
    }
    // LA RÉCOMPENSE, selon ses valeurs, et ce qu'elle en apprend : meilleure qu'attendu, les variations récentes se renforcent
    if (ap) {
      const r = ap.appetit * valeur(st.captures.plante - avant.pl, st.captures.insecte - avant.ins, st.captures.proie - avant.pr) - ap.douleur * douleur - ap.paresse * 0.05 * effort;
      const d = r - attendu; attendu += APPRENDRE.attente * d;
      st.recompense += r;
      if (d !== 0) { const c = ap.eta * d, pas = APPRENDRE.pas, b = APPRENDRE.borne; for (let i = 0; i < NP; i++) w[N1 + i] = borner(w[N1 + i] + borner(c * trace[i], -pas, pas), -b, b); }
    }
    if (film && t % 2 === 0) film.images.push([+f.x.toFixed(2), +f.y.toFixed(2), f.enfoui ? 1 : 0, +(em.p > 0 ? emet : 0).toFixed(2),
      ar.items.filter(i => i.actif).map(i => [+i.x.toFixed(2), +i.y.toFixed(2), i.type === 'plante' ? 0 : i.type === 'amande' ? 2 : 1]),
      ar.mandataires.filter(m => m.actif).map(m => [+m.corps.x.toFixed(2), +m.corps.y.toFixed(2), m.role === 'predateur' ? 1 : 0, +m.corps.r.toFixed(2), m.corps.enfoui ? 1 : 0]),
      ar.objets.filter(o => o.actif).map(o => [+o.x.toFixed(2), +o.y.toFixed(2), o.type === 'pierre' ? 0 : 1, +o.r.toFixed(3), o.tenu ? 1 : 0])]);
    if (joueur) {
      const d = Math.hypot(joueur.corps.x - f.x, joueur.corps.y + joueur.corps.r - f.y - f.r); st.joueur.d += d; st.joueur.n++; if (d < 1.5) { st.joueur.proche++; if (!f.enfoui) st.joueur.decouvert++; }
      // la distance de fuite : où était le joueur quand elle s'est mise à s'éloigner de lui, vite, alors qu'il venait vers elle
      if (st.joueur.fuite == null && !joueur.perdu && joueur.corps.vx * (f.x - joueur.corps.x) < -0.1 && f.vx * (f.x - joueur.corps.x) > 0.3 * f.vmax) st.joueur.fuite = +d.toFixed(3);
      if (joueur.perdu && st.joueur.echappe == null) st.joueur.echappe = +(t * DT).toFixed(1);
      if (joueur.actif && d <= f.r + joueur.corps.r + 0.05) st.joueur.contact++;   // au contact du joueur (qu'elle soit venue, ou lui)
      for (const o of ar.objets) if (o.type === 'feu' && Math.abs(o.x - f.x) < 1) { st.joueur.feu++; break; }   // à moins d'un mètre du feu
    }
    st.duree += DT;
    if (st.mort) break;
  }
  st.casses = { ...ar.casses };
  if (film) { film.mort = st.mort; film.captures = { ...st.captures }; film.amandes = st.amandes; }
  if (va) st.valeurs = Array.from(va, x => +x.toFixed(6));
  return { st, table, film, poids: opt.garder ? w : null, valeurs: va ? Array.from(va) : null, actes: actes ? { actes, prises: prisesPas } : null };
}

// (le lot J, J2) le joueur d'une expérience de l'enfance d'un jeune du troupeau que des joueurs rencontrent (monde.js) : avec la
// probabilité p (son exposition), un joueur, qui fait ce que les joueurs font à ce troupeau (parts : la part de chaque façon de faire) ;
// tiré de la graine de l'expérience, sans rien changer au hasard de l'arène
function joueurDe(JL, g, nuit) {
  if (!JL || !(JL.p > 0)) return null;
  const R = alea(graineDe(g, 'joueur', nuit ? 1 : 0));
  if (R() >= JL.p) return null;
  const F = A.JOUEUR.facons, tot = F.reduce((s, f) => s + (JL.parts[f] || 0), 0);
  if (!(tot > 0)) return null;
  let u = R() * tot; for (const f of F) { u -= JL.parts[f] || 0; if (u <= 0) return { fait: f }; }
  return { fait: F[F.length - 1] };
}
// GRANDIR : l'enfance d'une bête qui apprend, dans un habitat. Elle part de son génome (plus ce qu'elle imite de la tradition des
// siens), vit et apprend ; rend ses poids d'adulte et ce qu'elle a acquis (l'écart à son génome, sur les poids qui apprennent).
// null si elle n'apprend pas (sans plasticité, ou naïve).
// opt : conditions, tradition (l'acquis moyen des adultes de sa lignée ici), sansTradition, naif, sansApprendre, enfance (ses graines)
function grandir(G, habitat, L, communaute, graines, opt = {}) {
  const env = B.milieu(opt.conditions ? opt.conditions.temperature : null);   // le milieu où le corps se développe (le lot D)
  const D = opt.D || B.developper(G, L, 1, { env }), pl = D.plasticite;
  const apprend = !(opt.naif || opt.sansApprendre || !(pl.eta > 0 && pl.sigma > 0));
  if (!apprend && !opt.mesurerJeune) return null;
  // l'enfance se vit avec le corps du jeune (le même programme, lu à l'âge jeune : l'adulte en petit, ou tout autre chose)
  const DJ = opt.DJ || B.developper(G, L, 0, { env });
  let w = Float64Array.from(G.cerveau);
  const tr = apprend && !opt.sansTradition && opt.tradition && pl.imitation > 0 ? opt.tradition : null;
  if (tr) for (let i = 0; i < NP; i++) w[N1 + i] = borner(w[N1 + i] + pl.imitation * tr[i], -APPRENDRE.borne, APPRENDRE.borne);
  // (le lot J) ses valeurs (la peur et l'attrait appris) : elle part de celles des adultes des siens (au bout de leur tradition), entières.
  // Ce que font ses gestes, un jeune n'en imite qu'une part ; ce que craignent les siens, il l'apprend comme il l'apprendrait lui-même, en
  // une fois, en les voyant s'alarmer (Curio et al. 1978 ; Griffin 2004). Elle les garde d'une expérience à l'autre de son enfance
  let va = opt.peur ? [0, 0, 0, 0] : null;
  if (va && tr && tr.length >= NP + 4) va = va.map((_, c) => tr[NP + c]);
  const enfance = opt.enfance || Array.from({ length: APPRENDRE.enfance }, (_, k) => graineDe(graines[0], 'enfance', k));
  // ce que le jeune prend et risque (pour l'écologie : les jeunes ne mangent pas forcément comme les adultes)
  const J = { duree: 0, expo: 0, morts: 0, jour: { duree: 0, plante: 0, insecte: 0, proie: 0 }, nuit: { duree: 0, plante: 0, insecte: 0, proie: 0 } };
  for (const g of enfance) for (const nuit of [false, true]) {
    const x = experience(G, DJ, habitat, L, communaute, g, nuit, { conditions: opt.conditions, apprendre: apprend ? pl : null, poids: w, garder: true, peur: opt.peur, valeurs: va, joueur: joueurDe(opt.joueurLocal, g, nuit), chasseRegime: opt.chasseRegime, peurGestes: opt.peurGestes, joueurSec: opt.joueurSec });
    if (apprend) w = x.poids;
    if (va && apprend) va = x.valeurs;
    const st = x.st, pm = J[nuit ? 'nuit' : 'jour'];
    pm.duree += st.duree; for (const k of ['plante', 'insecte', 'proie']) pm[k] += st.captures[k];
    J.duree += st.duree; if (st.predateur) { J.expo += st.duree; if (st.mort) J.morts++; }
  }
  const jeune = { taux: Object.fromEntries(['jour', 'nuit'].map(m => [m, Object.fromEntries(['plante', 'insecte', 'proie'].map(k => [k, J[m][k] / Math.max(J[m].duree, 1e-9)]))])),
    risque: J.expo > 0 ? (J.morts + 0.2) / (J.expo + 10) : 0, masse: DJ.m };
  if (!apprend) return { poids: null, acquis: null, imite: false, jeune };
  const acquis = new Array(NP + (va ? 4 : 0));
  for (let i = 0; i < NP; i++) acquis[i] = w[N1 + i] - G.cerveau[N1 + i];
  if (va) for (let c = 0; c < 4; c++) acquis[NP + c] = va[c];   // (le lot J) ses valeurs entrent dans la tradition avec ce qu'elle a appris
  return { poids: w, acquis, imite: !!tr, jeune, valeurs: va };
}
const ampleur = a => a ? a.reduce((s, x) => s + Math.abs(x), 0) / a.length : 0;

// ÉVALUER un représentant dans un habitat : il grandit (s'il apprend), puis il est éprouvé, adulte, sur plusieurs scénarios, de
// jour et de nuit (chaque expérience part de ses poids d'adulte : ce qu'il apprend dans l'une ne passe pas dans l'autre).
// opt.poids : des poids d'adulte déjà grandis (le compilateur les réutilise pour ses contrefactuels) ; opt.exploreAdulte : la part
// de son exploration qu'un adulte garde (APPRENDRE.adulte si rien n'est dit ; à 0, l'adulte n'explore ni n'apprend plus).
function evaluer(G, habitat, L, communaute, graines, opt = {}) {
  const D = opt.Dcorps || B.developper(G, L, 1, { env: B.milieu(opt.conditions ? opt.conditions.temperature : null) }), pl = D.plasticite;   // opt.Dcorps : un corps contrefactuel (le compilateur)
  const enfant = opt.poids ? { poids: opt.poids, acquis: opt.acquis || null, valeurs: opt.valeursAdulte || null } : grandir(G, habitat, L, communaute, graines, { ...opt, D });
  const adulte = enfant && enfant.poids ? enfant : null, jeune = enfant ? enfant.jeune || null : null;
  const fa = opt.exploreAdulte ?? APPRENDRE.adulte;
  const apprend = adulte && !opt.naif && !opt.sansApprendre && fa > 0 ? { ...pl, sigma: pl.sigma * fa } : null;
  const oe = { ...opt, poids: adulte ? adulte.poids : null, apprendre: apprend, garder: false, valeurs: opt.peur ? (adulte && adulte.valeurs) || null : null };
  const S = { duree: 0, morts: 0, expoPred: 0, captures: { plante: 0, insecte: 0, proie: 0 }, effort: 0, choc: 0, pas: 0,
    parMoment: { jour: { duree: 0, plante: 0, insecte: 0, proie: 0 }, nuit: { duree: 0, plante: 0, insecte: 0, proie: 0 } },
    sol: 0, paroi: 0, air: 0, enfoui: 0, haut: 0, emettant: 0, puissance: 0, emettantImmobile: 0, capturesEmettant: 0, capturesImmobiles: 0,
    capturesParoi: 0, danger: 0, enfouiDanger: 0, sauts: 0, chemin: 0, bordEau: 0, piedParoi: 0, demiTours: 0, bascules: 0,
    memoire: [0, 0, 0], pensees: 0, jour: { duree: 0, prises: 0 }, nuitS: { duree: 0, prises: 0 },
    tenu: 0, tenuPierre: 0, amandes: 0, casses: { chute: 0, pierre: 0, corps: 0 }, recompense: 0, noyade: 0, noyes: 0, seche: 0, n: 0 };
  const table = opt.noter ? new Float64Array(NSITU * (NG + 1)) : null;
  const val = c => c.plante * D.digestion.plantes * 0.6 + c.insecte * D.digestion.chair * 0.4 + c.proie * D.digestion.chair * 3;
  const parScenario = [], films = opt.actes ? [] : null;
  for (const g of graines) for (const nuit of [false, true]) {
    const { st, table: t, actes: ac } = experience(G, D, habitat, L, communaute, g, nuit, oe);
    if (films && ac) films.push(ac);
    S.duree += st.duree; S.pas += Math.round(st.duree / DT); S.n++; S.noyade += st.noyade; S.seche += st.seche; if (st.noye) S.noyes++;
    if (st.predateur) { S.expoPred += st.duree; if (st.mort) S.morts++; }
    for (const k of ['plante', 'insecte', 'proie']) S.captures[k] += st.captures[k];
    const pm = S.parMoment[nuit ? 'nuit' : 'jour']; pm.duree += st.duree; for (const k of ['plante', 'insecte', 'proie']) pm[k] += st.captures[k];
    for (const k of ['effort', 'choc', 'sol', 'paroi', 'air', 'enfoui', 'haut', 'emettant', 'puissance', 'emettantImmobile', 'capturesEmettant', 'capturesImmobiles', 'capturesParoi', 'danger', 'enfouiDanger', 'sauts', 'chemin', 'bordEau', 'piedParoi', 'demiTours', 'bascules', 'pensees', 'tenu', 'tenuPierre', 'amandes', 'recompense']) S[k] += st[k];
    for (const k of ['chute', 'pierre', 'corps']) S.casses[k] += st.casses[k];
    for (let i = 0; i < 3; i++) S.memoire[i] += st.memoire[i];
    const J = nuit ? S.nuitS : S.jour; J.duree += st.duree; J.prises += val(st.captures);
    if (!nuit) parScenario.push({ jour: val(st.captures) / Math.max(st.duree, 1e-9), mortJ: st.mort });
    else { const x = parScenario[parScenario.length - 1]; x.nuit = val(st.captures) / Math.max(st.duree, 1e-9); x.mortN = st.mort; }
    if (table) for (let i = 0; i < table.length; i++) table[i] += t[i];
  }
  const T = Math.max(S.duree, 1e-9), n = Math.max(S.pas, 1);
  return {
    habitat,
    // les taux de prise par seconde, ensemble, et le jour et la nuit à part (l'écologie les pèse par la durée du jour de chaque zone)
    taux: { plante: S.captures.plante / T, insecte: S.captures.insecte / T, proie: S.captures.proie / T,
      jour: Object.fromEntries(['plante', 'insecte', 'proie'].map(k => [k, S.parMoment.jour[k] / Math.max(S.parMoment.jour.duree, 1e-9)])),
      nuit: Object.fromEntries(['plante', 'insecte', 'proie'].map(k => [k, S.parMoment.nuit[k] / Math.max(S.parMoment.nuit.duree, 1e-9)])) },
    // (le lot M : une noyade est une mort ; une membrane qui sèche hors de l'eau, un risque)
    risque: (S.expoPred > 0 ? (S.morts + 0.2) / (S.expoPred + 10) : 0) + 0.05 * S.noyes / Math.max(1, S.n) + 0.03 * S.seche / n,
    effort: S.effort / n, choc: S.choc / T / D.m,
    gain: { jour: S.jour.prises / Math.max(S.jour.duree, 1e-9), nuit: S.nuitS.prises / Math.max(S.nuitS.duree, 1e-9) },
    scenarios: parScenario,
    comportement: {
      sol: S.sol / n, paroi: S.paroi / n, air: S.air / n, enfoui: S.enfoui / n, haut: S.haut / n,
      emission: S.emettant / n, puissance: S.emettant ? S.puissance / S.emettant : 0, emissionImmobile: S.emettant ? S.emettantImmobile / S.emettant : 0,
      prises: S.captures.plante + S.captures.insecte + S.captures.proie,
      prisesEmettant: S.capturesEmettant, prisesImmobiles: S.capturesImmobiles, prisesParoi: S.capturesParoi,
      danger: S.danger / n, enfouiDanger: S.danger ? S.enfouiDanger / S.danger : 0, sauts: S.sauts / T, vitesse: S.chemin / T,
      bordEau: S.bordEau / n, piedParoi: S.piedParoi / n, demiTours: S.demiTours / T * 60, salves: S.bascules / T * 30,   // demi-tours et salves par minute
      tient: S.tenu / n, tientPierre: S.tenuPierre / n, amandes: S.amandes, casses: S.casses,   // porter, et les noix cassées (par une chute, une pierre, un corps)
      ...(S.noyade || S.noyes || S.seche ? { noyade: S.noyade / n, noyes: S.noyes / Math.max(1, S.n), seche: S.seche / n } : {})   // (le lot M)
    },
    memoire: S.memoire.map(v => S.pensees ? v / S.pensees : 0),   // la moyenne de ce que sa mémoire contient
    // ce qu'elle a appris : l'écart moyen de ses poids d'adulte à son génome ; et ce que lui valent ses récompenses
    apprentissage: { appris: ampleur(adulte && adulte.acquis), imite: !!(adulte && adulte.imite), recompense: S.recompense / T },
    acquis: adulte ? adulte.acquis : null, poids: opt.garderPoids && adulte ? adulte.poids : undefined,
    ...(opt.peur ? { valeurs: adulte && adulte.valeurs ? adulte.valeurs.map(x => +x.toFixed(6)) : null } : {}),   // (le lot J) ses valeurs d'adulte
    jeune,   // ce que le jeune a pris et risqué pendant son enfance (s'il l'a vécue)
    table,
    enchainements: films ? enchainements(films) : null   // les enchaînements d'actes (le lot E)
  };
}

// la table d'un pilote compilé : la moyenne des gestes du cerveau dans chaque situation
function compilerTable(table) {
  const T = {}; let n = 0; const tot = new Array(NG).fill(0);
  for (let k = 0; k < NSITU; k++) {
    const o = k * (NG + 1), c = table[o];
    if (c < 3) continue;
    T[k] = Array.from({ length: NG }, (_, i) => table[o + 1 + i] / c);
    for (let i = 0; i < NG; i++) tot[i] += table[o + 1 + i]; n += c;
  }
  T.defaut = n ? tot.map(v => v / n) : new Array(NG).fill(0);
  return T;
}

const API = { VALEURS, joueurDe, DT, PAS, APPRENDRE, GESTES, NP, penser, percevoir, situation, decrireSituation, NSITU, ACTES, enchainements, experience, grandir, evaluer, compilerTable, ampleur };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Cognition = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
