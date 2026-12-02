// Orvane V2, prototype — LE MOTEUR DES POPULATIONS (populations.js)
// Un moteur commun à tous les mondes : il compte des bêtes, pas des individus, lieu par lieu, en ÉNERGIE (des kilojoules). Il
// fait vivre l'Europe de la v1 (europe.js) et Isle Royale sans aucun cerveau : c'est l'étalon du moteur écologique (le document de
// consolidation : valider l'écologie d'abord, sur des données qu'on n'a pas réglées).
//
// Chaque espèce, dans chaque lieu, a des ADULTES, des JEUNES et une RÉSERVE (de 0 à 1 : sa graisse). Un pas vaut une semaine.
//  - LA VÉGÉTATION : la production primaire du lieu (le modèle de Miami, Lieth 1975, d'après sa température et sa pluie) nourrit
//    des réserves de feuilles, de graines, de fruits, de nectar, selon les plantes de son type et la saison ; ce qui meurt fait la
//    litière (les détritus) ; les eaux ont leur plancton (le « filtrat ») ; les cadavres laissés font la charogne ;
//  - LE BESOIN : le métabolisme de terrain (Nagy 2005) des adultes et des jeunes ; celui des bêtes à sang froid suit la température
//    (Q10 = 2,5) et s'arrête presque sous 5 °C, ou dans la saison maigre quand il fait frais (elles s'abritent, entrent en
//    diapause : ni repas, ni naissances, ni chasseurs) ; un mammifère qui ne broute pas et ne trouve plus rien quand il fait frais
//    peut entrer en torpeur s'il a des réserves (il ne dépense plus que 2 % : Geiser 2004) ; les jeunes grandissent, ce qui
//    coûte (de la chair à 7 000 kJ/kg, faite avec 70 % de rendement) ;
//  - MANGER : chacun demande selon sa diète ; une réserve ne donne qu'une part d'elle-même chaque semaine, partagée entre ceux qui
//    la demandent ; ce qui manque se reporte sur les autres mets de la diète. Les chasseurs prennent les vertébrés de leur lieu dans
//    leur gamme de tailles (un chasseur seul, jusqu'à deux fois sa masse ; les mammifères qui chassent en meute — une sociabilité
//    d'au moins 0,7 —, jusqu'à une douzaine de fois : Carbone et al. 1999 ; la limite est douce ; au-dessus de 21,5 kg, un mammifère
//    chasseur ne vit plus de petites proies, qui ne paient pas sa dépense, mais de proies d'au moins 45 % de sa masse), d'autant plus qu'une proie est
//    abondante (la biomasse à la puissance 1,5 : on se reporte sur ce qui abonde) ; ils ne peuvent prendre à une proie que trois
//    fois ce que l'âge seul lui enlèverait (ses refuges : une proie qui vit vite nourrit plus de chasseurs), et une proie devenue
//    rare se trouve mal (une réponse de type III : sa part vulnérable diminue quand elle tombe sous sa biomasse de départ) ; d'une proie plus
//    grosse que lui, un chasseur ne mange que 60 % : le reste va à la charogne, que mangent les charognards. Les mangeurs
//    d'invertébrés font de même avec les guildes ; les buveurs de sang prennent un peu de la chair des vertébrés, sans les tuer ;
//  - NAÎTRE : quand la nourriture de son régime dépasse sa moyenne de l'année (la saison favorable, d'après les normales du lieu),
//    selon sa portée et sa condition ; une espèce à une seule portée par an met bas au début de cette saison ; une naissance coûte
//    à la mère la chair du petit. La reproduction se bloque quand l'espèce demande déjà une grosse part de ce que produisent les
//    plantes qu'elle mange, dans ce lieu (la place : on ne s'entasse pas jusqu'à la famine) ; celle d'un chasseur, quand il demande
//    déjà à ses proies ce que l'âge seul leur enlèverait (ses territoires). La saison favorable des naissances se lit sur la POUSSE
//    (un brouteur met bas quand la verdure monte, pas quand son stock culmine) ; Ce qu'une mère met au monde par an pèse une part de sa masse (un tiers environ ; les insectes,
//    leur masse) : un poisson qui pond 30 000 œufs en pond de minuscules. Un jeune pèse, en moyenne sur sa croissance, la moyenne
//    géométrique de sa masse de naissance et de celle de l'adulte ;
//  - MOURIR : de l'âge (sa longévité typique ; une bête qui dort vieillit au rythme de sa dépense) ; les jeunes, de ce que suppose
//    leur portée : à l'équilibre, une mère doit se remplacer, si bien qu'un jeune d'une portée de 28 meurt bien plus qu'un faon ; la
//    moitié de cette mortalité vient de l'âge et des accidents, l'autre moitié du moteur (la faim, les chasseurs). Les poissons, les
//    amphibiens et les invertébrés ont, dans la v1, leur natalité (les petits qui passent leur première année) : ils naissent là ; de la faim quand la réserve est vide (les jeunes
//    d'abord : les adultes se nourrissent avant eux), des chasseurs ;
//  - SE DÉPLACER : vers les lieux voisins de ses habitats où il y a plus à manger par tête (une distribution libre idéale), au
//    rythme de sa dispersion (Sutherland et al. 2000 : quelques kilomètres par an pour un campagnol, quelques dizaines pour un loup) ;
//  - MIGRER : un oiseau qui ne trouverait pas de quoi passer l'hiver dans ses lieux part quand les jours raccourcissent sous 13 h 30
//    après l'été, et revient quand ils repassent au-dessus de 11 h 30 (le seuil commun de la v1, docs/52 ; ailleurs, il vit sur ce
//    qu'il trouve là-bas) ;
//  - DES ANNÉES QUI VARIENT : chaque année, chaque région a son écart de température et ses années à graines (la fructification en
//    masse de certaines années) ; un interrupteur les coupe ;
//  - LES MALADIES (le lot D) : chaque vertébré a sa maladie (une lignée du monde V2 : la sienne, que ses variantes partagent). Dans
//    chaque lieu, une part des bêtes est infectée, une part immunisée (un modèle SIRS). L'infection se transmet selon la densité des
//    hôtes infectés (par km²), guérit, tue une part de ceux qu'elle prend ; l'immunité s'efface. Les temps de la maladie suivent
//    ceux de l'hôte, en masse^-1/4 (De Leo et Dobson 1996) ; la transmission est telle que la maladie s'installe dès que la densité
//    de l'hôte dépasse la moitié de celle que la loi de Damuth (1981) donne à sa masse (un choix : R0 = 2 à cette densité). Un
//    malade qui meurt fait de la charogne ; les bêtes qui se déplacent portent leur maladie ; un oiseau qui revient de migration
//    revient sain. Un interrupteur les coupe ;
//  - DES PLANTES QUI ÉVOLUENT (le lot D ; le monde V2, pas l'Europe, dont la végétation est celle d'aujourd'hui) : dans chaque lieu,
//    la végétation est un mélange de plantes plus ou moins défendues (des toxines, des fibres). Une plante défendue pousse moins ;
//    ses feuilles sont moins prises (on mange d'abord les tendres) et nourrissent moins qui ne les détoxifie pas. Les parts se
//    déplacent selon ce que chaque défense rapporte, compte tenu de ce qui est brouté là (une dynamique de réplicateurs, avec un
//    peu de mutation entre défenses voisines) : là où l'on broute beaucoup, les défenses montent ;
//  - LA MATIÈRE (le lot D ; le monde V2) : chaque lieu a un sol et ses nutriments (comptés comme de l'azote). Le monde dit ce qui y
//    entre (l'air, la roche que la pluie altère) et la part que l'eau emporte, et vers où. La pousse les prend (la matière végétale
//    en contient 1,5 % de sa masse sèche) et en est limitée (une saturation, rapportée au sol moyen de référence) ; la litière, le
//    plancton et la charogne les rendent en se décomposant ; les bêtes rendent tout de suite ce qu'elles mangent et ne gardent pas
//    dans leur chair (3 % de sa masse), là où elles sont, et portent le reste avec elles. Le bilan de la matière se referme.
// Les constantes sont des ENTRÉES, tirées de la littérature ou choisies et dites ici ; aucune n'est réglée pour retrouver une cible
// de l'étalon (protocole.json).
//
// LE MÊME MOTEUR POUR LE MONDE V2 (ecologie.js). Un monde peut lui donner :
//  - son climat, semaine par semaine (W.forcage : la carte de la physique), au lieu des normales ;
//  - des espèces qui naissent et meurent en route (les variantes de ses lignées : reindexer) ;
//  - pour chaque espèce : sa digestion (assim, par mets), sa CAPACITÉ de prise (capacite(mets, lieu) : ce qu'une bête peut prendre
//    en une semaine, d'après ce que l'arène a mesuré), sa VULNÉRABILITÉ de proie (vuln(lieu) : son risque mesuré), le coût du froid
//    (froid(T)), son métabolisme (fmr). Sans eux, le moteur fait ce qu'il fait pour l'Europe.
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('./commun.js') : racine.V2Commun;
const { alea, graineDe, borner } = C;

