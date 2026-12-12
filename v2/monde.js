// Orvane V2, prototype — LE MONDE ET SON CYCLE (monde.js)
// Le chef d'orchestre. Les moteurs sont indépendants ; le cycle les fait se parler, dans cet ordre :
//  1. la PHYSIQUE avance la carte (le soleil, l'énergie, le vent, la pluie, les rivières, la matière), avec ce que la vie lui a
//     fait au cycle d'avant (le couvert des plantes, les galeries, la chaleur des bêtes) : l'habitat d'une zone peut changer, et
//     les conditions de l'arène de chaque habitat suivent (quand elles changent vraiment, ses expériences sont à refaire) ;
//  2. l'ÉCOLOGIE fait pousser plantes et insectes ;
//  3. la BIOLOGIE fait naître des variantes (des mutants : un génome muté, corps et cerveau), et la COGNITION les fait grandir
//     (elles apprennent, en partant de la tradition des leurs) puis les éprouve dans l'arène, sous un BUDGET de calcul : les
//     nouvelles d'abord, puis celles qui arrivent dans un habitat inconnu, puis celles dont l'habitat a changé de communauté,
//     puis, s'il en reste, une génération nouvelle de celles qui n'ont pas grandi depuis deux ans ;
//  4. l'ÉCOLOGIE fait vivre les populations avec ce que la cognition a mesuré ; la sélection en sort ;
//  5. les TRADITIONS : ce que les adultes d'une lignée ont appris dans un habitat (l'écart de leurs poids à leurs gènes, pesé par
//     leur nombre) s'ajoute peu à peu à ce que ses jeunes y trouvent en naissant ; ceux qui imitent en prennent leur part. Rien
//     ne passe dans les gènes ; une tradition vit tant qu'il y a des bêtes pour la porter ;
//  6. les lignées : trop de variantes se fondent dans la plus proche ; une lignée qui diverge se sépare ; une lignée sans bêtes
//     s'éteint ;
//  7. tous les quelques cycles, le COMPILATEUR révèle les capacités, publie les fiches et les communautés.
// Quatre modes, pour comparer à conditions initiales égales : « complet » (corps et cerveaux évoluent, les bêtes apprennent et
// transmettent), « sans apprentissage » (corps et cerveaux évoluent, mais aucune bête n'apprend de sa vie), « cerveaux figés »
// (le corps évolue, le cerveau reste l'instinct de l'ancêtre et n'apprend rien : sans cognition), « sans évolution » (rien ne
// mute ; les ancêtres apprennent et transmettent : ce que la culture fait seule).
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const req = (f, g) => N ? require(f) : racine[g];
const C = req('./commun.js', 'V2Commun'), P = req('./physique.js', 'V2Physique'), B = req('./biologie.js', 'V2Biologie');
const K = req('./cognition.js', 'V2Cognition'), E = req('./ecologie.js', 'V2Ecologie'), X = req('./compilateur.js', 'V2Compilateur'), A = req('./arene.js', 'V2Arene');
const Me = req('./memoire.js', 'V2Memoire');   // (le lot J) la mémoire des joueurs, mesurée
const { alea, graineDe, borner, arrondi, empreinte } = C;
const V1 = N ? require('./v1.js') : racine.V2V1;
const FL = N ? require('./flore.js') : racine.V2Flore;   // (le lot I) les lignées de la v1, incarnées (dans un navigateur : données passées à creerMonde)

const REGLES = {
  ordonnanceur: false,   // (le lot I, I2) le budget des naissances se partage entre les lignées (selon la racine de leur effectif, avec un
                         // plancher, et le double pour une lignée de moins de 50 cycles), et les représentants d'une lignée suivent son
                         // effectif ; false : une naissance par lignée et par cycle, dans l'ordre des lignées, dix représentants chacune
  fondateurs: 'genome',  // (le lot I, I1) 'genome' : les six ancêtres nés du génome (trois de la terre, trois des eaux) ; 'v1' : les lignées
                         // vivantes de la v1, incarnées (v1.js, donnees/v1-lignees.json)
  chasseurs_part: null,  // (le lot I, I4, avec les fondateurs de la v1) la biomasse de départ de tous les chasseurs (part végétale sous 0,33),
                         // en part de celle des autres bêtes (0,01 : environ ce que la Terre nourrit, Carbone et Gittleman 2002 ; la v1 en
                         // porte 0,11) ; null : chacun à un dixième de la densité d'un herbivore de sa masse
  communaute: 6,         // (le lot I, I4) les variantes de chaque habitat que l'arène fait rencontrer (les plus lourdes) : 6 jusqu'au lot M ;
                         //   le lot I en garde 40 (compilateur.js, communautes)
  peur_gestes: false,    // (le lot N, N2) la peur a les gestes des petites proies : une bête qui sait creuser s'enfouit devant ce qu'elle craint
  valeurs_fidelite: null, // (le lot N, N2) la part de la peur propre à un troupeau (son écart) que ses jeunes gardent quand les joueurs ne
                         //   viennent plus, sans démonstration (null : toute, comme au lot J ; monde.js, traditionTroupeau)
  joueur_sec: false,     // (le lot N, N2) le joueur de l'arène se tient sur la terre ferme, et pose ses appâts devant lui, sur la terre
  mefiance_mesure: 'echappees', // (le lot N, N2) 'decouvert' : la méfiance se lit sur le temps passé près du joueur, à découvert (memoire.js)
  joueur_choix: 'nombre', // (le lot N, N2) 'apprend' : le joueur écrit ne choisit que des lignées qui apprennent, et son chasseur au début de
                         //   sa chasse, parmi ceux qui vivent (joueurecrit.js)
  chasse_regime: false,  // (le lot N, N1) une bête n'attrape dans l'arène une proie ou un insecte qu'elle touche qu'à la mesure de ce qu'elle a de
                         //   chasseur (sa chair digérée) ; sans la règle, tout ce qu'elle touche (un brouteur prenait des proies)
  peur: false,           // (le lot J, J2) la peur et l'attrait appris en une fois (cognition.js, VALEURS) : chaque bête garde une valeur de ce
                         //   qu'elle perçoit, que la douleur et la nourriture changent d'un coup, et que la tradition transmet
  joueur: false,         // (le lot J, J2) les joueurs dans le monde : le troupeau qu'ils rencontrent a sa tradition, où ses jeunes grandissent
                         //   avec eux (joueurs, plus bas) ; opt.vecu, du tampon (tampon.js), dit ce qu'ils y ont fait
  joueur_reference: 60,  //   l'activité où la moitié de l'enfance d'un jeune du troupeau se passe avec eux : celle d'un compte normal (la v1)
  joueur_lissage: 0.5,   //   l'exposition et ce qu'ils font, lissés d'un cycle à l'autre (une moyenne mobile)
  joueur_oubli: 0.01,    //   sous cette exposition, plus de joueurs ; le troupeau se fond dans sa population quand l'écart de ses valeurs à
  joueur_fondu: 0.001,   //   celles de l'habitat n'est plus que de cela (ou 120 cycles après le dernier joueur, sans la peur)
  joueur_ecrit: false,   //   le joueur écrit des séries du lot J (joueurecrit.js ; lancer.js fait passer ses messages par le tampon)
  joueur_plan: null,     //   son calendrier ({ choix, plan }) ; null : celui du lot J
  budget: 120,           // les évaluations (2 scénarios, de jour et de nuit) qu'un cycle peut se permettre
  scenarios: 2,          // les scénarios de chaque habitat, les mêmes pour toutes les variantes
  renouvellement: 200,   // tous les combien de cycles les scénarios changent
  mutants: 1,            // les variantes nouvelles par lignée et par cycle (une de plus au-delà de 10 000 bêtes)
  essais: 6,             // les mutants qu'on éprouve pour une variante qui entre : la plupart échouent, le meilleur reste
  tolerance: 0.97,       // il entre s'il vaut au moins cette part de son parent (un peu de dérive neutre est permise)
  variantes: 10,         // les représentants établis d'une lignée, au plus (et autant de nouveaux venus)
  protection: 12,        // les cycles pendant lesquels un nouveau représentant ne peut pas être fondu
  compilation: 25,       // tous les combien de cycles le compilateur passe
  speciation: 1.2,       // la distance génétique au type qui fait une lignée nouvelle
  chevauchement: 0.5,    // et les deux parts ne doivent pas vivre aux mêmes endroits (au-delà, pas de séparation)
  lignees: 40,           // les lignées vivantes, au plus (null : pas de plafond, comme la v1 ; le lot I, I3)
  part_mutant: 0.02,     // la part de sa population d'origine que reçoit un mutant
  tradition: 0.1,        // la part de ce que ses adultes ont appris qui entre chaque cycle dans la tradition d'une lignée
  generation: 24,        // au-delà de ces cycles, un représentant grandit à nouveau (une génération nouvelle, dans la tradition d'aujourd'hui)
  exploration_adulte: null,   // la part de son exploration qu'un adulte garde (null : celle de la cognition) — pour les ablations
  saisons: false,        // l'arène vit les conditions du mois plutôt que celles de l'année (une ablation)
  genome: 'developpement',   // le génome de développement (lot C) ; 'plat' : celui d'avant (une ablation)
  sexe: 'evolue',        // la part des petits nés de deux parents évolue ; 'aucun' : tous naissent d'un seul (ablation) ; 'oblige' : tous de deux
  stades: true,          // un gène peut lire l'âge (le jeune peut différer de l'adulte) ; false : le jeune est l'adulte en petit (ablation)
  compatibilite: 1.2,    // deux variantes plus éloignées que cela ne se croisent plus
  organes: true,         // les tissus du lot D (glande, pigment, cavité, réserve) peuvent s'exprimer ; false : ils restent à zéro (une ablation)
  couleurs: true,        // le pigment (false : la couleur reste celle des ancêtres ; une ablation)
  toxines: true,         // la glande (false : pas de toxine ; une ablation)
  plasticite: true,      // un gène peut lire le milieu où le corps se développe (false : son poids reste nul ; une ablation)
  cerveau: 'grandit',    // le nombre de neurones cachés mute ('fixe' : il reste celui des ancêtres ; une ablation)
  // ce que fait le compilateur (le lot E) ; il ne revient pas dans la dynamique : ces interrupteurs ne changent que les fiches
  compilateur: { signatures: true, sequences: true, arbres: true, horsEchantillon: true },
  // le lot G0 : une variante morte ne garde que sa généalogie (false : elle garde tout, son génome, son corps, ses évaluations, sa
  // population, comme avant ; rien d'autre ne change : une comparaison)
  elaguer: true
};
const MODES = ['complet', 'sans_apprentissage', 'cerveaux_figes', 'sans_evolution'];
// (le lot I) LE MONDE DU LOT I : les fondateurs de la v1, l'ordonnanceur, sans plafond pour les bêtes, les chasseurs à la part de la v1 ;
// et, pour l'écologie et la flore, ce que le lot I a corrigé (I4) et le plafond des plantes par milieu (I3). Les règles de l'écologie et de
// la flore sont celles de leur module : un monde les garde (M.regles.eco, M.regles.flore), et les remet à sa création et à sa reprise
// (un monde par processus : elles valent pour tout ce qui tourne ensuite dans le même processus)
const LOT_I = { fondateurs: 'v1', ordonnanceur: true, lignees: null, chasseurs_part: 0.11, communaute: 40,
  eco: { diete: 'mangee', insectes: 'guilde', territoires: 'chair' }, flore: { plafond: 'milieu' } };
