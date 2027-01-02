// Orvane V2, prototype — L'ÉCOLOGIE DU MONDE V2 (ecologie.js)
// Le monde V2 vit sur le MOTEUR DES POPULATIONS COMMUN (populations.js), celui qui fait vivre l'Europe de la v1 et que son étalon
// juge. Ce fichier le branche sur le monde V2 :
//  - chaque zone de la carte est un lieu du moteur : son habitat donne sa végétation (les plantes de la v1 : la prairie pour la
//    plaine, la montagne pour la falaise et la grotte), sa production vient de son année moyenne (le modèle de Miami ; presque rien
//    dans une grotte, sans lumière), et son climat de la semaine est celui que calcule la physique, ce mois-ci ;
//  - chaque VARIANTE de chaque lignée est une espèce du moteur : son corps (biologie.js) donne sa masse, son métabolisme (la loi de
//    Nagy, × ce que coûtent son métabolisme et ses organes), le coût du froid (son isolation), sa digestion, sa portée (sa
//    fécondité), et, d'après sa masse, sa longévité et sa maturité ; une guilde d'insectes (les insectes de l'arène, 3 g) vit des
//    plantes et nourrit les mangeurs d'insectes ;
//  - ce que la COGNITION a mesuré dans l'arène fait sa CAPACITÉ DE PRISE : ses taux de prise (par seconde, à l'abondance de
//    référence), ce que vaut chaque prise, deux minutes et demie de quête effective par jour, et l'abondance du lieu rapportée à sa moyenne (une
//    réponse qui sature) ; son RISQUE mesuré fait sa vulnérabilité de proie ; sa diète suit ce qu'elle sait prendre et digérer ;
//  - le moteur fait le reste : les adultes, les jeunes et la graisse, la saison favorable et les naissances, la faim, les
//    chasseurs, la torpeur, la place et les territoires, les déplacements vers ce qui nourrit mieux ;
//  - en retour, la vie rend à la carte son couvert d'arbres (qui suit lentement la pluie et l'été, et que le broutage retient), ses
//    galeries, sa chaleur ;
//  - les jeux peuvent prélever (des chasses de joueurs) : le TAMPON plafonne ce qu'ils prennent.
// La sélection n'est écrite nulle part : une variante qui prend plus ou meurt moins croît plus vite que ses sœurs.
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('./commun.js') : racine.V2Commun, B = N ? require('./biologie.js') : racine.V2Biologie;
const A = N ? require('./arene.js') : racine.V2Arene, P = N ? require('./physique.js') : racine.V2Physique;
const PO = N ? require('./populations.js') : racine.V2Populations;
const FL = N ? require('./flore.js') : racine.V2Flore;
const { borner } = C;

const REGLES = {
  quete: 100,            // les secondes de quête d'un cycle : ce qui passe des taux de l'arène aux prises d'un cycle
  P_ref: 120, T_ref: 25, I_ref: 6, U_ref: 5000,   // l'abondance de référence (celle de l'arène) : t de fibres, t de pousses, t d'insectes, kg de proies
  fibres: 0.7,           // ce que vaut un kilo de fibres, digéré, contre un kilo de pousses
  bouchee: 0.03,         // kg de plante par prise, × m^0,75 : on mange une plante à sa mesure
  insecte: 0.003,        // kg par insecte
  part_max: 0.4,         // la part des plantes ou des insectes d'une zone qui peut être mangée en un cycle
  proie_max: 0.5,        // la part d'une population de proies que les chasseurs peuvent prendre en un cycle
  besoin: 0.35,          // kg de nourriture digérée par cycle, × m^0,75
  naissance: 0.5,        // naissances au plus, par bête et par cycle, × m^-0,25
  mort: 0.06,            // mortalité de base, × m^-0,25
  faim: 0.5,             // la mortalité de la faim, × le manque
  migration: 0.05,       // la part qui part chez les voisines (× la vitesse)
  tampon: 0.02,          // ce que les jeux peuvent prendre d'une population en un cycle, au plus
  seuil: 0.5,            // sous ce nombre de bêtes, une population disparaît
  quete_jour: 150,       // les secondes de quête effective par jour, aux taux de l'arène : calées pour que les ancêtres vivent, mais que la quête limite
                         // dans les mois maigres (prendre mieux dans l'arène compte : à 45 s, les chasseurs s'éteignaient ; à 1 200 s, l'arène ne pesait
                         // presque plus ; la V2 d'avant comptait 100 secondes par mois)
  quete_mets: 'partagee', // la quête d'une semaine est un temps que les mets végétaux (feuilles, graines, fruits) se partagent : l'arène ne mesure
                          // qu'un taux pour les plantes ('par_mets' : chaque mets végétal a toute la quête, comme jusqu'au lot D ; une ablation)
  grotte: 0.05,          // la part de la production qui reste dans une grotte (sans lumière)
  jeunes: true,          // les jeunes mangent selon ce que leur corps de jeune prend dans l'arène (false : comme les adultes ; une ablation)
  succession: 40,        // les années qu'il faut à une prairie laissée à elle-même pour devenir une forêt (de 30 à 60 ans en Europe tempérée)
  maladies: true,        // chaque lignée a sa maladie, que ses variantes partagent (le moteur commun ; false : sans maladies, une ablation)
  plantes: 'evoluent',   // les défenses des plantes évoluent sous le broutage ('fixes' : sans défenses, comme avant ; une ablation)
  matiere: true,         // le sol et ses nutriments limitent la pousse ; les bêtes les rendent (false : la pousse du climat seul ; une ablation)
  barrieres: true,       // le lot G : une haute chaîne ne se passe qu'à ses cols, un grand fleuve coûte à traverser (false : seule la mer
                         //   arrête les bêtes ; une ablation)
  feu: true,             // le lot H (H3) : les zones brûlent (physique/carte.js, risqueFeu ; false : jamais, une ablation)
  sinistres: true,       // le lot H (H3) : l'eau qui couvre une zone noie ses herbes et ses buissons (false : rien, une ablation)
  fondateurs_eau: true,  // le lot M (M5) : trois ancêtres nés pour l'eau (false : seuls ceux de la terre ; une ablation)
  plantes_eau: true,     // le lot M (M4) : les plantes d'eau sont des lignées, comme celles des terres (false : des algues écrites
                         //   d'avance ; une ablation)
  eaux: true,            // le lot M (M2) : les eaux sont des lieux du moteur des populations, une eau douce par zone de terre et chaque
                         //   zone de mer (false : seules les terres, comme avant ; une ablation)
  insectes: 'population', // (le lot I, I4) 'guilde' : la guilde des insectes ne disparaît pas sans retour. Son refuge (une proie rare se
                         //   trouve mal) se mesure sur sa biomasse de départ, et chaque zone en reçoit de la région, chaque mois, une part
                         //   de cette biomasse (insectes_immigration). 'population' : son refuge suit sa biomasse des dernières années, qui
                         //   baisse avec elle, et rien ne la ramène (jusqu'au lot M ; I0 : au lot D, elle s'éteint dans les trois graines)
  insectes_immigration: 0.001,
  diete: 'arene',        // (le lot I, I4) 'mangee' : la part de chaque catégorie de mets (les plantes, les insectes, la chair) se lit sur
                         //   ce que la variante a vraiment mangé dans le monde (sa moyenne des derniers mois), et non plus seulement sur ce
                         //   qu'elle sait prendre dans l'arène ; chaque catégorie de sa diète de l'arène y garde au moins le dixième de sa
                         //   part, pour qu'elle la cherche encore. 'arene' : sur l'arène seule (jusqu'au lot M ; I4 : un brouteur qui
                         //   attrape de petites bêtes dans l'arène y devient à moitié chasseur, sa saison et sa limite avec)
  proies_renouvellement: false,   // (le lot N, N1) une proie ne peut donner aux chasseurs, chaque semaine, plus que ce qu'elle renouvelle
                         //   (ses naissances d'une semaine, en moyenne sur l'année, moins ce que l'âge lui enlève), ni plus de trois fois ce que
                         //   l'âge lui enlève. Pour les vertébrés, la seconde borne est la plus basse ; pour la guilde des insectes (une proie de
                         //   3 g qui vit 180 jours et a 4 petits par an), la première : sans elle, on lui prenait 12 % de sa biomasse par semaine
                         //   (N0). false : la seconde seule (jusqu'au lot J)
  repli: 'plantes',      // (le lot N, N1) ce qui manque après la diète : 'plantes', reporté sur les mets de la diète dans l'ordre fixe (les
                         //   plantes, la charogne, les insectes, la chair ; jusqu'au lot J) ; 'digestion' : une bête qui digère mieux la chair
                         //   que les plantes le reporte d'abord sur la chair et les insectes, les autres d'abord sur les plantes
  diete_lieu: false,     // (le lot N, N1) dans chaque lieu, la bête mange selon ce qu'elle sait prendre dans l'arène de son habitat (sa
                         //   diète du lieu), et non selon la moyenne de ses habitats : une bête de la prairie qui attrape des proies au
                         //   marais n'en demande pas en prairie, où elle n'en prend aucune. false : la même diète partout (jusqu'au lot J)
  territoires: 'diete',  // (le lot I, I4) 'chair' : la limite des territoires d'une bête qui chasse ne pèse que sur la part de chair de ce
                         //   qu'elle a mangé (un omnivore qui vit de plantes n'en a pas). 'diete' : sur toutes ses naissances, dès que sa
                         //   diète de l'arène a plus de 30 % de chair (jusqu'au lot M ; I0 : sans proies, elle ne naît plus, même en vivant
                         //   de plantes)
  flore: 'lignees',      // le lot H : des lignées de plantes se partagent chaque zone (flore.js) et font ce qu'elle donne et son couvert
                         //   d'arbres ('production' : la végétation de chaque habitat écrite d'avance, et un couvert qui suit le climat,
                         //   comme au lot G ; une ablation)
  // ce qui entre dans un sol (kg d'azote par km² et par an) : l'air et les plantes qui fixent l'azote, partout ; la roche que la pluie
  // altère (pour une zone toute de roche, sous 800 mm de pluie par an) ; la part de l'azote d'un sol que l'eau qui part emporte, quand
  // toute l'eau part (le reste est retenu par le sol et la vie qu'il porte). Des ordres de grandeur, choisis.
  sol: { air: 500, roche: 1000, lessivage: 0.2, reference: 120 }
};