const K = {
  dt: 7,                                     // jours par pas
  energie: { feuilles: 18000, graines: 20000, fruits: 15000, nectar: 15000, detritus: 15000, filtrat: 18000 },   // kJ par kg de matière sèche
  chair: 7000, invertebre: 4500,             // kJ par kg de matière fraîche
  assimilation: { feuilles: 0.5, graines: 0.8, fruits: 0.7, nectar: 0.95, detritus: 0.25, filtrat: 0.6, insectes: 0.8, viande: 0.85, charogne: 0.85, sang: 0.9 },
  allocation: { feuilles: 0.4, graines: 0.04, fruits: 0.03, nectar: 0.01 },   // la part de la production nette, pour une végétation dont les plantes donnent tout
  aquatique: 0.6,                            // la production du plancton, en part de celle des terres au même climat
  prise: 0.4,                                // la part d'une réserve végétale qu'on peut prendre en une semaine
  chasse: 3,                                 // les chasseurs ne peuvent prendre à une proie que trois fois ce que l'âge seul lui enlève (ses refuges)
  seul: 2, meute: 12,                        // un chasseur seul prend jusqu'à deux fois sa masse ; une meute, une douzaine (Carbone et al. 1999)
  gros: 21.5, grosses: 0.45,                 // au-dessus de 21,5 kg, un mammifère chasseur vit de proies d'au moins 45 % de sa masse : les
                                             // petites ne paient plus sa dépense (Carbone et al. 1999, Nature 402)
  sang: 0.001,                               // la part de la chair des vertébrés d'un lieu que les buveurs de sang peuvent prendre en une semaine
  mangeable: 0.6,                            // ce qu'un chasseur mange d'une proie plus grosse que lui (le reste : la charogne)
  reserve: { mammifere: 0.2, oiseau: 0.1, reptile: 0.08, amphibien: 0.08, poisson: 0.08, invertebre: 0.1 },   // la graisse au plus, en part de la masse
  graisse: 30000,                            // kJ par kg de réserve
  synthese: 0.7,                             // le rendement de la synthèse de la chair
  q10: 2.5, t_abri: 5,                       // les bêtes à sang froid
  disette: 0.35, frais: 10,                  // la saison maigre (sa nourriture sous 35 % de sa moyenne), quand il fait frais : on s'abrite si on le peut
  refuge: 0.2,                               // une proie rare se trouve mal : sa part vulnérable, × B / (B + 0,2 × sa biomasse de départ ici)
  place: 0.05,                               // la reproduction se bloque quand une espèce demande déjà 5 % de ce que produisent ses plantes (tous
                                             // ensemble, les herbivores en mangent de 5 à 20 % : Cyr et Pace 1993)
  territoire: 1 / 3,                         // un chasseur ne se reproduit plus quand il demande déjà à ses proies ce que l'âge seul leur enlève
                                             // (un tiers de ce qu'elles peuvent donner : leurs territoires)
  diapause: 0.1,                             // une bête à sang froid qui s'abrite ralentit encore d'un facteur dix, en plus du froid
  torpeur: 0.02,                             // la dépense en torpeur, en part du métabolisme de terrain (l'hibernation : environ 2 %, Geiser 2004)
  effort: { mammifere: 0.3, oiseau: 0.4, reptile: 0.3, amphibien: 0.3, poisson: 0.3, invertebre: 1 },   // ce qu'une mère met au monde par an, en part de sa masse
  mort_jeunes: 3,                            // les jeunes meurent de l'âge au moins trois fois plus que les adultes
  fond_jeunes: 0.5,                          // la part de la mortalité des jeunes que suppose leur portée (à l'équilibre) qui vient de l'âge et des accidents ;
                                             // l'autre part, le moteur la fait (la faim, les chasseurs)
  faim: 0.5,                                 // la part de ceux qui meurent, rapportée à la part du besoin qui manque, réserve vide
  migration: { depart: 13.5, retour: 11.5, mort: 0.05 },
  annees: { temperature: 1.0, graines: 0.8 }, // l'écart type des années (°C ; le logarithme des graines et des fruits)
  // les maladies (le lot D) : la durée d'une infection, en jours, pour un hôte de 1 kg (× m^1/4) ; la part qui en meurt (la létalité
  // rapportée à la guérison) ; la durée de l'immunité, en durées d'infection ; R0 à la densité de Damuth ; la part infectée qui
  // reste toujours là où vit l'hôte (la maladie survit ailleurs, chez des porteurs que le moteur ne compte pas)
  maladie: { duree: 30, letalite: 0.25, immunite: 10, r0: 2, plancher: 1e-6 },
  // les plantes qui évoluent (le lot D) : six défenses, de 0 à 1 ; ce que la défense entière coûte à la pousse ; la part dont elle
  // fait éviter une feuille ; ce qu'une feuille défendue retire de ce qu'en tire un herbivore qui ne la détoxifie pas ; la vitesse de
  // la sélection (par semaine : les plantes vivent des années) ; la mutation entre défenses voisines, par semaine. Des choix ; la
  // mutation doit rester petite devant la sélection (à 0,002, elle faisait monter les défenses là où personne ne broutait)
  plantes: { classes: 6, cout: 0.25, evitement: 0.7, poison: 0.6, vitesse: 1 / 52, mutation: 0.0001 },
  // la matière (le lot D) : l'azote de la matière végétale (kg par kJ : 1,5 % de la masse sèche, à 18 MJ par kg), de la chair (kg
  // par kg) ; ce que le sol le plus riche fait au plus de la pousse, contre le sol de référence
  matiere: { plante: 0.015 / 18000, chair: 0.03, facteur_max: 2 }
};
// l'azote que portent les bêtes d'un lieu (kg)
function azoteBetes(W, z) { let n = 0; for (const s of W.possibles[z]) { const e = W.especes[s]; n += (W.A[s][z] * e.m + W.J[s][z] * e.mJ) * K.matiere.chair; } return n; }
// l'azote d'un monde, tout compris : les sols, les plantes et la litière, la charogne, les bêtes (kg)
function azoteTotal(W) {
  const Km = K.matiere; let n = 0;
  for (const l of W.lieux) {
    if (!l.sol) continue;
    n += l.sol.N + (l.stock.feuilles + l.stock.graines + l.stock.fruits + l.stock.nectar + l.stock.detritus + l.stock.filtrat) * Km.plante + l.stock.charogne * Km.chair / K.chair + azoteBetes(W, l.i);
  }
  return n;
}
// la défense d'une végétation : sa moyenne, la part tendre (ce qu'on prend), la défense moyenne de ce qu'on mange
function defense(l) {
  const Kp = K.plantes, p = l.def.p; let d = 0, tendre = 0, dm = 0;
  for (let k = 0; k < p.length; k++) { const dk = k / (p.length - 1), q = 1 - Kp.evitement * dk; d += p[k] * dk; tendre += p[k] * q; dm += p[k] * dk * q; }
  l.def.d = d; l.def.tendre = tendre; l.def.mange = tendre > 0 ? dm / tendre : 0;
}
// une semaine de sélection : ce qui est brouté (une moyenne sur l'année) contre ce que coûte la défense
function evoluerPlantes(W) {
  const Kp = K.plantes;
  for (const l of W.lieux) {
    const D = l.def; if (!D) continue;
    D.prodA = 0.98 * D.prodA + 0.02 * D.prodF; D.mangeA = 0.98 * D.mangeA + 0.02 * D.mangeF; D.prodF = 0; D.mangeF = 0;
    const H = D.prodA > 0 ? Math.min(1, D.mangeA / D.prodA) : 0, p = D.p, n = p.length, w = new Float64Array(n);
    let wm = 0; for (let k = 0; k < n; k++) { const dk = k / (n - 1); w[k] = (1 - Kp.cout * dk) - H * (1 - Kp.evitement * dk) / Math.max(D.tendre, 1e-9); wm += p[k] * w[k]; }
    const q = new Float64Array(n); let t = 0;
    for (let k = 0; k < n; k++) { q[k] = Math.max(0, p[k] * (1 + Kp.vitesse * (w[k] - wm))); }
    for (let k = 0; k < n; k++) { const g = k > 0 ? q[k - 1] : q[k], d = k < n - 1 ? q[k + 1] : q[k]; p[k] = (1 - 2 * Kp.mutation) * q[k] + Kp.mutation * (g + d); t += p[k]; }
    for (let k = 0; k < n; k++) p[k] /= t;
    D.broute = H;
    defense(l);
  }
}
// la densité que la loi de Damuth (1981) donne à une masse (bêtes par km² ; m en kg) : log D = 4,23 − 0,75 log M (M en grammes)
const damuth = m => 10 ** 4.23 * (1000 * m) ** -0.75;
// la maladie d'une espèce : ses taux, par jour (γ : la guérison ; α : la mort ; ω : la perte de l'immunité ; β : la transmission,
// par infecté et par km²)
function maladieDe(e) {
  if (!e.vertebre) return null;
  const Km = K.maladie, gamma = 1 / (Km.duree * e.m ** 0.25), alpha = Km.letalite * gamma, omega = gamma / Km.immunite;
  return { gamma, alpha, omega, beta: Km.r0 * (alpha + gamma + e.mortA) / damuth(e.m), cle: e.maladie || e.niche || e.id };
}
const CLASSES = { Mammalia: 'mammifere', Aves: 'oiseau', Squamata: 'reptile', Testudines: 'reptile', Amphibia: 'amphibien', Actinopterygii: 'poisson', guilde: 'invertebre' };
const AQUATIQUES = new Set(['lac', 'riviere', 'marais', 'torrent', 'delta', 'plateau', 'recif', 'large', 'mer-froide', 'banquise']);   // (le lot M : les eaux de la V2)
const VEGETAUX = ['feuilles', 'graines', 'fruits', 'nectar'];
const assim = (e, k) => (e.assim && e.assim[k] != null ? e.assim[k] : K.assimilation[k]);

