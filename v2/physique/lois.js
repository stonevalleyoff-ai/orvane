// Orvane V2, prototype — LA PHYSIQUE : LES LOIS ET LES MATIÈRES (physique/lois.js)
// Les lois d'un monde sont fixées à sa naissance, puis stables (l'objet est gelé : rien ne peut les changer en cours de route).
// Elles sont en unités réelles : des mètres, des secondes, des kilos, des watts, des degrés Celsius, des millimètres d'eau.
// Les mêmes lois servent aux deux échelles : la carte (des zones de 250 km, un pas d'un mois) et l'arène (8 m, un pas d'un
// dixième de seconde). Les matières disent ce que valent un sol, une paroi, une eau : leur densité, leur porosité, leur
// frottement, leur rugosité (ce qu'y tient une accroche), leur dureté (peut-on y creuser), leur élasticité (rebondit-on), leur
// mollesse (amortit-elle une chute), leur albédo (ce qu'elle renvoie du soleil), ce qu'elle renvoie d'un son, son érodabilité.
'use strict';
(function (racine) {

const LOIS = {
  // ——— le temps et l'espace ———
  annee: 12,                 // cycles par année (un cycle : un mois)
  cycle_s: 2.63e6,           // secondes dans un cycle
  zone_km: 250,              // le côté d'une zone de la carte
  // ——— la carte (le lot G) : un continent entouré de mer, du chaud au froid ; 'petite' : celle d'avant (8 × 5, 35 à 55° nord, un
  //     océan à l'ouest seulement, une mer partout à la même température, un vent d'ouest partout ; une ablation) ———
  carte: 'continent',
  carte_larg: 12,            // les colonnes de la grille (terre et mer)
  carte_haut: 22,            // ses lignes
  part_terre: 0.75,          // la part de la grille qui est de la terre : environ 200 zones
  latitude_sud: 15,          // la latitude de la rangée la plus au sud (°N)
  latitude_nord: 70,         // celle de la plus au nord
  // ——— les chaînes (le lot H, H0) : 'traversantes', une chaîne d'une côte à l'autre, qui ne se passe qu'à ses cols, plus une ou deux
  //     courtes ; et une île d'au moins quatre zones. 'courtes' : les chaînes et l'île du lot G (une ablation) ———
  chaines: 'traversantes',
  // ——— le feu (le lot H, H3) : la chance qu'une zone brûle dans un mois chaud, quand tout son sol est sec et que ses herbes et ses
  //     buissons la couvrent (la foudre, les orages de la saison chaude) ; rien sous feu_chaleur. Une savane sèche brûle tous les deux
  //     ou trois ans, une forêt tempérée tous les siècles : un ordre de grandeur, choisi ———
  feu_base: 0.15,
  feu_chaleur: 10,           // °C
  // ——— les habitats (le lot G) : 'riches', lus sur le climat (la température, la pluie : Whittaker 1975), le relief, la roche, l'eau
  //     et le couvert ; 'cinq' : la règle d'avant (plaine, forêt, falaise, grotte, marais ; une ablation) ———
  habitats: 'riches',
  // ——— le couvert d'arbres que le climat permet (ecologie.js, potentielArbres) : 'aridite', la pluie rapportée à ce que l'air peut
  //     évaporer (le lot G) ; 'pluie' : la pluie seule, de 100 à 650 mm, la règle des savanes (la petite carte) ———
  arbres: 'aridite',
  altitude_m: 1500,          // mètres par unité d'altitude de la carte
  // ——— le rayonnement : un modèle de bilan d'énergie (Budyko 1969, Sellers 1969) ———
  constante_solaire: 1361,   // W/m² au sommet de l'atmosphère
  obliquite: 23.44,          // ° : l'inclinaison qui fait les saisons
  albedo_nuages: 0.18,       // la part du soleil que renvoient les nuages, partout
  part_surface: 0.5,         // la part de l'albédo du sol qui compte dans celui de la planète
  olr_a: 203.3,              // W/m² : le rayonnement infrarouge sortant, A + B·T (T en °C, ramenée au niveau de la mer)
  olr_b: 2.09,               // W/m²/K
  effet_serre: 0,            // W/m² retranchés de A (plus d'effet de serre : un monde plus chaud)
  gradient_altitude: 0.0065, // K/m : on perd 6,5 °C par kilomètre de montée
  diffusion: 1.0,            // W/m²/K : la chaleur qui passe entre deux zones voisines
  // (le lot M) ce que la chaleur qui passe d'une zone à l'autre compare : 'potentielle', la température ramenée au niveau de la mer
  // (T + 6,5 °C par km), comme l'infrarouge ; l'air qui monte se détend et se refroidit, une montagne n'est pas réchauffée par la
  // plaine d'à côté parce qu'elle est plus froide qu'elle. 'brute' (la règle d'avant, une ablation) : la température elle-même ; la
  // diffusion, le vent et le transport de Budyko tiraient chaque montagne vers la plaine (1,7 °C perdus par km au lieu de 6,5)
  chaleur: 'potentielle',
  // (le lot M) la toundra : là où l'été ne passe pas 10 °C (le mois le plus chaud), la limite des arbres de la Terre ; 'annee' (la
  // règle d'avant, une ablation) : une année sous 0 °C, qui prenait pour toundra des lisières de taïga
  toundra: 'ete',
  // (le lot M) la neige ne blanchit que le sol que les arbres ne couvrent pas ('partout' : la règle d'avant, une ablation)
  neige: 'sous_les_arbres',
  capacite_sol: 4.0e7,       // J/m²/K : la capacité qui suit les saisons (le sol, l'air, et ce que l'atmosphère tire de l'océan)
  transport_planete: 2.0,    // W/m²/K : la chaleur que l'atmosphère et l'océan échangent avec le reste de la planète, vers sa
  temperature_planete: 14,   //   température moyenne (°C) — le transport de Budyko : il refroidit le sud du continent, réchauffe le nord
                             //   (3,81 sur la petite carte, de 35 à 55° ; 2,0 sur le continent, de 15 à 70° : calé sur les terres de
                             //   l'hémisphère nord, bande par bande, climat.js)
  capacite_eau: 4180,        // J/kg/K : ce qu'y ajoute chaque kilo d'eau (un millimètre sur un m²)
  sous_pas: 4,               // le bilan d'énergie se résout en quatre pas par cycle (sa stabilité l'exige)
  // ——— l'océan : autour du continent (sur la petite carte, à l'ouest seulement) ———
  ocean_t: 14,               // °C, en moyenne, à 45° nord
  ocean: 'latitudes',        // la mer suit la latitude, comme celles de la Terre (physique/carte.js, oceanT) ; 'partout' : la même partout
  ocean_amplitude: 5,        // °C entre l'hiver et l'été, à 45° (la mer amortit les saisons ; moins encore sous les tropiques)
  ocean_humidite: 0.85,      // l'humidité relative de l'air qui en vient
  // (le lot M) LA MER : chaque case de mer de la grille est une zone de mer ('bord' : la mer d'avant, un bord sans état, à la
  // température de sa latitude). Sa couche de mélange suit les saisons ; les courants et la mer profonde la ramènent vers la
  // température de sa latitude (mer_rappel) ; elle échange sa chaleur avec les côtes ; sous −1,8 °C, elle gèle : la banquise
  mer: 'zones',
  mer_melange: 50,           // m : la couche de mélange (moins, là où la mer est moins profonde)
  mer_rappel: 15,            // W/m²/K : ce que les courants et la mer profonde rendent (en quatre mois, la mer revient à sa latitude)
  mer_gel: -1.8,             // °C : la mer gèle
  glace_conduction: 2.0,     // W/m/K : la glace isole ; la chaleur de la mer ne passe plus qu'à travers elle (la loi de Stefan)
  glace_pleine: 0.3,         // m : une glace de 30 cm couvre toute la mer de la zone ; moins, elle en couvre une part
  echange_ocean: 6.0,        // W/m²/K : ce que l'air marin apporte aux zones du bord ouest
  // ——— l'eau ———
  chaleur_latente: 2.5e6,    // J/kg : évaporer un kilo d'eau ; la pluie la rend là où elle tombe
  chaleur_fusion: 3.34e5,    // J/kg : fondre un kilo de glace
  q_ref: 25,                 // mm d'eau qu'une colonne d'air saturée porte à 15 °C
  clausius: 0.064,           // /K : la saturation croît de 6,4 % par degré (Clausius-Clapeyron)
  saturation_pluie: 0.65,    // l'humidité relative au-delà de laquelle l'excès tombe
  pluie_vitesse: 0.5,        // la part de cet excès qui tombe, par sous-pas
  convection: 0.06,          // la part de l'humidité qui tombe en averses, par sous-pas, à 20 °C (moins au froid)
  renouvellement_air: 0.7,   // la part de l'air d'une zone qui passe à la suivante, sous le vent, par sous-pas
  sous_pas_air: 10,          // l'air traverse le continent plusieurs fois par mois : dix sous-pas
  transport_chaleur: 3.0,    // W/m²/K : la chaleur que le vent porte d'une zone à la suivante
  evaporation: 3.5,          // mm par mois et par degré au-dessus de −3 °C : l'évaporation possible
  infiltration: 0.5,         // la part de l'eau de surface qui entre dans le sol, par cycle
  ruissellement: 0.6,        // la part de l'eau de surface qui peut couler vers l'aval, par cycle
  drainage: 0.05,            // la part de l'eau du sol qui rejoint les rivières, par cycle
  fonte: 60,                 // mm de neige fondus par degré au-dessus de zéro, par cycle
  profondeur_sol: 1,         // m de sol qui retient l'eau
  // ——— le vent ———
  vent_dominant: [5, 0],     // m/s : d'ouest en est (x vers l'est, y vers le nord), aux latitudes moyennes
  vents: 'latitudes',        // les vents des latitudes (Hadley, Ferrel, polaires) : les alizés de l'est sous 30°, l'ouest de 30 à 60°,
                             //   l'est au-delà ; 'ouest' : le vent d'ouest partout (la petite carte)
  subsidence: 0.08,          // l'air qui redescend des cellules de Hadley, vers 27° : il ne laisse pas tomber sa pluie (les déserts
                             //   des tropiques) ; ce qu'il ajoute à l'humidité qu'il faut pour pleuvoir, au plus fort (0 : rien)
  fronts: 0.08,              // la pluie des fronts : dans la ceinture des dépressions (de 35 à 65°, au plus fort vers 50°), la part de la
                             //   vapeur qui tombe par sous-pas, sans attendre la saturation ni la chaleur (0 : rien)
  brassage_vapeur: 0.1,      // les tempêtes brassent l'air : la part de l'écart d'humidité entre deux zones voisines qui passe de la plus
                             //   humide à la plus sèche, par sous-pas (ce qui porte la vapeur des tropiques vers le nord ; 0 : rien)
  // (le lot M) les tempêtes brassent aussi l'air des côtes avec celui de la mer, par chaque côté qui y donne, quel que soit le vent
  // (comme la chaleur, que la mer échange par toutes ses côtes) : sans cela, sous les vents d'ouest, une côte est ne recevait jamais
  // l'air marin, et le nord-est du continent n'avait que quelques millimètres de pluie par an. false : la règle d'avant (une ablation)
  brassage_cotes: true,
  vent_thermique: 0.25,      // m/s par degré d'écart entre deux voisines : l'air va du froid vers le chaud
  // ——— la matière ———
  erosion: 2e-7,             // l'altitude (en unités de carte) qu'emporte un millimètre d'eau qui coule, sur une pente de 1
  karst: 4e-6,               // la cavité qu'ouvre un millimètre de pluie dans la roche
  effondrement: 0.0002,      // la part des cavités qui se referme par cycle (un karst dure des siècles)
  creusement: 2e-8,          // la cavité qu'ouvre un kg^(2/3) de bête enfouie par km², par cycle : des terriers, pas des grottes
  galeries: 1e-7,            // ce que ces galeries ajoutent à l'infiltration (par kg^(2/3) enfoui par km²)
  envasement: 0.02,          // la vitesse à laquelle un sol noyé devient vase (et une vase asséchée, sol)
  // ——— l'arène ———
  gravite: 9.8,              // m/s²
  muscle: 30,                // N par kg^(2/3) : la force d'un appareil musculaire plein (elle croît comme une section)
  accroche: 22,              // N par kg^(2/3) : la tenue d'appendices pleinement adhésifs, sur une surface parfaite
  chute: 4,                  // m/s : au-delà, sur un sol dur, un choc au sol blesse
  durete_creusable: 0.6,     // on ne creuse qu'un sol plus tendre que cela (pas la roche)
  rebond: 0.4,               // m/s : sous cette vitesse de rebond, on ne rebondit pas
  cout_plasticite: 0.1,      // ce que coûte un cerveau plastique (en part du métabolisme de base, × le gène d'apprentissage)
  cout_imitation: 0.03,      // ce que coûte d'imiter (× le gène d'imitation)
  coque: 0.08,               // J : l'énergie d'un choc qui casse la coque d'une noix sur une roche (un sol mou en absorbe : × (1 + mollesse/2))
  son_air: 0.25,             // l'atténuation d'un son dans l'air, par mètre, pour une fréquence de 1 (la plus aiguë)
  son_eau: 0.05,             // à la surface de l'eau : les ondes portent loin
  reflexion: 4,              // ce qu'un corps renvoie d'un son (× sa section)
  vitesse_son: 331,          // m/s à 0 °C
  son_par_degre: 0.6,        // m/s de plus par degré
  duree_cri: 0.0008,         // s : un écho qui revient avant la fin du cri est couvert par lui (à moins de 13 cm à 15 °C)
  bruit_vent: 2e-7,          // la puissance du bruit du vent, par (m/s)² : il couvre les sons faibles
  bruit_eau: 1e-7,           // celle du bruit d'un courant, par (m/s)²
  feuillage: 0.15,           // l'atténuation (par mètre) du son et de la vue dans un couvert plein
  derive_vent: 0.3,          // ce que le vent impose à un insecte qui vole (× sa vitesse)
  lumiere_nuit: 0.01,        // la part de la lumière du jour qui reste la nuit
  // ——— le corps et la chaleur ———
  temperature_corps: 38,     // °C
  confort: 20,               // °C : en dessous, il faut produire de la chaleur
  chaleur_max: 32,           // °C : au-dessus, il faut s'en défaire
  deperdition: 0.013,        // la part du métabolisme de base que coûte un degré de froid, × m^−0,25
  coup_de_chaleur: 0.03,     // celle que coûte un degré de trop
  // ——— le corps dans l'eau (le lot M, M3 ; false : l'eau d'avant, qui ne fait que freiner) ———
  corps_eau: true,
  trainee: 0.4,              // le coefficient de traînée d'un corps qui nage (un corps profilé : 0,1 ; une sphère : 0,5)
  nage_base: 0.15,           // la part de sa force qu'un corps sans membrane fait passer dans l'eau (il pagaie)
  nage_membrane: 0.85,       // celle que lui donnent ses membranes qui battent (une palme, une nageoire), à pleine surface
  nage_axe: 0.2,             // celle que donne un axe souple de plusieurs segments, qui ondule
  apnee: 6,                  // s × m^0,25 : le temps qu'un corps qui respire l'air tient sous l'eau (dans l'arène, qui va vite)
  poumons: 0.1,              // la part de son volume que l'air de ses poumons fait flotter
  secheresse: 0.004          // ce qu'une membrane qui respire l'eau coûte, hors de l'eau, à chaque pas (de sa réserve)
};

// LES MATIÈRES
const MATIERES = {
  roche:  { densite: 2700, porosite: 0.05, frottement: 0.8,  rugosite: 1.0, durete: 1.0,  elasticite: 0.35, mollesse: 0, albedo: 0.30, echo: 0.9,  erodabilite: 0.02 },
  sol:    { densite: 1500, porosite: 0.40, frottement: 0.7,  rugosite: 0.6, durete: 0.30, elasticite: 0.10, mollesse: 2, albedo: 0.20, echo: 0.3,  erodabilite: 1 },
  sable:  { densite: 1600, porosite: 0.30, frottement: 0.5,  rugosite: 0.3, durete: 0.15, elasticite: 0.05, mollesse: 3, albedo: 0.35, echo: 0.2,  erodabilite: 1.5 },
  vase:   { densite: 1300, porosite: 0.60, frottement: 0.3,  rugosite: 0.2, durete: 0.10, elasticite: 0.02, mollesse: 4, albedo: 0.12, echo: 0.15, erodabilite: 0.5 },
  ecorce: { densite: 600,  porosite: 0.30, frottement: 0.8,  rugosite: 0.9, durete: 0.50, elasticite: 0.20, mollesse: 1, albedo: 0.15, echo: 0.5,  erodabilite: 0 },
  eau:    { densite: 1000, porosite: 1,    frottement: 0.05, rugosite: 0,   durete: 0,    elasticite: 0,    mollesse: 6, albedo: 0.08, echo: 0.6,  erodabilite: 0 },
  neige:  { densite: 300,  porosite: 0.8,  frottement: 0.2,  rugosite: 0.2, durete: 0.05, elasticite: 0.02, mollesse: 3, albedo: 0.70, echo: 0.1,  erodabilite: 0 },
  glace:  { densite: 917,  porosite: 0,    frottement: 0.05, rugosite: 0.1, durete: 0.9,  elasticite: 0.15, mollesse: 0, albedo: 0.60, echo: 0.8,  erodabilite: 0 },
  feuillage: { albedo: 0.15 }
};
const SOLS = ['roche', 'sol', 'sable', 'vase'];   // ce dont un sol est fait (des parts qui somment à 1)

// des lois complètes, gelées : celles du monde, et celles qu'on lui donne à sa naissance par-dessus
function geler(o) { Object.freeze(o); for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) geler(v); return o; }
// la petite carte d'avant le lot G (une ablation) : ce qu'elle était, sauf ce qu'on dit par-dessus
const PETITE = { carte_larg: 8, carte_haut: 5, latitude_sud: 35, latitude_nord: 55, ocean: 'partout', vents: 'ouest', subsidence: 0, brassage_vapeur: 0, fronts: 0, transport_planete: 3.81, arbres: 'pluie', chaleur: 'brute', toundra: 'annee', brassage_cotes: false, neige: 'partout', mer: 'bord', corps_eau: false };
function lois(partielles = {}) {
  const L = JSON.parse(JSON.stringify({ ...LOIS, ...(partielles.carte === 'petite' ? PETITE : {}), ...partielles }));
  L.matieres = JSON.parse(JSON.stringify(MATIERES));
  if (partielles.matieres) for (const [k, v] of Object.entries(partielles.matieres)) L.matieres[k] = { ...(L.matieres[k] || {}), ...v };
  return geler(L);
}

// les propriétés d'un mélange de matières : la moyenne pondérée de chacune
function melange(L, parts) {
  const out = {};
  for (const k of ['densite', 'porosite', 'frottement', 'rugosite', 'durete', 'elasticite', 'mollesse', 'albedo', 'echo', 'erodabilite']) {
    let s = 0, t = 0;
    for (const [m, p] of Object.entries(parts)) if (p > 0 && L.matieres[m]) { s += p * L.matieres[m][k]; t += p; }
    out[k] = t ? s / t : 0;
  }
  return out;
}

const API = { LOIS, MATIERES, SOLS, PETITE, lois, melange, geler };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2PhysiqueLois = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