// ce que peut porter une zone, d'après son année moyenne : l'eau du sol et de surface, la chaleur, la roche, les cavités
function aptitude(z) {
  if (z.eau) return 0;
  const a = z.annuel, eau = borner(0.25 + 2.2 * a.humidite + a.surface / 100), chaud = Math.exp(-(((a.T - 14) / 9) ** 2));
  return eau * chaud * (1 - 0.6 * z.roche) * (1 - 0.9 * borner(z.cavites * 1.5));
}
function capacites(z) {
  const a = aptitude(z), KP = 250 * a + 2;
  return { KP, KT: 50 * a + 1, KI: 0.05 * KP + 3 * borner(z.annuel.surface / 100) + 3 * borner(z.cavites * 2) };   // l'eau et les grottes nourrissent aussi des insectes
}
// ce que le mois permet de pousser : la chaleur (rien sous 2 °C), l'eau du sol, le soleil, et pas sous la neige
function pousse(M, z) {
  const T = z.T, eau = borner(z.eauSol / (0.5 * P.capaciteEau(M.L, z)));
  const chaud = T < 2 ? 0 : T < 18 ? (T - 2) / 16 : T < 30 ? 1 : Math.max(0, 1 - (T - 30) / 10);
  return z.neige > 20 ? 0 : chaud * eau * borner(z.insolation / 350, 0, 1.3);
}
// les insectes, qui ne font pas leur chaleur, vivent au rythme de l'air
const activiteInsectes = T => borner((T - 4) / 16, 0, 1.2);
const sature = r => 1.5 * r / (1 + 0.5 * r);           // une réponse qui sature (1 à l'abondance de référence)
const sature3 = r => 1.5 * r * r / (0.5 + r * r);      // la même, de type III : une proie rare se trouve mal
// la part de fibres qu'un corps sait tirer des plantes : rien sous 300 g, presque tout au-delà de 30 kg
const fibre = m => borner((Math.log10(m) + 0.5) / 2);

// LES RESSOURCES : le moteur commun fait pousser les plantes semaine par semaine (dynamique) ; ceci ne sert plus qu'à l'ancien calcul
function croitreRessourcesAncien(M) {
  for (const z of M.carte.zones) {
    const { KP, KT, KI } = capacites(z), i = z.id, g = pousse(M, z), gi = activiteInsectes(z.T);
    M.plantes[i] = Math.max(0.5, M.plantes[i] + 0.45 * g * M.plantes[i] * (1 - M.plantes[i] / KP) + 0.5 * g);
    M.pousses[i] = Math.max(0.1, M.pousses[i] + 0.9 * g * M.pousses[i] * (1 - M.pousses[i] / KT) + 0.1 * g);
    M.insectes[i] = Math.max(0.05 * KI + 0.05, M.insectes[i] + 0.8 * gi * M.insectes[i] * (1 - M.insectes[i] / KI) - (z.T < 0 ? 0.15 * M.insectes[i] : 0));
  }
}

// l'évaluation qui vaut pour une variante dans un habitat : la sienne, sinon celle d'un autre habitat, rabattue
function evaluationPour(v, h) {
  if (v.evals[h]) return v.evals[h];
  const autres = Object.values(v.evals);
  if (!autres.length) return null;
  const e = autres[0];
  return { provisoire: true, taux: { plante: e.taux.plante * 0.5, insecte: e.taux.insecte * 0.5, proie: e.taux.proie * 0.5 }, risque: Math.max(0.2, e.risque * 1.5),
    effort: e.effort, choc: e.choc, comportement: e.comportement };
}

// le taux de prise d'une évaluation dans une zone : le jour et la nuit, pesés par la durée du jour
const taux = (e, k, jour) => e.taux.jour ? jour * e.taux.jour[k] + (1 - jour) * e.taux.nuit[k] : e.taux[k];

// LA VÉGÉTATION de chaque habitat : ce que ses plantes donnent en feuilles, graines, fruits et nectar (des parts), et la part
// persistante. Ce sont les plantes de la v1 (europe/europe.json, « vegetation ») pour les habitats qu'elle a : la prairie (et la
// plaine), la forêt, la taïga, la montagne (et la falaise, la grotte), le maquis, la toundra, la steppe, les sommets (et le glacier),
// la côte, le marais. Pour les autres (le lot G), des valeurs de conception, d'après ce qu'on sait de ces milieux : la jungle donne
// des fruits et du nectar et ne perd pas ses feuilles, la savane de l'herbe, le désert peu et surtout des graines, la lande des
// baies et du nectar (la bruyère), la mangrove des feuilles persistantes. La flore (le lot H) les remplacera par des plantes.
const PRAIRIE = { feuilles: 3.905, graines: 1.875, fruits: 0.675, nectar: 1.406, persistant: 0.144, plantes: 4.16 };
const MONTAGNE = { feuilles: 4.84, graines: 1.414, fruits: 0.5, nectar: 1.164, persistant: 0.363, plantes: 5.65 };
const SOMMETS = { feuilles: 1.525, graines: 0.06, fruits: 0, nectar: 0.21, persistant: 0.121, plantes: 1.65 };
const MARAIS = { feuilles: 3.92, graines: 0.733, fruits: 0, nectar: 0.77, persistant: 0.234, plantes: 4.27 };
const VEGETATION = { plaine: PRAIRIE, prairie: PRAIRIE, foret: { feuilles: 4.98, graines: 2.122, fruits: 1.055, nectar: 0.919, persistant: 0.36, plantes: 5.69 },
  falaise: MONTAGNE, grotte: MONTAGNE, montagne: MONTAGNE, marais: MARAIS,
  taiga: { feuilles: 2.93, graines: 0.611, fruits: 0.5, nectar: 0.68, persistant: 0.599, plantes: 3.59 },
  maquis: { feuilles: 2.175, graines: 0.91, fruits: 0.79, nectar: 1.075, persistant: 0.809, plantes: 2.78 },
  toundra: { feuilles: 1.93, graines: 0.08, fruits: 0.06, nectar: 0.21, persistant: 0.348, plantes: 2.3 },
  steppe: { feuilles: 1.455, graines: 1.165, fruits: 0, nectar: 0.346, persistant: 0, plantes: 1.63 },
  sommets: SOMMETS, glacier: SOMMETS,
  cote: { feuilles: 3.4, graines: 0.35, fruits: 0.175, nectar: 0, persistant: 0.127, plantes: 3.55 },
  // (des valeurs de conception)
  jungle: { feuilles: 4.5, graines: 1.2, fruits: 2.0, nectar: 1.3, persistant: 0.85, plantes: 6.0 },
  savane: { feuilles: 3.6, graines: 1.6, fruits: 0.4, nectar: 0.6, persistant: 0.15, plantes: 3.9 },
  desert: { feuilles: 0.9, graines: 0.8, fruits: 0.15, nectar: 0.3, persistant: 0.5, plantes: 1.2 },
  'desert-froid': { feuilles: 1.0, graines: 0.7, fruits: 0.05, nectar: 0.15, persistant: 0.4, plantes: 1.3 },
  lande: { feuilles: 2.4, graines: 0.4, fruits: 0.6, nectar: 1.0, persistant: 0.7, plantes: 2.9 },
  mangrove: { feuilles: 3.6, graines: 0.5, fruits: 0.4, nectar: 0.5, persistant: 0.9, plantes: 4.0 } };