// le métabolisme de terrain (kJ par jour ; m en kg), Nagy 2005 : mammifères, oiseaux, reptiles (et les autres bêtes à sang froid)
const metabolisme = (g, m) => g === 'mammifere' ? 4.82 * (1000 * m) ** 0.734 : g === 'oiseau' ? 10.5 * (1000 * m) ** 0.681 : 0.196 * (1000 * m) ** 0.889;
// la production primaire nette (g de matière sèche par m² et par an), le modèle de Miami (Lieth 1975)
const miami = (T, P) => Math.min(3000 / (1 + Math.exp(1.315 - 0.119 * T)), 3000 * (1 - Math.exp(-0.000664 * P)));
// la durée du jour (heures) à une latitude, un jour de l'année
function jour(lat, j) {
  const d = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + j) / 365), f = lat * Math.PI / 180;
  const c = -Math.tan(f) * Math.tan(d);
  return c <= -1 ? 24 : c >= 1 ? 0 : 24 * Math.acos(c) / Math.PI;
}
// une normale mensuelle, au jour j (interpolée entre les milieux de mois)
function auJour(v, j) {
  const x = (j - 15.2) / 30.44, i = Math.floor(x), f = x - i, a = ((i % 12) + 12) % 12, b = (a + 1) % 12;
  return v[a] * (1 - f) + v[b] * f;
}
// la dispersion par an (km), d'après la masse (Sutherland et al. 2000, ordre de grandeur ; les oiseaux vont trois fois plus loin)
const dispersion = (g, m, vol) => (g === 'invertebre' ? 0.5 : 10 * m ** 0.4) * (vol && g !== 'invertebre' ? 3 : 1);

// LES ESPÈCES : leurs traits deviennent ce dont le moteur a besoin
function preparerEspece(e) {
  const g = CLASSES[e.classe] || 'invertebre', m = e.masse_kg, vol = (e.locomotion || []).includes('vol');
  let diete = e.diete ? { ...e.diete } : e.regime === 'detritivore' ? { detritus: 1 } : e.regime === 'filtreur' ? { filtrat: 1 } : { feuilles: 1 };
  const t = Object.values(diete).reduce((s, x) => s + x, 0) || 1; for (const k in diete) diete[k] /= t;
  // la portée : celle des données, ou, s'il y en a une, la natalité de la v1 (les petits qui passent leur première année : deux fois
  // plus par femelle que par tête)
  const portee = e.natalite != null ? 2 * e.natalite : e.portee ?? (g === 'invertebre' ? 20 : 2);
  const naissance = Math.min(K.effort[g] * m / portee, g === 'mammifere' ? 0.1 * m ** 0.92 : 0.3 * m), mJ = Math.sqrt(naissance * m);
  // la mortalité de fond des jeunes : à l'équilibre, une femelle se remplace (sa portée × ses années de reproduction × leur survie = 2)
  const ans = Math.max(0.25, ((e.longevite_j || 365) - (e.maturite_j || 365)) / 365), maturite = Math.max(14, e.maturite_j || 365);
  const survie = e.natalite != null ? 1 : Math.min(1, 2 / (portee * ans)), mortA = 1 / Math.max(30, e.longevite_j || 365);
  const mortJ = Math.max(K.mort_jeunes * mortA, K.fond_jeunes * -Math.log(survie) / maturite);
  const o = { ...e, g, m, vol, endo: g === 'mammifere' || g === 'oiseau', vertebre: g !== 'invertebre', diete,
    fmr: e.fmr ?? metabolisme(g, m), fmrJ: e.fmr != null ? e.fmr * (mJ / m) ** 0.734 : metabolisme(g, mJ), naissance, mJ, kJ: mJ / m,
    tissu: g === 'invertebre' ? K.invertebre : K.chair, portee, unePortee: portee <= 2.5 && m > 1 && (g === 'mammifere' || g === 'oiseau'),
    mortA, mortJ, maturite,
    pMax: e.pMax ?? m * (g === 'mammifere' && (diete.viande || 0) >= 0.5 && (e.sociabilite || 0) >= 0.7 ? K.meute : K.seul), pMin: e.pMin ?? m * 0.001,
    torpeur: g === 'mammifere' && (diete.feuilles || 0) < 0.9, migre: g === 'oiseau' && vol,
    disp: dispersion(g, m, vol), capRes: K.reserve[g] * m * K.graisse * (1 + 2 * (e.graisse || 0)),   // (une réserve, le lot D : plus de graisse)
    femelles: e.femelles ?? 0.5,   // la part des adultes qui portent des petits (0,5 : la moitié sont des mâles ; une lignée sans sexe : plus)
    jeune: null };
  o.mal = maladieDe(o);
  return o;
}
// UN JEUNE QUI NE MANGE PAS COMME L'ADULTE (le monde V2 : un corps de jeune différent, mesuré dans l'arène) : sa diète, sa capacité
// de prise, sa vulnérabilité. Les jeunes et les adultes d'une espèce mettent leur énergie en commun (le moteur ne sépare pas leurs
// réserves) ; ils ne mangent simplement pas la même chose.
function stadeJeune(e, j) {
  const diete = { ...j.diete }, t = Object.values(diete).reduce((s, x) => s + x, 0) || 1; for (const k in diete) diete[k] /= t;
  e.jeune = { ...e, diete, m: e.mJ, pMax: e.pMax * e.kJ, pMin: e.pMin * e.kJ, capacite: j.capacite || e.capacite, vuln: j.vuln || e.vuln, assim: j.assim || e.assim, estJeune: true, jeune: null };
  return e;
}

// LE MONDE : des lieux (leur surface, leur type, leur climat, leurs voisins), des espèces, et leur état de départ
// donnees : { lieux, especes, vegetation } (le format d'europe/europe.json) ; opt : { graine, annees (true), depart (jour de l'année),
//   reserve (celle de départ : 0,8, des bêtes qui ont fait leurs réserves d'automne) }
function creer(donnees, opt = {}) {
  const lieux = donnees.lieux.map((l, i) => {
    const Tm = l.t.reduce((s, x) => s + x, 0) / 12, Pa = l.p.reduce((s, x) => s + x, 0);
    const v = (donnees.vegetation || {})[l.type] || { feuilles: 1, graines: 0.5, fruits: 0.3, nectar: 0.3, plantes: 1, persistant: 0.3 };
    const part = k => v.plantes ? v[k] / v.plantes : 0;
    return { ...l, i, aquatique: AQUATIQUES.has(l.type), aire: l.surface_km2 * 1e6, npp: l.npp ?? miami(Tm, Pa), alloc: Object.fromEntries(VEGETAUX.map(k => [k, K.allocation[k] * part(k)])),
      persistant: v.persistant ?? 0.3, stock: { feuilles: 0, graines: 0, fruits: 0, nectar: 0, detritus: 0, filtrat: 0, charogne: 0 } };
  });
  const especes = donnees.especes.map(preparerEspece);
  const W = { K, lieux, especes, graine: opt.graine ?? 1, annees: opt.annees !== false, maladies: opt.maladies !== false, plantes: opt.plantes === 'evoluent' ? 'evoluent' : 'fixes', matiere: !!opt.matiere, bilanN: { entree: 0, sortie: 0, ecart: 0 }, jour: opt.depart ?? 1, an: 0, semaine: 0, pas: 0,
    A: especes.map(() => new Float64Array(lieux.length)), J: especes.map(() => new Float64Array(lieux.length)), R: especes.map(() => new Float64Array(lieux.length).fill(opt.reserve ?? 0.8)),
    ailleurs: especes.map(() => null), mesures: null };
  // qui peut vivre où : les habitats de l'espèce (un poisson, seulement dans l'eau)
  W.possibles = lieux.map(l => especes.map((e, s) => e.habitats.includes(l.type) ? s : -1).filter(s => s >= 0));
  // l'état de départ : la densité de l'espèce dans ses habitats de ses cellules de présence
  for (const [s, e] of especes.entries()) {
    const cel = new Set(e.cellules || []);
    for (const l of lieux) if (e.habitats.includes(l.type) && (!e.cellules || cel.has(l.cellule))) {
      const n = (e.densite_km2 || 0) * l.surface_km2, fj = Math.min(0.5, e.maturite / Math.max(e.longevite_j || 365, 1));
      W.A[s][l.i] = n * (1 - fj); W.J[s][l.i] = n * fj;
    }
  }
  // la biomasse de départ de chaque espèce dans chaque lieu (le refuge des proies s'y mesure), et sa densité moyenne
  W.depart = especes.map((e, s) => Float64Array.from(lieux, l => (W.A[s][l.i] + W.J[s][l.i]) * e.m));
  W.departMoyen = especes.map((e, s) => { let b = 0, a = 0; for (const l of lieux) if (W.depart[s][l.i] > 0) { b += W.depart[s][l.i]; a += l.surface_km2; } return a ? b / a : 0; });
  W.I = especes.map(() => new Float64Array(lieux.length)); W.Im = especes.map(() => new Float64Array(lieux.length));
  // les plantes qui évoluent : au départ, toutes sans défense
  if (W.plantes === 'evoluent') for (const l of lieux) if (!l.aquatique) { l.def = { p: Float64Array.from({ length: K.plantes.classes }, (_, k) => k ? 0 : 1), prodF: 0, mangeF: 0, prodA: 0, mangeA: 0, broute: 0 }; defense(l); }
  if (W.maladies) departMaladies(W);
  profils(W);
  // les réserves végétales de départ : un an de la végétation seule, sans bêtes
  for (let k = 0; k < 52; k++) vegetation(W, (W.jour + 7 * k) % 365);
  W.mesures = nouvellesMesures(W);
  return W;
}