// (le lot J) le monde du lot J : celui du lot I, la peur et l'attrait appris en une fois, les troupeaux des joueurs, et le joueur écrit
// des séries (joueurecrit.js : lancer.js lui fait passer ses messages par le tampon)
const LOT_J = { ...LOT_I, peur: true, joueur: true, joueur_ecrit: true };
// (le lot N) les chasseurs et la mémoire, repris (resultats/lot-n0.md) : une bête n'attrape qu'à la mesure de ce qu'elle a de chasseur, mange
// selon l'habitat du lieu, l'arène fait rencontrer les six lignées les plus lourdes (et non quarante) ; la peur a ses gestes, la peur héritée
// ne passe qu'à moitié sans démonstration, le joueur se tient sur la terre ferme, la méfiance se lit sur le temps passé près de lui, à
// découvert, et le joueur écrit choisit des lignées qui apprennent
const LOT_N = { ...LOT_J, chasse_regime: true, communaute: 6, peur_gestes: true, valeurs_fidelite: 0.5, joueur_sec: true, mefiance_mesure: 'decouvert',
  joueur_choix: 'apprend', eco: { ...LOT_I.eco, diete_lieu: true } };
function reglesModules(M) { if (M.regles.eco) Object.assign(E.REGLES, M.regles.eco); if (M.regles.flore) Object.assign(FL.REGLES, M.regles.flore); }
const apprend = M => M.mode === 'complet' || M.mode === 'sans_evolution';
const SANS_APPRENDRE = ['apprentissage', 'exploration', 'imitation'];   // éteints, dans les mondes où l'on n'apprend pas

function creerMonde(opt = {}) {
  const graine = opt.graine ?? 1, L = P.lois(opt.lois || {}), mode = opt.mode || 'complet';
  reglesModules({ regles: { ...REGLES, ...(opt.regles || {}) } });   // (le lot I) les règles de l'écologie et de la flore que le monde garde
  const carte = P.creerCarte(L, graine);
  // trois ans sans vie : le climat, l'eau et les rivières trouvent leur place ; la dernière année donne les normales de chaque mois
  const climat = carte.zones.map(() => ({ t: new Array(12).fill(0), p: new Array(12).fill(0) }));
  for (let i = 0; i < 3 * L.annee; i++) { P.pasCarte(carte, L); if (i >= 2 * L.annee) for (const z of carte.zones) { const m = (carte.cycle - 1 + 120) % 12; climat[z.id].t[m] = z.T; climat[z.id].p[m] = z.pluie; } }
  carte.cycle = 0;
  const M = { version: 1, graine, L, mode, regles: { ...REGLES, ...(opt.regles || {}) }, cycle: 0, carte,
    plantes: [], pousses: [], insectes: [], lignees: [], variantes: [], prochain: 1, journal: [], historique: [], communautes: {}, epoques: {},
    empreintesCommunautes: {}, revelees: {}, vivant: null, compteur: { evaluations: 0, ms: 0 }, conditions: {}, empreintesConditions: {}, traditions: {}, climat, pop: null };
  conditionner(M);
  // les scénarios de chaque habitat : les mêmes pour toutes les variantes (des comparaisons appariées), renouvelés de temps en
  // temps pour que la sélection ne s'ajuste pas à quelques scénarios ; ceux du compilateur sont à part, et plus nombreux
  attacher(M);
  if (E.REGLES.eaux && carte.mers) E.creerEaux(M);   // (le lot M) les lieux des eaux
  for (const z of E.lieuxDe(M)) { const { KP, KT, KI } = E.capacites(z); M.plantes[z.id] = 0.8 * KP; M.pousses[z.id] = 0.8 * KT; M.insectes[z.id] = 0.8 * KI; }
  const R = alea(graineDe(graine, 'ancetres'));
  M.ancetres = {};   // les génomes des ancêtres, pour que le compilateur dise ce qui a changé depuis eux
  if (M.regles.fondateurs === 'v1') fondateursV1(M, opt.v1);
  else for (const a of B.ancetres(R, { plat: M.regles.genome === 'plat', sexe: M.regles.sexe === 'aucun' ? 0 : 1 })) {
    if (!apprend(M)) for (const k of SANS_APPRENDRE) a.genome[k] = 0;
    if (M.L.corps_eau && !a.genome.appendices) a.genome.branchies = 0;   // (le lot M : ils respirent l'air, et ce gène peut muter)
    M.ancetres[a.nom] = B.copie(a.genome);
    const lg = fonderLignee(M, a.genome, null, 0, a.nom);
    const v = creerVariante(M, lg, a.genome, null);
    for (const z of carte.zones) {
      const apt = E.aptitude(z) + 0.1;
      v.N[z.id] = a.nom === 'rampeur' ? 4000 * apt : a.nom === 'brouteur' ? 600 * apt : 25 * apt;
    }
  }
  // (le lot M, M5) les ancêtres des eaux, dans les eaux où la production est (leur hasard est à part : ceux de la terre ne changent pas)
  if (M.lieux && E.REGLES.fondateurs_eau && M.regles.fondateurs !== 'v1') {
    const Re = alea(graineDe(graine, 'ancetres-eau'));
    for (const a of B.ancetresEau(Re, { sexe: M.regles.sexe === 'aucun' ? 0 : 1 })) {
      if (!apprend(M)) for (const k of SANS_APPRENDRE) a.genome[k] = 0;
      M.ancetres[a.nom] = B.copie(a.genome);
      const lg = fonderLignee(M, a.genome, null, 0, a.nom), v = creerVariante(M, lg, a.genome, null);
      for (const x of M.lieux) if (x.eau) {
        const apt = borner(E.nppEau ? E.nppEau(x, x.habitat) / 600 : 0.5) * x.surface_km2 / 1000;
        v.N[x.id] = a.nom === 'brouteur-eau' ? 3000 * apt : a.nom === 'fouilleur' ? 2000 * apt : 60 * apt;
      }
    }
  }
  M.communautes = X.communautes(M);
  for (const v of M.variantes) for (const h of Object.keys(E.repartition(M, v))) evaluer(M, v, h);
  X.compiler(M);
  M.historique.push(resume(M, 0, 0));
  return M;
}