const HABITATS = P.HABITATS;
// (le lot M, M2) LES EAUX. Chaque zone de terre porte une eau douce, que sa physique fait lac, rivière, torrent ou delta ; chaque zone
// de mer est un lieu. Une eau douce est dans la cellule de sa zone (une bête passe de l'une à l'autre sans voyager, si son corps le
// lui permet) ; elle touche les eaux douces des zones voisines (le passage est libre là où l'eau coule de l'une à l'autre, presque
// fermé d'un bassin à l'autre) et la mer de ses côtes (l'estuaire : l'eau salée en arrête la plupart). Leur production est celle du
// plancton et des algues : la lumière, la chaleur, et pas sous la glace.
const EAUX = new Set(P.HABITATS_EAU || []), TOUS = [...HABITATS, ...(P.HABITATS_EAU || [])];
const VEG_EAU = { feuilles: 3, graines: 0, fruits: 0, nectar: 0, persistant: 1, plantes: 3 };   // des algues : des feuilles, toute l'année
for (const h of EAUX) VEGETATION[h] = VEG_EAU;
const lieuxDe = M => M.lieux || M.carte.zones;
function typeDouce(L, z) {
  const a = z.annuel, alt = z.altitude * L.altitude_m;
  if ((a.courant || 0) > 0.25) {
    if (z.pente > 0.25 && a.T < 8) return 'torrent';
    if (z.cotes.length && alt < 200 && a.courant > 0.6) return 'delta';
    return 'riviere';
  }
  return 'lac';
}
// la surface d'une eau douce (km²) : un lac, la part de la zone que l'eau de surface noie ; une rivière, son lit (250 km de long, de
// 50 à 350 m de large selon son courant) ; un delta, trois fois plus
function surfaceDouce(L, z, type) {
  const km2 = L.zone_km ** 2, a = z.annuel;
  if (type === 'lac') return km2 * borner((a.surface || 0) / 3000, 0.002, 0.2);
  const lit = L.zone_km * (0.05 + 0.3 * borner((a.courant || 0) / 1.5));
  return type === 'delta' ? 3 * lit : lit;
}
// la production d'une eau (g de matière sèche par m² et par an, avant la part du plancton du moteur) : la chaleur, la lumière, et la
// glace qui l'éteint ; le plateau et le delta, que les rivières nourrissent, plus que le large
const PRODUCTION_EAU = { lac: 600, riviere: 350, torrent: 120, delta: 1000, plateau: 700, recif: 900, large: 250, 'mer-froide': 500, banquise: 300 };
const nppEau = (z, type) => PRODUCTION_EAU[type] * borner(((z.annuel.T ?? z.T) + 2) / 22) * (1 - 0.9 * (z.glace || 0));
function creerEaux(M) {
  const Z = M.carte.zones, nz = Z.length, mers = M.carte.mers || [], L = M.L;
  const douces = Z.map((z, k) => ({ id: nz + k, eau: 'douce', hote: z.id, x: z.x, y: z.y, latitude: z.latitude, altitude: z.altitude, couvert: 0, roche: 0, cavites: 0 }));
  const marines = mers.map((m, k) => ({ id: 2 * nz + k, eau: 'mer', mer: m.id, x: m.x, y: m.y, latitude: m.latitude, altitude: 0, couvert: 0, roche: 0, cavites: 0 }));
  M.lieux = [...Z, ...douces, ...marines];
  const mer = k => 2 * nz + k, douce = i => nz + i;
  // les voisins de chaque lieu (des indices de M.lieux) ; ceux des terres gardent leurs voisines de terre, puis leur eau, puis leur mer
  M.voisinsLieux = M.lieux.map(x => {
    if (!x.eau) return [...x.voisins.filter(v => v >= 0), douce(x.id), ...(x.mers || []).filter(k => k >= 0).map(mer)];
    if (x.eau === 'douce') { const z = Z[x.hote]; return [z.id, ...z.voisins.filter(v => v >= 0).map(douce), ...(z.mers || []).filter(k => k >= 0).map(mer)]; }
    const m = mers[x.mer]; return [...m.voisins.filter(v => v >= 0).map(mer), ...m.terres.filter(t => t >= 0), ...m.terres.filter(t => t >= 0).map(douce)];
  });
  synchroniserEaux(M);
}
// l'état des eaux, d'après la physique du mois
function synchroniserEaux(M) {
  if (!M.lieux) return;
  const Z = M.carte.zones, L = M.L;
  for (const x of M.lieux) {
    if (!x.eau) continue;
    if (x.eau === 'douce') {
      const z = Z[x.hote], type = typeDouce(L, z);
      x.habitat = type; x.T = z.T; x.pluie = z.pluie; x.insolation = z.insolation; x.lumiere = z.lumiere; x.neige = 0; x.glace = z.T < -2 ? 0.8 : 0;
      x.annuel = { T: z.annuel.T, pluie: z.annuel.pluie, surface: z.annuel.surface, courant: z.annuel.courant, humidite: 1, neige: 0, vent: z.annuel.vent, lumiere: z.annuel.lumiere };
      x.surface_km2 = surfaceDouce(L, z, type);
    } else {
      const m = M.carte.mers[x.mer];
      x.habitat = m.habitat; x.T = m.T; x.pluie = 0; x.glace = P.couvertGlace(L, m); x.neige = 0;
      x.annuel = { T: m.annuel.T, pluie: 0, surface: 0, courant: 0.2, humidite: 1, neige: 0, vent: [0, 0], lumiere: 1 };
      x.surface_km2 = L.zone_km ** 2;
    }
  }
}
// le passage d'un lieu à un autre : entre terres, les barrières du lot G ; entre eaux douces, libre là où l'eau coule de l'une à
// l'autre, presque fermé d'un bassin à l'autre ; entre une eau douce et la mer, l'eau salée en arrête la plupart
function passageLieu(M, a, b) {
  if (!a.eau && !b.eau) return passage(M.L, a, b);
  if (a.eau === 'douce' && b.eau === 'douce') {
    // (une rivière suit la plus forte pente : la sortie principale de chaque zone dessine les bassins)
    const Z = M.carte.zones, za = Z[a.hote], zb = Z[b.hote], sortie = z => (z.aval || []).reduce((m, x) => !m || x[1] > m[1] ? x : m, null);
    const coule = (z, w) => { const s = sortie(z); return !!s && s[0] === w.id; };
    return coule(za, zb) || coule(zb, za) ? 1 : 0.03;
  }
  if ((a.eau === 'douce' && b.eau === 'mer') || (a.eau === 'mer' && b.eau === 'douce')) return 0.2;
  return 1;
}
// la guilde des insectes de l'arène
const INSECTES = { id: 'insectes', nom: 'les insectes', classe: 'guilde', regime: 'herbivore', masse_kg: 0.003, longevite_j: 180, maturite_j: 60, natalite: 4,
  diete: { feuilles: 0.6, nectar: 0.2, detritus: 0.2 }, habitats: HABITATS };