// LES MALADIES AU DÉPART : là où la densité de l'hôte permet à sa maladie de s'installer (R0 > 1), l'équilibre de la maladie seule
// (sans les naissances ni l'âge) ; ailleurs, le plancher
function departMaladies(W) {
  for (const [s, e] of W.especes.entries()) {
    const ml = e.mal; if (!ml) continue;
    for (const l of W.lieux) {
      const n = W.A[s][l.i] + W.J[s][l.i]; if (n <= 0) continue;
      const r0 = ml.beta * n / l.surface_km2 / (ml.alpha + ml.gamma);
      const i = r0 > 1 ? (1 - 1 / r0) / (1 + ml.gamma / ml.omega) : K.maladie.plancher;
      W.I[s][l.i] = n * i; W.Im[s][l.i] = r0 > 1 ? n * i * ml.gamma / ml.omega : 0;
    }
  }
}
// UNE SEMAINE DE MALADIE, jour par jour : dans chaque lieu, les hôtes d'une même maladie (une espèce ; les variantes d'une lignée)
// mettent leurs infectés en commun ; chacun s'infecte selon leur densité, guérit, en meurt, perd son immunité. Ce que la maladie
// tue va à la charogne.
function maladies(W) {
  const { lieux, especes, A, J, I, Im } = W, M = W.mesures, Km = K.maladie;
  for (const l of lieux) {
    const z = l.i, hotes = [];
    for (const s of W.possibles[z]) { const e = especes[s]; if (e.mal && A[s][z] + J[s][z] > 1e-9) hotes.push(s); }
    if (!hotes.length) continue;
    for (const s of hotes) { const n = A[s][z] + J[s][z]; I[s][z] = Math.min(Math.max(I[s][z], Km.plancher * n), n); Im[s][z] = Math.min(Im[s][z], n - I[s][z]); }
    for (let jour = 0; jour < K.dt; jour++) {
      const dens = {};
      for (const s of hotes) { const c = especes[s].mal.cle; dens[c] = (dens[c] || 0) + I[s][z] / l.surface_km2; }
      for (const s of hotes) {
        const e = especes[s], ml = e.mal, a = A[s][z], jn = J[s][z], n = a + jn;
        if (n <= 1e-9) continue;
        const inf = I[s][z], imm = Im[s][z], sains = Math.max(0, n - inf - imm);
        const nouveaux = sains * (1 - Math.exp(-ml.beta * dens[ml.cle])), sortis = inf * (1 - Math.exp(-(ml.gamma + ml.alpha)));
        const gueris = sortis * ml.gamma / (ml.gamma + ml.alpha), morts = sortis - gueris, oublies = imm * (1 - Math.exp(-ml.omega));
        I[s][z] = inf + nouveaux - sortis; Im[s][z] = imm + gueris - oublies;
        const f = morts / n;
        l.stock.charogne += (a * e.m + jn * e.mJ) * f * e.tissu; if (l.sol) l._nCar += (a * e.m + jn * e.mJ) * f * e.tissu * K.matiere.chair / K.chair;
        A[s][z] = a * (1 - f); J[s][z] = jn * (1 - f);
        M.morts.maladie[s] += morts;
      }
    }
    for (const s of hotes) M.infectes[s] += I[s][z];
  }
}

// LES BÊTES RENDENT AU SOL ce qu'elles ont mangé cette semaine et n'ont pas gardé dans leur chair (ni laissé en charogne) : leurs
// excréments, leurs morts de l'âge et de la faim. (Une bête qui fait de la chair avec sa graisse, qui n'a pas d'azote, le prend au sol.)
function rendre(W) {
  for (const l of W.lieux) {
    if (!l.sol) continue;
    const ex = l._nIn - (azoteBetes(W, l.i) - l._nA0) - l._nCar;
    l.sol.N += ex;
    if (l.sol.N < 0) { W.bilanN.ecart += -l.sol.N; l.sol.N = 0; }
  }
}
// L'EAU EMPORTE une part de l'azote du sol vers l'aval (ou hors du continent) ; l'air et la roche en apportent
function lessiver(W) {
  const part = new Float64Array(W.lieux.length);
  for (const l of W.lieux) {
    if (!l.sol) continue;
    const out = l.sol.N * Math.min(1, l.sol.lessivage || 0); l.sol.N -= out;
    let parti = 0; for (const [w, x] of l.sol.aval || []) { if (w >= 0 && W.lieux[w].sol) { part[w] += out * x; parti += out * x; } }
    W.bilanN.sortie += out - parti;
    l.sol.N += l.sol.apport || 0; W.bilanN.entree += l.sol.apport || 0;
  }
  for (const l of W.lieux) if (l.sol) l.sol.N += part[l.i];
}

// LES SAISONS DE CHAQUE LIEU, d'après ses normales (sans les écarts des années) : la nourriture de chaque régime, semaine par semaine,
// rapportée à sa moyenne. Une espèce met bas quand la nourriture de son régime dépasse cette moyenne.
function profils(W) {
  for (const l of W.lieux) {
    const st = { feuilles: 0, graines: 0, fruits: 0, nectar: 0 }, P = { feuilles: [], graines: [], fruits: [], nectar: [], insectes: [], viande: [], pousse: [] };
    for (let tour = 0; tour < 2; tour++) for (let w = 0; w < 52; w++) {
      const j = 7 * w + 3, T = auJour(l.t, j), pr = production(l, T, auJour(l.p, j), j, 1, 1);
      for (const k of VEGETAUX) st[k] = st[k] * (1 - perte(k, T, l, j)) + pr[k];
      if (tour) { for (const k of VEGETAUX) P[k].push(st[k]); P.insectes.push(borner((T - K.t_abri) / 15, 0, 1)); P.pousse.push(pr.feuilles); }
    }
    // la chair suit la verdure, un mois plus tard (les petits des proies, les proies grasses)
    for (let w = 0; w < 52; w++) P.viande.push(P.feuilles[(w + 52 - 4) % 52] + 0.2 * Math.max(...P.feuilles));
    l.profil = {};
    for (const [k, v] of Object.entries(P)) { const m = v.reduce((s, x) => s + x, 0) / 52 || 1; l.profil[k] = v.map(x => x / m); }
    // pour les naissances : les feuilles se lisent sur leur pousse, la chair sur la pousse un mois plus tard
    const pm = Math.max(...l.profil.pousse);
    l.profilNaissances = { ...l.profil, feuilles: l.profil.pousse, viande: null };
    const v = Array.from({ length: 52 }, (_, w) => l.profil.pousse[(w + 52 - 4) % 52] + 0.2 * pm), mv = v.reduce((s, x) => s + x, 0) / 52 || 1;
    l.profilNaissances.viande = v.map(x => x / mv);
  }
  for (const e of W.especes) saisonsEspece(W, e);
}
// la saison favorable d'une espèce dans chacun de ses lieux (d'après les profils des lieux et sa diète)
// (le lot I : faite à la demande, lieu par lieu, la première fois qu'on la lit ; les mêmes nombres. Une espèce de 300 lignées ne vit
// que dans une part de ses lieux possibles. Les profils des lieux ne changent que dans profils(), qui refait la saison de chacun.)
function saisonsEspece(W, e) {
  const faites = new Map(), lieux = W.lieux;
  e.saison = { get: i => { let s = faites.get(i); if (s === undefined) { s = saisonLieu(e, lieux[i]); faites.set(i, s); } return s || undefined; } };
}
function saisonLieu(e, l) {
  if (!l || !e.habitats.includes(l.type)) return null;
  const F = Array.from({ length: 52 }, (_, w) => Object.entries(e.diete).reduce((t, [k, d]) => t + d * ((l.profil[k] || l.profil.feuilles)[w] ?? 1), 0));
  const Fn = Array.from({ length: 52 }, (_, w) => Object.entries(e.diete).reduce((t, [k, d]) => t + d * ((l.profilNaissances[k] || l.profilNaissances.feuilles)[w] ?? 1), 0));
  const favorable = Fn.map(x => x >= 1);
  // le début de la saison favorable : la première semaine favorable après une semaine qui ne l'est pas
  let debut = -1; for (let w = 0; w < 52; w++) if (favorable[w] && !favorable[(w + 51) % 52]) { debut = w; break; }
  return { F, favorable, debut, longueur: favorable.filter(Boolean).length, hiver: Math.min(...F) };
}