// (le lot I, I1) LES FONDATEURS DE LA V1 : chaque lignée vivante de la v1, incarnée (v1.js), part des lieux de la V2 qui répondent à ses
// biomes. Sa densité de départ suit sa masse (m^-0,4 : celles des six ancêtres d'avant), dix fois moins pour qui mange surtout des
// bêtes, et l'aptitude de chaque lieu, avec un effectif minimal ; sa part de chaque habitat, la part de ses bêtes de la v1 qui vivaient dans les biomes qui y répondent.
// Une lignée dont aucun habitat n'est dans ce monde part des dix lieux de son milieu au climat le plus proche de sa niche.
function fondateursV1(M, donnees) {
  const X = donnees || V1.charger(), Rv = alea(graineDe(M.graine, 'ancetres-v1')), lieux = E.lieuxDe(M), parH = {}, faites = [];
  for (const z of lieux) (parH[z.habitat] = parH[z.habitat] || []).push(z);
  const apt = z => z.eau ? borner(E.nppEau(z, z.habitat) / 600) * z.surface_km2 / 1000 : E.aptitude(z) + 0.1;
  for (const l of X.lignees) {
    const f = V1.incarner(l, X.biomes, Rv, { sexe: M.regles.sexe === 'aucun' ? 0 : 1 });
    if (!apprend(M)) for (const k of SANS_APPRENDRE) f.genome[k] = 0;
    if (!M.lieux) f.genome.branchies = 0;   // (un monde sans eaux : tous à terre)
    M.ancetres[l.nom] = B.copie(f.genome);
    const lg = fonderLignee(M, f.genome, null, 0, l.nom); lg.nom = l.nom; lg.v1 = l.id;
    const v = creerVariante(M, lg, f.genome, null), D = B.developper(f.genome, M.L);
    const dens = 4000 * (D.m / 0.04) ** -0.4 * (f.genome.vegetal < 0.33 ? 0.1 : 1);   // (les densités des six ancêtres : 4 000 rampeurs de 40 g, 600 brouteurs de 6 kg, 25 chasseurs de 9 kg)
    const eauOk = z => f.genome.branchies >= 0.75 ? !!z.eau : true;   // qui respire l'eau reste dans l'eau ; les autres partent où la v1 les avait
    // (les habitats de ce monde seulement : la part de chacun se lit contre le plus grand de ceux qui sont là)
    const hs = Object.entries(V1.habitatsDe(l)).filter(([h]) => (parH[h] || []).some(eauOk)), wmax = Math.max(1e-9, ...hs.map(([, w]) => w));
    for (const [h, w] of hs) for (const z of parH[h]) if (eauOk(z)) v.N[z.id] += dens * apt(z) * w / wmax;
    if (!hs.length) {
      const Tn = -15 + 45 * ((l.plan.niche || {}).temperature ?? 0.5), cand = lieux.filter(eauOk).sort((a, b) => Math.abs((a.annuel || a).T - Tn) - Math.abs((b.annuel || b).T - Tn) || a.id - b.id).slice(0, 10);
      for (const z of cand) v.N[z.id] = dens * apt(z);
    }
    // au moins de quoi tenir : l'effectif de dix lieux d'aptitude moyenne (un torrent, une mangrove seule sont petits)
    const tot = v.N.reduce((t, n) => t + n, 0), min = 10 * dens * 0.5;
    if (tot > 0 && tot < min) for (let i = 0; i < v.N.length; i++) v.N[i] *= min / tot;
    faites.push({ v, m: D.m, chasseur: f.genome.vegetal < 0.33 });
  }
  // (le lot I, I4) les chasseurs à la mesure de leurs proies : ensemble, ils partent d'une part de la biomasse des autres bêtes
  const part = M.regles.chasseurs_part;
  if (part != null) {
    const bio = x => x.v.N.reduce((t, n) => t + n, 0) * x.m, Bc = faites.filter(x => x.chasseur).reduce((t, x) => t + bio(x), 0);
    const Bp = faites.filter(x => !x.chasseur).reduce((t, x) => t + bio(x), 0), k = Bc > 0 ? part * Bp / Bc : 1;
    if (k < 1) for (const x of faites) if (x.chasseur) for (let i = 0; i < x.v.N.length; i++) x.v.N[i] *= k;
  }
}

// ce que le monde porte qui n'est pas de l'état : ses scénarios, tirés de sa graine (refaits quand on reprend un monde : reprise.js)
function attacher(M) {
  const graine = M.graine;
  M.epoqueScenarios = () => Math.floor(M.cycle / M.regles.renouvellement);
  M.scenarios = h => Array.from({ length: M.regles.scenarios }, (_, k) => graineDe(graine, 'scenario', h, M.epoqueScenarios(), k));
  M.scenariosCompilation = h => Array.from({ length: 8 }, (_, k) => graineDe(graine, 'compilation', h, k));
  M.scenariosHors = h => Array.from({ length: 8 }, (_, k) => graineDe(graine, 'hors-echantillon', h, k));   // les épreuves hors échantillon (le lot E)
  return M;
}

// les conditions de l'arène de chaque habitat : celles de la carte ; quand elles changent vraiment, l'époque de l'habitat avance
function conditionner(M) {
  // (le lot M) les eaux aussi : la mer, d'après ses zones ; une eau douce, d'après les zones qui la portent
  for (const h of M.carte.mers ? [...P.HABITATS, ...P.HABITATS_EAU] : P.HABITATS) {
    let c = P.conditionsHabitat(M.carte, M.L, h, { saison: M.regles.saisons });
    if (P.HABITATS_DOUCES.includes(h) && M.lieux) {
      const ds = M.lieux.filter(x => x.eau === 'douce' && x.habitat === h);
      if (ds.length) c = { ...c, temperature: Math.round(10 * ds.reduce((t, x) => t + (M.regles.saisons ? x.T : x.annuel.T), 0) / ds.length) / 10 };
    }
    const e = P.empreinteConditions(c);
    if (M.empreintesConditions[h] !== e) { M.conditions[h] = c; M.empreintesConditions[h] = e; if (M.cycle > 0) M.epoques[h] = (M.epoques[h] || 0) + 1; }
  }
}

function fonderLignee(M, genome, parent, ne, nomAncetre) {
  const id = M.lignees.length + 1;
  const lg = { id, nom: C.nom(graineDe(M.graine, 'lignee', id)), ancetre: nomAncetre || null, parent, ne, eteinte: null, type: B.copie(genome),
    capacites: {}, epithete: nomAncetre || '', fiches: [] };
  M.lignees.push(lg);
  return lg;
}
// ce que garde une variante morte : qui elle était, d'où elle venait, quand elle est née et morte, et en qui elle s'est fondue
const GARDE_MORTE = new Set(['id', 'lignee', 'parent', 'ne', 'morte', 'mort', 'fondue']);
function elaguer(v) { for (const k of Object.keys(v)) if (!GARDE_MORTE.has(k)) delete v[k]; }
function creerVariante(M, lg, genome, parent) {
  const v = { id: M.prochain++, lignee: lg.id, parent, ne: M.cycle, genome, D: B.developper(genome, M.L), evals: {}, N: E.lieuxDe(M).map(() => 0), morte: false };
  M.variantes.push(v);
  return v;
}
// ce que la cognition reçoit pour éprouver une bête de cette lignée dans cet habitat
const optionsEpreuve = (M, lignee, h) => ({ conditions: M.conditions[h], tradition: M.traditions[lignee + ':' + h] || null, sansApprendre: !apprend(M),
  exploreAdulte: M.regles.exploration_adulte ?? undefined, ...(M.regles.peur ? { peur: true } : {}), ...(M.regles.chasse_regime ? { chasseRegime: true } : {}), ...(M.regles.peur_gestes ? { peurGestes: true } : {}), ...(M.regles.joueur_sec ? { joueurSec: true } : {}) });