const nppZone = z => PO.miami(z.annuel.T, z.annuel.pluie * 12) * (z.habitat === 'grotte' ? REGLES.grotte : 1);
function allouer(l) {
  const v = VEGETATION[l.type] || PRAIRIE;
  l.alloc = Object.fromEntries(PO.VEGETAUX.map(k => [k, PO.K.allocation[k] * (v[k] / v.plantes)]));
  l.persistant = v.persistant;
}
// (le lot H) ce que donnent les plantes de la zone ; sans plantes, la végétation de son habitat
function allouerFlore(l, flore) {
  const d = FL.donne(flore, flore.zones[l.i]);
  if (!d) return allouer(l);
  l.alloc = Object.fromEntries(PO.VEGETAUX.map(k => [k, PO.K.allocation[k] * d.parts[k]]));
  l.persistant = d.persistant;
  // la défense des feuilles de la zone : celle de ses lignées (H2), que le moteur lit comme au lot D
  if (l.def) { const p = FL.defenses(flore, flore.zones[l.i], PO.K.plantes.classes); for (let k = 0; k < p.length; k++) l.def.p[k] = p[k]; PO.defense(l); }
}

// le climat que le moteur commun reçoit : celui de la physique, ce mois-ci (refait quand on reprend un monde : reprise.js)
function forcer(M, W) {
  const Z = lieuxDe(M);
  W.forcage = (l, j) => { const z = Z[l.i]; return { T: z.T, P: z.pluie }; };
  return W;
}

// LES BARRIÈRES (le lot G) : la part des bêtes qui passent d'une zone à sa voisine, au plus 1. Une haute chaîne ne se passe qu'à
// ses cols : au-dessus de 1 200 m, le passage se perd (de moitié tous les 485 m : à 2 400 m, il en passe 18 % ; à 3 000 m, 8 %). Un
// grand fleuve coûte à traverser : jusqu'à la moitié des bêtes s'arrêtent devant un courant de 1,5 m/s. La mer, elle, n'a pas de
// passage : une zone n'a pas de voisine de l'autre côté de la mer.
function passage(L, a, b) {
  const crete = Math.max(a.altitude, b.altitude) * L.altitude_m;
  const mont = crete > 1200 ? Math.exp(-(crete - 1200) / 700) : 1;
  const fleuve = 1 - 0.5 * borner(Math.max((a.annuel || a).courant || 0, (b.annuel || b).courant || 0) / 1.5);
  return mont * fleuve;
}

// le monde du moteur commun, construit une fois (après les trois ans de physique sans vie : M.climat, leurs normales mensuelles)
function mondeDe(M) {
  if (M.pop) return M.pop;
  if (REGLES.eaux && M.carte.mers && !M.lieux) creerEaux(M);
  const Z = lieuxDe(M), km2 = M.L.zone_km ** 2;
  // (le lot M) une mer : ses normales viennent de la mer de sa latitude ; une eau douce, de sa zone
  const normales = z => z.eau === 'mer' ? { t: Array.from({ length: 12 }, (_, m) => P.oceanT(M.L, m, z.latitude)), p: new Array(12).fill(0) } : M.climat[z.eau ? z.hote : z.id];
  const lieux = Z.map(z => ({ id: z.eau ? (z.eau === 'mer' ? 'm' : 'e') + z.id : 'z' + z.id, nom: (z.eau === 'mer' ? 'mer ' : z.eau ? 'eau ' : 'zone ') + z.id, type: z.habitat,
    milieu: z.eau === 'mer' ? 'marin' : z.eau ? 'aquatique' : 'terrestre', cellule: z.eau === 'douce' ? 'z' + z.hote : z.eau === 'mer' ? 'm' + z.id : 'z' + z.id, lat: z.latitude, lon: z.x,
    surface_km2: z.surface_km2 ?? km2, couvert: z.couvert, t: normales(z).t.slice(), p: normales(z).p.slice(),
    voisins: M.voisinsLieux ? M.voisinsLieux[z.id] : z.voisins.filter(v => v >= 0), npp: z.eau ? nppEau(z, z.habitat) : nppZone(z) }));
  const W = PO.creer({ lieux, especes: [], vegetation: VEGETATION }, { graine: M.graine, annees: false, depart: 1, plantes: REGLES.plantes, matiere: REGLES.matiere });
  if (W.matiere) for (const l of W.lieux) l.sol = { N: 0, apport: 0, lessivage: 0, aval: [], facteur: 1 };
  W.distance = M.L.zone_km;
  forcer(M, W);
  const ins = PO.preparerEspece(INSECTES);
  // les insectes au départ : une densité plausible, 500 kg par km² là où le lieu est le plus apte (un ordre de grandeur des prairies
  // d'Europe : la guilde des criquets et sauterelles de la v1 en porte 1 000 kg)
  M.insectesPop = { e: ins, A: Float64Array.from(Z, z => 500 * aptitude(z) * km2 / INSECTES.masse_kg), J: new Float64Array(Z.length), R: new Float64Array(Z.length).fill(0.6) };
  M.insectesPop.b0 = Float64Array.from(M.insectesPop.A, n => n * INSECTES.masse_kg);
  for (const l of W.lieux) { l.moyen = { ...l.stock }; l.compte = { produit: 0, mange: 0 }; l.feuillage = { produit: 0, mange: 0 }; l.arbres = Z[l.i].couvert; }
  // (le lot H) les plantes : les fondatrices, là où elles se plaisent ; le couvert de départ est celui de leurs arbres
  if (REGLES.flore === 'lignees') {
    M.flore = FL.creer(M, W, (l, z) => potentielArbres(l, z, M.L), { eaux: REGLES.plantes_eau });
    M.flore.feux = 0; M.flore.brule = Z.map(() => null); M.flore.compte = {}; M.flore.journal = []; M.flore.suivis = [];
    for (const l of W.lieux) l.arbres = Z[l.i].eau ? 0 : FL.canopee(M.flore, M.flore.zones[l.i]);
  }
  M.pop = W;
  return W;
}

