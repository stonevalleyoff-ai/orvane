// Orvane V2, prototype — LA BIOLOGIE (biologie.js)
// Un génome unique et ouvert par bête représentative. Depuis le lot C, il ne décrit plus un corps : il le CONSTRUIT.
//  - morphologique : un AXE de segments, et un petit réseau de GÈNES RÉGULATEURS. Chacun s'exprime selon la place sur l'axe (de
//    la tête à la queue), l'âge (jeune ou adulte) et les autres gènes ; là où il s'exprime, ce qu'il fait s'additionne : une
//    excroissance, sa longueur, son épaisseur, du muscle, de l'accroche, de la membrane, une plaque, un œil, une oreille, une
//    fourche au bout, le volume du segment, une excroissance seule au milieu plutôt qu'une paire. Rien n'est nommé : une paire
//    d'excroissances accrocheuses n'est pas « des pattes adhésives », une fourche n'est pas « une main ». Un gène qui se duplique
//    puis dérive fait une structure nouvelle ; un gène agit sur plusieurs parties ; un segment de plus porte ce que les gènes y
//    expriment. L'isolation (un pelage, de la graisse) ;
//  - sensoriel : les yeux et les oreilles sont des segments où s'expriment les gènes qui les font ; la fréquence propre de ce
//    que les membranes font vibrer ;
//  - physiologique : le métabolisme (plus de force et de vitesse, pour plus de dépense), la fécondité, la digestion des
//    plantes (celle de la chair en est le revers), la part des petits nés de deux parents (le sexe) ;
//  - neurologique : les poids d'un petit cerveau (cognition.js), hérités et mutés comme le reste ; et sa façon d'APPRENDRE :
//    combien ses poids bougent avec ce qu'il vit (l'apprentissage), combien il essaie au hasard (l'exploration), combien il
//    prend de ce que les siens savent (l'imitation), et ce qui compte pour lui (ses valeurs innées : le goût de manger,
//    l'aversion de la douleur, celle de l'effort). Le génome ne dit pas QUOI apprendre, seulement comment et ce qui récompense.
// Le DÉVELOPPEMENT lit le génome à un âge et en fait un GRAPHE ANATOMIQUE : des segments et des membres (leur longueur, leur rayon,
// leur volume, leur masse), leurs attaches et leurs articulations (leurs degrés de liberté), leurs capteurs et leurs actionneurs.
// La masse n'est pas un gène : elle vient des volumes. Du graphe viennent la force, l'accroche, la vitesse, l'émission, la
// carapace, ce que le corps coûte. Les lois (physique.js) disent ce que ce corps peut faire ; la biologie ne le sait pas d'avance.
// Ce qui est hérité (le génome) n'est pas ce qui est appris : ce qu'un cerveau apprend dans sa vie (cognition.js) ne passe
// jamais dans le génome de ses petits ; il ne passe aux suivants que par la tradition (monde.js), et seulement s'ils imitent.
// L'ancien génome PLAT (une masse, une liste d'appendices) reste là, pour l'ablation qui compare les deux à départ égal.
'use strict';
(function (racine) {
const C = typeof module !== 'undefined' && module.exports ? require('./commun.js') : racine.V2Commun;
const { borner, arrondi } = C;

// le cerveau que le génome encode : 25 entrées, des neurones cachés, 9 sorties. Le lot D laisse leur nombre muter (de 4 à 20 ; les
// ancêtres en ont 10) : les poids sont rangés pour 20, et seuls les premiers neurones (le gène `neurones`) sont actifs ; les poids
// d'un neurone inactif sont nuls. Avec dix neurones actifs, c'est le cerveau d'avant (359 poids).
//  entrées  0-3 voir petit (droite, haut, gauche, bas) · 4-7 voir grand · 8-11 entendre · 12 au sol · 13 toucher la paroi ·
//           14 vitesse verticale · 15 réserve · 16 enfoui · 17-20 voir un objet (une pierre) · 21 tenir (1 : une pierre, -1 : une
//           noix) · 22-24 mémoire (les sorties 6-8 du pas d'avant)
//  sorties  0 force horizontale · 1 force verticale · 2 s'accrocher · 3 émettre · 4 creuser · 5 saisir · 6-8 mémoire
const CERVEAU = { entrees: 25, caches: 20, sorties: 9, actifs: 10, min: 4 };
const ENTREES = { petit: 0, grand: 4, son: 8, sol: 12, paroi: 13, vy: 14, reserve: 15, enfoui: 16, objet: 17, tient: 21, memoire: 22 };
const SORTIES = { fx: 0, fy: 1, accroche: 2, emettre: 3, creuser: 4, saisir: 5, memoire: 6 };
CERVEAU.n1 = CERVEAU.caches * (CERVEAU.entrees + 1);
CERVEAU.poids = CERVEAU.n1 + CERVEAU.sorties * (CERVEAU.caches + 1);
CERVEAU.poids0 = CERVEAU.actifs * (CERVEAU.entrees + 1) + CERVEAU.sorties * (CERVEAU.actifs + 1);   // 359 : le cerveau des ancêtres
const neurones = G => G.neurones ?? CERVEAU.actifs;
// les poids actifs d'un cerveau de n neurones : les entrées de chacun, et ce qui va de chacun (et des biais) vers les sorties
function poidsActifs(n) {
  const E1 = CERVEAU.entrees + 1, S1 = CERVEAU.caches + 1, x = [];
  for (let h = 0; h < n; h++) for (let e = 0; e < E1; e++) x.push(h * E1 + e);
  for (let s = 0; s < CERVEAU.sorties; s++) { for (let h = 0; h < n; h++) x.push(CERVEAU.n1 + s * S1 + h); x.push(CERVEAU.n1 + s * S1 + CERVEAU.caches); }
  return x;
}
const ACTIFS = Array.from({ length: CERVEAU.caches + 1 }, (_, n) => poidsActifs(n));
// un neurone qui naît : des entrées faibles au hasard, rien vers les sorties (il ne change d'abord rien) ; un neurone qui se perd :
// ses poids s'effacent
function ajouterNeurone(w, h, R) { const E1 = CERVEAU.entrees + 1; for (let e = 0; e < E1; e++) w[h * E1 + e] = 0.3 * R.normal(); for (let s = 0; s < CERVEAU.sorties; s++) w[CERVEAU.n1 + s * (CERVEAU.caches + 1) + h] = 0; }
function effacerNeurone(w, h) { const E1 = CERVEAU.entrees + 1; for (let e = 0; e < E1; e++) w[h * E1 + e] = 0; for (let s = 0; s < CERVEAU.sorties; s++) w[CERVEAU.n1 + s * (CERVEAU.caches + 1) + h] = 0; }
const i1 = (h, e) => h * (CERVEAU.entrees + 1) + e;                        // e = entrees : le biais
const i2 = (s, h) => CERVEAU.n1 + s * (CERVEAU.caches + 1) + h;             // h = caches : le biais

// ——— LE GÉNOME DE DÉVELOPPEMENT ———
// ce qu'un gène régulateur peut faire là où il s'exprime (les effets de tous les gènes s'additionnent, puis sont bornés)
// Le lot D y ajoute quatre tissus que les ancêtres n'expriment pas : une glande (elle fait un composé : une toxine), un pigment (vers le
// camouflage, en dessous de zéro, ou vers une couleur vive, au-dessus), une cavité interne (une panse, où les fibres restent et se
// digèrent mieux), une réserve (de la graisse)
const EFFETS = ['excroissance', 'longueur', 'epaisseur', 'muscle', 'accroche', 'membrane', 'plaque', 'oeil', 'oreille', 'fourche', 'volume', 'mediane',
  'glande', 'pigment', 'cavite', 'reserve'];
const ORGANES = ['glande', 'pigment', 'cavite', 'reserve'];
const MAX_REGULATEURS = 8, MAX_SEGMENTS = 8;
const DEV = {
  densite: 1050,         // kg/m³ : la chair
  plaque: 0.8,           // une plaque pleine alourdit son segment de 80 % (une carapace pèse)
  rayon: 0.15,           // le rayon d'un segment de volume moyen, en part de la longueur du corps
  jeune: 0.5,            // la taille du jeune, en part de celle de l'adulte (sa masse : un huitième) ; un choix, pas une mesure
  seuil: 0.5,            // une excroissance, une fourche, une excroissance seule naissent au-delà de cette expression
  balayages: 3,          // les tours du réseau de gènes avant de lire leurs expressions
  viable: [0.003, 150]   // kg : hors de ces masses, le développement échoue (une naissance qui n'aboutit pas)
};

// les expressions des gènes en un point de l'axe (x : 0 la tête, 1 la queue) à un âge (s : 0 jeune, 1 adulte), dans un milieu (env :
// la température où le corps se développe, de 0 pour −5 °C à 1 pour 25 °C ; le lot D : un gène peut la lire, la plasticité du corps)
const milieu = T => T == null ? 0.5 : borner((T + 5) / 30);
function exprimer(G, x, s, env = 0.5) {
  const R = G.regulateurs, n = R.length;
  let e = new Array(n).fill(0.5);
  for (let it = 0; it < DEV.balayages; it++) {
    const f = new Array(n);
    for (let k = 0; k < n; k++) {
      const r = R[k]; let u = r.w0 + 3 * r.wx * (2 * x - 1) + 3 * r.ws * (2 * s - 1) + 3 * (r.we || 0) * (2 * env - 1);
      for (let j = 0; j < n; j++) u += (r.liens[j] || 0) * (2 * e[j] - 1);
      f[k] = 1 / (1 + Math.exp(-u));
    }
    e = f;
  }
  return e;
}
// le programme d'un segment : la somme des effets là où les gènes s'expriment
function programme(G, x, s, env) {
  const e = exprimer(G, x, s, env), p = {};
  for (const k of EFFETS) p[k] = 0;
  G.regulateurs.forEach((r, i) => { for (const k of EFFETS) p[k] += e[i] * (r.effet[k] || 0); });
  for (const k of EFFETS) p[k] = borner(p[k], k === 'pigment' ? -1 : 0, k === 'longueur' ? 1.5 : 1);
  return p;
}
const nSegments = G => Math.max(1, Math.min(MAX_SEGMENTS, Math.round(G.segments)));

// LE GRAPHE ANATOMIQUE à un âge : les nœuds (segments, membres, fourches), les articulations, les capteurs, les actionneurs
function graphe(G, s = 1, env = 0.5) {
  const n = nSegments(G), S = 10 ** G.taille * (s ? 1 : DEV.jeune);
  const noeuds = [], articulations = [];
  // une plaque pèse ; ce que la panse contient et la graisse de la réserve pèsent aussi
  const masse = (v, plaque, p) => v * DEV.densite * (1 + DEV.plaque * plaque + (p ? 0.3 * p.cavite + 0.2 * p.reserve : 0));
  let precedent = null;
  for (let i = 0; i < n; i++) {
    const x = n > 1 ? i / (n - 1) : 0.5, p = programme(G, x, s, env);
    const l = S / n, rho = S * DEV.rayon * (0.5 + p.volume), v = Math.PI * rho * rho * l;
    const seg = { id: noeuds.length, type: 'segment', parent: precedent, position: arrondi(x, 3), longueur: l, rayon: rho, volume: v, masse: masse(v, p.plaque, p),
      plaque: p.plaque, capteurs: { lumiere: p.oeil > 0.005 ? p.oeil : 0, son: p.oreille > 0.005 ? p.oreille : 0 },
      glande: p.glande, pigment: p.pigment, cavite: p.cavite, reserve: p.reserve };
    noeuds.push(seg);
    if (precedent != null) articulations.push({ de: precedent, a: seg.id, type: p.plaque > 0.5 ? 'soudee' : 'souple', ddl: p.plaque > 0.5 ? 0 : 2 });
    precedent = seg.id;
    if (p.excroissance <= DEV.seuil) continue;
    const copies = p.mediane > DEV.seuil ? 1 : 2;
    for (let c = 0; c < copies; c++) {
      const lm = S * (0.1 + 0.9 * p.longueur), rm = rho * (0.1 + 0.5 * p.epaisseur), vm = Math.PI * rm * rm * lm;
      const membre = { id: noeuds.length, type: 'membre', parent: seg.id, cote: copies === 1 ? 'milieu' : c ? 'droite' : 'gauche', longueur: lm, rayon: rm, volume: vm, masse: masse(vm, p.plaque * 0.5),
        muscle: p.muscle, accroche: p.accroche, membrane: p.membrane, plaque: p.plaque * 0.5 };
      noeuds.push(membre);
      articulations.push({ de: seg.id, a: membre.id, type: p.muscle > 0.3 ? 'rotule' : 'charniere', ddl: p.muscle > 0.3 ? 2 : 1 });
      if (p.fourche > DEV.seuil) for (const cf of ['a', 'b']) {
        const lf = 0.35 * lm, rf = 0.6 * rm, vf = Math.PI * rf * rf * lf;
        const f = { id: noeuds.length, type: 'fourche', parent: membre.id, cote: cf, longueur: lf, rayon: rf, volume: vf, masse: masse(vf, 0), muscle: p.muscle, accroche: p.accroche, membrane: 0, plaque: 0 };
        noeuds.push(f);
        articulations.push({ de: membre.id, a: f.id, type: 'charniere', ddl: 1 });
      }
    }
  }
  return { stade: s ? 'adulte' : 'jeune', longueur_m: S, segments: n, noeuds, articulations };
}

// du graphe au corps que l'arène et l'écologie connaissent. Chaque membre compte selon sa longueur (rapportée à celle du corps) et
// sa section (rapportée à celle d'un membre moyen d'un segment moyen) : la force comme une section de muscle, l'accroche et la
// membrane comme une surface, l'entretien comme un volume. Pour un membre moyen, ce sont les lois du génome plat d'avant.
function corpsDuGraphe(gr, G, L) {
  const N = gr.noeuds, S = gr.longueur_m, seg = N.filter(x => x.type === 'segment'), mem = N.filter(x => x.type !== 'segment');
  const m = N.reduce((t, x) => t + x.masse, 0), s = m ** (2 / 3), met = 0.6 + 0.8 * G.metabolisme;
  const r0 = S * DEV.rayon * 0.35;   // le rayon d'un membre moyen (épaisseur 0,5) d'un segment moyen (volume 0,5)
  let muscle = 0, accroche = 0, membrane = 0, long = 0, entretien = 0;
  for (const x of mem) {
    const l = x.longueur / S, q = (x.rayon / r0) ** 2, sq = Math.sqrt(q);
    muscle += x.muscle * q * Math.sqrt(l); accroche += x.accroche * l * sq; membrane += x.membrane * l * sq; long += l;
    entretien += 0.05 * l * q * (1 + x.muscle + 2 * x.accroche + 2 * x.membrane);
  }
  const porteurs = N.filter(x => x.type === 'membre' && x.longueur / S > 0.15).length, fourches = N.filter(x => x.type === 'fourche').length;
  const F = L.muscle * s * met * (0.25 + muscle / 2), A = L.accroche * s * accroche / 2;
  const allure = porteurs === 0 ? 0.35 : porteurs === 1 ? 0.55 : 1;
  const surf = seg.reduce((t, x) => t + x.rayon * x.longueur, 0), carapace = seg.reduce((t, x) => t + x.plaque * x.rayon * x.longueur, 0) / surf;
  const vmax = 1.3 * m ** 0.17 * (0.4 + 0.6 * borner(long / Math.max(1, mem.length), 0, 1.2)) * met * allure * (1 - 0.4 * carapace);
  const yeux = borner(seg.reduce((t, x) => t + x.capteurs.lumiere, 0)), oreilles = borner(seg.reduce((t, x) => t + x.capteurs.son, 0));
  // les tissus du lot D : la toxine, la panse et la réserve comme un volume ; le pigment comme une surface. La couleur de la bête : son
  // contraste contre son milieu (1 : comme les ancêtres ; un camouflage le baisse jusqu'à 0,4 ; une couleur vive le monte jusqu'à 1,6)
  const vol = seg.reduce((t, x) => t + x.volume, 0), parVol = k => borner(seg.reduce((t, x) => t + (x[k] || 0) * x.volume, 0) / vol);
  const toxine = parVol('glande'), panse = parVol('cavite'), reserve = parVol('reserve');
  const pigment = borner(seg.reduce((t, x) => t + (x.pigment || 0) * x.rayon * x.longueur, 0) / surf, -1, 1);
  return { m, s, met, F, A, vmax, carapace, yeux, oreilles, emission: 2 * s * membrane, porteurs, fourches, membres: mem.length,
    toxine, panse, reserve, pigment, contraste: 1 + 0.6 * pigment,
    // ce que coûtent les tissus : les toxines à fabriquer, la panse à entretenir, le pigment (presque rien)
    entretien: entretien + 0.12 * yeux + 0.12 * oreilles + 0.4 * carapace + 0.3 * toxine + 0.05 * panse + 0.02 * Math.abs(pigment),
    muscleTot: muscle, accrocheTot: accroche, membraneTot: membrane, longueurMoy: mem.length ? long / mem.length : 0 };
}

// (le lot P, P1) UN CHASSEUR TIRE PEU DES PLANTES. Sans la règle, la digestion des plantes descend en droite ligne avec la part
// végétale du génome (0,15 + 0,6 × vegetal) : un chasseur pur en tire encore 0,15, un chasseur de la V2 (vegetal sous un tiers)
// le tiers de ce qu'en tire un brouteur, assez pour vivre de feuilles quand la chair manque (le lot N, § 4 et § 8). Sur la Terre,
// un chat ne vit pas d'herbe : un carnivore n'a ni la panse ni les dents ni les enzymes des fibres. Avec la règle
// (lois.digestion_chasseur = { seuil, plancher, puissance }), sous la part végétale « seuil », ce qu'une bête tire des plantes est
// multiplié par ((vegetal − plancher) / (seuil − plancher))^puissance, nul sous le plancher ; au-dessus du seuil, rien ne change
// (les omnivores de la v1, à 70 % végétaux, non plus). Sans la clé (le défaut), le corps est le même au bit près. La part végétale
// se relit sur la digestion de la chair (0,2 + 0,7 × (1 − vegetal)), ce qui permet d'appliquer la règle à un corps déjà fait.
const vegetalDe = dig => Math.max(0, Math.min(1, 1 - (dig.chair - 0.2) / 0.7));
function facteurChasseur(vegetal, P) {
  if (!P) return 1;
  const seuil = P.seuil ?? 0.5, plancher = P.plancher ?? 0.1, puissance = P.puissance ?? 2;
  return Math.max(0, Math.min(1, (vegetal - plancher) / (seuil - plancher))) ** puissance;
}
function digestionChasseur(dig, L) {
  const P = L && L.digestion_chasseur;
  if (!P) return dig;
  return { plantes: dig.plantes * facteurChasseur(vegetalDe(dig), P), chair: dig.chair };
}

// LE DÉVELOPPEMENT : un génome devient un corps, sous les lois du monde, à un âge (1 : adulte, 0 : jeune)
function developper(G, L, stade = 1, opt = {}) {
  if (G.appendices) return developperPlat(G, L, stade);
  const gr = graphe(G, stade, opt.env ?? 0.5);
  // un contrefactuel anatomique (le compilateur) : le même corps sans certains nœuds (et ce qu'ils portent)
  if (opt.sans && opt.sans.size) { const ote = new Set(opt.sans); for (const x of gr.noeuds) if (x.parent != null && ote.has(x.parent) && x.type !== 'segment') ote.add(x.id); gr.noeuds = gr.noeuds.filter(x => !ote.has(x.id)); }
  const K = corpsDuGraphe(gr, G, L), m = K.m, g = k => G[k] ?? 0;
  const nn = neurones(G), cerveau = ACTIFS[nn].reduce((t, i) => t + Math.abs(G.cerveau[i]), 0) / CERVEAU.poids0;
  // apprendre coûte (un cerveau qui se refait entretient ses synapses), imiter un peu
  // détoxifier les plantes défendues coûte (le lot D : des enzymes qu'on entretient ; un choix, un dixième de l'entretien de base)
  // un cerveau est un tissu cher (Aiello et Wheeler 1995) : un neurone de plus ou de moins que les dix des ancêtres coûte ou épargne
  // 0,6 % de l'entretien de base (dix neurones : 6 %, l'ordre de la part du cerveau dans la dépense de base d'un mammifère)
  const entretien = K.entretien + 0.15 * g('isolation') + 0.06 + 0.08 * cerveau + (L.cout_plasticite ?? 0.1) * g('apprentissage') + (L.cout_imitation ?? 0.03) * g('imitation') + 0.1 * g('detox') + 0.006 * (nn - CERVEAU.actifs);
  // (le lot M, M3) LE CORPS DANS L'EAU. Ce qui pousse : la force, par les membranes qui battent (une palme, une nageoire : rien
  // ne les nomme), et par un axe souple qui ondule. Ce qui porte : la densité du corps contre celle de l'eau (la chair est un peu plus
  // lourde, une plaque beaucoup, l'air des poumons fait flotter). Ce qui respire : un gène de la physiologie dit la part que l'eau
  // prend de sa respiration ; ce qui respire l'air tient sous l'eau un temps qui croît avec sa taille, puis doit remonter ; ce qui
  // respire l'eau suffoque à l'air.
  const nage = L.corps_eau ? nageDe(G, K, gr, L) : null;
  return {
    m, r: 0.08 * m ** (1 / 3), F: K.F, A: K.A, vmax: K.vmax, stade: stade ? 'adulte' : 'jeune', viable: m >= DEV.viable[0] && m <= DEV.viable[1],
    ...(nage ? { nage } : {}),
    emission: K.emission,                                      // la puissance que les membranes peuvent produire
    frequence: G.frequence, yeux: K.yeux, oreilles: K.oreilles, carapace: K.carapace, isolation: g('isolation'),
    peutCreuser: K.porteurs >= 2 && K.F > 2 * m * L.gravite,
    // ce qu'il peut tenir (N) : son accroche et un peu de sa force (pincer) ; une fourche au bout d'un membre pince mieux
    tenir: K.porteurs >= 1 || K.fourches ? Math.min(K.F, K.A + (K.fourches ? 0.5 : 0.25) * K.F) : 0,
    plasticite: { eta: 0.1 * g('apprentissage'), sigma: 0.6 * g('exploration'), imitation: g('imitation'), appetit: g('appetit'), douleur: g('douleur'), paresse: g('paresse') },
    entretien,                                                 // ce que coûte le corps, en part du métabolisme de base
    met: K.met, fecondite: G.fecondite, sexe: g('sexe'), detox: g('detox'), neurones: nn,
    toxine: K.toxine, contraste: K.contraste, pigment: K.pigment, panse: K.panse, reserve: K.reserve,
    // une panse digère mieux les plantes (les fibres y fermentent)
    digestion: digestionChasseur({ plantes: Math.min(0.95, (0.15 + 0.6 * G.vegetal) * (1 + 0.6 * K.panse)), chair: 0.2 + 0.7 * (1 - G.vegetal) }, L),
    plan: { segments: gr.segments, membres: K.membres, porteurs: K.porteurs, fourches: K.fourches, longueur_m: gr.longueur_m }
  };
}

// (le lot M, M3) ce que l'eau fait d'un corps : sa poussée (N), sa densité (kg/m³), la part de sa respiration que prend l'eau (un gène
// de la physiologie, comme l'isolation : 0, il respire l'air ; 1, l'eau ; entre les deux, un peu des deux, et moins bien), son
// apnée (s)
function nageDe(G, K, gr, L) {
  const n = gr.noeuds.filter(x => x.type === 'segment').length;
  const branchies = borner(G.branchies ?? 0);
  const souple = n >= 3 ? borner((n - 2) / 4) * (1 - K.carapace) : 0;
  const F = K.F * (L.nage_base + L.nage_membrane * borner(K.membraneTot / 0.6) + L.nage_axe * souple);
  const V = gr.noeuds.reduce((t, x) => t + x.volume, 0), densite = K.m / Math.max(V, 1e-12) * (branchies < 0.5 ? 1 - L.poumons : 1);
  return { F: arrondi(F, 6), densite: arrondi(densite, 2), branchies: arrondi(branchies, 4), apnee: arrondi(L.apnee * K.m ** 0.25, 3) };
}

// LA PLASTICITÉ d'un corps : combien il change entre le milieu le plus froid et le plus chaud (le plus grand des écarts : la masse,
// en logarithme ; les membres, en part de quatre ; la carapace, la toxine, le contraste, la panse, la réserve, les yeux, les oreilles)
function plasticite(G, L) {
  if (!G.regulateurs || !G.regulateurs.some(r => r.we)) return 0;
  const a = developper(G, L, 1, { env: 0 }), b = developper(G, L, 1, { env: 1 });
  return arrondi(Math.max(Math.abs(Math.log(b.m / a.m)), Math.abs(b.plan.membres - a.plan.membres) / 4,
    ...['carapace', 'toxine', 'contraste', 'panse', 'reserve', 'yeux', 'oreilles'].map(k => Math.abs((b[k] || 0) - (a[k] || 0)))), 3);
}

// LA MUTATION : des écarts au hasard ; des gènes régulateurs qui se dupliquent (les deux copies se partagent d'abord l'effet : une
// duplication ne change rien, puis elles dérivent) ou se perdent ; des segments qui s'ajoutent ou se perdent ; le cerveau
function muter(G, R, force = 1, opt = {}) {
  if (G.appendices) return muterPlat(G, R, force, opt);
  const H = copie(G), z = () => R.normal() * 0.045 * force, p = 0.25;
  const doux = (v, a = 0, b = 1) => R() < p ? borner(v + z(), a, b) : v;
  if (R() < p) H.taille = borner(H.taille + R.normal() * 0.013 * force, -2.2, 0.6);
  for (const k of ['isolation', 'frequence', 'metabolisme', 'fecondite', 'vegetal', 'sexe', 'detox', ...GENES_APPRENDRE]) H[k] = doux(H[k] ?? 0);
  if ('branchies' in H) H.branchies = doux(H.branchies);   // (le lot M : seuls les génomes qui ont ce gène le mutent)
  for (const r of H.regulateurs) {
    if (R() >= p) continue;
    const w = () => R.normal() * 0.3 * force;
    if (R() < 0.5) r.w0 += w(); if (R() < 0.3) r.wx += w(); if (R() < 0.3) r.ws += w(); if (R() < 0.3) r.we = (r.we || 0) + w();
    for (let j = 0; j < r.liens.length; j++) if (R() < 0.1) r.liens[j] += w();
    for (const k of EFFETS) if (R() < 0.15) r.effet[k] = borner((r.effet[k] || 0) + R.normal() * 0.08 * force, -1, 1.5);
  }
  if (R() < 0.04 * force && H.regulateurs.length < MAX_REGULATEURS) {   // une duplication
    const i = R.entier(H.regulateurs.length), a = H.regulateurs[i], b = { w0: a.w0, wx: a.wx, ws: a.ws, we: a.we || 0, liens: a.liens.slice(), effet: {} };
    for (const k of EFFETS) { const e = (a.effet[k] || 0) / 2; a.effet[k] = e; b.effet[k] = e; }
    for (const r of H.regulateurs) r.liens.push(r.liens[i] || 0);   // ce qui régulait l'original régule la copie
    b.liens.push(a.liens[i] || 0);
    H.regulateurs.push(b);
  }
  if (R() < 0.03 * force && H.regulateurs.length > 1) {                // une perte
    const i = R.entier(H.regulateurs.length);
    H.regulateurs.splice(i, 1); for (const r of H.regulateurs) r.liens.splice(i, 1);
  }
  if (R() < 0.03 * force) H.segments = borner(Math.round(H.segments) + (R() < 0.5 ? 1 : -1), 1, MAX_SEGMENTS);   // un segment de plus, ou de moins
  muterCerveau(H, R, force, opt.neurones !== false);
  return H;
}
function muterCerveau(H, R, force, taille = true) {
  const act = ACTIFS[neurones(H)];
  for (const i of act) if (R() < 0.05) H.cerveau[i] += R.normal() * 0.25 * force;
  if (R() < 0.25) { const i = act[R.entier(act.length)]; H.cerveau[i] += R.normal() * 1.0 * force; }   // un grand pas, parfois
  // un neurone de plus, ou de moins (le lot D)
  if (taille && R() < 0.03 * force) {
    const n = neurones(H);
    if (R() < 0.5) { if (n < CERVEAU.caches) { ajouterNeurone(H.cerveau, n, R); H.neurones = n + 1; } }
    else if (n > CERVEAU.min) { effacerNeurone(H.cerveau, n - 1); H.neurones = n - 1; }
  }
}

// LA RECOMBINAISON de deux génomes d'une même lignée : chaque gène vient de l'un ou de l'autre. Les régulateurs se croisent par
// rang (deux lignées sœurs gardent leurs gènes dans le même ordre ; un gène sans vis-à-vis vient avec son porteur) ; le cerveau
// par neurone caché (ses entrées et ses sorties ensemble : un neurone n'a de sens qu'entier)
function recombiner(G1, G2, R) {
  if (G1.appendices || G2.appendices) return copie(R() < 0.5 ? G1 : G2);
  const H = copie(G1), un = () => R() < 0.5;
  for (const k of ['taille', 'segments', 'isolation', 'frequence', 'metabolisme', 'fecondite', 'vegetal', 'sexe', 'detox', ...GENES_APPRENDRE]) if (un()) H[k] = G2[k];
  if (('branchies' in G1 || 'branchies' in G2) && un()) H.branchies = G2.branchies ?? 0;   // (le lot M)
  const n = Math.max(G1.regulateurs.length, G2.regulateurs.length), pris = [];
  for (let i = 0; i < n; i++) {
    const a = G1.regulateurs[i], b = G2.regulateurs[i], r = a && b ? (un() ? a : b) : (a || b);
    if (a && b || (a ? R() < 0.5 : R() < 0.5)) pris.push(r);   // un gène sans vis-à-vis : une chance sur deux
  }
  if (!pris.length) pris.push(G1.regulateurs[0]);
  const m = pris.length;
  H.regulateurs = pris.slice(0, MAX_REGULATEURS).map(r => ({ w0: r.w0, wx: r.wx, ws: r.ws, we: r.we || 0, liens: Array.from({ length: Math.min(m, MAX_REGULATEURS) }, (_, j) => r.liens[j] || 0), effet: { ...r.effet } }));
  const E1 = CERVEAU.entrees + 1, S1 = CERVEAU.caches + 1;
  for (let h = 0; h < CERVEAU.caches; h++) if (un()) {
    for (let e = 0; e < E1; e++) H.cerveau[h * E1 + e] = G2.cerveau[h * E1 + e];
    for (let s = 0; s < CERVEAU.sorties; s++) H.cerveau[CERVEAU.n1 + s * S1 + h] = G2.cerveau[CERVEAU.n1 + s * S1 + h];
  }
  for (let s = 0; s < CERVEAU.sorties; s++) if (un()) H.cerveau[CERVEAU.n1 + s * S1 + CERVEAU.caches] = G2.cerveau[CERVEAU.n1 + s * S1 + CERVEAU.caches];
  // la taille du cerveau vient de l'un des deux ; les neurones au-delà s'effacent, ceux qui manquent naissent muets
  H.neurones = un() ? neurones(G1) : neurones(G2);
  for (let h = H.neurones; h < CERVEAU.caches; h++) effacerNeurone(H.cerveau, h);
  return H;
}

const copie = G => G.appendices ? { ...G, appendices: G.appendices.map(a => ({ ...a })), cerveau: G.cerveau.slice() }
  : { ...G, regulateurs: G.regulateurs.map(r => ({ ...r, liens: r.liens.slice(), effet: { ...r.effet } })), cerveau: G.cerveau.slice() };

// un instinct : approcher ce qui est petit, fuir ce qui est grand, à l'horizontale. Rien d'autre n'est câblé : ni monter, ni
// s'accrocher, ni émettre, ni écouter, ni creuser, ni saisir (ces sorties partent éteintes, leurs poids au hasard, faibles)
function cerveauInstinct(R, opt = {}) {
  // (tiré dans l'ordre du cerveau de dix neurones d'avant le lot D, puis rangé pour vingt : les ancêtres sont les mêmes)
  const C0 = CERVEAU.actifs, E1 = CERVEAU.entrees + 1, o1 = (h, e) => h * E1 + e, o2 = (s, h) => C0 * E1 + s * (C0 + 1) + h;
  const v = Array.from({ length: CERVEAU.poids0 }, () => 0.12 * R.normal());
  v[o1(0, 0)] = 3; v[o1(0, 2)] = -3; v[o1(0, CERVEAU.entrees)] = 0;           // h0 : la nourriture à droite moins à gauche
  v[o1(1, 4)] = 3; v[o1(1, 6)] = -3; v[o1(1, CERVEAU.entrees)] = 0;           // h1 : le danger à droite moins à gauche
  for (let s = 0; s < CERVEAU.sorties; s++) { v[o2(s, 0)] = 0; v[o2(s, 1)] = 0; }
  v[o2(0, 0)] = 1.8; v[o2(0, 1)] = -2.5;                                      // aller vers l'une, loin de l'autre
  // (le lot M) une bête d'eau sait aussi monter et descendre vers ce qu'elle voit : h2, la nourriture en haut moins en bas
  if (opt.eau) { for (let e = 0; e < E1; e++) v[o1(2, e)] = 0; v[o1(2, 1)] = 3; v[o1(2, 3)] = -3; v[o2(1, 2)] = 1.8; }
  v[o2(2, C0)] = -1.5; v[o2(3, C0)] = -1.5; v[o2(4, C0)] = -2; v[o2(5, C0)] = -1.5;
  const w = new Array(CERVEAU.poids).fill(0);
  for (let h = 0; h < C0; h++) for (let e = 0; e < E1; e++) w[i1(h, e)] = v[o1(h, e)];
  for (let s = 0; s < CERVEAU.sorties; s++) { for (let h = 0; h < C0; h++) w[i2(s, h)] = v[o2(s, h)]; w[i2(s, CERVEAU.caches)] = v[o2(s, C0)]; }
  return w;
}

// UN CORPS SIMPLE, écrit comme un programme : deux gènes, l'un exprimé partout (le corps : ses segments, ses membres), l'autre à la
// tête (les yeux, les oreilles). Les ancêtres sont faits ainsi ; les étalons aussi. Sa masse est atteinte en réglant sa taille.
// spec : { masse, segments, longueur (des membres, en part du corps), epaisseur, muscle, accroche, membrane, carapace, yeux, oreilles }
function corpsSimple(spec, genes) {
  const segments = spec.segments ?? 2, zero = () => Object.fromEntries(EFFETS.map(k => [k, 0]));
  const corps = { w0: 6, wx: 0, ws: 0, liens: [0, 0], effet: { ...zero(), excroissance: spec.membres === 0 ? 0 : 1, longueur: ((spec.longueur ?? 0.6) - 0.1) / 0.9,
    epaisseur: spec.epaisseur ?? 0.5, muscle: spec.muscle ?? 0.5, accroche: spec.accroche ?? 0, membrane: spec.membrane ?? 0, plaque: spec.carapace ?? 0, volume: 0.5 } };
  const tete = { w0: 0, wx: -2, ws: 0, liens: [0, 0], effet: { ...zero(), oeil: spec.yeux ?? 0.5, oreille: spec.oreilles ?? 0.2 } };
  const G = { taille: -1, segments, regulateurs: [corps, tete], ...genes };
  // le gène du corps s'exprime presque pleinement partout, celui de la tête surtout au premier segment : on règle leurs effets pour
  // que le corps soit exactement celui qu'on décrit
  const ec = exprimer(G, 0.5, 1)[0], et = expressionTotale(G, 1);
  for (const k of EFFETS) corps.effet[k] /= ec;
  for (const k of ['oeil', 'oreille']) tete.effet[k] /= et;
  return aLaMasse(G, spec.masse ?? 1);
}
// l'expression d'un gène, sommée sur les segments de l'adulte
function expressionTotale(G, k) {
  const n = nSegments(G); let t = 0;
  for (let i = 0; i < n; i++) t += exprimer(G, n > 1 ? i / (n - 1) : 0.5, 1)[k];
  return t;
}
// la même forme, à une autre masse (tous les volumes vont comme le cube de la taille)
function aLaMasse(G, m) {
  const H = copie(G), m0 = graphe(H, 1).noeuds.reduce((t, x) => t + x.masse, 0);
  H.taille += Math.log10(m / m0) / 3;
  return H;
}
// régler un tissu des membres (pour les étalons) : l'effet de chaque gène qui fait des excroissances
function reglerMembres(G, tissus) {
  const H = copie(G);
  if (H.appendices) { H.appendices = H.appendices.map(a => ({ ...a, ...tissus })); return H; }
  H.regulateurs.forEach((r, i) => { if ((r.effet.excroissance || 0) > 0) { const e = exprimer(H, 0.5, 1)[i]; for (const [k, v] of Object.entries(tissus)) r.effet[k] = v / e; } });
  return H;
}
// régler les sens (pour les étalons) : les yeux et les oreilles que porte la tête
function reglerSens(G, sens) {
  const H = copie(G);
  if (H.appendices) return { ...H, ...sens };
  const i = Math.max(0, H.regulateurs.findIndex(r => (r.effet.oeil || 0) > 0 || (r.effet.oreille || 0) > 0)), tete = H.regulateurs[i], f = 1 / expressionTotale(H, i);
  if (sens.yeux != null) tete.effet.oeil = sens.yeux * f;
  if (sens.oreilles != null) tete.effet.oreille = sens.oreilles * f;
  return H;
}

// LES ANCÊTRES : trois bêtes simples, de deux segments portant chacun une paire de membres. Le rampeur a déjà un peu d'accroche et
// une membrane à peine vibrante ; il n'en fait rien. Tous apprennent un peu, explorent un peu, imitent un peu ; ils aiment manger
// et craignent la douleur ; tous ont des petits de deux parents. Le jeune est l'adulte en petit (aucun gène ne lit l'âge).
const APPRENDRE0 = { apprentissage: 0.1, exploration: 0.5, imitation: 0.2, appetit: 0.6, douleur: 0.5, paresse: 0.2 };
const GENES_APPRENDRE = Object.keys(APPRENDRE0);
function ancetres(R, opt = {}) {
  if (opt.plat) return ancetresPlats(R);
  const physio = (o) => ({ isolation: o.isolation, frequence: o.frequence, metabolisme: o.metabolisme, fecondite: o.fecondite, vegetal: o.vegetal, sexe: opt.sexe ?? 1, ...APPRENDRE0, cerveau: cerveauInstinct(R) });
  return [
    { nom: 'rampeur', genome: corpsSimple({ masse: 0.04, longueur: 0.5, muscle: 0.5, accroche: 0.08, membrane: 0.04, carapace: 0.1, yeux: 0.5, oreilles: 0.15 },
      physio({ isolation: 0.3, frequence: 0.5, metabolisme: 0.5, fecondite: 0.6, vegetal: 0.25 })) },
    { nom: 'brouteur', genome: corpsSimple({ masse: 6, longueur: 0.7, muscle: 0.6, accroche: 0.02, membrane: 0.02, carapace: 0.1, yeux: 0.6, oreilles: 0.3 },
      physio({ isolation: 0.5, frequence: 0.2, metabolisme: 0.5, fecondite: 0.45, vegetal: 0.9 })) },
    { nom: 'chasseur', genome: corpsSimple({ masse: 9, longueur: 0.8, muscle: 0.7, accroche: 0.02, membrane: 0.02, carapace: 0.05, yeux: 0.7, oreilles: 0.3 },
      physio({ isolation: 0.5, frequence: 0.2, metabolisme: 0.6, fecondite: 0.4, vegetal: 0.1 })) }
  ];
}

// (le lot M, M5) LES ANCÊTRES DES EAUX : trois bêtes nées pour l'eau, comme les trois de la terre. Elles respirent l'eau ; leurs
// membranes battent, au bout de membres courts ; leur instinct sait monter et descendre vers ce qu'elles voient.
// Le brouteur des algues, le chasseur de pleine eau, le fouilleur du fond (une carapace, des pattes qui marchent au fond). Pas de
// filtreur : dans la v1, une moule ancêtre a fait 52 lignées sur 70.
function ancetresEau(R, opt = {}) {
  const physio = (o) => ({ isolation: 0.1, frequence: o.frequence, metabolisme: o.metabolisme, fecondite: o.fecondite, vegetal: o.vegetal, sexe: opt.sexe ?? 1, branchies: 1, ...APPRENDRE0, cerveau: cerveauInstinct(R, { eau: true }) });
  return [
    { nom: 'brouteur-eau', genome: corpsSimple({ masse: 0.5, segments: 4, longueur: 0.3, muscle: 0.55, accroche: 0, membrane: 0.8, carapace: 0, yeux: 0.6, oreilles: 0.2 },
      physio({ frequence: 0.3, metabolisme: 0.5, fecondite: 0.6, vegetal: 0.85 })) },
    { nom: 'chasseur-eau', genome: corpsSimple({ masse: 3, segments: 5, longueur: 0.3, muscle: 0.75, accroche: 0, membrane: 0.75, carapace: 0, yeux: 0.8, oreilles: 0.3 },
      physio({ frequence: 0.3, metabolisme: 0.6, fecondite: 0.45, vegetal: 0.1 })) },
    { nom: 'fouilleur', genome: corpsSimple({ masse: 0.4, segments: 2, longueur: 0.6, muscle: 0.6, accroche: 0.15, membrane: 0.9, carapace: 0.4, yeux: 0.4, oreilles: 0.2 },
      physio({ frequence: 0.5, metabolisme: 0.45, fecondite: 0.6, vegetal: 0.5 })) }
  ];
}

// ce qui résume un corps pour le comparer : pas ses gènes un à un (deux programmes différents peuvent faire le même corps), mais
// ce que le corps adulte est et fait, et combien le jeune en diffère
const PROFILS = new WeakMap();
function profil(G) {
  if (G.appendices) return profilPlat(G);
  if (PROFILS.has(G)) return PROFILS.get(G);
  const p = profilCalcule(G); PROFILS.set(G, p); return p;
}
function profilCalcule(G) {
  const L = LOIS_PROFIL, D = developper(G, L, 1), J = developper(G, L, 0), P = D.plan;
  const s = D.m ** (2 / 3), k = x => x / s;   // les forces rapportées à la taille
  return [Math.log10(D.m), P.membres / 4, k(D.F) / L.muscle / 2, k(D.A) / L.accroche, k(D.emission) / 2, D.carapace, D.isolation, D.yeux, D.oreilles, G.frequence, G.metabolisme,
    G.fecondite, G.vegetal, G.apprentissage ?? 0, G.imitation ?? 0, G.sexe ?? 0, P.segments / 4, P.fourches / 4, metamorphose(G, D, J)];
}
// combien le jeune diffère de l'adulte (au-delà de sa taille) : ses membres, ses forces et ses sens rapportés à sa masse
function metamorphose(G, D, J) {
  if (G.appendices) return 0;
  D = D || developper(G, LOIS_PROFIL, 1); J = J || developper(G, LOIS_PROFIL, 0);
  const r = (a, b) => Math.abs(a - b) / (Math.abs(a) + Math.abs(b) + 1e-9);
  const sD = D.m ** (2 / 3), sJ = J.m ** (2 / 3);
  return arrondi((r(D.plan.membres, J.plan.membres) + r(D.F / sD, J.F / sJ) + r(D.A / sD, J.A / sJ) + r(D.emission / sD, J.emission / sJ) + r(D.yeux, J.yeux) + r(D.oreilles, J.oreilles) + r(D.carapace, J.carapace)) / 7, 4);
}
const LOIS_PROFIL = { muscle: 30, accroche: 22, gravite: 9.8, cout_plasticite: 0.1, cout_imitation: 0.03 };   // les lois de référence, pour comparer
// la distance génétique : le corps surtout, le cerveau un peu
function distance(G1, G2) {
  const a = profil(G1), b = profil(G2);
  let d = 2 * Math.abs(a[0] - b[0]);
  for (let i = 1; i < Math.min(a.length, b.length); i++) d += Math.abs(a[i] - b[i]);
  let c = 0;
  for (let i = 0; i < G1.cerveau.length; i++) c += Math.abs(G1.cerveau[i] - G2.cerveau[i]);
  return d + 0.15 * c / CERVEAU.poids0 + 0.02 * Math.abs(neurones(G1) - neurones(G2));
}

// l'anatomie, telle que le compilateur la publie : ce que le corps est et fait, et son graphe, adulte et jeune
function anatomie(G, L) {
  const D = developper(G, L);
  const publierGraphe = gr => ({ stade: gr.stade, longueur_m: arrondi(gr.longueur_m, 3), segments: gr.segments,
    noeuds: gr.noeuds.map(x => ({ id: x.id, type: x.type, parent: x.parent, ...(x.cote ? { cote: x.cote } : {}), ...(x.position != null ? { position: x.position } : {}),
      longueur_m: arrondi(x.longueur, 4), rayon_m: arrondi(x.rayon, 4), masse_kg: arrondi(x.masse, 5),
      tissus: x.type === 'segment' ? { plaque: arrondi(x.plaque, 2), ...Object.fromEntries(ORGANES.filter(k => Math.abs(x[k] || 0) > 0.005).map(k => [k, arrondi(x[k], 2)])) } : { muscle: arrondi(x.muscle, 2), accroche: arrondi(x.accroche, 2), membrane: arrondi(x.membrane, 2), plaque: arrondi(x.plaque, 2) },
      ...(x.capteurs && (x.capteurs.lumiere || x.capteurs.son) ? { capteurs: { lumiere: arrondi(x.capteurs.lumiere, 2), son: arrondi(x.capteurs.son, 2) } } : {}) })),
    articulations: gr.articulations });
  const gA = G.appendices ? null : graphe(G, 1), gJ = G.appendices ? null : graphe(G, 0);
  const appendices = G.appendices ? G.appendices.map(a => ({ longueur: arrondi(a.longueur, 2), muscle: arrondi(a.muscle, 2), accroche: arrondi(a.accroche, 2), membrane: arrondi(a.membrane, 2) }))
    : gA.noeuds.filter(x => x.type !== 'segment').map(x => ({ longueur: arrondi(x.longueur / gA.longueur_m, 2), muscle: arrondi(x.muscle, 2), accroche: arrondi(x.accroche, 2), membrane: arrondi(x.membrane, 2), ...(x.type === 'fourche' ? { fourche: true } : {}) }));
  return {
    masse_kg: arrondi(D.m, 4), rayon_m: arrondi(D.r, 3), appendices,
    carapace: arrondi(D.carapace, 2), isolation: arrondi(D.isolation, 2), yeux: arrondi(D.yeux, 2), oreilles: arrondi(D.oreilles, 2),
    emetteur: { puissance: arrondi(D.emission, 3), frequence: arrondi(G.frequence, 2) },
    force_N: arrondi(D.F, 2), accroche_N: arrondi(D.A, 2), tenir_N: arrondi(D.tenir, 2), poids_N: arrondi(D.m * L.gravite, 2), vitesse_max: arrondi(D.vmax, 2),
    digestion: { plantes: arrondi(D.digestion.plantes, 2), chair: arrondi(D.digestion.chair, 2) },
    metabolisme: arrondi(G.metabolisme, 2), fecondite: arrondi(G.fecondite, 2), sexe: arrondi(G.sexe ?? 0, 2), detox: arrondi(G.detox ?? 0, 2),
    // les tissus du lot D : la toxine, la couleur (le contraste contre son milieu : 1 comme les ancêtres), la panse, la réserve
    toxine: arrondi(D.toxine || 0, 3), contraste: arrondi(D.contraste ?? 1, 3), panse: arrondi(D.panse || 0, 3), reserve: arrondi(D.reserve || 0, 3),
    neurones: neurones(G), plasticite: plasticite(G, L),   // le cerveau (ses neurones cachés) ; combien le corps change avec le milieu
    apprendre: Object.fromEntries(GENES_APPRENDRE.map(k => [k, arrondi(G[k] ?? 0, 2)])),
    ...(gA ? { plan: { segments: gA.segments, regulateurs: G.regulateurs.length, metamorphose: metamorphose(G) }, graphe: { adulte: publierGraphe(gA), jeune: publierGraphe(gJ) } } : {})
  };
}

// LES STRUCTURES d'un corps adulte, pour les contrefactuels du compilateur : les membres de chaque segment (une paire, ou un seul
// au milieu), et les fourches. Une structure est NOUVELLE si le plan de l'ancêtre ne l'a pas (un segment porteur de plus, des
// fourches, un membre seul). Rien n'est nommé par sa fonction : on dit où elle est et ce qu'elle est.
function structures(G, ancetre) {
  if (G.appendices) return [];
  const gr = graphe(G, 1), seg = gr.noeuds.filter(x => x.type === 'segment'), out = [];
  const plan = H => { if (!H || H.appendices) return { porteurs: 2, fourches: 0, seul: 0 }; const g = graphe(H, 1);
    return { porteurs: g.noeuds.filter(x => x.type === 'segment' && g.noeuds.some(y => y.parent === x.id && y.type === 'membre')).length,
      fourches: g.noeuds.filter(x => x.type === 'fourche').length, seul: g.noeuds.filter(x => x.cote === 'milieu').length }; };
  const pa = plan(ancetre);
  let rang = 0;
  seg.forEach((s, i) => {
    const m = gr.noeuds.filter(x => x.parent === s.id && x.type === 'membre');
    if (!m.length) return;
    rang++;
    const seul = m.length === 1;
    out.push({ cle: `membres-${i + 1}-${seg.length}`, quoi: `${seul ? 'le membre seul' : 'la paire de membres'} du segment ${i + 1} sur ${seg.length}`, ids: m.map(x => x.id),
      nouvelle: rang > pa.porteurs || (seul && !pa.seul) });
  });
  const f = gr.noeuds.filter(x => x.type === 'fourche');
  if (f.length) out.push({ cle: 'fourches', quoi: `les fourches au bout des membres (${f.length})`, ids: f.map(x => x.id), nouvelle: !pa.fourches });
  return out;
}

// ——— LE GÉNOME PLAT (d'avant le lot C), pour l'ablation ———
const MAX_APPENDICES = 6;
function ancetresPlats(R) {
  const app = (n, longueur, muscle, accroche, membrane) => Array.from({ length: n }, () => ({ longueur, muscle, accroche, membrane }));
  return [
    { nom: 'rampeur', genome: { masse: Math.log10(0.04), appendices: app(4, 0.5, 0.5, 0.08, 0.04), carapace: 0.1, isolation: 0.3, yeux: 0.5, oreilles: 0.15,
      frequence: 0.5, metabolisme: 0.5, fecondite: 0.6, vegetal: 0.25, sexe: 1, ...APPRENDRE0, cerveau: cerveauInstinct(R) } },
    { nom: 'brouteur', genome: { masse: Math.log10(6), appendices: app(4, 0.7, 0.6, 0.02, 0.02), carapace: 0.1, isolation: 0.5, yeux: 0.6, oreilles: 0.3,
      frequence: 0.2, metabolisme: 0.5, fecondite: 0.45, vegetal: 0.9, sexe: 1, ...APPRENDRE0, cerveau: cerveauInstinct(R) } },
    { nom: 'chasseur', genome: { masse: Math.log10(9), appendices: app(4, 0.8, 0.7, 0.02, 0.02), carapace: 0.05, isolation: 0.5, yeux: 0.7, oreilles: 0.3,
      frequence: 0.2, metabolisme: 0.6, fecondite: 0.4, vegetal: 0.1, sexe: 1, ...APPRENDRE0, cerveau: cerveauInstinct(R) } }
  ];
}
function developperPlat(G, L, stade = 1) {
  const m = 10 ** G.masse * (stade ? 1 : DEV.jeune ** 3), s = m ** (2 / 3), met = 0.6 + 0.8 * G.metabolisme;
  let muscle = 0, accroche = 0, membrane = 0, long = 0, entretien = 0;
  for (const a of G.appendices) {
    muscle += a.muscle * Math.sqrt(a.longueur); accroche += a.accroche * a.longueur; membrane += a.membrane * a.longueur; long += a.longueur;
    entretien += 0.05 * a.longueur * (1 + a.muscle + 2 * a.accroche + 2 * a.membrane);
  }
  const n = G.appendices.length, porteurs = G.appendices.filter(a => a.longueur > 0.15).length;
  const F = L.muscle * s * met * (0.25 + muscle / 2);
  const A = L.accroche * s * accroche / 2;
  const allure = porteurs === 0 ? 0.35 : porteurs === 1 ? 0.55 : 1;
  const vmax = 1.3 * m ** 0.17 * (0.4 + 0.6 * borner(long / Math.max(1, n), 0, 1.2)) * met * allure * (1 - 0.4 * G.carapace);
  const cerveau = ACTIFS[neurones(G)].reduce((t, i) => t + Math.abs(G.cerveau[i]), 0) / CERVEAU.poids0;
  const g = k => G[k] ?? 0;
  entretien += 0.12 * G.yeux + 0.12 * G.oreilles + 0.4 * G.carapace + 0.15 * g('isolation') + 0.06 + 0.08 * cerveau + (L.cout_plasticite ?? 0.1) * g('apprentissage') + (L.cout_imitation ?? 0.03) * g('imitation');
  return {
    m, r: 0.08 * m ** (1 / 3), F, A, vmax, stade: stade ? 'adulte' : 'jeune', viable: true,
    emission: 2 * s * membrane,
    frequence: G.frequence, yeux: G.yeux, oreilles: G.oreilles, carapace: G.carapace, isolation: G.isolation ?? 0,
    peutCreuser: porteurs >= 2 && F > 2 * m * L.gravite,
    tenir: porteurs >= 1 ? Math.min(F, A + 0.25 * F) : 0,
    plasticite: { eta: 0.1 * g('apprentissage'), sigma: 0.6 * g('exploration'), imitation: g('imitation'), appetit: g('appetit'), douleur: g('douleur'), paresse: g('paresse') },
    entretien, met, fecondite: G.fecondite, sexe: g('sexe'),
    digestion: digestionChasseur({ plantes: 0.15 + 0.6 * G.vegetal, chair: 0.2 + 0.7 * (1 - G.vegetal) }, L),
    plan: { segments: 1, membres: n, porteurs, fourches: 0, longueur_m: null }
  };
}
function muterPlat(G, R, force = 1, opt = {}) {
  const H = copie(G), z = () => R.normal() * 0.045 * force, p = 0.25;
  const doux = (v, a = 0, b = 1) => R() < p ? borner(v + z(), a, b) : v;
  if (R() < p) H.masse = borner(H.masse + R.normal() * 0.04 * force, -2.3, 2);
  for (const k of ['carapace', 'isolation', 'yeux', 'oreilles', 'frequence', 'metabolisme', 'fecondite', 'vegetal', ...GENES_APPRENDRE]) H[k] = doux(H[k] ?? 0);
  for (const a of H.appendices) { a.longueur = doux(a.longueur, 0.02, 1.2); a.muscle = doux(a.muscle); a.accroche = doux(a.accroche); a.membrane = doux(a.membrane); }
  if (R() < 0.04 * force && H.appendices.length < MAX_APPENDICES && H.appendices.length) {
    const a = H.appendices[R.entier(H.appendices.length)];
    H.appendices.push({ longueur: a.longueur, muscle: a.muscle, accroche: a.accroche, membrane: a.membrane });
  }
  if (R() < 0.03 * force && H.appendices.length > 0) H.appendices.splice(R.entier(H.appendices.length), 1);
  muterCerveau(H, R, force, opt.neurones !== false);
  return H;
}
function profilPlat(G) {
  let muscle = 0, accroche = 0, membrane = 0, long = 0;
  for (const a of G.appendices) { muscle += a.muscle * a.longueur; accroche += a.accroche * a.longueur; membrane += a.membrane * a.longueur; long += a.longueur; }
  return [G.masse, G.appendices.length / 4, long / 2, muscle, accroche, membrane, G.carapace, G.isolation ?? 0, G.yeux, G.oreilles, G.frequence, G.metabolisme, G.fecondite, G.vegetal,
    G.apprentissage ?? 0, G.imitation ?? 0];
}

const API = { CERVEAU, ENTREES, SORTIES, i1, i2, neurones, poidsActifs, ajouterNeurone, effacerNeurone, milieu, plasticite, MAX_APPENDICES, MAX_REGULATEURS, MAX_SEGMENTS, EFFETS, ORGANES, DEV, APPRENDRE0, GENES_APPRENDRE, copie, cerveauInstinct, ancetres, ancetresEau,
  corpsSimple, aLaMasse, reglerMembres, reglerSens, exprimer, programme, graphe, developper, structures, muter, recombiner, profil, metamorphose, distance, anatomie,
  vegetalDe, facteurChasseur, digestionChasseur };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Biologie = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