// la production d'une semaine (kJ), par réserve végétale ; ce que la saison permet (la chaleur, la pluie)
function production(l, T, P, j, dT, masting) {
  const T2 = T + dT, chaud = T2 < 2 ? 0 : Math.min(1, (T2 - 2) / 16), eau = Math.min(1, P / 40);
  const annee = l.npp * l.surface_km2 * 1e6 * (l.aquatique ? K.aquatique : 1);   // g de matière sèche par an
  const semaine = annee * chaud * (0.3 + 0.7 * eau) / 52 * 2.2;   // (2,2 : une saison de croissance d'à peu près cinq mois porte l'année)
  const automne = j >= 213 && j < 304 ? 52 / 13 : 0, fleurs = T2 < 8 ? 0 : Math.min(1, (T2 - 8) / 10) * 52 / 22;   // le nectar suit la floraison
  const r = { feuilles: semaine * l.alloc.feuilles * K.energie.feuilles / 1000, graines: annee * l.alloc.graines * automne / 52 * masting * K.energie.graines / 1000,
    fruits: annee * l.alloc.fruits * automne / 52 * masting * K.energie.fruits / 1000, nectar: annee * l.alloc.nectar * fleurs / 52 * K.energie.nectar / 1000 };
  if (l.aquatique) r.filtrat = semaine * 0.3 * K.energie.filtrat / 1000;
  return r;
}
// ce qu'une réserve végétale perd en une semaine (la sénescence, la pourriture) : les feuilles caduques tombent quand il fait froid
function perte(k, T, l, j) {
  if (k === 'feuilles') return T < 5 ? 0.12 * (1 - l.persistant) + 0.02 : 0.04;
  if (k === 'nectar') return 0.8;
  return 0.06;
}
function vegetation(W, j, ecarts) {
  for (const l of W.lieux) {
    const f = W.forcage ? W.forcage(l, j) : null;   // le climat qu'impose un monde (la carte de la V2), ou les normales et les écarts de l'année
    const T = f ? f.T : auJour(l.t, j) + (ecarts ? ecarts.T[l.cellule] || 0 : 0), P = f ? f.P : auJour(l.p, j), pr = production(l, T, P, j, 0, ecarts ? ecarts.G[l.cellule] || 1 : 1);
    if (l.def) { const c = 1 - K.plantes.cout * l.def.d; for (const k of VEGETAUX) pr[k] *= c; l.def.prodF += pr.feuilles; }   // se défendre coûte à la pousse
    let rendu = 0;   // ce que les décompositions rendent au sol (kg d'azote)
    if (l.sol) {
      // la pousse que le sol permet (une saturation, rapportée au sol de référence), et l'azote qu'elle prend : sans azote, pas de pousse
      const Km = K.matiere, ref = W.solRef, S = l.sol.N;
      let f = ref && ref.Ks > 0 && ref.gRef > 0 ? Math.min(Km.facteur_max, S / (S + ref.Ks) / ref.gRef) : 1;
      let tot = 0; for (const k in pr) tot += pr[k];
      if (tot * f * Km.plante > S) f = tot > 0 ? S / (tot * Km.plante) : 0;
      for (const k in pr) pr[k] *= f;
      l.sol.N -= tot * f * Km.plante; l.sol.facteur = f;
    }
    for (const k of VEGETAUX) { const p = l.stock[k] * perte(k, T, l, j); l.stock[k] += pr[k] - p; l.stock.detritus += p; }
    if (l.compte) l.compte.produit += pr.feuilles;   // un monde qui veut savoir ce qui est brouté (la V2 : son couvert d'arbres)
    // l'offre de la semaine pour la place (en énergie assimilable, sur l'année : la moyenne de ce que le lieu produit)
    l._offre = l.npp * l.surface_km2 * 1e6 * 18 / 52 * (l.aquatique ? K.aquatique : 1);
    l._partOffre = { feuilles: l.alloc.feuilles * K.assimilation.feuilles, graines: l.alloc.graines * K.assimilation.graines, fruits: l.alloc.fruits * K.assimilation.fruits,
      nectar: l.alloc.nectar * K.assimilation.nectar, filtrat: 0.3 * K.assimilation.filtrat, detritus: 0.3 * K.assimilation.detritus };
    if (pr.filtrat) { rendu += l.stock.filtrat * 0.3 * K.matiere.plante; l.stock.filtrat = l.stock.filtrat * 0.7 + pr.filtrat; }
    const q = K.q10 ** ((T - 15) / 10), rd = Math.min(0.5, 0.02 * q), rc = Math.min(0.9, 0.3 * q);
    rendu += l.stock.detritus * rd * K.matiere.plante + l.stock.charogne * rc * K.matiere.chair / K.chair;
    l.stock.detritus *= 1 - rd;      // les décomposeurs que le moteur ne compte pas (bactéries, champignons)
    l.stock.charogne *= 1 - rc;
    if (l.sol) l.sol.N += rendu;
    l.T = T; l.jourH = jour(l.lat, j);
  }
}

// LES ANNÉES QUI VARIENT : un écart de température et un facteur de graines par cellule, tirés de la graine du monde
function ecartsAnnee(W) {
  if (!W.annees) return null;
  const T = {}, G = {};
  for (const l of W.lieux) if (T[l.cellule] == null) {
    const R = alea(graineDe(W.graine, 'annee', W.an, l.cellule));
    T[l.cellule] = K.annees.temperature * R.normal();
    G[l.cellule] = Math.exp(K.annees.graines * R.normal() - K.annees.graines ** 2 / 2);
  }
  return { T, G };
}

function nouvellesMesures(W) {
  const S = W.especes.length;
  return { semaines: 0, effectif: new Float64Array(S), naissances: Array.from({ length: S }, () => new Float64Array(52)), mange: new Float64Array(S), produit: new Float64Array(S),
    tues: new Float64Array(S), tuesKg: new Float64Array(S), parMets: Array.from({ length: S }, () => ({})), morts: { age: new Float64Array(S), faim: new Float64Array(S), maladie: new Float64Array(S) }, infectes: new Float64Array(S), naissancesTot: new Float64Array(S), demande: { viande: new Float64Array(S), recue: new Float64Array(S), insectes: new Float64Array(S), recueI: new Float64Array(S), besoin: new Float64Array(S), recu: new Float64Array(S) }, naiss: { adultes: new Float64Array(S), favorable: new Float64Array(S), energie: new Float64Array(S), place: new Float64Array(S), territoire: new Float64Array(S) }, departs: Array.from({ length: S }, () => []), retours: Array.from({ length: S }, () => []), biomasseLieux: null };
}