// UNE VARIANTE DEVIENT UNE ESPÈCE DU MOTEUR : son corps, et ce que l'arène a mesuré
// rep : la répartition de la variante entre les habitats quand l'espèce est faite (gardée, v._rep : une espèce reprise est refaite à l'identique)
function especeDe(M, v, W, rep0) {
  const D = v.D, m = D.m, L = M.L, G = v.genome, R = REGLES;
  // ce que l'arène a mesuré, habitat par habitat : les taux de prise, le risque
  const taux = {}, diete = { feuilles: 0, graines: 0, fruits: 0, insectes: 0, viande: 0 };
  const kJplante = R.bouchee * m ** 0.75 * 0.25 * 18000, kJinsecte = R.insecte * 4500, kJproie = 0.3 * m * 7000 * 0.6;
  for (const h of (REGLES.eaux ? TOUS : HABITATS)) {
    const e = v.evals[h] || (EAUX.has(h) ? null : evaluationPour(v, h));   // (une eau qu'elle n'a pas éprouvée ne vaut rien d'autre)
    if (!e) continue;
    const t = k => e.taux.jour ? (e.taux.jour[k] + e.taux.nuit[k]) / 2 : e.taux[k];
    taux[h] = { plante: t('plante') * kJplante, insecte: t('insecte') * kJinsecte, proie: t('proie') * kJproie, risque: e.risque };
  }
  // sa diète : ce qu'elle sait prendre (là où elle vit le plus) et digérer ; les grands corps mangent des fibres, les petits des
  // graines et des fruits (Jarman et Bell)
  // les taux de prise moyens, pesés par sa répartition entre les habitats (où elle vit, ce qu'elle y sait prendre)
  const rep = v._rep = rep0 || repartition(M, v), tr = Object.entries(rep).reduce((t, [h, n]) => t + (taux[h] ? n : 0), 0);
  const h0 = Object.entries(rep).sort((a, b) => b[1] - a[1])[0]?.[0] || Object.keys(taux)[0];
  const t0 = tr > 0 ? ['plante', 'insecte', 'proie', 'risque'].reduce((o, k) => (o[k] = Object.entries(rep).reduce((t, [h, n]) => t + (taux[h] ? taux[h][k] * n : 0), 0) / tr, o), {})
    : taux[h0] || { plante: 1, insecte: 0, proie: 0, risque: 0 };
  const f = fibre(m);
  // (le lot N : une fonction, pour la diète de chaque lieu) les taux t, la part de l'eau eauP ; les mêmes calculs qu'avant, dans le même ordre
  const dieteDe = (t, eauP, diete) => {
  const pl = t.plante * D.digestion.plantes, ins = t.insecte * D.digestion.chair, pr = t.proie * D.digestion.chair, tot = pl + ins + pr || 1;
  diete.feuilles = pl / tot * (0.3 + 0.7 * f); diete.graines = pl / tot * (0.7 - 0.7 * f) / 2; diete.fruits = pl / tot * (0.7 - 0.7 * f) / 2;
  diete.insectes = ins / tot; diete.viande = pr / tot;
  // de l'eau dans sa répartition va aux algues (des feuilles) et au plancton (« filtrat ») ; l'eau n'a ni graines ni fruits
  if (eauP > 0) {
    const pl = diete.feuilles + diete.graines + diete.fruits;
    diete.filtrat = eauP * (diete.insectes + 0.5 * pl);
    diete.feuilles = diete.feuilles * (1 - eauP) + eauP * 0.5 * pl;
    diete.graines *= 1 - eauP; diete.fruits *= 1 - eauP; diete.insectes *= 1 - eauP;
  }
  // (ce qu'elle tire d'un mets, même accessoire, reste borné par sa capacité de prise et par sa digestion : un chasseur qui digère mal
  // les plantes n'en vit qu'en partie)
  for (const k of Object.keys(diete)) if (!(diete[k] > 0)) delete diete[k];
  if (!Object.keys(diete).length) diete.feuilles = 1;
  return { pl, ins, pr };
  };
  // (le lot M) dans l'eau, les plantes sont des algues et du plancton, les petites bêtes le plancton qui nage : la part
  const repT = Object.values(rep).reduce((a, b) => a + b, 0), eauP = repT > 0 ? Object.entries(rep).reduce((t, [h, n]) => t + (EAUX.has(h) ? n : 0), 0) / repT : 0;
  const { pl, ins, pr } = dieteDe(t0, eauP, diete);
  // (le lot I, I4 : REGLES.diete 'mangee') l'arène dit ce qu'elle sait prendre, le monde ce qu'elle trouve : la part de chaque catégorie
  // suit ce qu'elle a mangé (v.mange), et garde au moins le dixième de sa part de l'arène
  const corrigerMangee = diete => {
  if (R.diete === 'mangee' && v.mange) {
    const cat = k => k === 'viande' || k === 'charogne' || k === 'sang' ? 'chair' : k === 'insectes' ? 'insectes' : 'plantes';
    const tr = Object.values(v.mange).reduce((a, b) => a + b, 0);
    if (tr > 0) {
      const ar = {}, mg = {}; for (const [k, x] of Object.entries(diete)) ar[cat(k)] = (ar[cat(k)] || 0) + x;
      for (const [k, x] of Object.entries(v.mange)) mg[cat(k)] = (mg[cat(k)] || 0) + x / tr;
      for (const k of Object.keys(diete)) { const c = cat(k); diete[k] *= Math.max(mg[c] || 0, 0.1 * ar[c]) / ar[c]; }
      const t = Object.values(diete).reduce((a, b) => a + b, 0); for (const k of Object.keys(diete)) diete[k] /= t;
    }
  }
  };
  corrigerMangee(diete);
  // (le lot N, N1 : REGLES.diete_lieu) la diète de chaque lieu : celle que donnent les taux de l'arène de son habitat (là où elle n'a pas été
  // éprouvée, la moyenne), et la même correction de ce qu'elle a mangé ; une catégorie qu'elle ne sait pas prendre là n'y est pas demandée
  const dieteLieu = R.diete_lieu ? (() => { const memo = new Map(); return l => {
    let d = memo.get(l.type); if (d) return d;
    d = { feuilles: 0, graines: 0, fruits: 0, insectes: 0, viande: 0 };
    dieteDe(taux[l.type] || t0, EAUX.has(l.type) ? 1 : 0, d); corrigerMangee(d);
    memo.set(l.type, d); return d; }; })() : null;
  const quete = R.quete_jour * 7, sat = x => 1.5 * x / (0.5 + x);
  const ref = (l, k) => l.moyen[k] > 0 ? l.stock[k] / l.moyen[k] : 1;
  const e = PO.preparerEspece({
    id: 'v' + v.id, nom: 'variante ' + v.id, classe: 'Mammalia', regime: pr > pl ? 'carnivore' : pl > ins ? 'herbivore' : 'omnivore', masse_kg: m,
    longevite_j: 365 * 5.8 * m ** 0.2, maturite_j: 365 * 0.75 * m ** 0.27, portee: 9 * m ** -0.33 * (0.5 + D.fecondite), sociabilite: 0, activite: 'continue',
    locomotion: ['marche'], diete, ...(dieteLieu ? { dieteLieu } : {}), habitats: REGLES.eaux ? habitatsDe(v, D) : HABITATS, pMax: 0.7 * m, pMin: 0.02 * m, niche: 'lignee' + v.lignee,   // une lignée : une même espèce
    fmr: PO.metabolisme('mammifere', m) * D.met * (0.5 + D.entretien + 0.5 * Math.min(1, (taux[h0] ? (v.evals[h0] || {}).effort || 0 : 0))),
    assim: { feuilles: D.digestion.plantes * (0.4 + 0.6 * f), graines: Math.min(0.9, D.digestion.plantes * 1.2), fruits: Math.min(0.9, D.digestion.plantes * 1.1),
      insectes: D.digestion.chair, viande: D.digestion.chair, charogne: D.digestion.chair, filtrat: D.digestion.plantes * 0.8 + D.digestion.chair * 0.2 },
    froid: T => P.coutThermique(L, m, D.isolation, T),
    // sa capacité de prise d'un mets, par bête et par semaine (en énergie brute) : ce que l'arène a mesuré, × l'abondance du lieu
    capacite: (k, l) => {
      const t = taux[l.type] || t0;
      if (k === 'insectes') return t.insecte * quete * sat(M._abondance.insectes[l.i]);
      if (k === 'viande') return t.proie * quete * sat(M._abondance.proies[l.i]);
      return t.plante * quete * sat(ref(l, k));
    },
    vuln: l => { const t = taux[l.type]; return t && t.risque > 0 ? borner(t.risque / 0.02, 0.2, 3) : 1; },
    femelles: 1 - 0.5 * (D.sexe ?? 1),   // une bête sexuée sur deux est un mâle ; une lignée qui se passe de sexe n'a que des femelles
    detox: D.detox || 0,                 // ce qu'elle détoxifie des plantes défendues (le lot D)
    toxine: D.toxine || 0, contraste: D.contraste ?? 1, graisse: D.reserve || 0   // sa toxine, sa couleur, sa réserve (le lot D)
  });
  // LE JEUNE : ce que l'arène a mesuré de son enfance, avec son corps de jeune, fait sa capacité de prise et sa diète (une larve peut
  // ne pas manger ce que mange l'adulte)
  const tauxJ = {};
  for (const h of HABITATS) {
    const ev = v.evals[h]; if (!ev || !ev.jeune) continue;
    const mJa = ev.jeune.masse, tj = k => (ev.jeune.taux.jour[k] + ev.jeune.taux.nuit[k]) / 2;
    tauxJ[h] = { plante: tj('plante') * R.bouchee * mJa ** 0.75 * 0.25 * 18000, insecte: tj('insecte') * kJinsecte, proie: tj('proie') * 0.3 * mJa * 7000 * 0.6, risque: ev.jeune.risque };
  }
  if (R.jeunes && Object.keys(tauxJ).length) {
    const trJ = Object.entries(rep).reduce((t, [h, n]) => t + (tauxJ[h] ? n : 0), 0);
    const t0J = trJ > 0 ? ['plante', 'insecte', 'proie', 'risque'].reduce((o, k) => (o[k] = Object.entries(rep).reduce((t, [h, n]) => t + (tauxJ[h] ? tauxJ[h][k] * n : 0), 0) / trJ, o), {}) : Object.values(tauxJ)[0];
    const fJ = fibre(e.mJ), plJ = t0J.plante * D.digestion.plantes, insJ = t0J.insecte * D.digestion.chair, prJ = t0J.proie * D.digestion.chair, totJ = plJ + insJ + prJ;
    const dieteJ = totJ > 0 ? { feuilles: plJ / totJ * (0.3 + 0.7 * fJ), graines: plJ / totJ * (0.7 - 0.7 * fJ) / 2, fruits: plJ / totJ * (0.7 - 0.7 * fJ) / 2, insectes: insJ / totJ, viande: prJ / totJ } : { ...diete };
    for (const k of Object.keys(dieteJ)) if (!(dieteJ[k] > 0)) delete dieteJ[k];
    if (!Object.keys(dieteJ).length) dieteJ.feuilles = 1;
    PO.stadeJeune(e, { diete: dieteJ,
      // par bête de la masse d'un adulte (le moteur la multiplie par les jeunes et leur part de masse)
      capacite: (k, l) => {
        const t = tauxJ[l.type] || t0J, c = k === 'insectes' ? t.insecte * sat(M._abondance.insectes[l.i]) : k === 'viande' ? t.proie * sat(M._abondance.proies[l.i]) : t.plante * sat(ref(l, k));
        return c * quete / e.kJ;
      },
      vuln: l => { const t = tauxJ[l.type]; return t && t.risque > 0 ? borner(t.risque / 0.02, 0.2, 3) : 1; } });
  }
  e.variante = v;
  return e;
}

