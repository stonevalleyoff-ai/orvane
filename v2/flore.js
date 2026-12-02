// Orvane V2, prototype — LA FLORE (flore.js ; le lot H, REMPLACER-LA-V1.md)
// Jusqu'au lot G, une zone avait une production (le modèle de Miami et son sol) et une végétation écrite d'avance pour son habitat
// (ecologie.js, VEGETATION) ; son couvert d'arbres suivait ce que le climat permet. Ici, ce sont des PLANTES :
//  - des LIGNÉES. Les fondatrices sont les 41 formes de terre de la v1 (moteur/diversite.js : le conifère, le palmier, la bruyère,
//    les hautes herbes, le lichen des rennes, le cactus…), chacune avec son port, sa hauteur, sa repousse, son feuillage, ce
//    qu'elle donne (des feuilles, des graines, des fruits, du nectar), ses caractères, et les fenêtres de sa niche sur les axes d'un
//    lieu (la chaleur, l'eau, l'altitude, le couvert), lues ici sur le climat de chaque zone ;
//  - dans chaque zone, chaque PORT a sa place, que le climat donne : les arbres, la canopée que l'eau et l'été permettent (la règle
//    du lot G, ecologie.js, potentielArbres) ; les buissons et les herbes, ce que l'eau permet sous la canopée ; les roseaux,
//    l'eau qui reste ; les lichens, le froid ; les succulentes, le sec et le chaud ; les champignons, l'ombre humide (et la grotte) ;
//  - les lignées d'un même port s'y disputent la place, d'autant plus que leurs niches et leurs hauteurs se ressemblent (une
//    concurrence de Lotka et Volterra) : deux formes différentes peuvent vivre côte à côte, deux formes pareilles s'excluent ;
//  - ce que donne une zone (la part de sa production qui fait des feuilles, des graines, des fruits, du nectar, et la part de
//    feuillage persistant) est ce que donnent ses plantes, pesées par leur place ; son couvert d'arbres est la canopée de ses arbres.
// Les plantes n'ont pas d'arène : elles coûtent peu. Le hasard vient de la graine et du cycle (commun.js, graineDe).
// Node (require) ou navigateur (globalThis.V2Flore).
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('./commun.js') : racine.V2Commun;
const { borner } = C;

const REGLES = {
  // la repousse d'un mois, en part de celle de sa forme (la v1 la dit par cycle), selon le port : une canopée se referme en vingt à
  // quarante ans, un buisson en quelques années, une herbe en une saison
  croissance: { arbre: 0.1, buisson: 0.2, herbe: 0.4, roseau: 0.3, lichen: 0.3, succulente: 0.3, champignon: 0.3, algue: 0.5 },
  // ce qui meurt chaque mois sans rien d'autre (le renouvellement des pieds : un arbre vit une trentaine d'années, une herbe vivace
  // quelques-unes), à plein quand la plante pousse, à 30 % quand elle dort (l'hiver, la saison sèche)
  mort: { arbre: 0.003, buisson: 0.006, herbe: 0.01, roseau: 0.01, lichen: 0.004, succulente: 0.004, champignon: 0.03, algue: 0.03 },
  // ce qu'une unité de place produit, contre une canopée d'arbres (pour partager la production de la zone entre ses plantes)
  poids: { arbre: 1, buisson: 0.6, herbe: 0.5, roseau: 0.6, lichen: 0.1, succulente: 0.25, champignon: 0.1, algue: 0.5 },
  // la part caduque du feuillage, quand la forme ne la dit pas
  caduc: { arbre: 0.6, buisson: 0.5, herbe: 0.8, roseau: 0.8, lichen: 0, succulente: 0, champignon: 0.5, algue: 0 },
  // ce que le broutage prend de pieds, par mois, quand toutes les feuilles d'une zone sont broutées (les arbres : leurs jeunes)
  broutage: { arbre: 0.02, buisson: 0.04, herbe: 0.05, roseau: 0.03, lichen: 0.03, succulente: 0.015, champignon: 0.01, algue: 0.05 },
  // (H3) ce que prend un incendie, par port (la v1, moteur/succession.js) ; ce que prend chaque mois une eau qui couvre la zone (au-delà
  // de 100 mm en surface, en plein à 200) ; ce que les caractères y changent (la v1, moteur/diversite.js, CARACTERES)
  feu: { arbre: 0.6, buisson: 0.7, herbe: 0.4, roseau: 0.5, lichen: 0.5, champignon: 0.3, succulente: 0.2, algue: 0 },
  crue: { arbre: 0.02, buisson: 0.15, herbe: 0.2, roseau: 0, lichen: 0.2, champignon: 0.2, succulente: 0.3, algue: 0 },
  // (H2) l'évolution : une population donne parfois une lignée fille (par mois ; au plus quelques-unes par cycle dans le monde), qui
  // prend une part de ses pieds ; une fois sur deux, une autre forme du même port qui se plaît là ; sinon la forme de sa mère, sa
  // hauteur et sa repousse un peu changées, sa niche rapprochée de la zone où elle naît, six fois sur dix un caractère de plus, et sa
  // défense qui dérive. Une population gagne parfois une zone voisine qui lui convient (les graines : le vent, les bêtes ; pas la mer)
  separation: { chance: 0.0005, part: 0.25, forme: 0.5, caractere: 0.6, hauteur: [0.7, 1.4], croissance: [0.8, 1.25], adaptation: 0.5, defense: 0.15 },
  colonisation: { chance: 0.004, depart: 0.02, seuil: 0.25 },
  evenements: 4, monde: 1500,   // au plus, les séparations d'un cycle ; les lignées vivantes du monde
  // (le lot I, I3) un plafond par milieu : 'milieu', 1 500 lignées de terre et 500 des eaux (les algues ne prennent plus la place des
  // plantes de terre, le lot M) ; 'commun' : 1 500 pour tout le monde (le lot M)
  plafond: 'commun', monde_eau: 500,
  suivis: 400,           // les feux dont on suit ce qui repousse
  suivis_depuis: 500,    // (le lot M) à partir de ce cycle : le lot H suivait les 400 premiers, ceux de la genèse, quand chaque zone partait
                         //   avec une part d'arbres (0 : comme au lot H)
  // (H2) la défense d'une lignée (de 0 à 1 : les épines, les toxines du lot D, populations.js, K.plantes) : ce qu'elle épargne du
  // broutage, et ce qu'elle coûte à la repousse
  defense: { evitement: 0.7, cout: 0.25 },
  sigma: 0.15,           // deux niches qui s'écartent de plus se partagent de moins en moins la place
  seuil: 0.002,          // une population sous cette part de la place disparaît
  par_port: 8, par_zone: 25   // au plus, dans une zone (les plafonds de la v1)
};
const PORTS = ['arbre', 'buisson', 'herbe', 'roseau', 'lichen', 'succulente', 'champignon'];
const VEGETAUX = ['feuilles', 'graines', 'fruits', 'nectar'];