// UNE DEMANDE D'ÉVALUATION : tout ce qu'il faut pour éprouver un génome dans un habitat, sans le monde (elle peut partir sur un
// autre cœur : parallele.js). Le résultat ne dépend que d'elle : l'évaluer ici ou ailleurs rend la même chose, au bit près.
const demande = (M, G, lignee, h) => ({ G, h, comm: M.communautes[h] || [], graines: M.scenarios(h), opt: { ...optionsEpreuve(M, lignee, h), mesurerJeune: true } });
function executer(L, q) {
  if (q.fiche) return X.faireFiche(L, q.fiche);   // une fiche du compilateur
  if (q.grandir) { const r = K.grandir(q.G, q.h, L, q.comm, q.graines, q.opt); return r ? { acquis: r.acquis, valeurs: r.valeurs || null } : null; }   // (le lot J) un jeune du troupeau des joueurs
  const ev = K.evaluer(q.G, q.h, L, q.comm, q.graines, q.opt); delete ev.table; return ev;
}
// ce qu'une évaluation devient dans le monde : elle vaut pour cette époque de l'habitat, ces scénarios, ce cycle
function ranger(M, v, h, ev) {
  ev.epoque = M.epoques[h] || 0; ev.sc = M.epoqueScenarios(); ev.cycle = M.cycle;
  if (v) v.evals[h] = ev;
  M.compteur.evaluations++;
  return ev;
}
function evaluer(M, v, h) { return ranger(M, v, h, executer(M.L, demande(M, v.genome, v.lignee, h))); }
const perimee = (M, e, h) => !e || e.epoque < (M.epoques[h] || 0) || e.sc !== M.epoqueScenarios();

// LE CYCLE. Il est écrit en ÉTAPES (un générateur) : à chaque étape, il demande d'un coup toutes les évaluations dont il a
// besoin (`yield`), et reprend avec leurs résultats. `cycle` les fait ici, une à une ; `cycleParallele` les répartit sur
// plusieurs cœurs. Les deux rendent le même monde.
function cycle(M, opt = {}) {
  const g = deroule(M, opt);
  let r = g.next();
  while (!r.done) r = g.next(r.value.map(q => executer(M.L, q)));
  return r.value;
}
async function cycleParallele(M, opt = {}, bassin) {
  if (!bassin) return cycle(M, opt);
  const g = deroule(M, opt);
  let r = g.next();
  while (!r.done) r = g.next(r.value.length ? await bassin.evaluer(M.L, r.value) : []);
  return r.value;
}