// LA DYNAMIQUE D'UN CYCLE (un mois : quatre semaines du moteur commun)
function dynamique(M, pressions = []) {
  const R = REGLES, W = mondeDe(M);
  synchroniserEaux(M);
  const Z = lieuxDe(M), nz = Z.length;
  const vivantes = M.variantes.filter(v => !v.morte);
  const bilan = { prises: { plantes: 0, insectes: 0, proies: 0 }, naissances: 0, morts: 0, predation: 0, tampon: 0 };
  const vivant = Z.map(() => ({ couvert: 0, creuse: 0, chaleur: 0 })), aire = (M.L.zone_km * 1000) ** 2;
  const mois = ((M.carte.cycle - 1) % 12 + 12) % 12;
  // les lieux suivent la carte : l'habitat, la production, les normales (une moyenne glissante de chaque mois)
  let changes = false;
  for (const l of W.lieux) {
    const z = Z[l.i];
    if (l.type !== z.habitat) { l.type = z.habitat; changes = true; }
    if (M.flore && (!z.eau || M.flore.eaux)) allouerFlore(l, M.flore); else allouer(l);
    l.npp = z.eau ? nppEau(z, z.habitat) : nppZone(z); l.lat = z.latitude;
    if (z.eau) { l.surface_km2 = z.surface_km2; l.aire = z.surface_km2 * 1e6; }
    // (le lot G : ce que coûte le passage vers chaque voisine, une chaîne, un fleuve ; sans barrières, rien ; le lot M : les eaux)
    if (R.barrieres) l.passage = l.voisins.map(v => M.lieux ? passageLieu(M, z, Z[v]) : passage(M.L, z, Z[v])); else if (l.passage) delete l.passage;
    l.t[mois] = 0.9 * l.t[mois] + 0.1 * z.T; l.p[mois] = 0.9 * l.p[mois] + 0.1 * z.pluie;
  }
  if (changes || mois === 0) { PO.profils(W); for (const v of vivantes) v._espece = null; }
  // les espèces : la guilde des insectes, puis les variantes vivantes (refaites quand leurs évaluations changent)
  const sig = v => Object.values(v.evals).map(e => e.cycle).join(',') + '|' + Object.keys(repartition(M, v)).join(',') + (R.diete === 'mangee' && v.mange ? '|m' : '');
  // l'abondance des insectes et des proies, rapportée à leur moyenne (pour les capacités de prise)
  M._abondance = M._abondance || { insectes: new Float64Array(nz).fill(1), proies: new Float64Array(nz).fill(1), moyI: null, moyP: null };
  const bI = Z.map(z => (M.insectesPop.A[z.id] + M.insectesPop.J[z.id]) * INSECTES.masse_kg), bP = Z.map(z => vivantes.reduce((s, v) => s + v.N[z.id] * v.D.m, 0));
  const ab = M._abondance; ab.moyI = ab.moyI || bI.slice(); ab.moyP = ab.moyP || bP.slice();
  for (let i = 0; i < nz; i++) { ab.moyI[i] = 0.9 * ab.moyI[i] + 0.1 * bI[i]; ab.moyP[i] = 0.9 * ab.moyP[i] + 0.1 * bP[i]; ab.insectes[i] = ab.moyI[i] > 0 ? bI[i] / ab.moyI[i] : 1; ab.proies[i] = ab.moyP[i] > 0 ? bP[i] / ab.moyP[i] : 1; }
  const especes = [M.insectesPop.e], A2 = [M.insectesPop.A], J2 = [M.insectesPop.J], R2 = [M.insectesPop.R], B0 = [M.insectesPop.b0];
  const I2 = [new Float64Array(nz)], Im2 = [new Float64Array(nz)];   // les malades et les immunisés (les insectes n'en ont pas)
  W.maladies = !!R.maladies;
  W.quete = R.quete_mets;   // la quête partagée entre les mets végétaux ('par_mets' : comme avant le correctif ; une ablation)
  W.territoires = R.territoires;   // (le lot I, I4) la limite des territoires, sur la chair mangée ('chair') ou sur toute la diète ('diete')
  W.renouvellement = !!R.proies_renouvellement;   // (le lot N, N1) une proie ne donne pas plus que ce qu'elle renouvelle
  W.repli = R.repli;   // (le lot N, N1) ce qui manque : reporté d'abord sur ce que la bête digère le mieux ('digestion'), ou sur les plantes
  // une variante nouvelle tient sa maladie de sa lignée : dans chaque zone, la part malade et la part immunisée des autres
  const etatLignee = {};
  for (const v of vivantes) if (v.pop && v.pop.fi) {
    const x = etatLignee[v.lignee] || (etatLignee[v.lignee] = { n: new Float64Array(nz), i: new Float64Array(nz), im: new Float64Array(nz) });
    for (let i = 0; i < nz; i++) { x.n[i] += v.N[i]; x.i[i] += v.N[i] * v.pop.fi[i]; x.im[i] += v.N[i] * v.pop.fr[i]; }
  }
  for (const v of vivantes) {
    const s = sig(v);
    if (!v._espece || v._sig !== s) { v._espece = especeDe(M, v, W); v._sig = s; }
    if (!v.pop) v.pop = { fj: new Float64Array(nz).fill(0.2), R: new Float64Array(nz).fill(0.6), b0: Float64Array.from(v.N, n => n * v.D.m) };
    if (!v.pop.fi) {
      const x = etatLignee[v.lignee];
      v.pop.fi = Float64Array.from(v.N, (n, i) => x && x.n[i] > 0 ? x.i[i] / x.n[i] : 0); v.pop.fr = Float64Array.from(v.N, (n, i) => x && x.n[i] > 0 ? x.im[i] / x.n[i] : 0);
    }
    especes.push(v._espece);
    A2.push(Float64Array.from(v.N, (n, i) => n * (1 - v.pop.fj[i]))); J2.push(Float64Array.from(v.N, (n, i) => n * v.pop.fj[i])); R2.push(v.pop.R);
    I2.push(Float64Array.from(v.N, (n, i) => n * v.pop.fi[i])); Im2.push(Float64Array.from(v.N, (n, i) => n * v.pop.fr[i]));
    B0.push(Float64Array.from(v.pop.b0, (b, i) => b || v.N[i] * v.D.m));
  }
  PO.reindexer(W, especes, { A: A2, J: J2, R: R2, depart: B0, I: I2, Im: Im2 });
  // ce que les jeux demandent, passé au tampon : pour une lignée et une zone, au plus R.tampon par cycle, toutes les pressions et tous
  // les jeux ensemble (le contrat 1.0 ; avant, chaque pression avait son propre plafond, et deux jeux prenaient deux fois le tampon)
  const reunies = new Map();
  for (const p of pressions) { const k = p.lignee + ':' + p.zone, x = reunies.get(k); reunies.set(k, { lignee: p.lignee, zone: p.zone, part: Math.min(1, (x ? x.part : 0) + Math.max(0, +p.part || 0)) }); }
  for (const p of reunies.values()) {
    const voulu = p.part, pris = Math.min(voulu, R.tampon);
    bilan.tampon += voulu - pris;
    vivantes.forEach((v, k) => { if (v.lignee !== p.lignee) return; const s = k + 1, z = p.zone; const n = A2[s][z] + J2[s][z]; A2[s][z] *= 1 - pris; J2[s][z] *= 1 - pris; bilan.morts += n * pris; });
  }
  // le sol : ce qui y entre et ce que l'eau emporte, ce mois-ci, d'après la carte ; au premier cycle, l'équilibre de chaque sol sans bêtes ;
  // la référence de la pousse : le sol moyen des dix premières années, quand le monde est encore presque vide (puis elle ne bouge plus)
  if (W.matiere) {
    const Rs = R.sol, km2 = M.L.zone_km ** 2;
    for (const l of W.lieux) {
      const z = Z[l.i], pluie = (z.annuel && z.annuel.pluie ? z.annuel.pluie * 12 : 600);
      l.sol.apport = (Rs.air + Rs.roche * z.roche * borner(pluie / 800, 0, 2)) * km2 / 52;
      l.sol.lessivage = Rs.lessivage * (z.sortieEau || 0) / ((z.eauSol || 0) + (z.surface || 0) + (z.sortieEau || 0) + 1) / 4.35;
      l.sol.aval = z.aval || [];
      if (!M.solRef) l.sol.N = l.sol.apport / Math.max(l.sol.lessivage, 0.002);
    }
    const ref = M.solRef || (M.solRef = { Ks: 0, gRef: 1, n: 0 });
    if (ref.n < Rs.reference) {
      const Ns = W.lieux.map(l => l.sol.N), moy = Ns.reduce((a, b) => a + b, 0) / Ns.length;
      ref.Ks = ref.n ? 0.9 * ref.Ks + 0.1 * moy : moy;
      ref.gRef = Ns.reduce((a, b) => a + b / (b + ref.Ks), 0) / Ns.length; ref.n++;
    }
    W.solRef = ref;
  }
  // quatre semaines (et le bilan de la matière du moteur : ce qu'il y avait, ce qui est entré et sorti, ce qu'il y a)
  W.jour = 1 + Math.round(mois * 30.44);
  const n0 = W.matiere ? PO.azoteTotal(W) : 0, b0 = { ...W.bilanN };
  W.repas = { recu: 0, demande: 0 };
  for (let k = 0; k < 4; k++) PO.pas(W);
  M.rassasie = W.repas.demande > 0 ? W.repas.recu / W.repas.demande : 1;   // ce que les bêtes ont reçu sur ce qu'elles demandaient (une mesure)
  if (W.matiere) { const n1 = PO.azoteTotal(W), d = (n1 - n0) - ((W.bilanN.entree - b0.entree) - (W.bilanN.sortie - b0.sortie) + (W.bilanN.ecart - b0.ecart)); M.ecartAzote = n1 > 0 ? d / n1 : 0; }
  // le retour : les effectifs, les régimes, les bilans
  const Me = W.mesures, kgVeg = e => e / 18000;
  vivantes.forEach((v, k) => {
    const s = k + 1, e = especes[s], pm = Me.parMets[s];
    for (let i = 0; i < nz; i++) {
      let n = A2[s][i] + J2[s][i];
      if (n < R.seuil) { n = 0; A2[s][i] = 0; J2[s][i] = 0; }
      v.N[i] = n; v.pop.fj[i] = n > 0 ? J2[s][i] / n : 0.2;
      v.pop.fi[i] = n > 0 ? borner(W.I[s][i] / n) : 0; v.pop.fr[i] = n > 0 ? borner(W.Im[s][i] / n, 0, 1 - v.pop.fi[i]) : 0;
      v.pop.b0[i] = 0.95 * (v.pop.b0[i] || n * v.D.m) + 0.05 * n * v.D.m;
    }
    v.regime = { plantes: (pm.feuilles || 0) + (pm.graines || 0) + (pm.fruits || 0) + (pm.nectar || 0), insectes: pm.insectes || 0, proies: (pm.viande || 0) + (pm.charogne || 0) };
    // (le lot I, I4) ce qu'elle a mangé, mets par mets : une moyenne des derniers mois (un mois y pèse un sixième)
    if (R.diete === 'mangee' && Object.keys(pm).length) { const mg = v.mange || {}; for (const k of new Set([...Object.keys(mg), ...Object.keys(pm)])) mg[k] = v.mange ? (5 * (mg[k] || 0) + (pm[k] || 0)) / 6 : (pm[k] || 0); v.mange = mg; }
    v.bilan = { digere: v.regime.plantes + v.regime.insectes + v.regime.proies, nes: Me.naissancesTot[s], morts: Me.morts.age[s] + Me.morts.faim[s] + Me.morts.maladie[s], pris: Me.tuesKg[s] / v.D.m,
      malades: Me.infectes[s] / Math.max(1, Me.semaines), maladie: Me.morts.maladie[s] };
    bilan.prises.plantes += kgVeg(v.regime.plantes); bilan.prises.insectes += (pm.insectes || 0) / 4500; bilan.prises.proies += Me.tuesKg[s];
    bilan.naissances += Me.naissancesTot[s]; bilan.morts += Me.morts.age[s] + Me.morts.faim[s] + Me.morts.maladie[s]; bilan.predation += Me.tues[s];
    bilan.maladie = (bilan.maladie || 0) + Me.morts.maladie[s];
    for (let i = 0; i < nz; i++) if (v.N[i] > 0 && !Z[i].eau) {
      const ev = v.evals[Z[i].habitat];
      if (ev) vivant[i].creuse += v.N[i] * v.D.m ** (2 / 3) * (ev.comportement.enfoui || 0) / (aire / 1e6);   // par km²
      vivant[i].chaleur += v.N[i] * P.puissanceMetabolique(v.D.m, P.coutThermique(M.L, v.D.m, v.D.isolation, Z[i].T)) / aire;
    }
  });
  // les insectes, les stocks, le couvert
  for (let i = 0; i < nz; i++) { if (M.insectesPop.A[i] + M.insectesPop.J[i] < R.seuil) { M.insectesPop.A[i] = 0; M.insectesPop.J[i] = 0; } }
  // (le lot I, I4) les insectes de la région : chaque zone en reçoit, chaque mois, une part de sa biomasse de départ
  if (R.insectes === 'guilde') for (let i = 0; i < nz; i++) M.insectesPop.A[i] += R.insectes_immigration * M.insectesPop.b0[i] / INSECTES.masse_kg;
  for (const l of W.lieux) {
    const i = l.i;
    for (const k of Object.keys(l.stock)) l.moyen[k] = 0.95 * (l.moyen[k] || 0) + 0.05 * l.stock[k];
    // le couvert d'arbres : il tend, en quelques dizaines d'années, vers ce que le climat permet, et le broutage le retient
    const fe = l.feuillage, c = l.compte;
    fe.produit = (11 * fe.produit + 12 * c.produit) / 12; fe.mange = (11 * fe.mange + 12 * c.mange) / 12; c.produit = 0; c.mange = 0;
    const broute = fe.produit > 0 ? borner(fe.mange / fe.produit) : 0;
    // (le lot H) les plantes vivent leur mois ; le couvert est la canopée de leurs arbres (le lot M : une eau n'a pas d'arbres)
    if (Z[i].eau) { l.arbres = 0; if (M.flore && M.flore.eaux) FL.pasEau(M.flore, l, Z[i], M.L, { broute }); }
    else if (M.flore) {
      const z = Z[i], r = FL.pasZone(M.flore, l, z, M.L, { pot: potentielArbres(l, z, M.L), g: pousse(M, z), broute, feu: R.feu, sinistres: R.sinistres,
        risqueFeu: c => P.risqueFeu(M.L, z, c), hasard: C.alea(C.graineDe(M.graine, 'feu', M.cycle, z.id))(), cycle: M.cycle });
      l.arbres = r.canopee;
      if (r.brule) { M.flore.feux = (M.flore.feux || 0) + 1; M.flore.brule[i] = M.cycle; }
      FL.suivre(M.flore, i, M.cycle);
    }
    else l.arbres = borner(l.arbres + ((potentielArbres(l, Z[i], M.L) - l.arbres) - 2 * broute * l.arbres) / (12 * R.succession));
    vivant[i].couvert = l.arbres;
    M.plantes[i] = l.stock.feuilles / 18000 / 1000; M.pousses[i] = (l.stock.graines + l.stock.fruits) / 18000 / 1000;
    M.insectes[i] = (M.insectesPop.A[i] + M.insectesPop.J[i]) * INSECTES.masse_kg / 1000;
  }
  if (R.insectes !== 'guilde') M.insectesPop.b0 = Float64Array.from(M.insectesPop.b0, (b, i) => 0.95 * b + 0.05 * (M.insectesPop.A[i] + M.insectesPop.J[i]) * INSECTES.masse_kg);
  // (le lot H, H2) les plantes évoluent : des lignées filles, des zones voisines gagnées, des lignées éteintes
  if (M.flore && R.plantes === 'evoluent') {
    const Fl = M.flore, axesDe = i => { const l = W.lieux[i], z = Z[i]; if (z.eau) return { ax: FL.axesEau(z), K: FL.placesEau(z) };
      const c = FL.canopee(Fl, Fl.zones[i]), ax = FL.axes(l, z, M.L, c); return { ax, K: FL.places(ax, z, potentielArbres(l, z, M.L), c) }; };
    // (les voisines d'une eau : les eaux qu'elle touche ; d'une terre, ses terres)
    const voisinsFlore = i => Z[i].eau ? M.voisinsLieux[i].filter(w => Z[w].eau) : Z[i].voisins.filter(v => v >= 0);
    const ev = FL.evoluer(Fl, axesDe, voisinsFlore, C.alea(C.graineDe(M.graine, 'flore', M.cycle)), M.cycle, id => C.nom(C.graineDe(M.graine, 'plante', id)));
    for (const e of ev) { Fl.compte[e.quoi] = (Fl.compte[e.quoi] || 0) + 1; Fl.journal.push(e); }
    if (Fl.journal.length > 400) Fl.journal.splice(0, Fl.journal.length - 400);
  }
  // la défense des feuilles qu'on mange dans chaque habitat (pesée par ce que les plantes produisent) : ce que la sélection des
  // variantes compte (valeur)
  const dh = {};
  for (const l of W.lieux) if (l.def) { const x = dh[l.type] || (dh[l.type] = [0, 0]); x[0] += l.def.prodA * l.def.mange; x[1] += l.def.prodA; }
  M.defenseHabitat = Object.fromEntries(Object.entries(dh).map(([h, [a, b]]) => [h, b > 0 ? a / b : 0]));
  return { bilan, vivant };
}
// (le lot M) les habitats où un corps peut vivre : les eaux, là où l'arène l'a éprouvé sans qu'il s'y noie ; les terres, sauf là
// où elle l'a vu suffoquer. Une bête qui respire surtout l'eau (son gène, plus des trois quarts) n'a pas de terre : elle y suffoque
// toujours (l'arène ne le voit pas toujours, quand un prédateur la prend avant)
function habitatsDe(v, D) {
  const br = D.nage ? D.nage.branchies : 0;
  return TOUS.filter(h => {
    const eau = EAUX.has(h), e = v.evals[h];
    if (!eau && br >= 0.75) return false;
    if (!e) return !eau && br < 0.5;
    return !((e.comportement.noyes || 0) > 0.5);
  });
}