// LES FONDATRICES : les formes de terre de la v1 (moteur/diversite.js, FORMES ; les six algues attendent les eaux, le lot M).
// niche : des fenêtres sur les axes d'un lieu (T la chaleur, H l'eau, A l'altitude, C le couvert, de 0 à 1) ; une liste de
// fenêtres : l'une ou l'autre (le coussin : en altitude, ou au froid) ; k : ce que vaut la convenance quand la v1 la dit constante.
// Le palétuvier, que la v1 ne met que dans un lieu amphibie, demande ici l'eau d'un marais (H au-dessus de 0,85).
const F = (port, nom, fem, h, r, niche, x = {}) => ({ port, nom, fem, h, r, niche: Array.isArray(niche) ? niche : [niche], ...x });
const FONDATRICES = {
  conifere: F('arbre', 'conifère', 0, 20, 0.2, { T: [0, 0.4] }, { feuillage: 'persistant', rend: { feuilles: 0.6, graines: 0.5 }, car: ['vent'] }),
  palmier: F('arbre', 'palmier', 0, 10, 0.3, { T: [0.7, 1], H: [0.35, 1] }, { feuillage: 'persistant', rend: { feuilles: 0.5, fruits: 0.8, nectar: 0.2 } }),
  paletuvier: F('arbre', 'palétuvier', 0, 6, 0.25, { T: [0.6, 1], H: [0.85, 1] }, { feuillage: 'persistant', rend: { feuilles: 1, fruits: 0.2 }, car: ['echasses'] }),
  bouteille: F('arbre', 'arbre-bouteille', 0, 15, 0.12, { T: [0.65, 1], H: [0, 0.45] }, { rend: { feuilles: 0.7, fruits: 0.5, nectar: 0.3 }, car: ['racines_profondes'] }),
  geant: F('arbre', 'arbre géant', 0, 45, 0.1, { H: [0.55, 1], T: [0.3, 0.75], C: [0.5, 1] }, { rend: { feuilles: 1, graines: 0.2 }, car: ['vent'] }),
  fruitier: F('arbre', 'arbre fruitier', 0, 6, 0.3, { T: [0.4, 0.8], H: [0.3, 0.9] }, { rend: { feuilles: 1, fruits: 1, nectar: 0.5 } }),
  pionnier: F('arbre', 'arbre pionnier', 0, 9, 0.45, { T: [0.2, 0.6] }, { feuillage: 'caduc', rend: { feuilles: 1, graines: 0.4 }, car: ['vent', 'rapide'] }),
  fougere_arbre: F('arbre', 'fougère arborescente', 1, 5, 0.3, { T: [0.6, 1], H: [0.7, 1] }, { feuillage: 'persistant', rend: { feuilles: 1 } }),
  emergent: F('arbre', 'arbre émergent', 0, 60, 0.08, { T: [0.75, 1], H: [0.65, 1] }, { feuillage: 'persistant', rend: { feuilles: 1, fruits: 0.3, graines: 0.3 } }),
  figuier: F('arbre', 'figuier étrangleur', 0, 25, 0.2, { T: [0.7, 1], H: [0.55, 1] }, { feuillage: 'persistant', rend: { feuilles: 1, fruits: 1.2, nectar: 0.1 } }),
  sous_bois: F('arbre', 'arbre du sous-bois', 0, 4, 0.3, { T: [0.65, 1], H: [0.6, 1], C: [0.6, 1] }, { feuillage: 'persistant', rend: { feuilles: 1, fruits: 0.7, nectar: 0.6 } }),
  bruyere: F('buisson', 'bruyère', 1, 0.5, 0.3, { T: [0, 0.5], H: [0.3, 0.85], C: [0, 0.4] }, { feuillage: 'persistant', rend: { feuilles: 0.8, nectar: 0.8, graines: 0.2 } }),
  ronce: F('buisson', 'roncier', 0, 1.5, 0.45, { T: [0.35, 0.75], H: [0.35, 1] }, { rend: { feuilles: 1, fruits: 0.9, nectar: 0.4 } }),
  liane: F('buisson', 'liane', 1, 8, 0.4, { T: [0.55, 1], H: [0.55, 1], C: [0.5, 1] }, { feuillage: 'persistant', rend: { feuilles: 1, fruits: 0.5, nectar: 0.4 } }),
  baies: F('buisson', 'arbuste à baies', 0, 1.2, 0.3, { T: [0.1, 0.5] }, { rend: { feuilles: 1, fruits: 1, nectar: 0.3 } }),
  epine: F('buisson', "buisson d'épines", 0, 2, 0.2, { T: [0.6, 1], H: [0, 0.5] }, { rend: { feuilles: 1, fruits: 0.3, graines: 0.3 }, car: ['coriace', 'racines_profondes'] }),
  aromatique: F('buisson', 'buisson aromatique', 0, 0.8, 0.3, { T: [0.4, 0.9], H: [0, 0.45] }, { feuillage: 'persistant', rend: { feuilles: 1, nectar: 0.9, graines: 0.2 }, car: ['coriace'] }),
  fougere: F('herbe', 'fougère', 1, 0.8, 0.35, { C: [0.4, 1], H: [0.5, 1] }, { rend: { feuilles: 1 } }),
  fleur: F('herbe', 'fleur des prés', 1, 0.4, 0.5, { C: [0, 0.4], T: [0.25, 0.8] }, { rend: { feuilles: 0.7, nectar: 1, graines: 0.3 } }),
  cereale: F('herbe', 'graminée à grains', 1, 1, 0.5, { C: [0, 0.3], H: [0.25, 0.7] }, { rend: { feuilles: 0.8, graines: 1.2 }, car: ['vent'] }),
  legumineuse: F('herbe', 'légumineuse', 1, 0.2, 0.6, { T: [0.3, 0.7], H: [0.35, 1] }, { rend: { feuilles: 1.2, nectar: 0.5, graines: 0.3 } }),
  bulbe: F('herbe', 'plante à bulbe', 1, 0.3, 0.3, { T: [0.2, 0.8] }, { rend: { feuilles: 0.6, nectar: 0.6 }, car: ['bulbe'] }),
  hautes_herbes: F('herbe', 'haute herbe', 1, 2.5, 0.45, { T: [0.6, 1], H: [0.3, 0.7], C: [0, 0.4] }, { rend: { feuilles: 1, graines: 0.6 }, car: ['vent', 'pyrophyte'] }),
  coussin: F('herbe', 'plante en coussin', 1, 0.05, 0.15, [{ A: [0.6, 1] }, { T: [0, 0.2] }], { feuillage: 'persistant', rend: { feuilles: 0.8, nectar: 0.4 }, car: ['coriace'] }),
  mousse: F('herbe', 'mousse', 1, 0.05, 0.2, [{ C: [0.5, 1], T: [0, 0.7] }, { H: [0.7, 1], T: [0, 0.7] }], { feuillage: 'persistant', rend: { feuilles: 0.7 } }),
  sphaigne: F('herbe', 'sphaigne', 1, 0.1, 0.2, { H: [0.8, 1], T: [0, 0.6] }, { feuillage: 'persistant', rend: { feuilles: 0.5 }, car: ['coriace'] }),
  orchidee: F('herbe', 'orchidée', 1, 0.3, 0.2, { T: [0.65, 1], H: [0.65, 1] }, { feuillage: 'persistant', rend: { feuilles: 0.5, nectar: 1.5 } }),
  bromelia: F('herbe', 'broméliacée', 1, 0.5, 0.25, { T: [0.7, 1], H: [0.6, 1] }, { feuillage: 'persistant', rend: { feuilles: 0.8, nectar: 0.8, fruits: 0.3 }, car: ['coriace'] }),
  grande_herbe: F('herbe', 'grande herbe du sous-bois', 1, 3, 0.45, { T: [0.65, 1], H: [0.6, 1], C: [0.4, 1] }, { feuillage: 'persistant', rend: { feuilles: 1, fruits: 0.4, nectar: 0.3 } }),
  bambou: F('roseau', 'bambou', 0, 8, 0.5, { T: [0.5, 1], H: [0.55, 1] }, { rend: { feuilles: 1, graines: 0.1 }, car: ['rapide'] }),
  papyrus: F('roseau', 'papyrus', 0, 3, 0.45, { T: [0.65, 1] }, { rend: { feuilles: 1, graines: 0.3 } }),
  jonc: F('roseau', 'jonc', 0, 0.8, 0.4, { T: [0, 0.6] }, { rend: { feuilles: 1, graines: 0.3 } }),
  riz: F('roseau', 'riz sauvage', 0, 1.2, 0.5, { T: [0.45, 1] }, { rend: { feuilles: 0.8, graines: 1.2 } }),
  lichen_rennes: F('lichen', 'lichen des rennes', 0, 0.08, 0.08, { T: [0, 0.25] }, { rend: { feuilles: 1.2 } }),
  lichen_croute: F('lichen', 'lichen en croûte', 0, 0.005, 0.04, { k: 0.6 }, { rend: { feuilles: 0.6 }, car: ['coriace'] }),
  cactus: F('succulente', 'cactus géant', 0, 6, 0.05, { T: [0.7, 1] }, { rend: { feuilles: 0.6, fruits: 0.6, nectar: 0.5 }, car: ['coriace'] }),
  agave: F('succulente', 'agave', 0, 1.5, 0.08, { T: [0.5, 1] }, { rend: { feuilles: 0.8, nectar: 1 } }),
  caillou: F('succulente', 'plante-caillou', 1, 0.03, 0.06, { k: 0.5 }, { rend: { feuilles: 1 }, car: ['coriace', 'naine'] }),
  champignon_geant: F('champignon', 'champignon géant', 0, 2, 0.25, { k: 0.6 }, { rend: { feuilles: 1 } }),
  champignon_lumineux: F('champignon', 'champignon lumineux', 0, 0.1, 0.35, { k: 0.5 }, { rend: { feuilles: 1 } }),
  moisissure: F('champignon', 'moisissure', 1, 0.005, 0.7, { k: 0.5 }, { rend: { feuilles: 0.6 }, car: ['rapide'] })
};
// (le lot M, M4) LES PLANTES D'EAU : les six formes d'eau de la v1 (moteur/diversite.js), un port, l'algue. La mer ou l'eau douce
// (milieu), et une fenêtre de chaleur ; le plancton vit partout
const FONDATRICES_EAU = {
  varech: F('algue', 'varech', 0, 15, 0.5, { T: [0, 0.45], milieu: 'mer' }, { feuillage: 'persistant', rend: { feuilles: 1 } }),
  herbier: F('algue', 'herbier marin', 0, 0.6, 0.35, { T: [0.4, 1.1], milieu: 'mer' }, { feuillage: 'persistant', rend: { feuilles: 1, graines: 0.2 } }),
  plancton: F('algue', 'plancton', 0, 0.01, 0.9, { milieu: 'toutes' }, { feuillage: 'persistant', rend: { feuilles: 1 }, car: ['rapide'] }),
  nenuphar: F('algue', 'nénuphar', 0, 0.3, 0.35, { T: [0.35, 1.1], milieu: 'douce' }, { rend: { feuilles: 1, nectar: 0.6, graines: 0.3 } }),
  lentille: F('algue', "lentille d'eau", 1, 0.01, 0.8, { T: [0.4, 1.1], milieu: 'douce' }, { feuillage: 'persistant', rend: { feuilles: 1 }, car: ['rapide'] }),
  algue_glace: F('algue', 'algue des glaces', 1, 0.05, 0.3, { T: [-0.1, 0.2], milieu: 'mer' }, { feuillage: 'persistant', rend: { feuilles: 1 } })
};
const FORMES = { ...FONDATRICES, ...FONDATRICES_EAU };