function* deroule(M, opt) {
  const t0 = Date.now(), G = M.regles;
  M.cycle++;
  const evenements = [];
  // 1. la physique
  const avant = M.carte.zones.map(z => z.habitat);
  P.pasCarte(M.carte, M.L, M.vivant);
  conditionner(M);
  for (const z of M.carte.zones) if (z.habitat !== avant[z.id]) evenements.push({ cycle: M.cycle, type: 'habitat', zone: z.id, de: avant[z.id], vers: z.habitat });
  // 2. les ressources
  E.croitreRessources(M);
  // 3. les mutants, et les expériences sous budget. Par RONDES : à chaque ronde, chaque lignée prépare une naissance (son parent,
  // sa zone, ses mutants, tirés de son propre hasard), et toutes les évaluations de la ronde partent ensemble
  let budget = G.budget;
  if (M.mode !== 'sans_evolution') {
    let etats = [];
    for (const lg of M.lignees) {
      if (lg.eteinte) continue;
      const vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id), tot = vs.reduce((s, v) => s + E.total(v), 0);
      etats.push({ lg, vs, tot, n: G.mutants + (tot > 1e4 ? 1 : 0), k: 0, fini: false, R: alea(graineDe(M.graine, 'mutation', M.cycle, lg.id)) });
    }
    // (le lot I, I2) L'ORDONNANCEUR : chaque lignée gagne à chaque cycle un crédit de naissances, sa part de celles que le budget
    // permet : pour moitié selon la racine de son effectif, pour moitié la même pour toutes (le plancher), le double pendant ses 50
    // premiers cycles. Elle naît autant de fois que son crédit a d'unités ; les plus riches d'abord, tant que le budget dure
    if (G.ordonnanceur) {
      M.credits = M.credits || {};
      const naissances = Math.floor(budget / G.essais), rac = etats.map(s => Math.sqrt(Math.max(1, s.tot))), S = rac.reduce((a, b) => a + b, 0) || 1;
      etats.forEach((s, i) => {
        const part = naissances * (0.5 * rac[i] / S + 0.5 / etats.length) * (M.cycle - s.lg.ne < 50 ? 2 : 1);
        const c = (M.credits[s.lg.id] || 0) + part; s.n = Math.floor(c); M.credits[s.lg.id] = c;
      });
      etats = etats.slice().sort((a, b) => (M.credits[b.lg.id] - M.credits[a.lg.id]) || a.lg.id - b.lg.id);
    }
    for (;;) {
      const ronde = [];
      for (const s of etats) {
        if (s.fini || s.k >= s.n || !(budget > G.essais)) { s.fini = true; continue; }
        s.k++;
        if (G.ordonnanceur) M.credits[s.lg.id] -= 1;   // (une naissance tentée use son crédit)
        const parent = tirer(s.vs, v => E.total(v), s.R); if (!parent) { s.fini = true; continue; }
        const z = tirer(E.lieuxDe(M), z => parent.N[z.id], s.R); if (!z) { s.fini = true; continue; }
        const h = z.habitat, rafraichir = perimee(M, parent.evals[h], h);
        // L'EXPÉRIMENTATION : plusieurs mutants, éprouvés sur les mêmes scénarios que leur parent ; le meilleur entre, s'il vaut
        // à peu près son parent. Les autres sont des naissances qui ont échoué.
        // une naissance de deux parents (selon le gène du sexe de la mère) : le père est une variante de la lignée qui vit là, et qui
        // peut encore se croiser avec elle ; l'enfant tient de l'un et de l'autre, puis mute
        const genomes = [];
        for (let e = 0; e < G.essais; e++) {
          let base = parent.genome;
          if (s.R() < (parent.genome.sexe ?? 0)) {
            const pere = tirer(s.vs.filter(w => w !== parent && w.N[z.id] > 0 && B.distance(parent.genome, w.genome) < G.compatibilite), w => w.N[z.id] * (w.genome.sexe ?? 0), s.R);
            if (pere) { base = B.recombiner(parent.genome, pere.genome, s.R); M.compteur.croises = (M.compteur.croises || 0) + 1; }
          }
          const genome = B.muter(base, s.R, 1, { neurones: G.cerveau !== 'fixe' });   // ('fixe' : la taille du cerveau ne mute pas)
          if (M.mode === 'cerveaux_figes') genome.cerveau = parent.genome.cerveau.slice();
          if (!apprend(M)) for (const g of SANS_APPRENDRE) genome[g] = parent.genome[g];
          if (G.sexe === 'aucun') genome.sexe = 0; else if (G.sexe === 'oblige') genome.sexe = 1;
          if (!G.stades && genome.regulateurs) for (const r of genome.regulateurs) r.ws = 0;
          if (!G.plasticite && genome.regulateurs) for (const r of genome.regulateurs) r.we = 0;
          if (genome.regulateurs && (!G.organes || !G.couleurs || !G.toxines)) for (const r of genome.regulateurs) {
            if (!G.organes) for (const k of B.ORGANES) r.effet[k] = 0;
            if (!G.couleurs) r.effet.pigment = 0;
            if (!G.toxines) r.effet.glande = 0;
          }
          // un développement qui échoue (un corps hors des masses possibles) : une naissance qui n'aboutit pas, sans expérience
          if (!B.developper(genome, M.L).viable) { M.compteur.nonViables = (M.compteur.nonViables || 0) + 1; continue; }
          genomes.push(genome);
        }
        budget -= G.essais + (rafraichir ? 1 : 0);
        ronde.push({ s, parent, z, h, rafraichir, genomes });
      }
      if (!ronde.length) break;
      const demandes = [];
      for (const x of ronde) {
        if (x.rafraichir) demandes.push(demande(M, x.parent.genome, x.s.lg.id, x.h));
        for (const genome of x.genomes) demandes.push(demande(M, genome, x.s.lg.id, x.h));
      }
      const res = yield demandes;
      let i = 0;
      for (const x of ronde) {
        const { s, parent, z, h } = x;
        const ep = x.rafraichir ? ranger(M, parent, h, res[i++]) : parent.evals[h];
        // (le corps de la variante dans cet habitat : il peut dépendre du milieu où il se développe, le lot D)
        const envH = B.milieu(M.conditions[h].temperature), corpsIci = g => B.developper(g, M.L, 1, { env: envH });
        const dH = (M.defenseHabitat || {})[h] || 0, v0 = E.valeur(ep, corpsIci(parent.genome), M.L, M.conditions[h].temperature, dH);
        let mieux = null;
        for (const genome of x.genomes) {
          const ev = res[i++];
          M.compteur.evaluations++; M.compteur.essais = (M.compteur.essais || 0) + 1;
          const val = E.valeur(ev, corpsIci(genome), M.L, M.conditions[h].temperature, dH);
          if (!mieux || val > mieux.val) mieux = { genome, ev, val };
        }
        if (!mieux || mieux.val < G.tolerance * v0) continue;
        const q = Math.max(1, G.part_mutant * parent.N[z.id]);
        if (q >= parent.N[z.id]) continue;
        const v = creerVariante(M, s.lg, mieux.genome, parent.id);
        v.D = corpsIci(mieux.genome);   // le corps que le moteur des populations lui donne : celui du milieu où elle naît
        v.N[z.id] = q; parent.N[z.id] -= q;
        mieux.ev.epoque = M.epoques[h] || 0; mieux.ev.sc = M.epoqueScenarios(); mieux.ev.cycle = M.cycle;
        v.evals[h] = mieux.ev;
        s.vs.push(v);
      }
    }
  }
  if (G.ordonnanceur && M.credits) for (const lg of M.lignees) { if (lg.eteinte) delete M.credits[lg.id]; }
  // les habitats inconnus, puis les évaluations d'une époque passée (les plus peuplées d'abord)
  const file = [];
  for (const v of M.variantes) {
    if (v.morte) continue;
    for (const [h, n] of Object.entries(E.repartition(M, v))) {
      const e = v.evals[h];
      if (!e) file.push({ v, h, p: 2, n }); else if (perimee(M, e, h)) file.push({ v, h, p: 1, n });
      else if (apprend(M) && M.cycle - e.cycle >= G.generation) file.push({ v, h, p: 0, n });   // une génération nouvelle
    }
  }
  // (le lot M) les milieux voisins qu'elle n'a pas éprouvés : l'eau de ses zones, la mer de ses côtes ; pour une bête d'eau, la terre
  // de ses eaux. Après le reste (ils ne pressent pas), et une fois chacun
  if (M.lieux) for (const v of M.variantes) {
    if (v.morte) continue;
    const vus = new Set(Object.keys(v.evals));
    for (let i = 0; i < v.N.length; i++) if (v.N[i] > 0) for (const w of M.voisinsLieux[i]) {
      const x = M.lieux[w]; if (!!x.eau === !!M.lieux[i].eau && x.eau === M.lieux[i].eau) continue;
      if (!vus.has(x.habitat)) { vus.add(x.habitat); file.push({ v, h: x.habitat, p: -1, n: 0 }); }
    }
  }
  file.sort((a, b) => b.p - a.p || b.n - a.n || a.v.id - b.v.id);
  const pris = file.slice(0, Math.max(0, budget));
  budget -= pris.length;
  if (pris.length) {
    const res = yield pris.map(f => demande(M, f.v.genome, f.v.lignee, f.h));
    pris.forEach((f, k) => ranger(M, f.v, f.h, res[k]));
  }
  // 4. les populations
  const { bilan, vivant } = E.dynamique(M, opt.pressions || []);
  M.vivant = vivant;
  // 5. les traditions
  if (apprend(M)) transmettre(M);
  // 5 bis. (le lot J, J2) les joueurs : un jeune de chaque troupeau qu'ils rencontrent grandit avec eux, dans la tradition du troupeau
  if (G.joueur && apprend(M)) {
    majJoueurs(M, opt.vecu || {});
    const D = demandesJoueurs(M);
    if (D.length) { const res = yield D.map(d => d.q); transmettreTroupeaux(M, D, res); }
  }
  // 6. les lignées
  for (const v of M.variantes) if (!v.morte && E.total(v) < E.REGLES.seuil) { v.morte = true; v.mort = M.cycle; }
  for (const lg of M.lignees) {
    if (lg.eteinte) continue;
    let vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id);
    // trop de représentants : le plus petit se fond dans le plus proche. Le plafond vaut pour les représentants établis ; les
    // nouveaux venus sont protégés quelques cycles, le temps que la sélection dise ce qu'ils valent (sinon un mutant, toujours
    // le plus petit, serait fondu à sa naissance), dans un plafond à eux
    const fondre = p => {
      const autres = vs.filter(w => w !== p);
      const q = autres.reduce((m, w) => B.distance(p.genome, w.genome) < B.distance(p.genome, m.genome) ? w : m);
      for (let i = 0; i < q.N.length; i++) q.N[i] += p.N[i];
      p.N.fill(0); p.morte = true; p.mort = M.cycle; p.fondue = q.id;
      vs = autres;
    };
    const plusPetit = L2 => L2.slice().sort((a, b) => E.total(a) - E.total(b) || a.id - b.id)[0];
    // (le lot I, I2) avec l'ordonnanceur, les représentants suivent l'effectif : un pour cent bêtes, deux pour dix mille, trois pour
    // un million… jusqu'au plafond ; les nouveaux venus, la moitié
    const totL = G.ordonnanceur ? vs.reduce((t, v) => t + E.total(v), 0) : 0;
    const kE = G.ordonnanceur ? Math.max(1, Math.min(G.variantes, Math.floor(Math.log10(Math.max(1, totL)) / 2))) : G.variantes, kJ = G.ordonnanceur ? Math.max(1, Math.ceil(kE / 2)) : G.variantes;
    let etablis = vs.filter(v => M.cycle - v.ne >= G.protection);
    while (etablis.length > kE) { fondre(plusPetit(etablis)); etablis = vs.filter(v => M.cycle - v.ne >= G.protection); }
    let jeunes = vs.filter(v => M.cycle - v.ne < G.protection);
    while (jeunes.length > kJ && vs.length > 1) { fondre(plusPetit(jeunes)); jeunes = vs.filter(v => M.cycle - v.ne < G.protection); }
    if (!vs.length) { lg.eteinte = M.cycle; evenements.push({ cycle: M.cycle, type: 'extinction', lignee: lg.id, nom: lg.nom, epithete: lg.epithete }); }
  }
  // 7. les mortes (le lot G0) : morte depuis au moins un cycle, une variante n'est plus dans le moteur des populations, et plus rien
  // ne la lit ; elle ne garde que sa généalogie. Sans cela, un monde de 2 000 cycles tenait 6 Go, et son état gardé 300 Mo, faits
  // à 99 % de ses mortes. Le monde n'en change pas : son empreinte ne lit que les vivantes, et l'étalon le vérifie
  if (G.elaguer !== false) for (const v of M.variantes) if (v.morte && v.mort < M.cycle && v.genome) elaguer(v);
  if (M.cycle % 10 === 0 && M.mode !== 'sans_evolution') evenements.push(...speciation(M));
  // 7. la compilation
  if (M.cycle % G.compilation === 0 || opt.compiler) {
    // (le lot J) la mémoire des troupeaux des joueurs, mesurée (memoire.js), que l'instantané publie
    if (G.joueur && M.joueurs && Object.keys(M.joueurs).length) M.memoire = { cycle: M.cycle, troupeaux: Me.mesurer(M) };
    const jobs = X.travaux(M), faites = yield jobs.map(j => ({ fiche: j }));
    const c = X.appliquer(M, jobs, faites);
    evenements.push(...c.nouveautes);
  }
  M.journal.push(...evenements);
  const ms = Date.now() - t0; M.compteur.ms += ms;
  M.historique.push(resume(M, G.budget - budget, ms, bilan));
  return { evenements, bilan };
}