// UN PAS (une semaine)
let PAS_N = 0;   // (le lot I) le numéro du pas, pour ce qui se garde le temps d'un pas (la gamme des chasseurs) ; hors de l'état du monde
function pas(W) {
  PAS_N++;
  const { lieux, especes, A, J, R } = W, dt = K.dt, j = W.jour, w = Math.floor((j - 1) / 7) % 52;
  if (W.semaine === 0 || !W.ecarts) W.ecarts = ecartsAnnee(W);
  vegetation(W, j, W.ecarts);
  const M = W.mesures;
  const N0 = W.maladies ? especes.map((e, s) => Float64Array.from(A[s], (a, z) => a + J[s][z])) : null;
  if (W.matiere) for (const l of lieux) if (l.sol) { l._nA0 = azoteBetes(W, l.i); l._nIn = 0; l._nCar = 0; }
  // 1. qui est actif, ce que chacun demande
  for (const l of lieux) {
    const z = l.i, ps = W.possibles[z];
    const dem = [];   // par espèce présente : { s, want, req (par mets), actif }
    for (const s of ps) {
      const e = especes[s], a = A[s][z], jn = J[s][z];
      if (a + jn < 1e-9) continue;
      const Ts = e.g === 'poisson' ? Math.max(4, l.T) : l.T;
      let facteur = 1, actif = true;
      const sa = e.saison.get(z), maigre = sa && sa.F[w] < K.disette && l.T < K.frais;
      if (!e.endo) { facteur = K.q10 ** ((Ts - 25) / 10); if (Ts < K.t_abri || maigre) { facteur *= K.diapause; actif = false; } }
      if (e.torpeur && maigre && R[s][z] > 0.1) { facteur = K.torpeur; actif = false; }
      if (actif && e.froid) facteur *= 1 + e.froid(l.T);   // ce que coûte le froid (le monde V2 : le corps et son isolation)
      const D = (a * e.fmr + jn * e.fmrJ) * dt * facteur;
      const G = actif ? jn * (e.m - e.naissance) / e.maturite * dt * e.tissu / K.synthese : 0;
      const place = (a + jn * e.kJ) * e.capRes * (1 - R[s][z]);
      const max = (a * 3 * e.fmr + jn * 4 * e.fmrJ) * dt * Math.max(facteur, 0.05);
      const want = actif ? Math.min(D + G + 0.3 * place, max) : 0;
      const vegetal = e2 => Object.entries(e2.diete).reduce((t, [k, d]) => t + (VEGETAUX.includes(k) || k === 'filtrat' || k === 'detritus' ? d : 0), 0);
      if (e.jeune && jn > 0) {
        // les jeunes qui ne mangent pas comme les adultes : leur part de la demande (leur entretien et leur croissance) est à part
        const qJ = D + G > 0 ? Math.min(1, (jn * e.fmrJ * dt * facteur + G) / (D + G)) : 0;
        const dA = { s, e, a, jn: 0, D, G, want: want * (1 - qJ), actif, facteur, recu: 0, mange: 0, plantes: vegetal(e), jnTot: jn };
        dem.push(dA);
        dem.push({ s, e: e.jeune, a: 0, jn, D: 0, G: 0, want: want * qJ, actif, facteur, recu: 0, mange: 0, plantes: vegetal(e.jeune), jeune: true, mere: dA });
      } else dem.push({ s, e, a, jn, D, G, want, actif, facteur, recu: 0, mange: 0, plantes: vegetal(e) });
    }
    l._dem = dem;
    l._prod = l._prod || {};
  }
  // 2. manger : les réserves végétales, la charogne, les invertébrés, les vertébrés
  for (const l of lieux) manger(W, l, w);
  // la place et les territoires se partagent dans une même NICHE (une espèce de l'Europe est seule dans la sienne ; les variantes
  // d'une lignée du monde V2 partagent celle de leur lignée) : ce qu'elle demande à ses plantes et à ses proies, ensemble
  for (const l of lieux) {
    l._niche = {};
    for (const d of l._dem) { const k = d.e.niche || d.e.id, x = l._niche[k] || (l._niche[k] = { plantes: 0, chair: 0 }); x.plantes += d.want * d.plantes; x.chair += d.want * ((d.e.diete.viande || 0) + (d.e.diete.insectes || 0)); }
  }
  // 3. le bilan de chacun : la réserve, la faim, la croissance, les naissances, l'âge (ce que les jeunes à part ont mangé revient à
  // leur espèce, qui en fait le bilan avec ses adultes)
  for (const l of lieux) for (const d of l._dem) if (d.jeune) {
    const m = d.mere; m.recu += d.recu; m.mange += d.mange;
    for (const [k, x] of Object.entries(d.parMets || {})) (m.parMets = m.parMets || {})[k] = (m.parMets[k] || 0) + x;
    m.offreProies = (m.offreProies || 0) + (d.offreProies || 0);
  }
  for (const l of lieux) {
    const z = l.i;
    for (const d of l._dem) {
      if (d.jeune) continue;
      if (d.jnTot != null) d.jn = d.jnTot;
      const { s, e } = d; let a = A[s][z], jn = J[s][z];
      let E = d.recu + R[s][z] * (a + jn * e.kJ) * e.capRes;   // l'énergie de la semaine : ce qu'il a assimilé, et sa réserve
      const cap = (a + jn * e.kJ) * e.capRes;
      // l'entretien d'abord, les adultes avant les jeunes ; ce qui manque, réserve vide, tue
      let mortsA = 0, mortsJ = 0;
      if (E < d.D) {
        const DA = d.D * (a * e.fmr) / Math.max(a * e.fmr + jn * e.fmrJ, 1e-12), DJ = d.D - DA;
        mortsA = K.faim * Math.max(0, DA - E) / Math.max(DA, 1e-12);
        mortsJ = K.faim * Math.min(1, Math.max(0, DJ - Math.max(0, E - DA)) / Math.max(DJ, 1e-12));
        E = 0;
      } else E -= d.D;
      // la croissance des jeunes, autant qu'il y a de quoi
      const gp = d.G > 0 ? Math.min(1, E / d.G) : 0; E = Math.max(0, E - gp * d.G);
      const murs = jn * Math.min(1, dt / e.maturite * (d.actif ? gp : 0.3));
      M.produit[s] += jn * (e.m - e.naissance) / e.maturite * dt * gp * e.tissu;
      // les naissances : dans la saison favorable du lieu, selon la portée et la condition
      let nes = 0;
      const sa = e.saison.get(z), qN = W.mesures.naiss;   // (qN : le lot N, N0 ; une mesure, sans effet)
      if (qN && d.actif && a > 0) qN.adultes[s] += a;
      if (d.actif && sa && sa.favorable[w] && a > 0) {
        const dans = e.unePortee ? ((w - sa.debut + 52) % 52 < 4 ? 1 / 28 : 0) : 1 / Math.max(7, 7 * sa.longueur);
        let cond = cap > 0 ? Math.min(1, (E / cap) / 0.3) : 1;
        if (qN) { qN.favorable[s] += a; qN.energie[s] += a * cond; }
        // la place : la part de la production de ses plantes, ici, que l'espèce demande déjà
        const niche = l._niche[e.niche || e.id];
        let fP = 1;
        if (d.plantes > 0.3 && l._offre > 0) { const r = niche.plantes / (l._offre * Object.entries(e.diete).reduce((t, [k, x]) => t + (l._partOffre[k] || 0) * x, 0) + 1e-9); fP = Math.max(0, 1 - r / K.place); cond *= fP; }
        if (qN) qN.place[s] += a * fP;
        // ses territoires, s'il chasse : ce qu'il demande à ses proies, rapporté à ce qu'elles peuvent donner
        const chair = (e.diete.viande || 0) + (e.diete.insectes || 0);
        if (chair > 0.3) {
          const t = Math.max(0, 1 - niche.chair / ((d.offreProies || 0) * assim(e, 'viande') + 1e-9) / K.territoire);
          // (le lot I, I4 : W.territoires 'chair') la limite ne pèse que sur la part de chair de ce qu'elle a mangé cette semaine (sa
          // diète, si elle n'a rien mangé) : un omnivore qui vit de plantes n'a pas de territoire à défendre
          let fT;
          if (W.territoires === 'chair') { const pm = d.parMets || {}, c = d.recu > 0 ? borner(((pm.viande || 0) + (pm.insectes || 0) + (pm.charogne || 0)) / d.recu, 0, 1) : chair; fT = 1 - c * (1 - t); cond *= fT; }
          else { fT = t; cond *= t; }
          if (qN) qN.territoire[s] += a * fT;
        } else if (qN) qN.territoire[s] += a;
        nes = a * e.femelles * e.portee * dans * dt * cond;
        const cout = nes * e.naissance * e.tissu / K.synthese;
        if (cout > E) { nes = cout > 0 ? nes * E / cout : 0; E = 0; } else E -= cout;
        M.produit[s] += nes * e.naissance * e.tissu;
        M.naissances[s][w] += nes; M.naissancesTot[s] += nes;
      }
      R[s][z] = cap > 0 ? borner(E / ((a + (jn + nes) * e.kJ) * e.capRes || 1), 0, 1) : 0;
      // l'âge, la faim
      const vie = d.actif ? 1 : d.facteur, age = e.mortA * dt * vie;
      const ageJ = e.mortJ * dt * vie, mA = Math.min(1, age + mortsA), mJ = Math.min(1, ageJ + mortsJ);
      M.morts.age[s] += a * Math.min(1, age) + (jn - murs) * Math.min(1, ageJ);
      M.morts.faim[s] += a * Math.min(1, mortsA) + (jn - murs) * Math.min(1, mortsJ);
      A[s][z] = Math.max(0, a * (1 - mA) + murs);
      J[s][z] = Math.max(0, jn - murs) * (1 - mJ) + nes;
      // ceux qui ont survécu à la semaine (aux chasseurs, à la faim, à l'âge) gardent leur état ; les nouveau-nés naissent sains
      if (N0 && e.mal) { const f = N0[s][z] > 0 ? borner((A[s][z] + J[s][z] - nes) / N0[s][z], 0, 1) : 0; W.I[s][z] *= f; W.Im[s][z] *= f; }
      M.mange[s] += d.mange;
      for (const [k, x] of Object.entries(d.parMets || {})) M.parMets[s][k] = (M.parMets[s][k] || 0) + x;
    }
    l._dem = null;
  }
  // 4. la maladie ; les plantes ; se déplacer ; migrer
  if (W.maladies) maladies(W);
  if (W.plantes === 'evoluent') evoluerPlantes(W);
  if (W.matiere) rendre(W);
  deplacer(W);
  if (W.matiere) lessiver(W);
  migrer(W, j);
  // 5. les mesures de la semaine
  for (let s = 0; s < especes.length; s++) { let n = 0; for (let z = 0; z < lieux.length; z++) n += A[s][z] + J[s][z]; if (W.ailleurs[s]) n += W.ailleurs[s].reduce((t, x) => t + x, 0); M.effectif[s] += n; }
  M.semaines++;
  W.pas++; W.semaine++; W.jour = ((W.jour - 1 + dt) % 365) + 1;   // le jour de l'année, de 1 à 365
  if (W.semaine >= 52) { W.semaine = 0; W.an++; }
}