// LES CARACTÈRES qu'une lignée peut gagner (la v1, moteur/diversite.js) : les ports qui peuvent les porter, ce qu'ils font, ce qu'ils
// coûtent (la repousse)
const CARACTERES = {
  pyrophyte: { ports: ['arbre', 'buisson', 'herbe', 'roseau', 'succulente'], feu: 0.3, r: 0.95 },
  racines_profondes: { ports: ['arbre', 'buisson', 'herbe', 'succulente'], sec: 0.1, r: 0.9 },   // (sa niche descend vers le sec)
  bulbe: { ports: ['herbe'], feu: 0.5, r: 0.9 },
  echasses: { ports: ['arbre', 'buisson', 'roseau'], crue: 0.2, r: 0.95 },
  mellifere: { ports: ['arbre', 'buisson', 'herbe', 'succulente'], rend: { nectar: [2, 0.4] }, r: 0.92 },
  fruits_charnus: { ports: ['arbre', 'buisson', 'succulente'], rend: { fruits: [1.8, 0.3] }, r: 0.92 },
  graines_abondantes: { ports: ['herbe', 'roseau', 'arbre', 'buisson'], rend: { graines: [1.8, 0.3] }, r: 0.94 },
  coriace: { ports: null, broutage: 0.75, r: 0.9 },
  rapide: { ports: null, r: 1.35, feu: 1.2, crue: 1.2 },
  geante: { ports: ['arbre', 'buisson', 'roseau', 'succulente', 'champignon'], h: 1.6, r: 0.8 },
  naine: { ports: ['arbre', 'buisson', 'roseau', 'succulente'], h: 0.5, r: 1.15 },
  vent: { ports: ['arbre', 'buisson', 'herbe', 'roseau'], rend: { nectar: [0, 0] } }
};
const INCOMPATIBLES = [['geante', 'naine'], ['vent', 'mellifere']];
// ce qu'un sinistre (le feu, la crue) prend à une lignée : celui de son port, × ce qu'y font ses caractères
const sinistre = (lg, k) => lg.car.reduce((x, c) => x * ((CARACTERES[c] || {})[k] ?? 1), REGLES[k][lg.port] ?? 0);