// LA TRANSMISSION : la tradition d'une lignée dans un habitat suit ce que ses adultes y ont appris (pesé par leur nombre) ; elle
// ne passe ni par les gènes ni par l'arène : c'est ce que les jeunes trouvent autour d'eux en grandissant
function transmettre(M) {
  const rho = M.regles.tradition, par = {};
  for (const v of M.variantes) {
    if (v.morte) continue;
    for (const [h, n] of Object.entries(E.repartition(M, v))) {
      const ev = v.evals[h];
      if (!ev || !ev.acquis || !(n > 0)) continue;
      // (le lot J : avec la peur, ce qu'ont appris les adultes porte aussi leurs valeurs ; une évaluation d'avant la peur n'en a pas)
      const k = v.lignee + ':' + h, p = par[k] || (par[k] = { s: new Float64Array(K.NP + (M.regles.peur ? 4 : 0)), n: 0 });
      for (let i = 0; i < Math.min(ev.acquis.length, p.s.length); i++) p.s[i] += n * ev.acquis[i];
      p.n += n;
    }
  }
  for (const k of Object.keys(par).sort()) {
    const p = par[k], t = M.traditions[k] || (M.traditions[k] = new Array(p.s.length).fill(0));
    while (t.length < p.s.length) t.push(0);   // (le lot J) une tradition d'avant la peur reçoit des valeurs : elles partent de rien
    for (let i = 0; i < t.length; i++) t[i] = (1 - rho) * t[i] + rho * p.s[i] / p.n;
  }
  // une tradition sans porteurs se perd
  for (const k of Object.keys(M.traditions)) if (!par[k]) { const t = M.traditions[k]; for (let i = 0; i < t.length; i++) t[i] *= 1 - rho; if (K.ampleur(t) < 1e-4) delete M.traditions[k]; }
}

// (le lot J, J2) LES JOUEURS DANS LE MONDE. Des joueurs ne rencontrent qu'un troupeau d'une population (une lignée dans une zone : des
// milliers, parfois des millions de bêtes) : celui qu'ils voient. La tradition de ce troupeau est celle de l'habitat, plus un ÉCART : ce
// que les joueurs y ont changé. Chaque cycle, deux jeunes de la lignée grandissent sur la même enfance (la même graine) : l'un dans la
// tradition du troupeau, et il passe avec les joueurs une part de son enfance, son EXPOSITION (l'activité qu'ils y ont eue, rapportée à
// celle d'un compte normal : joueur_reference, la moitié de son enfance) ; l'autre dans la tradition de l'habitat, sans joueurs. L'écart
// suit ce qui les sépare (un dixième par cycle, comme une tradition) : ce que tout l'habitat apprend, le troupeau l'apprend avec lui, et
// le hasard d'une seule enfance s'annule entre les deux. Ce que le tampon dit que la population a vécu devient les façons de faire du
// joueur de l'arène (arene.js) : frapper de près ou de loin, le feu (et ce qui effraie), nourrir (et se laisser piller), se laisser
// abattre, passer. Le reste de la population et l'écologie de la zone n'en changent pas : le troupeau en est une trop petite part. Quand
// les joueurs ne viennent plus, l'écart revient vers rien à la vitesse de la transmission ; le troupeau se fond dans sa population quand
// il ne s'en distingue plus.
const FACONS = A.JOUEUR.facons;
function faconsDe(V) {
  const n = k => Math.max(0, +V[k] || 0), mal = n('prises') + n('blessures');
  return { frappe: Math.max(0, mal - n('dispositif') - n('distance')), tir: n('distance'), feu: n('dispositif') + n('effarouchements'),
    nourrit: n('nourrissages') + n('pillages'), tombe: n('tombes'), approche: n('rencontres') + Math.max(0, n('attaques') - n('tombes')) };
}
function majJoueurs(M, vecu) {
  const J = M.joueurs || (M.joueurs = {}), a = M.regles.joueur_lissage, ref = M.regles.joueur_reference;
  for (const k of [...new Set([...Object.keys(J), ...Object.keys(vecu)])].sort()) {
    const f = vecu[k] ? faconsDe(vecu[k]) : null, tot = f ? FACONS.reduce((s, c) => s + f[c], 0) : 0;
    const x = J[k] || (J[k] = { p: 0, parts: Object.fromEntries(FACONS.map(c => [c, 0])), depuis: M.cycle, dernier: M.cycle, ecart: null });
    x.p = (1 - a) * x.p + a * (tot > 0 ? tot / (tot + ref) : 0);
    if (tot > 0) { for (const c of FACONS) x.parts[c] = (1 - a) * x.parts[c] + a * f[c] / tot; x.dernier = M.cycle; }
  }
}
// la tradition du troupeau : celle de l'habitat, plus son écart
// (le lot N, valeurs_fidelite) tant que des joueurs viennent, les jeunes voient les adultes du troupeau s'alarmer devant eux, et gardent
// sa peur entière ; quand ils ne viennent plus, sans démonstration, ils n'en gardent qu'une part : ce que le troupeau craint de plus que
// sa population (les valeurs de son écart) s'efface de génération en génération
function traditionTroupeau(M, l, h, x) {
  const tH = M.traditions[l + ':' + h] || null, e = x && x.ecart;
  if (!e) return tH;
  const f = M.regles.valeurs_fidelite, sans = f != null && !(x.p >= M.regles.joueur_oubli);
  const n = Math.max(tH ? tH.length : 0, e.length), t = new Array(n);
  for (let i = 0; i < n; i++) t[i] = (tH && i < tH.length ? tH[i] : 0) + (i < e.length ? (sans && i >= K.NP ? f * e[i] : e[i]) : 0);
  return t;
}
function demandesJoueurs(M) {
  const out = [], lieux = E.lieuxDe(M), ids = new Map(M.lignees.map(l => [l.id, l]));
  for (const k of Object.keys(M.joueurs).sort()) {
    const [l, z] = k.split(':').map(Number), lg = ids.get(l), x = M.joueurs[k];
    const vs = lg && !lg.eteinte && lieux[z] ? M.variantes.filter(v => !v.morte && v.lignee === l && v.N[z] > 0) : [];
    if (!vs.length) { delete M.joueurs[k]; continue; }
    const v = vs.sort((a, b) => b.N[z] - a.N[z] || a.id - b.id)[0], h = lieux[z].habitat, g = graineDe(M.graine, 'joueur', l, z, M.cycle);
    const q = (tradition, joueurLocal) => ({ grandir: true, G: v.genome, h, comm: M.communautes[h] || [], graines: [g], opt: { ...optionsEpreuve(M, l, h), tradition, joueurLocal, enfance: [g] } });
    out.push({ k, l, z, h, q: q(traditionTroupeau(M, l, h, x), { p: x.p, parts: { ...x.parts } }) }, { k, l, z, h, temoin: true, q: q(M.traditions[l + ':' + h] || null, null) });
  }
  return out;
}
// l'écart : ce qui sépare le jeune du troupeau du jeune témoin (la même enfance), un dixième par cycle
function transmettreTroupeaux(M, D, R) {
  const rho = M.regles.tradition;
  for (let i = 0; i + 1 < D.length; i += 2) {
    const d = D[i], a = R[i], b = R[i + 1], x = M.joueurs[d.k];
    if (!x || !a || !b || !a.acquis || !b.acquis) continue;
    const n = Math.min(a.acquis.length, b.acquis.length), e = x.ecart || (x.ecart = new Array(n).fill(0));
    while (e.length < n) e.push(0);
    for (let j = 0; j < n; j++) e[j] = (1 - rho) * e[j] + rho * (a.acquis[j] - b.acquis[j]);
    // plus de joueurs, et un écart qui ne se distingue plus : le troupeau se fond dans sa population
    if (x.p < M.regles.joueur_oubli) {
      const de = a.valeurs && n >= K.NP + 4 ? K.NP : 0, m = e.slice(de).reduce((s, y) => s + Math.abs(y), 0) / Math.max(1, n - de);
      if (de ? m < M.regles.joueur_fondu : M.cycle - x.dernier > 120) delete M.joueurs[d.k];
    }
  }
}

function tirer(L, poids, R) {
  let t = 0; for (const x of L) t += Math.max(0, poids(x));
  if (t <= 0) return null;
  let u = R() * t;
  for (const x of L) { u -= Math.max(0, poids(x)); if (u <= 0) return x; }
  return L[L.length - 1];
}