// MANGER, dans un lieu
function manger(W, l, w) {
  const { especes } = W, z = l.i, dem = l._dem, A = W.A, J = W.J;
  if (!dem.length) return;
  // ce que chacun demande à chaque mets (en énergie assimilée)
  // (le lot N, N1 : dieteLieu) la diète de ce lieu, si l'espèce en a une ; sinon la sienne, partout la même
  for (const d of dem) { d.reste = d.want; d.parMets = {}; d.brut = {}; d.di = d.e.dieteLieu ? d.e.dieteLieu(l) : d.e.diete; }
  const metsVeg = ['feuilles', 'graines', 'fruits', 'nectar', 'detritus', 'filtrat'];
  // deux passes : la diète, puis ce qui manque reporté sur les mets de la diète qui restent
  // (le lot N, W.repli 'digestion') à la seconde passe, ce qui manque à une bête qui digère mieux la chair que les plantes va d'abord à la
  // chair et aux insectes ; à toutes les autres, d'abord aux plantes, comme avant
  const chair = W.repli === 'digestion' ? (d => assim(d.e, 'viande') > assim(d.e, 'feuilles')) : null;
  const plantes = (passe, filtre) => {
    for (const k of metsVeg) {
      let tot = 0; const qui = [];
      for (const d of dem) { if (!d.actif || !(d.di[k] > 0) || d.reste <= 0 || (filtre && !filtre(d))) continue; const q = plafond(W, d, k, l, (passe ? d.reste : d.want * d.di[k]) / assim(d.e, k), passe); if (q <= 0) continue; tot += q; qui.push([d, q]); }
      if (!tot) continue;
      const def = k === 'feuilles' ? l.def : null;
      const dispo = l.stock[k] * K.prise * (def ? def.tendre : 1), f = Math.min(1, dispo / tot);
      for (const [d, q] of qui) { const pris = q * f; l.stock[k] -= pris; const e = pris * assim(d.e, k) * (def ? 1 - K.plantes.poison * def.mange * (1 - (d.e.detox || 0)) : 1); d.recu += e; d.mange += pris; d.reste -= e; noter(d, k, pris, e); }
      if (l.sol) l._nIn += tot * f * K.matiere.plante;
      if (def) def.mangeF += tot * f;
      if (l.compte && k === 'feuilles') l.compte.mange += tot * f;
    }
  };
  const animaux = (passe, filtre) => {
    // la charogne, pour les charognards (leur part de chair)
    {
      let tot = 0; const qui = [];
      for (const d of dem) { if (!d.actif || !d.e.charogne || !(d.di.viande > 0) || d.reste <= 0 || (filtre && !filtre(d))) continue; const q = (passe ? d.reste : d.want * d.di.viande) / K.assimilation.charogne; tot += q; qui.push([d, q]); }
      if (tot) { const f = Math.min(1, l.stock.charogne * 0.5 / tot); if (l.sol) l._nIn += tot * f * K.matiere.chair / K.chair; for (const [d, q] of qui) { const pris = q * f; l.stock.charogne -= pris; const e = pris * K.assimilation.charogne; d.recu += e; d.mange += pris; d.reste -= e; noter(d, 'charogne', pris, e); } }
    }
    // les invertébrés actifs, et les vertébrés
    chasser(W, l, dem, 'insectes', passe, filtre);
    chasser(W, l, dem, 'viande', passe, filtre);
  };
  for (let passe = 0; passe < 2; passe++) {
    if (passe === 1 && chair) { animaux(1, chair); plantes(1, null); animaux(1, d => !chair(d)); }
    else { plantes(passe, null); animaux(passe, null); }
  }
  // le sang : une petite part de la chair des vertébrés du lieu, sans les tuer, partagée entre ceux qui en boivent
  {
    let tot = 0; const qui = [];
    for (const d of dem) if (d.actif && d.e.diete.sang > 0 && d.reste > 0) { const q = Math.min(d.reste, d.want * d.e.diete.sang) / K.assimilation.sang; tot += q; qui.push([d, q]); }
    if (tot) {
      let chair = 0; for (const d of dem) if (d.e.vertebre && !d.jeune) chair += (A[d.s][z] * d.e.m + J[d.s][z] * d.e.mJ) * K.chair;
      const f = Math.min(1, chair * K.sang / tot);
      for (const [d, q] of qui) { const e = q * f * K.assimilation.sang; d.recu += e; d.mange += q * f; d.reste -= e; }
    }
  }
  // ce que les espèces à capacité de prise (le monde V2) ont reçu, sur ce qu'elles demandaient : une mesure, sans effet
  if (W.repas) for (const d of dem) if (d.actif && d.e.capacite) { W.repas.recu += d.recu; W.repas.demande += d.want; }
  if (W.mesures.demande) for (const d of dem) if (d.actif && !d.jeune) { W.mesures.demande.besoin[d.s] += d.want; W.mesures.demande.recu[d.s] += d.recu; }   // (le lot N, N0)
}

// ce qu'une proie vaut pour un chasseur : sa gamme de tailles (douce), et, pour un gros mammifère, la règle de Carbone
function gamme(e, m) {
  let v = 1 / (1 + (m / e.pMax) ** 4) / (1 + (e.pMin / m) ** 2);
  if (e.g === 'mammifere' && e.m >= K.gros && m < K.grosses * e.m) v *= (m / (K.grosses * e.m)) ** 2;
  return v;
}
// ce qu'une espèce peut prendre d'un mets cette semaine, si elle a une capacité de prise (le monde V2 : l'arène) ; q en énergie brute.
// L'arène mesure un seul taux pour les plantes : la quête d'une semaine est un temps, que les mets végétaux se partagent. Ce qu'une
// bête a pris d'un mets végétal (rapporté à ce qu'elle en prendrait avec toute sa quête) n'est plus disponible pour les autres. À la
// première passe, chaque mets a sa part de la quête selon la diète ; à la seconde, ce qui reste de la quête va à ce qui reste à prendre.
// (W.quete === 'par_mets' : chaque mets a toute la quête, comme avant le correctif ; une ablation.) Les insectes et les proies ont
// chacun leur taux mesuré dans l'arène, en même temps que les plantes : chacun garde sa propre capacité.
const METS_VEG = ['feuilles', 'graines', 'fruits', 'nectar', 'detritus', 'filtrat'];
function plafond(W, d, k, l, q, passe) {
  if (!d.e.capacite) return q;
  const n = d.a + d.jn * d.e.kJ;
  if (W.quete === 'par_mets' || !METS_VEG.includes(k)) return Math.max(0, Math.min(q, d.e.capacite(k, l) * n - (d.brut ? d.brut[k] || 0 : 0)));
  let pris = 0, poids = 0;
  for (const j of METS_VEG) {
    const di = d.di || d.e.diete;
    if (!(di[j] > 0)) continue;
    poids += di[j];
    const b = d.brut ? d.brut[j] || 0 : 0; if (b > 0) pris += b / (d.e.capacite(j, l) * n);
  }
  const reste = Math.max(0, 1 - pris), part = passe ? reste : Math.min(reste, (d.di || d.e.diete)[k] / poids);
  return Math.max(0, Math.min(q, d.e.capacite(k, l) * n * part));
}
function noter(d, k, brut, assimile) { (d.brut = d.brut || {})[k] = (d.brut[k] || 0) + brut; (d.parMets = d.parMets || {})[k] = (d.parMets[k] || 0) + assimile; }
// les proies d'un type (« insectes » : les guildes d'invertébrés ; « viande » : les vertébrés), réparties entre les chasseurs
function chasser(W, l, dem, type, passe, qui) {
  const { especes, A, J } = W, z = l.i, inv = type === 'insectes';
  const proies = [];   // { s, jeune, m, biomasse (kg) }
  for (const d of dem) {
    const e = d.e;
    if (d.jeune) continue;   // les jeunes à part sont comptés avec leur espèce
    if (inv ? e.g !== 'invertebre' : !e.vertebre) continue;
    if (!d.actif) continue;   // ce qui s'abrite ou dort n'est pas chassé
    const b0 = W.depart[d.s][z] || W.departMoyen[d.s] * l.surface_km2;   // sa biomasse de départ ici (ou, là où elle arrive, sa densité moyenne)
    proies.push({ s: d.s, jeune: false, m: e.m, b: A[d.s][z] * e.m, b0, e });
    if (J[d.s][z] > 0) proies.push({ s: d.s, jeune: true, m: e.mJ, b: J[d.s][z] * e.mJ, b0, e });
  }
  // (le lot I : ce qui ne dépend que de la proie, une fois ; la gamme d'un chasseur, gardée le temps d'un pas, par espèce de proie et
  // par stade ; les mêmes nombres, dans le même ordre)
  for (const q of proies) { q.b15 = q.b ** 1.5; q.ev1 = 1 - (q.e.toxine || 0) * Math.min(1, (q.e.contraste ?? 1) / 1.6); q.k = 2 * q.s + (q.jeune ? 1 : 0); }
  const nS2 = 2 * especes.length;
  const gam = (e, q) => { let c = e._gamT; if (!c || c.pas !== PAS_N || c.t.length !== nS2) c = e._gamT = { pas: PAS_N, t: new Float64Array(nS2).fill(NaN) };
    let v = c.t[q.k]; if (v !== v) { v = gamme(e, q.m); c.t[q.k] = v; } return v; };
  if (!proies.length) return;
  const chasseurs = dem.filter(d => d.actif && (d.di || d.e.diete)[type] > 0 && d.reste > 0 && (!qui || qui(d)));
  if (!chasseurs.length) return;
  const kJp = inv ? K.invertebre : K.chair;
  // ce que chaque proie peut donner cette semaine : trois fois ce que l'âge lui enlève (les jeunes, d'après leur portée), et une proie
  // rare se trouve mal (type III)
  // (le lot N, W.renouvellement) et pas plus que ce qu'elle renouvelle : ses naissances d'une semaine (en moyenne sur l'année), moins ce que
  // l'âge lui enlève
  const renouv = q => Math.max(0, q.e.portee * q.e.femelles / 52 - q.e.mortA * K.dt);
  const capacite = proies.map(q => q.b * (q.b / (q.b + K.refuge * q.b0 + 1e-12)) * (W.renouvellement ? Math.min(0.5, K.chasse * (q.jeune ? q.e.mortJ : q.e.mortA) * K.dt * (q.e.vuln ? q.e.vuln(l) : 1), renouv(q)) : Math.min(0.5, K.chasse * (q.jeune ? q.e.mortJ : q.e.mortA) * K.dt * (q.e.vuln ? q.e.vuln(l) : 1))) * kJp);
  const nq = proies.length, demande = new Float64Array(nq);
  // (le lot I) les poids de chaque chasseur sur chaque proie, à plat : X[c × nq + i] (0 : pas à sa mesure)
  const X = new Float64Array(chasseurs.length * nq), cs = [], B = [], TW = [];
  for (const d of chasseurs) {
    const e = d.e, besoin = plafond(W, d, type, l, (passe ? d.reste : d.want * (d.di || e.diete)[type]) / assim(e, type), passe);   // en énergie brute
    // les proies à sa mesure (pas elle-même), pesées par leur biomasse à la puissance 1,5
    const base = cs.length * nq; let tw = 0;
    for (let i = 0; i < nq; i++) {
      const q = proies[i];
      if (q.s === d.s) continue;
      const v = inv ? 1 : gam(e, q);   // la gamme de tailles, douce
      // une proie toxique qu'on voit bien, on a appris à l'éviter (le lot D : q.ev1)
      const x = v * q.b15 * q.ev1; if (x > 1e-30) { X[base + i] = x; tw += x; }
    }
    if (passe === 0) {   // pour ses territoires : ce que ses proies peuvent lui donner, dans sa gamme de tailles
      let o = 0; for (let i = 0; i < nq; i++) { const q = proies[i]; if (q.s !== d.s) o += capacite[i] * (inv ? 1 : gam(e, q)); }
      d.offreProies = (d.offreProies || 0) + o;
    }
    if (!tw) continue;
    for (let i = 0; i < nq; i++) { const x = X[base + i]; if (x > 0) demande[i] += besoin * x / tw; }
    cs.push(d); B.push(besoin); TW.push(tw);
  }
  const kJ = kJp, f = proies.map((q, i) => demande[i] > 0 ? Math.min(1, capacite[i] / demande[i]) : 0);
  const pris = new Float64Array(nq);
  for (let c = 0; c < cs.length; c++) {
    const d = cs[c], besoin = B[c], tw = TW[c], base = c * nq;
    let e = 0;
    for (let i = 0; i < nq; i++) {
      const x = X[base + i]; if (!(x > 0)) continue;
      const brut = besoin * x / tw * f[i];
      pris[i] += brut;
      // d'une proie plus grosse que lui, il ne mange qu'une part ; le reste va à la charogne
      const part = !inv && proies[i].m > d.e.m ? K.mangeable : 1;
      e += brut * part * (1 - 0.8 * (proies[i].e.toxine || 0)); if (part < 1) {   // (une proie toxique nourrit mal qui la mange)
       l.stock.charogne += brut * (1 - part); if (l.sol) l._nCar += brut * (1 - part) * K.matiere.chair / K.chair; }   // la proie tuée : il en mange une part, le reste est charogne
    }
    const a = e * assim(d.e, type);
    d.recu += a; d.mange += e; d.reste -= a; noter(d, type, e, a);
    if (passe === 0 && W.mesures.demande) { const q = W.mesures.demande; if (inv) { q.insectes[d.s] += besoin; q.recueI[d.s] += e; } else { q.viande[d.s] += besoin; q.recue[d.s] += e; } }   // (le lot N, N0 : une mesure, sans effet)
  }
  // les proies tuées
  proies.forEach((q, i) => {
    if (!pris[i]) return;
    const brut = pris[i] / (!inv ? 1 : 1);
    const n = brut / (q.m * kJ);   // les bêtes tuées (la part non mangée, déjà comptée en charogne, est dans la même bête)
    const tab = q.jeune ? J : A;
    const avant = tab[q.s][z]; tab[q.s][z] = Math.max(0, avant - n);
    W.mesures.tues[q.s] += Math.min(n, avant); W.mesures.tuesKg[q.s] += Math.min(n, avant) * q.m;
  });
}