// une fenêtre douce (la v1 : 1 au cœur, 0 à 0,1 dehors)
const dans = (v, lo, hi) => borner((v - lo) / 0.1 + 1) * borner((hi - v) / 0.1 + 1);
// LES AXES D'UNE ZONE, lus sur son climat (ses normales de chaque mois, l.t et l.p) et son relief, à l'échelle des axes de la v1
// (ses biomes : la banquise à 0,03 de chaleur, la taïga à 0,25, la forêt à 0,49, la savane à 0,8, le désert à 0,97 ; le désert à
// 0,07 d'eau, la steppe à 0,21, la prairie à 0,53, la forêt à 0,66, la jungle et le marais à 0,95) :
//  - T : la température de l'année, de −16 à 28 °C ;
//  - H : l'indice d'aridité (la pluie sur ce que l'air peut évaporer : la loi de la physique, comme ecologie.js, potentielArbres),
//    qui sature, et l'eau qui reste en surface (un marais) ;
//  - A : l'altitude, jusqu'à 2 800 m ; C : le couvert d'arbres d'aujourd'hui.
function axes(l, z, L, canopee) {
  const Tm = l.t.reduce((s, x) => s + x, 0) / 12, pluie = l.p.reduce((s, x) => s + x, 0);
  const evaporable = l.t.reduce((s, t) => s + L.evaporation * Math.max(0, t + 3), 0), ai = pluie / Math.max(1, evaporable);
  const surface = (z.annuel || z).surface || 0;
  return { T: borner((Tm + 16) / 44), H: borner(1 - Math.exp(-ai / 0.9) + surface / 200), A: borner(z.altitude * L.altitude_m / 2800), C: borner(canopee),
    ai, Tm, chaud: Math.max(...l.t) };
}
// ce qu'une lignée trouve dans une zone : la meilleure de ses fenêtres
function convenance(lg, ax) {
  let best = 0;
  for (const f of lg.niche) {
    let s = f.k ?? 1;
    if (f.T) s *= dans(ax.T, f.T[0], f.T[1]); if (f.H) s *= dans(ax.H, f.H[0], f.H[1]);
    if (f.A) s *= dans(ax.A, f.A[0], f.A[1]); if (f.C) s *= dans(ax.C, f.C[0], f.C[1]);
    if (f.milieu && f.milieu !== 'toutes' && f.milieu !== ax.milieu) s = 0;   // (le lot M : la mer ou l'eau douce)
    if (!f.milieu && ax.milieu) s = 0;                                         // (une plante de terre ne vit pas dans l'eau)
    if (s > best) best = s;
  }
  return best;
}
// LA PLACE DE CHAQUE PORT dans une zone (de 0 à 1) : la canopée que le climat permet aux arbres (pot : ecologie.js, potentielArbres) ;
// sous elle, ce que l'eau et l'été laissent aux buissons et aux herbes ; l'eau qui reste aux roseaux ; le froid aux lichens ; le sec
// et le chaud aux succulentes ; l'ombre humide (et la grotte) aux champignons
function places(ax, z, pot, canopee) {
  const grotte = z.habitat === 'grotte', ete = s => borner((ax.chaud - s) / 4);
  return {
    arbre: grotte ? 0 : pot,
    buisson: grotte ? 0 : borner((ax.ai - 0.05) / 0.3) * ete(4) * (1 - 0.5 * canopee),
    herbe: grotte ? 0.02 : borner((ax.ai - 0.02) / 0.15) * ete(2) * (1 - 0.6 * canopee),
    roseau: grotte ? 0 : borner((ax.H - 0.75) / 0.2) * ete(4),
    lichen: 0.1 + 0.6 * borner((12 - ax.chaud) / 12),
    succulente: grotte ? 0 : borner((0.6 - ax.ai) / 0.45) * borner((ax.Tm - 2) / 10),
    champignon: grotte ? 0.8 : 0.05 + 0.5 * canopee * ax.H
  };
}
// le centre d'une niche (pour dire combien deux plantes se ressemblent) : le milieu de sa première fenêtre, sur la chaleur et l'eau
const centre = (lg, a) => { const f = lg.niche[0][a]; return f ? (f[0] + f[1]) / 2 : 0.5; };
function ressemblance(a, b) {
  const s = REGLES.sigma, dT = centre(a, 'T') - centre(b, 'T'), dH = centre(a, 'H') - centre(b, 'H'), dh = Math.log(a.h / b.h) / 1.5;
  return Math.exp(-(dT * dT + dH * dH) / (2 * s * s) - dh * dh / 2);
}