// deux groupes de variantes vivent-ils aux mêmes endroits ? (1 : les mêmes zones dans les mêmes proportions ; 0 : jamais ensemble)
function chevauchement(a, b) {
  const nz = M0(a).length, pa = new Array(nz).fill(0), pb = new Array(nz).fill(0);
  for (const v of a) for (let i = 0; i < nz; i++) pa[i] += v.N[i];
  for (const v of b) for (let i = 0; i < nz; i++) pb[i] += v.N[i];
  const ta = pa.reduce((x, y) => x + y, 0) || 1, tb = pb.reduce((x, y) => x + y, 0) || 1;
  let s = 0; for (let i = 0; i < nz; i++) s += Math.min(pa[i] / ta, pb[i] / tb);
  return s;
}
const M0 = L => L[0].N;
// LA SPÉCIATION : une lignée dont une part a dérivé loin du type, et vit ailleurs que celle qui lui ressemble encore, se sépare
function speciation(M) {
  const G = M.regles, ev = [];
  for (const lg of M.lignees.slice()) {
    if (lg.eteinte) continue;
    const vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id), tot = vs.reduce((s, v) => s + E.total(v), 0);
    if (!vs.length) continue;
    const d = new Map(vs.map(v => [v, B.distance(v.genome, lg.type)]));
    // une lignée sexuée (la plupart de ses bêtes naissent de deux parents) : elle se sépare quand ses variantes abondantes forment
    // des groupes qui ne se croisent plus entre eux (aucune paire à moins de la distance de compatibilité), où qu'ils vivent
    const sexuee = vs.reduce((s, v) => s + E.total(v) * (v.genome.sexe ?? 0), 0) > 0.5 * tot;
    if (sexuee) {
      const abondantes = vs.filter(v => E.total(v) > 0.05 * tot);
      const groupe = new Map(); let ng = 0;
      for (const v of abondantes) {
        if (groupe.has(v)) continue;
        const pile = [v]; groupe.set(v, ng);
        while (pile.length) { const u = pile.pop(); for (const w of abondantes) if (!groupe.has(w) && B.distance(u.genome, w.genome) < G.compatibilite) { groupe.set(w, ng); pile.push(w); } }
        ng++;
      }
      const vivantes = M.lignees.filter(l => !l.eteinte).length;
      if (ng >= 2 && (G.lignees == null || vivantes < G.lignees) && M.cycle - lg.ne >= 50) {
        // le groupe du type reste ; le plus peuplé des autres part (les petites variantes suivent le groupe le plus proche)
        const typeG = groupe.get(abondantes.reduce((a, b) => d.get(b) < d.get(a) ? b : a));
        const totG = new Array(ng).fill(0); for (const v of abondantes) totG[groupe.get(v)] += E.total(v);
        const autre = totG.map((x, i) => [x, i]).filter(([, i]) => i !== typeG).sort((a, b) => b[0] - a[0])[0][1];
        const pres = v => { if (groupe.has(v)) return groupe.get(v); const p = abondantes.reduce((a, b) => B.distance(v.genome, b.genome) < B.distance(v.genome, a.genome) ? b : a); return groupe.get(p); };
        const part = vs.filter(v => pres(v) === autre), nPart = part.reduce((s, v) => s + E.total(v), 0);
        if (nPart > 50) {
          const pivot = part.reduce((a, b) => E.total(b) > E.total(a) ? b : a);
          const fille = fonderLignee(M, pivot.genome, lg.id, M.cycle);
          fille.capacites = { ...lg.capacites }; fille.comportements = { ...(lg.comportements || {}) }; fille.epithete = lg.epithete;
          for (const v of part) v.lignee = fille.id;
          for (const k of Object.keys(M.traditions)) if (k.startsWith(lg.id + ':')) M.traditions[fille.id + k.slice(k.indexOf(':'))] = M.traditions[k].slice();
          const reste = vs.filter(v => !part.includes(v));
          ev.push({ cycle: M.cycle, type: 'speciation', lignee: fille.id, nom: fille.nom, parent: lg.id, nomParent: lg.nom, distance: arrondi(d.get(pivot), 2), chevauchement: arrondi(chevauchement(part, reste), 2), sexuee: true });
          continue;
        }
      }
      const dominante = vs.slice().sort((a, b) => E.total(b) - E.total(a) || a.id - b.id)[0];
      if (d.get(dominante) > G.speciation) { lg.type = B.copie(dominante.genome); ev.push({ cycle: M.cycle, type: 'transformation', lignee: lg.id, nom: lg.nom, distance: arrondi(d.get(dominante), 2) }); }
      continue;
    }
    const loin = vs.filter(v => d.get(v) > G.speciation && E.total(v) > 0.05 * tot).sort((a, b) => d.get(b) - d.get(a) || a.id - b.id);
    if (!loin.length) continue;
    const proches = vs.filter(v => d.get(v) < G.speciation / 2 && E.total(v) > 0.1 * tot);
    const vivantes = M.lignees.filter(l => !l.eteinte).length;
    const pivot = loin[0], part = vs.filter(v => B.distance(v.genome, pivot.genome) < d.get(v)), reste = vs.filter(v => !part.includes(v));
    const nPart = part.reduce((s, v) => s + E.total(v), 0);
    if (proches.length && reste.length && (G.lignees == null || vivantes < G.lignees) && nPart > 50 && M.cycle - lg.ne >= 50 && chevauchement(part, reste) < G.chevauchement) {
      const fille = fonderLignee(M, pivot.genome, lg.id, M.cycle);
      fille.capacites = { ...lg.capacites }; fille.comportements = { ...(lg.comportements || {}) }; fille.epithete = lg.epithete;
      for (const v of part) v.lignee = fille.id;
      for (const k of Object.keys(M.traditions)) if (k.startsWith(lg.id + ':')) M.traditions[fille.id + k.slice(k.indexOf(':'))] = M.traditions[k].slice();   // la fille part avec la tradition de sa mère
      ev.push({ cycle: M.cycle, type: 'speciation', lignee: fille.id, nom: fille.nom, parent: lg.id, nomParent: lg.nom, distance: arrondi(d.get(pivot), 2), chevauchement: arrondi(chevauchement(part, reste), 2) });
    } else {
      // toute la lignée a dérivé : elle change de type (une transformation, pas une séparation)
      const dominante = vs.slice().sort((a, b) => E.total(b) - E.total(a) || a.id - b.id)[0];
      if (d.get(dominante) > G.speciation) { lg.type = B.copie(dominante.genome); ev.push({ cycle: M.cycle, type: 'transformation', lignee: lg.id, nom: lg.nom, distance: arrondi(d.get(dominante), 2) }); }
    }
  }
  return ev;
}