// le couvert d'arbres que le climat permet : la pluie (de 100 à 650 mm par an, le couvert maximal croît avec elle ; au-delà, elle ne
// le borne plus : Sankaran et al. 2005), et un été assez chaud (le mois le plus chaud au-dessus de 10 °C : la limite des arbres de
// Köppen) ; rien sans lumière. Le broutage le retient : à l'équilibre, ce couvert / (1 + 2 × la part des feuilles broutée).
function potentielArbres(l, z, L) {
  if (z.habitat === 'grotte' || z.eau) return 0;
  const chaud = Math.max(...l.t), ete = borner((chaud - 8) / 4);
  if (!L || L.arbres !== 'aridite') {
    const pluie = l.p.reduce((s, x) => s + x, 0);
    return borner((pluie - 101) / 549) * ete;
  }
  // (le lot G) la pluie rapportée à ce que l'air peut évaporer dans l'année (la loi d'évaporation de la physique : L.evaporation mm par
  // mois et par degré au-dessus de −3 °C) : l'indice d'aridité. Sous les tropiques (25 °C), 650 mm en valent 0,55 : c'est la règle de
  // Sankaran et al. (2005) ; au froid, où l'eau s'évapore peu, il en faut moins (la taïga pousse avec 300 mm)
  const pluie = l.p.reduce((s, x) => s + x, 0), evaporable = l.t.reduce((s, t) => s + L.evaporation * Math.max(0, t + 3), 0);
  return borner((pluie / Math.max(1, evaporable) - 0.15) / 0.4) * ete;
}
function croitreRessources() {}   // le moteur commun fait pousser les plantes, semaine par semaine, dans la dynamique