// UNE LIGNÉE, d'après une forme (une fondatrice) : ce qu'elle est, ce qu'elle donne, sa niche
function ligneeDe(id, forme, nom, f, ne, parent = null) {
  const caduc = f.feuillage === 'persistant' ? 0 : f.feuillage === 'caduc' ? 1 : REGLES.caduc[f.port];
  return { id, nom, forme, port: f.port, h: f.h, r: f.r, caduc, niche: f.niche.map(x => JSON.parse(JSON.stringify(x))), rend: { ...f.rend }, car: (f.car || []).slice(),
    def: 0, parent, ne, eteinte: null };
}

// LA FLORE AU DÉPART : dans chaque zone, les fondatrices qui s'y plaisent, à la moitié de leur place ; les arbres se partagent le
// couvert de départ de la zone (celui de la carte)
function creer(M, W, potentiel, opt = {}) {
  const Z = M.carte.zones, L = M.L, lignees = [];
  let id = 0;
  for (const [forme, f] of Object.entries(FONDATRICES)) { id++; lignees.push(ligneeDe(id, forme, C.nom(C.graineDe(M.graine, 'plante', id)) + ', ' + f.nom, f, 0)); }
  // (le lot M, M4) les plantes d'eau, après celles de la terre (dont les numéros ne changent pas)
  const eaux = opt.eaux && M.lieux;
  if (eaux) for (const [forme, f] of Object.entries(FONDATRICES_EAU)) { id++; lignees.push(ligneeDe(id, forme, C.nom(C.graineDe(M.graine, 'plante', id)) + ', ' + f.nom, f, 0)); }
  const flore = { lignees, prochain: id + 1, zones: (eaux ? M.lieux : Z).map(() => []), ...(eaux ? { eaux: true } : {}) };
  if (eaux) for (const x of M.lieux) if (x.eau) {
    const ax = axesEau(x), K = placesEau(x);
    flore.zones[x.id] = plafonner(lignees.filter(lg => lg.port === 'algue').map(lg => ({ l: lg.id, b: 0.5 * K.algue * convenance(lg, ax), k: 1 })).filter(q => q.b > 0.02), flore);
  }
  for (const l of W.lieux) {
    if (l.i >= Z.length) continue;   // (le lot M : les eaux n'ont pas les plantes des terres)
    const z = Z[l.i], c0 = z.couvert, ax = axes(l, z, L, c0), K = places(ax, z, potentiel(l, z), c0);
    const cand = lignees.map(lg => ({ lg, k: K[lg.port] * convenance(lg, ax) })).filter(x => x.k > 0.05);
    const kArbres = cand.filter(x => x.lg.port === 'arbre').reduce((s, x) => s + x.k, 0);
    let pops = cand.map(x => ({ l: x.lg.id, b: x.lg.port === 'arbre' ? (kArbres > 0 ? c0 * x.k / kArbres * Math.min(1, kArbres) : 0) : 0.5 * x.k, k: x.k }));
    flore.zones[l.i] = plafonner(pops, flore);
  }
  for (const pops of flore.zones) for (const p of pops) delete p.k;
  return flore;
}
// au plus par_port lignées d'un port et par_zone lignées dans une zone : les plus grandes restent
function plafonner(pops, flore) {
  const par = {}, gardees = [];
  const taille = p => p.k ?? p.b;
  for (const p of pops.slice().sort((a, b) => taille(b) - taille(a) || a.l - b.l)) {
    const port = flore.lignees[p.l - 1].port;
    if ((par[port] || 0) >= REGLES.par_port || gardees.length >= REGLES.par_zone) continue;
    par[port] = (par[port] || 0) + 1; gardees.push(p);
  }
  return gardees.sort((a, b) => a.l - b.l);
}