// ce que garde l'historique de chaque cycle
function resume(M, evaluations, ms, bilan) {
  const lg = M.lignees.filter(l => !l.eteinte);
  const bio = lg.map(l => M.variantes.filter(v => !v.morte && v.lignee === l.id).reduce((s, v) => s + E.total(v) * v.D.m, 0));
  const T = bio.reduce((a, b) => a + b, 0) || 1;
  const H = -bio.reduce((s, b) => s + (b > 0 ? (b / T) * Math.log(b / T) : 0), 0);
  const parRegime = { plantes: 0, insectes: 0, proies: 0 };
  for (const v of M.variantes) if (!v.morte && v.regime) { const r = v.regime, t = r.plantes + r.insectes + r.proies; if (t > 0) { const b = E.total(v) * v.D.m; for (const k in parRegime) parRegime[k] += b * r[k] / t; } }
  const hab = {}; for (const z of M.carte.zones) hab[z.habitat] = (hab[z.habitat] || 0) + 1;
  // la façon d'apprendre, en moyenne (pesée par l'effectif), et ce qui est appris
  const ap = { apprentissage: 0, exploration: 0, imitation: 0, appris: 0 }; let na = 0;
  for (const v of M.variantes) {
    if (v.morte) continue; const n = E.total(v); na += n;
    for (const k of SANS_APPRENDRE) ap[k] += n * (v.genome[k] ?? 0);
    const evs = Object.values(v.evals); if (evs.length) ap.appris += n * evs.reduce((s, e) => s + ((e.apprentissage && e.apprentissage.appris) || 0), 0) / evs.length;
  }
  for (const k in ap) ap[k] = arrondi(na ? ap[k] / na : 0, 3);
  // la biologie (lot C), en moyenne pesée par l'effectif : le sexe, la métamorphose, le plan du corps adulte ; et combien de plans
  // différents ont les variantes dominantes des lignées vivantes
  const bi = { sexe: 0, metamorphose: 0, segments: 0, membres: 0, fourches: 0, neurones: 0, plasticite: 0, toxine: 0, contraste: 0, panse: 0, reserve: 0 }; let nb = 0; const plans = new Set();
  for (const v of M.variantes) {
    if (v.morte) continue; const n = E.total(v), P0 = v.D.plan || {}; nb += n;
    // le lot D : le cerveau, la plasticité, les tissus (le contraste : son écart à celui des ancêtres)
    bi.neurones += n * B.neurones(v.genome); bi.plasticite += n * (v._plast ?? (v._plast = B.plasticite(v.genome, M.L)));
    bi.toxine += n * (v.D.toxine || 0); bi.contraste += n * Math.abs((v.D.contraste ?? 1) - 1); bi.panse += n * (v.D.panse || 0); bi.reserve += n * (v.D.reserve || 0);
    bi.sexe += n * (v.genome.sexe ?? 0); bi.metamorphose += n * B.metamorphose(v.genome);
    bi.segments += n * (P0.segments || 0); bi.membres += n * (P0.membres || 0); bi.fourches += n * (P0.fourches || 0);
  }
  for (const k in bi) bi[k] = arrondi(nb ? bi[k] / nb : 0, 3);
  // l'écart à l'ancêtre : la distance génétique de la variante dominante de chaque lignée à l'ancêtre de sa famille, pesée par l'effectif
  let ec = 0, ne = 0;
  const racine = l => { let x = l; while (x && x.parent) x = M.lignees.find(y => y.id === x.parent); return x ? x.ancetre : null; };
  for (const l of lg) { const vs = M.variantes.filter(v => !v.morte && v.lignee === l.id); if (!vs.length) continue; const d = vs.reduce((a, b) => E.total(b) > E.total(a) ? b : a), P0 = d.D.plan || {};
    plans.add([P0.segments, P0.membres, P0.fourches, B.graphe && d.genome.regulateurs ? B.graphe(d.genome, 1).noeuds.some(x => x.cote === 'milieu') : false].join('/'));
    const anc = M.ancetres && M.ancetres[racine(l)]; if (anc) { const n = vs.reduce((t, v) => t + E.total(v), 0); ec += n * B.distance(d.genome, anc); ne += n; } }
  bi.plans = plans.size; bi.ecart = arrondi(ne ? ec / ne : 0, 3);
  // l'écologie II (lot D) : la part des bêtes malades, pesée par l'effectif, et ce que la maladie a tué ce cycle
  let nm = 0, mal = 0; for (const v of M.variantes) { if (v.morte || !v.pop || !v.pop.fi) continue; for (let i = 0; i < v.N.length; i++) { nm += v.N[i]; mal += v.N[i] * v.pop.fi[i]; } }
  // la défense des plantes (pesée par leur production) et la part de leur pousse qui est broutée ; le gène de détoxication des bêtes
  let dp = 0, dpp = 0, br = 0; for (const l of (M.pop ? M.pop.lieux : [])) if (l.def) { dp += l.def.prodA * l.def.d; br += l.def.prodA * l.def.broute; dpp += l.def.prodA; }
  let dx = 0; for (const v of M.variantes) if (!v.morte) dx += E.total(v) * (v.genome.detox ?? 0);
  const eco = { malades: arrondi(nm ? mal / nm : 0, 4), morts_maladie: bilan ? Math.round(bilan.maladie || 0) : 0,
    defense: arrondi(dpp ? dp / dpp : 0, 3), broute: arrondi(dpp ? br / dpp : 0, 3), detox: arrondi(nb ? dx / nb : 0, 3),
    rassasie: arrondi(M.rassasie ?? 1, 3) };   // ce que les bêtes ont reçu ce cycle, sur ce qu'elles demandaient (le correctif de la quête)
  // (le lot H) la flore : ses lignées vivantes, ce qu'une zone en porte (la médiane), les séparations, les extinctions et les feux depuis le début
  if (M.flore) {
    const vv = new Set(), parZ = M.flore.zones.map(p => { for (const q of p) vv.add(q.l); return p.length; }).sort((a, b) => a - b);
    eco.flore = { lignees: vv.size, par_zone: parZ[parZ.length >> 1] || 0, separations: (M.flore.compte || {}).separation || 0, extinctions: (M.flore.compte || {}).extinction || 0, feux: M.flore.feux || 0 };
  }
  // la matière : l'azote moyen des sols (kg par km²), ce que le sol fait à la pousse (le plus pauvre, le plus riche), le bilan
  if (M.pop && M.pop.matiere) {
    const ls = M.pop.lieux.filter(l => l.sol), km2 = M.L.zone_km ** 2, f = ls.map(l => l.sol.facteur ?? 1);
    eco.sol = arrondi(ls.reduce((a, l) => a + l.sol.N, 0) / ls.length / km2, 1); eco.facteur = [arrondi(Math.min(...f), 2), arrondi(Math.max(...f), 2)];
    eco.azote = { ...M.pop.bilanN, ecart_relatif: M.ecartAzote || 0 };
  }
  // (le lot G : l'effectif de chaque lignée vivante, pour la stabilité que mesure la v1 : parite.js)
  const parLignee = Object.fromEntries(lg.map(l => [l.id, Math.round(M.variantes.filter(v => !v.morte && v.lignee === l.id).reduce((s, v) => s + E.total(v), 0))]));
  return { c: M.cycle, lignees: lg.length, parLignee, variantes: M.variantes.filter(v => !v.morte).length, biomasse: Math.round(T),
    regimes: Object.fromEntries(Object.entries(parRegime).map(([k, b]) => [k, Math.round(b)])),
    shannon: arrondi(H, 3), plantes: Math.round(M.plantes.reduce((a, b) => a + b, 0)), pousses: Math.round(M.pousses.reduce((a, b) => a + b, 0)), insectes: arrondi(M.insectes.reduce((a, b) => a + b, 0), 1),
    habitats: hab, evaluations, ms, predation: bilan ? Math.round(bilan.predation) : 0, apprendre: ap, traditions: Object.keys(M.traditions).length, biologie: bi, ecologie: eco,
    // le climat du cycle : la température moyenne des zones, la pluie moyenne, la neige ; et l'écart des bilans physiques
    climat: { T: arrondi(M.carte.zones.reduce((a, z) => a + z.T, 0) / M.carte.zones.length, 2), pluie: arrondi(M.carte.zones.reduce((a, z) => a + z.pluie, 0) / M.carte.zones.length, 1),
      neige: Math.round(M.carte.zones.reduce((a, z) => a + z.neige, 0) / M.carte.zones.length),
      ecart: M.carte.bilans ? Math.max(Math.abs(M.carte.bilans.ecart.energie), Math.abs(M.carte.bilans.ecart.eau), Math.abs(M.carte.bilans.ecart.matiere)) : 0 } };
}

// UN FILM de l'arène : la bête dominante d'une lignée, dans son habitat principal, adulte (elle a grandi dans la tradition des siens)
function filmer(M, id, nuit) {
  const vs = M.variantes.filter(v => !v.morte && v.lignee === id).sort((a, b) => E.total(b) - E.total(a) || a.id - b.id);
  if (!vs.length) return null;
  const v = vs[0], h = Object.entries(E.repartition(M, v)).sort((a, b) => b[1] - a[1])[0][0], lg = M.lignees.find(l => l.id === id);
  const o = optionsEpreuve(M, id, h), comm = M.communautes[h] || [], graines = M.scenariosCompilation(h);
  const adulte = K.grandir(v.genome, h, M.L, comm, graines, o), pl = v.D.plasticite;
  const { film } = K.experience(v.genome, v.D, h, M.L, comm, graines[0], nuit, { trace: true, conditions: o.conditions,
    poids: adulte ? adulte.poids : null, apprendre: adulte ? { ...pl, sigma: pl.sigma * (M.regles.exploration_adulte ?? K.APPRENDRE.adulte) } : null });
  film.lignee = id; film.nom = lg.nom; film.epithete = lg.epithete; film.capacites = Object.keys(lg.capacites); film.corps = B.anatomie(v.genome, M.L);
  film.appris = adulte ? arrondi(K.ampleur(adulte.acquis), 3) : 0;
  return film;
}

// l'état qu'on rejoue : de quoi dire que deux mondes sont les mêmes
function etat(M) {
  return { cycle: M.cycle, carte: M.carte.zones.map(z => [z.enthalpie, z.eauSol, z.surface, z.neige, z.humidite, z.couvert, z.cavites, z.altitude, z.matiere]), plantes: M.plantes, pousses: M.pousses, insectes: M.insectes,
    variantes: M.variantes.filter(v => !v.morte).map(v => [v.id, v.lignee, v.N, v.genome]), lignees: M.lignees.map(l => [l.id, l.eteinte, l.parent]), traditions: M.traditions,
    ecologie: M.pop ? M.pop.lieux.map(l => [l.stock.feuilles, l.stock.graines, l.stock.charogne]) : null, insectes: M.insectesPop ? [M.insectesPop.A, M.insectesPop.J] : null };
}
const empreinteMonde = M => empreinte(etat(M));

const API = { REGLES, MODES, LOT_I, LOT_J, LOT_N, traditionTroupeau, reglesModules, apprend, optionsEpreuve, creerMonde, attacher, cycle, cycleParallele, deroule, executer, speciation, transmettre, filmer, resume, etat, empreinteMonde, evaluer };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Monde = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