// ce que vaut une expérience, pour une bête de ce corps, à l'abondance de référence : son bilan d'énergie (ce qu'elle digère
// sur ce dont elle a besoin), rabattu par son risque. La même conversion que la dynamique ; aucune stratégie n'y est nommée.
function valeur(ev, D, L = null, T = null, defense = 0) {   // L, T : les lois et la température de l'habitat (le froid coûte) ; la défense
  // moyenne des feuilles qu'on y mange (le lot D : ce qu'en retire une bête qui ne la détoxifie pas)
  const R = REGLES, m34 = D.m ** 0.75, froid = L && T != null ? P.coutThermique(L, D.m, D.isolation, T) : 0;
  const f = fibre(D.m), vegetal = (f * R.fibres) * (1 - PO.K.plantes.poison * defense * (1 - (D.detox || 0))) + (1 - f);
  const digere = ev.taux.plante * R.quete * R.bouchee * m34 * D.digestion.plantes * vegetal + ev.taux.insecte * R.quete * R.insecte * D.digestion.chair +
    ev.taux.proie * R.quete * 0.3 * D.m * D.digestion.chair;
  const besoin = R.besoin * m34 * D.met * (1 + D.entretien + ev.effort + Math.min(1, ev.choc * 0.05) + froid);
  return digere / besoin * Math.exp(-15 * ev.risque);
}

// les habitats où vit une variante, et combien
function repartition(M, v) {
  const r = {};
  for (const z of lieuxDe(M)) if (v.N[z.id] > 0) r[z.habitat] = (r[z.habitat] || 0) + v.N[z.id];
  return r;
}
const total = v => v.N.reduce((a, b) => a + b, 0);

const API = { REGLES, VEGETATION, INSECTES, EAUX, TOUS, nppEau, lieuxDe, creerEaux, synchroniserEaux, habitatsDe, passageLieu, passage, potentielArbres, valeur, aptitude, capacites, pousse, activiteInsectes, croitreRessources, dynamique, evaluationPour, repartition, total, sature, sature3, fibre, mondeDe, especeDe, forcer };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Ecologie = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