const lignee = (flore, id) => flore.lignees[id - 1];
// la canopée d'une zone : la place qu'y tiennent ses arbres (au plus 1)
const canopee = (flore, pops) => Math.min(1, pops.reduce((s, p) => s + (lignee(flore, p.l).port === 'arbre' ? p.b : 0), 0));

// UN MOIS DANS UNE ZONE : chaque population croît selon sa repousse, la saison (g, de 0 à 1,3 : ecologie.js, pousse), sa convenance,
// et la place que lui laissent celles de son port qui lui ressemblent ; elle perd ce que le temps et le broutage lui prennent (sa
// défense l'en garde, et lui coûte), ce que prend l'eau qui couvre la zone (H3), et ce que prend un incendie (H3 : risqueFeu, la
// chance que la zone brûle ce mois-ci, d'après son combustible, que dit la physique : physique/carte.js).
// o : { pot (la canopée que le climat permet), g, broute (la part des feuilles mangées, sur l'année), risqueFeu (combustible → chance),
//       hasard (un tirage, de 0 à 1), sinistres (la crue), feu }
function pasZone(flore, l, z, L, o) {
  const pops = flore.zones[l.i];
  if (!pops.length) return { canopee: 0, brule: false };
  const c0 = canopee(flore, pops), ax = axes(l, z, L, c0), K = places(ax, z, o.pot, c0), R = REGLES, D = R.defense;
  const lg = pops.map(p => lignee(flore, p.l)), k = lg.map(x => K[x.port] * convenance(x, ax));
  const gl = z.neige > 20 ? 0 : Math.max(o.g, 0.3);   // les lichens poussent aussi au froid, pas sous la neige
  const crue = o.sinistres ? borner(((z.surface || 0) - 100) / 100) : 0;   // l'eau de surface de ce mois
  const nb = pops.map((p, j) => {
    let comp = 0;
    for (let i = 0; i < pops.length; i++) if (lg[i].port === lg[j].port) comp += (i === j ? 1 : ressemblance(lg[i], lg[j])) * pops[i].b;
    const x = lg[j], gg = x.port === 'lichen' ? gl : o.g, d = x.def || 0;
    const croit = Math.max(-0.5, x.r * (1 - D.cout * d) * R.croissance[x.port] * gg * (1 - comp / Math.max(k[j], 1e-3)));
    const brout = R.broutage[x.port] * o.broute * (x.car.includes('coriace') ? 0.75 : 1) * (1 - D.evitement * d);
    const meurt = R.mort[x.port] * (0.3 + 0.7 * Math.min(1, gg)) + brout + crue * sinistre(x, 'crue');
    return Math.max(0, p.b * (1 + croit - meurt));
  });
  pops.forEach((p, j) => { p.b = nb[j]; });
  // le feu : ce qui brûle, ce sont les herbes et les buissons
  let brule = false;
  if (o.feu && o.risqueFeu) {
    let herbe = 0, buisson = 0; pops.forEach((p, j) => { if (lg[j].port === 'herbe') herbe += p.b; else if (lg[j].port === 'buisson') buisson += p.b; });
    if (o.hasard < o.risqueFeu(borner(herbe + 0.6 * buisson))) {
      brule = true;
      // (un feu suivi : la place de chaque port avant lui, puis quelques mois et quelques années après : suivre)
      if (o.cycle != null && o.cycle >= REGLES.suivis_depuis && flore.suivis && flore.suivis.length < REGLES.suivis) flore.suivis.push({ zone: l.i, cycle: o.cycle, avant: parPort(flore, pops) });
      pops.forEach((p, j) => { p.b *= 1 - Math.min(0.95, sinistre(lg[j], 'feu')); });
    }
  }
  flore.zones[l.i] = pops.filter(p => p.b >= R.seuil);
  return { canopee: canopee(flore, flore.zones[l.i]), brule };
}