// SE DÉPLACER : vers les voisins où il y a plus à manger par tête, au rythme de sa dispersion
function deplacer(W) {
  const { lieux, especes, A, J } = W, dt = K.dt;
  // la nourriture d'une espèce dans un lieu (énergie des mets de sa diète, d'après le stock), par tête
  const nourriture = (e, l) => Object.entries(e.diete).reduce((t, [k, d]) => t + d * (l.stock[k] ?? (k === 'viande' || k === 'insectes' || k === 'sang' ? l.npp * l.surface_km2 * 50 : 0)), 0);
  for (let s = 0; s < especes.length; s++) {
    const e = especes[s], depl = new Float64Array(lieux.length), deplJ = new Float64Array(lieux.length);
    const mal = W.maladies && e.mal, dI = mal ? new Float64Array(lieux.length) : null, dIm = mal ? new Float64Array(lieux.length) : null;   // ils portent leur maladie
    for (const l of lieux) {
      const z = l.i, n = A[s][z] + J[s][z];
      if (n < 1e-6 || !l.voisins.length) continue;
      const ici = nourriture(e, l) / (n + 1);
      const gains = []; let tg = 0;
      for (let kv = 0; kv < l.voisins.length; kv++) {
        const v = l.voisins[kv], lv = lieux[v]; if (!e.habitats.includes(lv.type)) continue;
        const nv = A[s][v] + J[s][v], la = nourriture(e, lv) / (nv + 1);
        const g = la > ici ? Math.min(3, (la - ici) / (ici + 1e-9)) : 0;
        if (g <= 0) continue;
        // dans la même cellule, on change de milieu sans voyager ; d'une cellule à l'autre, au rythme de sa dispersion (~300 km)
        const rythme = lv.cellule === l.cellule ? 0.05 : Math.min(0.05, e.disp / (W.distance || 300) / 52 * 7 / dt * dt / 7) * (l.passage ? l.passage[kv] : 1);   // (une chaîne, un fleuve : le lot G)
        gains.push([v, g * rythme]); tg += g * rythme;
      }
      if (!tg) continue;
      const part = Math.min(0.2, tg);
      for (const [v, x] of gains) { depl[v] += A[s][z] * part * x / tg; deplJ[v] += J[s][z] * part * x / tg; if (mal) { dI[v] += W.I[s][z] * part * x / tg; dIm[v] += W.Im[s][z] * part * x / tg; } }
      depl[z] -= A[s][z] * part; deplJ[z] -= J[s][z] * part;
      if (mal) { dI[z] -= W.I[s][z] * part; dIm[z] -= W.Im[s][z] * part; }
    }
    for (let z = 0; z < lieux.length; z++) { A[s][z] = Math.max(0, A[s][z] + depl[z]); J[s][z] = Math.max(0, J[s][z] + deplJ[z]); }
    if (mal) for (let z = 0; z < lieux.length; z++) { W.I[s][z] = Math.max(0, W.I[s][z] + dI[z]); W.Im[s][z] = Math.max(0, W.Im[s][z] + dIm[z]); }
  }
}

// MIGRER : les oiseaux qui ne passeraient pas l'hiver ; chaque lieu part quand ses jours raccourcissent, revient quand ils rallongent
function migrer(W, j) {
  const { lieux, especes, A, J } = W, M = W.mesures;
  for (let s = 0; s < especes.length; s++) {
    const e = especes[s]; if (!e.migre) continue;
    const ail = W.ailleurs[s] || (W.ailleurs[s] = new Float64Array(lieux.length));
    let partis = 0, revenus = 0;
    for (const l of lieux) {
      const z = l.i;
      if (j >= 172 && ail[z] === 0) {
        // partir : après l'été (après le 21 juin), quand le jour passe sous 13 h 30, si l'hiver serait trop maigre ici
        const n = A[s][z] + J[s][z], sa = e.saison.get(z);
        if (n > 1e-9 && sa && sa.hiver < K.disette && l.jourH < K.migration.depart) { ail[z] = n; A[s][z] = 0; J[s][z] = 0; partis += n; if (W.I) { W.I[s][z] = 0; W.Im[s][z] = 0; } }
      } else if (ail[z] > 0) {
        // ailleurs, on vieillit ; revenir quand le jour repasse au-dessus de 11 h 30 (au printemps), moins ceux que le voyage a pris
        ail[z] *= 1 - e.mortA * K.dt;
        if (j > 30 && j < 172 && l.jourH >= K.migration.retour) { const r = ail[z] * (1 - K.migration.mort); A[s][z] += r; revenus += r; ail[z] = 0; }
      }
    }
    if (partis) { M.departs[s].push([j, partis]); }
    if (revenus) { M.retours[s].push([j, revenus]); }
  }
}

// RÉINDEXER : un monde dont les espèces changent (le monde V2 : ses variantes naissent, se fondent, meurent) donne, à chaque cycle,
// ses espèces (préparées) et leurs effectifs : etat = { A, J, R, depart } (un tableau par espèce, un nombre par lieu)
function reindexer(W, especes, etat) {
  W.especes = especes;
  W.A = etat.A; W.J = etat.J; W.R = etat.R;
  W.I = etat.I || especes.map(() => new Float64Array(W.lieux.length)); W.Im = etat.Im || especes.map(() => new Float64Array(W.lieux.length));
  W.ailleurs = especes.map(() => null);
  W.possibles = W.lieux.map(l => especes.map((e, s) => e.habitats.includes(l.type) ? s : -1).filter(s => s >= 0));
  W.depart = etat.depart;
  W.departMoyen = especes.map((e, s) => { let b = 0, a = 0; for (const l of W.lieux) if (W.depart[s][l.i] > 0) { b += W.depart[s][l.i]; a += l.surface_km2; } return a ? b / a : 0; });
  for (const e of especes) if (!e.saison) saisonsEspece(W, e);
  W.mesures = nouvellesMesures(W);
}

// la biomasse et l'effectif de chaque espèce aujourd'hui (les migrants compris)
function effectifs(W) {
  return W.especes.map((e, s) => { let n = 0; for (let z = 0; z < W.lieux.length; z++) n += W.A[s][z] + W.J[s][z]; if (W.ailleurs[s]) n += W.ailleurs[s].reduce((t, x) => t + x, 0); return n; });
}

const API = { K, CLASSES, VEGETAUX, plafond, damuth, maladieDe, defense, evoluerPlantes, azoteTotal, azoteBetes, metabolisme, miami, jour, auJour, dispersion, gamme, preparerEspece, stadeJeune, creer, pas, effectifs, nouvellesMesures, profils, saisonsEspece, reindexer, vegetation };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Populations = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