// (le lot M, M4) les axes d'une eau : sa chaleur (sur l'échelle des terres), la mer ou l'eau douce ; la place de ses algues : la
// lumière (moins au large, dans un torrent), et presque rien sous la glace
function axesEau(x) {
  const T = x.annuel ? x.annuel.T : x.T;
  return { T: borner((T + 16) / 44, -0.1, 1.1), H: 1, A: 0, C: 0, milieu: x.eau === 'mer' ? 'mer' : 'douce', chaud: T, ai: 9 };
}
function placesEau(x) {
  const lum = x.eau === 'mer' ? (x.habitat === 'large' ? 0.5 : 1) : x.habitat === 'torrent' ? 0.3 : 0.8;
  return { algue: lum * (1 - 0.9 * (x.glace || 0)) };
}
function pasEau(flore, l, x, L, o) {
  const pops = flore.zones[l.i];
  if (!pops || !pops.length) return;
  const ax = axesEau(x), K = placesEau(x), R = REGLES, D = R.defense;
  const lg = pops.map(p => lignee(flore, p.l)), k = lg.map(g => K.algue * convenance(g, ax));
  const g = borner(((x.T ?? 10) - 1) / 16) * (1 - 0.9 * (x.glace || 0));   // la pousse du mois : la chaleur, pas sous la glace
  const nb = pops.map((p, j) => {
    let comp = 0;
    for (let i = 0; i < pops.length; i++) comp += (i === j ? 1 : ressemblance(lg[i], lg[j])) * pops[i].b;
    const y = lg[j], d = y.def || 0;
    const croit = Math.max(-0.5, y.r * (1 - D.cout * d) * R.croissance.algue * g * (1 - comp / Math.max(k[j], 1e-3)));
    const meurt = R.mort.algue * (0.3 + 0.7 * Math.min(1, g)) + R.broutage.algue * (o.broute || 0) * (1 - D.evitement * d);
    return Math.max(0, p.b * (1 + croit - meurt));
  });
  pops.forEach((p, j) => { p.b = nb[j]; });
  flore.zones[l.i] = pops.filter(p => p.b >= R.seuil);
}

// la place des herbes, des buissons et des arbres d'une zone
function parPort(flore, pops) {
  const r = { herbe: 0, buisson: 0, arbre: 0 };
  for (const p of pops) { const port = lignee(flore, p.l).port; if (port in r) r[port] += p.b; }
  for (const k in r) r[k] = Math.round(r[k] * 1000) / 1000;
  return r;
}
// (H3) LES FEUX SUIVIS : après un feu, la place de chaque port, 6, 24, 60 et 120 mois plus tard (de quoi lire la succession dans un
// monde entier, et pas seulement dans une zone faite à la main : etalons.js)
const SUIVI = [6, 24, 60, 120];
function suivre(flore, i, cycle) {
  if (!flore.suivis) return;
  for (const s of flore.suivis) if (s.zone === i) for (const d of SUIVI) if (cycle - s.cycle === d) s['apres' + d] = parPort(flore, flore.zones[i]);
}

// L'ÉVOLUTION D'UN CYCLE (H2) : des séparations et des colonisations, tirées au hasard du cycle. axesDe(i) : les axes de la zone i et
// la place de chaque port ; voisins(i) : ses voisines de terre ; R : le hasard du cycle
function evoluer(flore, axesDe, voisins, R, cycle, nom) {
  const S = REGLES.separation, Co = REGLES.colonisation, ev = [];
  const vivantes = new Set(); for (const pops of flore.zones) for (const p of pops) vivantes.add(p.l);
  const eauV = new Set([...vivantes].filter(l => lignee(flore, l).port === 'algue'));
  const place = mere => REGLES.plafond !== 'milieu' ? vivantes.size < REGLES.monde
    : mere.port === 'algue' ? eauV.size < REGLES.monde_eau : vivantes.size - eauV.size < REGLES.monde;
  let separations = 0;
  for (let i = 0; i < flore.zones.length; i++) {
    const pops = flore.zones[i];
    for (const p of pops.slice()) {
      const mere = lignee(flore, p.l);
      // une lignée fille
      if (separations < REGLES.evenements && place(mere) && R() < S.chance) {
        const { ax, K } = axesDe(i), fille = filleDe(flore, mere, ax, R, cycle, nom);
        flore.lignees.push(fille); flore.prochain++;
        const part = p.b * S.part; p.b -= part;
        pops.push({ l: fille.id, b: part }); vivantes.add(fille.id); if (fille.port === 'algue') eauV.add(fille.id); separations++;
        ev.push({ cycle, type: 'plante', quoi: 'separation', lignee: fille.id, nom: fille.nom, forme: fille.forme, port: fille.port, mere: mere.id, nomMere: mere.nom, zone: i });
        void K;
      }
      // une zone voisine
      if (R() < Co.chance) {
        const vs = voisins(i); if (!vs.length) continue;
        const w = vs[Math.floor(R() * vs.length)], cible = flore.zones[w];
        if (cible.some(q => q.l === p.l)) continue;
        const { ax, K } = axesDe(w), conv = convenance(mere, ax);
        if (conv < Co.seuil || !(K[mere.port] > 0.05)) continue;
        const memePort = cible.filter(q => lignee(flore, q.l).port === mere.port).length;
        if (memePort >= REGLES.par_port || cible.length >= REGLES.par_zone) continue;
        cible.push({ l: p.l, b: Co.depart * K[mere.port] * conv });
      }
    }
  }
  for (const pops of flore.zones) pops.sort((a, b) => a.l - b.l);
  // les lignées éteintes : plus aucune population
  const encore = new Set(); for (const pops of flore.zones) for (const p of pops) encore.add(p.l);
  for (const lg of flore.lignees) if (!lg.eteinte && !encore.has(lg.id)) { lg.eteinte = cycle; ev.push({ cycle, type: 'plante', quoi: 'extinction', lignee: lg.id, nom: lg.nom, forme: lg.forme }); }
  return ev;
}
// une fille : une autre forme du port qui se plaît là (une fois sur deux), ou sa mère, un peu changée et rapprochée de la zone
function filleDe(flore, mere, ax, R, cycle, nom) {
  const S = REGLES.separation, u = (a, b) => a + (b - a) * R();
  let base = mere, forme = mere.forme;
  if (R() < S.forme) {
    const autres = Object.entries(FORMES).filter(([k, f]) => f.port === mere.port && k !== mere.forme && convenance({ niche: f.niche }, ax) > 0.3);
    if (autres.length) { const [k, f] = autres[Math.floor(R() * autres.length)]; forme = k; base = ligneeDe(0, k, '', f, cycle); }
  }
  const id = flore.prochain, f = FORMES[forme];
  const fille = { ...JSON.parse(JSON.stringify(base)), id, nom: nom(id) + ', ' + f.nom, forme, parent: mere.id, ne: cycle, eteinte: null };
  fille.h = base.h * u(S.hauteur[0], S.hauteur[1]); fille.r = Math.min(1, base.r * u(S.croissance[0], S.croissance[1]));
  fille.def = borner((mere.def || 0) + S.defense * (R() + R() + R() - 1.5));
  // la niche se rapproche de la zone où elle naît
  for (const fen of fille.niche) for (const a of ['T', 'H']) if (fen[a]) {
    const c = (fen[a][0] + fen[a][1]) / 2, w = (fen[a][1] - fen[a][0]) / 2 * u(0.9, 1.1), c2 = c + S.adaptation * (ax[a] - c) + 0.03 * (R() + R() - 1);
    fen[a] = [Math.max(-0.1, c2 - w), Math.min(1.1, c2 + w)];
  }
  // un caractère de plus
  if (R() < S.caractere) {
    const possibles = Object.entries(CARACTERES).filter(([c, x]) => !fille.car.includes(c) && (!x.ports || x.ports.includes(fille.port)) &&
      !INCOMPATIBLES.some(([a, b]) => (c === a && fille.car.includes(b)) || (c === b && fille.car.includes(a))));
    if (possibles.length) {
      const [c, x] = possibles[Math.floor(R() * possibles.length)];
      fille.car.push(c); fille.car.sort();
      if (x.h) fille.h *= x.h; if (x.r) fille.r = Math.min(1, fille.r * x.r);
      for (const [m, [fois, min]] of Object.entries(x.rend || {})) fille.rend[m] = fois === 0 ? 0 : Math.max((fille.rend[m] || 0) * fois, min);
      if (x.sec) for (const fen of fille.niche) if (fen.H) fen.H = [fen.H[0] - x.sec, fen.H[1]];
    }
  }
  fille.h = Math.round(fille.h * 1000) / 1000; fille.r = Math.round(fille.r * 1000) / 1000; fille.def = Math.round(fille.def * 1000) / 1000;
  return fille;
}

// la défense des feuilles d'une zone, pour le moteur (populations.js, ses six classes) : la défense de ses lignées, pesée par les
// feuilles qu'elles donnent
function defenses(flore, pops, classes) {
  const p = new Float64Array(classes); let t = 0;
  for (const q of pops) { const lg = lignee(flore, q.l), w = REGLES.poids[lg.port] * q.b * (lg.rend.feuilles || 0); p[Math.round((lg.def || 0) * (classes - 1))] += w; t += w; }
  if (!(t > 0)) { p[0] = 1; return p; }
  for (let k = 0; k < classes; k++) p[k] /= t;
  return p;
}

// CE QUE DONNE UNE ZONE : la part de sa production qui fait chaque mets (comme ecologie.js, allouer : l'allocation de référence du
// moteur, × ce que ses plantes donnent, pesées par leur place et leur port), et la part de feuillage persistant. Rien ne pousse : null
function donne(flore, pops) {
  const acc = { feuilles: 0, graines: 0, fruits: 0, nectar: 0 };
  let tot = 0, pers = 0;
  for (const p of pops) {
    const lg = lignee(flore, p.l), w = REGLES.poids[lg.port] * p.b;
    tot += w; pers += w * (1 - lg.caduc);
    for (const m of VEGETAUX) acc[m] += w * (lg.rend[m] || 0);
  }
  if (!(tot > 0)) return null;
  for (const m of VEGETAUX) acc[m] /= tot;
  return { parts: acc, persistant: pers / tot };
}

// ce qu'il y a dans une zone, pour les rapports : ses lignées, leur port, leur place
function decrire(flore, pops) {
  return pops.map(p => { const lg = lignee(flore, p.l); return { id: lg.id, nom: lg.nom, forme: lg.forme, port: lg.port, hauteur_m: lg.h, place: Math.round(p.b * 1000) / 1000 }; })
    .sort((a, b) => b.place - a.place);
}
// les lignées vivantes (qui ont une population quelque part)
function vivantes(flore) {
  const v = new Set(); for (const pops of flore.zones) for (const p of pops) v.add(p.l);
  return flore.lignees.filter(lg => v.has(lg.id));
}

const API = { REGLES, PORTS, FONDATRICES, FONDATRICES_EAU, FORMES, axesEau, placesEau, pasEau, CARACTERES, SUIVI, axes, convenance, places, ressemblance, creer, pasZone, suivre, parPort, evoluer, defenses, donne, canopee, decrire, vivantes, lignee };
if (N) module.exports = API; else racine.V2Flore = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
