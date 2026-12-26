// Orvane V2, prototype — LE CONTRAT (contrat.js)
// Ce que le monde publie pour les jeux (l'INSTANTANÉ), et ce que les jeux peuvent lui renvoyer (les PRESSIONS), décrits par deux
// schémas versionnés. Un traducteur de jeu n'a besoin que de ceci : il lit l'instantané, il incarne les fiches avec ce que son
// moteur sait faire, et il renvoie ce que ses joueurs ont pris au monde. Rien de ce qui passe ne contient de réseau de neurones.
//   node v2/contrat.js --ecrire            écrit les schémas et les exemples dans contrat/ (des fichiers JSON Schema)
//   node v2/contrat.js --valider f.json    valide un instantané (ou une série dont il est le champ « instantane »)
// LES VERSIONS : « orvane-v2/MAJEURE.MINEURE ». Une version mineure ne fait qu'ajouter (un champ, une valeur) : un traducteur écrit
// pour 1.0 lit 1.5. Une version majeure retire ou change le sens d'un champ. La 1.0 fixe ce que publiait la 0.5 (le lot E), avec
// un défaut corrigé (les noix cassées) ; les instantanés 0.5 se migrent ; ceux d'avant (0.1 à 0.4) n'ont pas la signature, les
// stratégies, l'arbre ni les réplications, et ne se migrent pas. La 1.1 (le lot G) ajoute des habitats (le climat les lit : de la
// toundra à la jungle, la montagne, les sommets, le glacier, la mangrove, la côte…) et la mer de la carte (les cases de la grille qui
// ne sont pas des zones) : un traducteur écrit pour la 1.0 la lit, à condition de savoir que faire d'un habitat qu'il ne connaît pas.
// La 1.2 (le lot H) ajoute l'herbier : les lignées de plantes, ce que chaque zone et chaque habitat en porte, leur stade, ce qu'ont fait
// l'évolution et le feu. Un traducteur écrit pour la 1.0 ou la 1.1 l'ignore. La 1.3 (le lot M) ajoute les eaux ; la 1.4 (le lot I), la
// lignée de la v1 dont descend chaque lignée. La 1.5 (le lot J) ajoute la mémoire des joueurs (lignees[].memoire : les dispositions de la
// v1, mesurées, troupeau par troupeau) et les dix actions que les jeux envoient déjà à la v1, comptées (les pressions : compte, id, n,
// moyen) ; un message 1.0 à 1.4 se lit comme avant.
'use strict';
(function (racine) {

const VERSION = 'orvane-v2/1.5';
const Tampon = typeof module !== 'undefined' && module.exports ? require('./tampon.js') : racine.V2Tampon;   // (la 1.5) les pressions passent par le tampon
const lireVersion = v => { const m = /^orvane-v2\/(\d+)\.(\d+)$/.exec(String(v || '')); return m ? { majeure: +m[1], mineure: +m[2] } : null; };
// un traducteur écrit pour VERSION peut-il lire v ? oui si la majeure est la même (les mineures ne font qu'ajouter)
function compatible(v, pour = VERSION) { const a = lireVersion(v), b = lireVersion(pour); return !!(a && b && a.majeure === b.majeure); }

// ——— les briques des schémas ———
const num = (description, o = {}) => ({ type: 'number', description, ...o });
const ent = (description, o = {}) => ({ type: 'integer', description, ...o });
const txt = (description, o = {}) => ({ type: 'string', description, ...o });
const bool = description => ({ type: 'boolean', description });
const tab = (items, description, o = {}) => ({ type: 'array', items, description, ...o });
const obj = (properties, required, description, o = {}) => ({ type: 'object', properties, required: required === true ? Object.keys(properties) : (required || []), description, ...o });
const dico = (valeurs, description) => ({ type: 'object', additionalProperties: valeurs, description });
const part = description => num(description, { minimum: 0, maximum: 1 });
const nul = s => ({ ...s, type: [s.type, 'null'] });
const GESTES = ['force_x', 'force_y', 'accroche', 'emission', 'creuser', 'saisir'];
const vecteur = description => tab(num('un geste'), description, { minItems: 6, maxItems: 6 });

// LE PAQUET ANATOMIQUE : le corps, adulte et jeune, en graphe. De quoi le dessiner et l'animer sans rien savoir de la biologie.
const NOEUD = obj({
  id: ent('son numéro dans le graphe', { minimum: 0 }),
  type: txt('segment (le tronc, le long de l\'axe), membre (attaché à un segment), fourche (au bout d\'un membre)', { enum: ['segment', 'membre', 'fourche'] }),
  parent: nul(ent('le nœud qui le porte (null pour le premier segment)')),
  position: num('pour un segment : sa place le long de l\'axe, en mètres depuis la tête'),
  cote: txt('pour un membre : gauche, droite ou milieu (un membre seul) ; pour une fourche : a ou b', { enum: ['gauche', 'droite', 'milieu', 'a', 'b'] }),
  longueur_m: num('sa longueur, en mètres', { minimum: 0 }), rayon_m: num('son rayon, en mètres', { minimum: 0 }), masse_kg: num('sa masse, en kilogrammes', { minimum: 0 }),
  tissus: dico(num('une quantité, de 0 à 1 (le pigment, de −1, un camouflage, à +1, une couleur vive)'), 'ce dont il est fait : muscle (la force), accroche (tenir à une paroi), membrane (émettre), plaque (une carapace) ; pour un segment, aussi pigment, cavite (une panse), reserve (de la graisse), glande (une toxine)'),
  capteurs: obj({ lumiere: part('un œil'), son: part('une oreille') }, [], 'ce qu\'il perçoit, s\'il porte des yeux ou des oreilles')
}, ['id', 'type', 'parent', 'longueur_m', 'rayon_m', 'masse_kg', 'tissus'], 'un nœud du graphe anatomique');
const GRAPHE = obj({
  stade: txt('adulte ou jeune', { enum: ['adulte', 'jeune'] }), longueur_m: num('la longueur du corps, en mètres', { minimum: 0 }), segments: ent('le nombre de segments', { minimum: 1 }),
  noeuds: tab(NOEUD, 'les segments, les membres et les fourches'),
  articulations: tab(obj({ de: ent('le nœud porteur'), a: ent('le nœud porté'), type: txt('soudee, souple, rotule, charniere'), ddl: ent('ses degrés de liberté (publiés, pas simulés)', { minimum: 0, maximum: 3 }) }, true, 'une articulation'), 'ce qui relie les nœuds')
}, true, 'un corps, à un âge');
const ANATOMIE = obj({
  masse_kg: num('la masse de l\'adulte, en kilogrammes', { minimum: 0 }), rayon_m: num('son rayon, en mètres'),
  appendices: tab(obj({ longueur: num('rapportée à celle du corps'), muscle: part('le muscle'), accroche: part('l\'accroche'), membrane: part('la membrane'), fourche: bool('une fourche') }, ['longueur', 'muscle', 'accroche', 'membrane'], 'un membre ou une fourche'), 'les membres, résumés'),
  carapace: part('la carapace'), isolation: part('l\'isolation'), yeux: part('les yeux'), oreilles: part('les oreilles'),
  emetteur: obj({ puissance: num('en watts'), frequence: part('aiguë près de 1') }, true, 'ce qu\'elle émet'),
  force_N: num('sa force, en newtons'), accroche_N: num('ce que tient son accroche, en newtons'), tenir_N: num('ce que tient sa prise, en newtons'), poids_N: num('son poids, en newtons'), vitesse_max: num('en mètres par seconde'),
  digestion: obj({ plantes: part('ce qu\'elle tire des plantes'), chair: part('ce qu\'elle tire de la chair') }, true, 'sa digestion'),
  metabolisme: num('le coût de son métabolisme (0,5 : celui des ancêtres)'), fecondite: num('sa portée, relative'), sexe: part('la part des petits nés de deux parents'), detox: part('ce qu\'elle détoxifie des plantes défendues'),
  toxine: part('sa toxine'), contraste: num('sa couleur contre son milieu (1 : celle des ancêtres ; moins : un camouflage ; plus : une couleur vive)'), panse: part('sa panse'), reserve: part('sa réserve de graisse'),
  neurones: ent('les neurones cachés de son cerveau (les ancêtres : 10)'), plasticite: num('combien son corps change avec le milieu où il grandit (0 : pas du tout)'),
  apprendre: dico(num('un gène'), 'sa façon d\'apprendre : apprentissage, exploration, imitation, et ce qui la récompense (appetit, douleur, paresse)'),
  plan: obj({ segments: ent('ses segments'), regulateurs: ent('ses gènes régulateurs'), metamorphose: num('combien le jeune diffère de l\'adulte (0 : un adulte en petit)') }, true, 'son plan de corps'),
  graphe: obj({ adulte: GRAPHE, jeune: GRAPHE }, true, 'LE PAQUET ANATOMIQUE : le corps adulte et le corps jeune, en graphe')
}, ['masse_kg', 'rayon_m', 'appendices', 'carapace', 'yeux', 'oreilles', 'emetteur', 'force_N', 'accroche_N', 'poids_N', 'vitesse_max', 'digestion'], 'le corps (le plan et le graphe manquent seulement dans l\'ablation du génome plat)');

// LE PAQUET DE COMPORTEMENT : ce que la bête fait, en règles qu'un jeu exécute sans réseau de neurones
const REGLES = obj({
  situations: txt('comment se lit l\'indice d\'une situation : k = (((contact × 2 + sombre) × 2 + danger) × 5 + (attrait + 1)) × 2 + tient, avec contact 0 sol, 1 paroi, 2 air, 3 enfoui ; attrait −1 aucune, 0 droite, 1 haut, 2 gauche, 3 bas'),
  gestes: tab(txt('un geste'), 'les six gestes, dans l\'ordre des vecteurs', { minItems: 6, maxItems: 6 }),
  table: { type: 'object', propertyNames: { pattern: '^\\d+$' }, additionalProperties: vecteur('les gestes moyens du cerveau dans cette situation'), description: 'situation (son indice) → gestes : force_x et force_y de −1 à 1 (une part de sa force), accroche, creuser, saisir (à faire au-delà de 0,5), émission de 0 à 1' },
  defaut: vecteur('les gestes d\'une situation absente de la table')
}, true, 'la table de règles');
const PRETENTION = { replique: nul(bool('éprouvée de nouveau sur huit scénarios neufs : true elle se réplique, false non, null pas éprouvée')) };
const FICHE = obj({
  variante: ent('le représentant éprouvé'), lignee: ent('sa lignée'), habitat: txt('l\'habitat où elle est éprouvée'), part: part('la part de sa lignée qu\'elle représente'), effectif: num('ses bêtes'),
  anatomie: ANATOMIE,
  regime: obj({ plantes: part('la part des plantes'), insectes: part('la part des insectes'), proies: part('la part des proies') }, true, 'ce qu\'elle mange'),
  regime_principal: txt('plantes, insectes ou proies', { enum: ['plantes', 'insectes', 'proies'] }),
  comportement: dico({ type: ['number', 'object'], additionalProperties: num('un compte') }, 'des mesures de ce qu\'elle fait dans l\'arène (des parts de temps, des vitesses, des comptes ; casses : les noix cassées par une chute, une pierre, son corps)'),
  epithete: txt('ce que le compilateur l\'appelle (d\'après le catalogue)'),
  phrase: txt('une phrase qui la dit, d\'après ce qui se réplique'),
  capacites: tab(obj({ nom: txt('un nom du catalogue'), primitives: tab(txt('une primitive : exercer_force, adherer, emettre(son), recevoir(son), orienter(force), emettre(onde), immobilite, manipuler_matiere(saisir), manipuler_matiere(creuser), transferer_energie(chute), transferer_energie(impact), exercer_force(vers le haut)…'), 'ce dont elle est faite : un traducteur joue une capacité dont il connaît toutes les primitives'),
    contexte: dico({}, 'où et quand'), effet: dico({}, 'son effet mesuré'), preuve: txt('la preuve, en clair'), origine: txt('innée, apprise ou transmise'), ...PRETENTION }, ['nom', 'primitives', 'preuve'], 'une capacité révélée'), 'ses capacités'),
  comportements: tab(obj({ motif: txt('ce qui est observé, sans nom'), cle: txt('sa clé'), preuve: txt('la preuve'), ...PRETENTION }, ['motif', 'cle', 'preuve'], 'un comportement observé'), 'ce que le compilateur observe sans le nommer'),
  signature: tab(obj({ cle: txt('contrefactuel@moment'), cf: txt('le contrefactuel'), geste: txt('le geste ou le sens retiré'), quand: txt('jour, nuit ou morts', { enum: ['jour', 'nuit', 'morts'] }),
    sens: txt('sert, dessert, protège, expose', { enum: ['sert', 'dessert', 'protège', 'expose'] }), effet: num('l\'effet relatif sur ce qu\'elle prend'), morts: dico(ent('des morts'), 'avec et sans'),
    preuve: txt('la preuve'), nouvelle: nul(bool('son ancêtre ne l\'a pas')), nommee: bool('le catalogue la nomme'), observee: bool('un comportement la décrit déjà'), ...PRETENTION }, ['cle', 'cf', 'geste', 'quand', 'sens', 'preuve'], 'une dépendance'), 'LA SIGNATURE : ce que lui coûte chacun de ses gestes et de ses sens'),
  strategies: tab(obj({ cle: txt('sa clé'), actes: txt('les actes enchaînés, séparés par « → » : bondir, courir, s\'accrocher, émettre, creuser, saisir, attendre'), longueur: ent('deux ou trois', { minimum: 2, maximum: 3 }),
    fois: ent('combien de fois'), avant_prise: ent('combien de fois juste avant une prise'), rapport: num('combien de fois plus souvent que le hasard'), ancetre: nul(num('le même rapport chez l\'ancêtre')), nouvelle: nul(bool('l\'ancêtre ne l\'enchaîne pas ainsi')), preuve: txt('la preuve'), ...PRETENTION }, ['cle', 'actes', 'longueur', 'rapport', 'preuve'], 'une stratégie'), 'ses enchaînements d\'actes'),
  arbre: obj({ feuilles: tab(obj({ si: txt('la condition, en clair'), part: part('la part du temps'), fait: txt('ce qu\'elle fait, en clair'), gestes: vecteur('les gestes de la feuille') }, true, 'une feuille'), 'huit au plus', { maxItems: 8 }),
    explique: part('la part de la variation des gestes que l\'arbre explique'), fidelite: dico({}, 'ce que l\'arbre prend, rejoué à la place du cerveau, comparé au cerveau et à la table') }, true, 'L\'ARBRE DE DÉCISION : la table, en clair'),
  replication: obj({ pretentions: ent('éprouvées hors échantillon'), repliquees: ent('qui se répliquent'), scenarios: ent('les scénarios neufs') }, true, 'le bilan des épreuves hors échantillon'),
  structures: tab(obj({ cle: txt('sa clé'), quoi: txt('ce qu\'elle est'), nouvelle: bool('l\'ancêtre ne l\'a pas'), sert: nul(bool('elle sert (null : l\'arène ne l\'éprouve pas)')), effet: num('son effet'), preuve: txt('la preuve'), tissu: txt('le tissu'), ...PRETENTION }, ['cle', 'quoi', 'preuve'], 'une structure du corps éprouvée'), 'ce que chaque structure lui rapporte'),
  stades: nul(obj({ metamorphose: num('combien le jeune diffère'), jeune: dico({}, 'le jeune : sa masse, ses membres'), diete_jeune: nul(dico(num('une part'), 'ce que mange le jeune')) }, ['metamorphose', 'jeune'], 'les âges')),
  regles: REGLES,
  fidelite: dico({}, 'ce que prennent les règles, comparé au cerveau'), approximations: tab(txt('une approximation, signalée'), 'ce que les règles perdent'),
  apprentissage: nul(dico({}, 'ce qu\'elle doit à sa vie : l\'adulte, la même naïve, grandie sans tradition')),
  changements: nul(tab(obj({ trait: txt('le trait'), ancetre: num('chez l\'ancêtre'), elle: num('chez elle'), texte: txt('en clair') }, ['trait', 'texte'], 'un changement'), 'ce qui a changé depuis l\'ancêtre'))
}, ['variante', 'lignee', 'habitat', 'anatomie', 'regime', 'regime_principal', 'capacites', 'comportements', 'epithete', 'phrase', 'signature', 'strategies', 'arbre', 'replication', 'structures', 'regles', 'fidelite', 'approximations'], 'LA FICHE d\'un représentant');
// les habitats : les cinq de la 1.0 (plaine, foret, falaise, marais, grotte), et ceux du lot G (la 1.1), que lit le climat
const HABITATS = ['plaine', 'foret', 'falaise', 'marais', 'grotte', 'prairie', 'taiga', 'jungle', 'savane', 'steppe', 'toundra', 'desert', 'desert-froid',
  'maquis', 'lande', 'montagne', 'sommets', 'glacier', 'mangrove', 'cote'];
// (la 1.3, le lot M) les eaux : les eaux douces de chaque zone, et les zones de mer
const HABITATS_DOUCES = ['lac', 'riviere', 'torrent', 'delta'], HABITATS_MER = ['banquise', 'mer-froide', 'recif', 'plateau', 'large'];
const ZONE = obj({ id: ent('son numéro'), x: ent('sa colonne'), y: ent('sa ligne'), habitat: txt('son habitat : ' + HABITATS.join(', ') + ' (la 1.0 n\'avait que les cinq premiers)', { enum: HABITATS }),
  latitude: num('en degrés'), altitude_m: num('en mètres'), temperature: num('en °C, ce mois'), pluie_mm: num('ce mois') }, ['id', 'x', 'y', 'habitat'], 'une zone de la carte (et bien d\'autres mesures physiques)');
const LIGNEE = obj({
  id: ent('son numéro'), nom: txt('son nom (inventé, sans sens)'), epithete: nul(txt('ce que le compilateur l\'appelle')), famille: nul(txt('l\'ancêtre dont elle descend : rampeur, brouteur ou chasseur (la terre) ; brouteur-eau, chasseur-eau ou fouilleur (les eaux, la 1.3)')),
  v1: nul(obj({ id: txt('l\'identifiant de la lignée de la v1 dont elle descend (sa fondatrice)'), nom: txt('son nom dans la v1'),
    corps: obj({}, [], 'son plan de corps dans la v1 (forme, pattes, longueurs : ce que dessine le bestiaire de Lisière)') }, ['id', 'nom'], 'la 1.4 (le lot I) : la lignée de la v1 dont elle descend, quand le monde part des lignées de la v1')),
  parent: nul(ent('la lignée dont elle s\'est séparée')), ne: ent('le cycle de sa naissance'), effectif: num('ses bêtes'), biomasse_kg: num('sa biomasse'),
  habitats: dico(part('une part'), 'où elle vit (la 1.3 : les eaux aussi)'), zones: tab(num('ses bêtes dans la zone'), 'zone par zone (la terre)'),
  eaux: nul(obj({ douces: tab(num('ses bêtes dans l\'eau douce de la zone'), 'zone par zone'), mers: tab(num('ses bêtes dans la zone de mer'), 'zone de mer par zone de mer') }, ['douces', 'mers'], 'la 1.3 : ses bêtes dans les eaux')), variantes: tab(obj({ id: ent('le représentant'), part: part('sa part') }, true, 'un représentant'), 'ses représentants'),
  capacites: dico(ent('le cycle où elle l\'a montrée'), 'ses capacités au journal'), comportements: dico(ent('un cycle'), 'ses comportements au journal'), structures: dico(ent('un cycle'), 'ses structures au journal'),
  dependances: dico(ent('un cycle'), 'ses dépendances au journal'), strategies: dico(ent('un cycle'), 'ses stratégies au journal'),
  fiches: tab(FICHE, 'ses fiches (un ou deux représentants)'),
  memoire: nul(tab(obj({ zone: ent('la zone du troupeau'), habitat: txt('son habitat'), cycle: ent('le cycle de la mesure'), exposition: part('la part de l\'enfance de ses jeunes qu\'ils passent avec des joueurs'),
    mefiance: part('la méfiance (la v1) : la part des épreuves où elle échappe à un joueur qui approche, de plus que la même lignée sans joueurs'),
    habituation: part('l\'habituation : la part de moins'), attrait: part('l\'attrait : les appâts qu\'elle prend de plus'), traque: part('la traque : chez qui mange de la chair, les joueurs qu\'elle fait tomber de plus'),
    neophobie: part('la néophobie : 0,5 si elle se tient d\'un feu comme la lignée sans joueurs ; plus, de plus loin ; moins, de plus près'),
    agressivite: part('l\'agressivité : la part des épreuves où elle va au contact du joueur, de plus'), attitude: nul(txt('le mot de la v1 (fuyante, familière, quémandeuse, traqueuse, rôdeuse, agressive, défensive, exigeante)')),
    epreuves: ent('les épreuves de chaque mesure (des jeunes, sur des scénarios, le jour et la nuit)'),
    jeune: nul(obj({ mefiance: part('la méfiance de jeunes qui n\'ont jamais vu de joueur, grandis dans la tradition du troupeau') }, ['mefiance'], 'la tradition seule')) },
    ['zone', 'mefiance', 'habituation', 'attrait', 'traque', 'neophobie', 'agressivite', 'attitude', 'epreuves'], 'un troupeau que des joueurs rencontrent'),
    'la 1.5 (le lot J) : sa mémoire des joueurs, troupeau par troupeau (la lignée dans une zone où des joueurs ont agi) : les dispositions de la v1, mesurées'))
}, ['id', 'nom', 'famille', 'ne', 'effectif', 'biomasse_kg', 'habitats', 'zones', 'variantes', 'capacites', 'fiches'], 'une lignée vivante');
// (la 1.2) L'HERBIER : les plantes
const PORTS = ['arbre', 'buisson', 'herbe', 'roseau', 'lichen', 'succulente', 'champignon', 'algue'];   // (l'algue : la 1.3, les plantes d'eau)
const STADES = ['dormance', 'feuilles', 'fleurs', 'fruits', 'graines'];
const HERBIER = obj({
  lignees: tab(obj({ id: ent('son numéro'), nom: txt('son nom (inventé), et sa forme'), forme: txt('la forme de la v1 dont elle descend (le conifère, la bruyère…) : de quoi la dessiner'),
    port: txt('son port', { enum: PORTS }), hauteur_m: num('sa hauteur'), caduc: part('la part de son feuillage qui tombe l\'hiver'), rendement: dico(num('ce qu\'elle en donne'), 'ce qu\'elle donne : feuilles, graines, fruits, nectar'),
    caracteres: tab(txt('un caractère'), 'ses caractères (aime le feu, racines profondes, coriace…)'), defense: part('sa défense contre les brouteurs'), parent: nul(ent('la lignée dont elle vient')), ne: ent('le cycle de sa naissance') },
    ['id', 'nom', 'forme', 'port', 'hauteur_m'], 'une lignée de plantes vivante'), 'les lignées de plantes vivantes'),
  zones: tab(tab(obj({ lignee: ent('la lignée'), place: num('la place qu\'elle tient dans la zone (de 0 à 1 pour son port, à peu près)'), stade: txt('son stade ce mois', { enum: STADES }) }, ['lignee', 'place'], 'une plante de la zone'), 'les plantes d\'une zone, de la plus grande'), 'zone par zone'),
  habitats: dico(tab(obj({ lignee: ent('la lignée'), place: num('sa place moyenne dans les zones de l\'habitat') }, true, 'une plante'), 'celles qui pèsent le plus'), 'habitat par habitat'),
  eteintes: ent('les lignées de plantes éteintes'), compte: dico(ent('un compte'), 'depuis le début : les séparations, les extinctions, les feux'),
  brulees: tab(nul(ent('le cycle du dernier feu')), 'zone par zone : le dernier feu'),
  eaux: nul(obj({ douces: tab(tab(obj({ lignee: ent('la lignée'), place: num('sa place') }, ['lignee', 'place'], 'une plante d\'eau'), 'les plantes d\'une eau douce'), 'zone par zone'),
    mers: tab(tab(obj({ lignee: ent('la lignée'), place: num('sa place') }, ['lignee', 'place'], 'une plante de mer'), 'les plantes d\'une zone de mer'), 'zone de mer par zone de mer') }, ['douces', 'mers'], 'la 1.3 : les plantes des eaux'))
}, ['lignees', 'zones', 'habitats'], 'la 1.2 : L\'HERBIER, les plantes du monde (la 1.3 : et des eaux)');
const INSTANTANE = obj({
  contrat: txt('la version du contrat', { pattern: '^orvane-v2/1\\.\\d+$' }), cycle: ent('le cycle (un mois du monde)', { minimum: 0 }), graine: ent('la graine du monde'),
  mode: txt('complet, sans_apprentissage, cerveaux_figes, sans_evolution'), lois: dico({}, 'les lois du monde (la gravité, le son, la lumière…)'),
  carte: obj({ larg: ent('ses colonnes'), haut: ent('ses lignes'), mois: ent('le mois, de 0 à 11', { minimum: 0, maximum: 11 }), zones: tab(ZONE, 'ses zones (de la terre)'),
    mer: tab(tab(ent('une colonne, puis une ligne'), 'une case de mer', { minItems: 2, maxItems: 2 }), 'la 1.1 : les cases de la grille qui sont de la mer (une case sans zone est de la mer ; les bêtes de terre ne la passent pas)'),
    bilans: nul(dico({}, 'les bilans de la carte')),
    mers: tab(obj({ id: ent('son numéro'), x: ent('sa colonne'), y: ent('sa ligne'), habitat: txt('son habitat : ' + HABITATS_MER.join(', '), { enum: HABITATS_MER }),
      temperature: num('en °C, ce mois'), temperature_annuelle: num('en °C'), glace: part('la part que la glace couvre, ce mois'), profondeur_m: num('en mètres') }, ['id', 'x', 'y', 'habitat'], 'une zone de mer'),
      'la 1.3 : les zones de mer (dans l\'ordre des cases de mer)'),
    eaux: tab(obj({ zone: ent('la zone de terre qui la porte'), habitat: txt('son habitat : ' + HABITATS_DOUCES.join(', '), { enum: HABITATS_DOUCES }), surface_km2: num('sa surface') },
      ['zone', 'habitat'], 'une eau douce'), 'la 1.3 : l\'eau douce de chaque zone de terre') }, ['larg', 'haut', 'mois', 'zones'], 'la carte'),
  conditions: dico({}, 'les conditions de chaque habitat, ce mois'),
  lignees: tab(LIGNEE, 'les lignées vivantes'),
  eteintes: tab(obj({ id: ent('son numéro'), nom: txt('son nom'), ne: ent('sa naissance'), eteinte: ent('son extinction') }, ['id', 'nom', 'eteinte'], 'une lignée éteinte'), 'les lignées éteintes'),
  revelees: dico(ent('le cycle'), 'chaque capacité, et le cycle où le monde l\'a vue la première fois'),
  herbier: HERBIER
}, ['contrat', 'cycle', 'graine', 'mode', 'carte', 'lignees', 'eteintes', 'revelees'], 'L\'INSTANTANÉ : ce que le monde publie pour les jeux');
INSTANTANE.$schema = 'https://json-schema.org/draft/2020-12/schema'; INSTANTANE.$id = 'orvane-v2/instantane/' + VERSION.split('/')[1]; INSTANTANE.title = 'Orvane V2 — l\'instantané (contrat ' + VERSION + ')';

// LES PRESSIONS : ce qu'un jeu renvoie au monde. (la 1.5, le lot J) Ce que ses joueurs ont fait aux bêtes, compté : les dix actions que les
// jeux envoient déjà à la v1 (sa mémoire), chacune pour une lignée dans une zone. Le prélèvement et la capture se disent en part (les
// contrats 1.0 à 1.4) ou en bêtes. Le monde les lit par son tampon (tampon.js : les règles de la v1) au cycle suivant : les retraits, au
// plus 2 % d'une population par cycle, tous les jeux ensemble ; le reste, ce que les bêtes ont vécu, entre dans l'arène (le lot J).
const ACTIONS = ['rencontre', 'prelevement', 'capture', 'liberation', 'nourrissage', 'blessure', 'effarouchement', 'pillage', 'attaque', 'joueur_tombe'];
const MOYENS = ['melee', 'distance', 'piege', 'feu', 'lumiere', 'bruit'];
const PRESSIONS = obj({
  contrat: txt('la version du contrat que le jeu a lue', { pattern: '^orvane-v2/\\d+\\.\\d+$' }), cycle: ent('le cycle de l\'instantané que le jeu a lu', { minimum: 0 }), jeu: txt('qui envoie (un nom, libre)'),
  compte: txt('(la 1.5) le joueur, opaque (un condensé) : les plafonds de chaque compte (le tampon de la v1) ; sans lui, le jeu est son seul compte'),
  id: txt('(la 1.5) l\'identifiant du message, au hasard : un message renvoyé avec le même identifiant ne compte qu\'une fois', { pattern: '^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$' }),
  pressions: tab(obj({ type: txt('ce qui s\'est passé : ' + ACTIONS.join(', ') + ' (la 1.0 à la 1.4 : prelevement seulement)', { enum: ACTIONS }), lignee: ent('la lignée'), zone: ent('la zone', { minimum: 0 }),
    part: part('(prelevement, capture) la part de ses bêtes que le jeu voudrait prendre'), n: num('(la 1.5) combien de fois, ou de bêtes, sur la période', { minimum: 0, maximum: 10000 }),
    moyen: txt('(la 1.5) comment, si le jeu le sait : de près, de loin, un piège, le feu, la lumière, le bruit', { enum: MOYENS }), raison: txt('pourquoi (chasse, capture…), pour le journal') },
    ['type', 'lignee', 'zone'], 'une pression (avec une part, ou un compte n)'), 'ce que les joueurs ont fait au monde')
}, ['contrat', 'cycle', 'jeu', 'pressions'], 'LES PRESSIONS : ce que les jeux renvoient au monde');
PRESSIONS.$schema = INSTANTANE.$schema; PRESSIONS.$id = 'orvane-v2/pressions/' + VERSION.split('/')[1]; PRESSIONS.title = 'Orvane V2 — les pressions (contrat ' + VERSION + ')';

// ——— un validateur, sans dépendance : la part de JSON Schema que ces schémas emploient ———
function verifier(s, x, chemin, erreurs) {
  if (!s || typeof s !== 'object') return;
  const types = s.type ? [].concat(s.type) : null;
  const de = v => v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v;
  if (types && !types.some(t => t === de(x) || (t === 'number' && de(x) === 'integer'))) { erreurs.push(`${chemin || '/'} : attendu ${types.join(' ou ')}, trouvé ${de(x)}`); return; }
  if (x === null) return;
  if (s.enum && !s.enum.includes(x)) erreurs.push(`${chemin} : ${JSON.stringify(x)} n'est pas parmi ${s.enum.join(', ')}`);
  if (typeof x === 'number') { if (!Number.isFinite(x)) erreurs.push(`${chemin} : nombre non fini`); if (s.minimum != null && x < s.minimum) erreurs.push(`${chemin} : ${x} < ${s.minimum}`); if (s.maximum != null && x > s.maximum) erreurs.push(`${chemin} : ${x} > ${s.maximum}`); }
  if (typeof x === 'string' && s.pattern && !new RegExp(s.pattern).test(x)) erreurs.push(`${chemin} : « ${x} » ne suit pas ${s.pattern}`);
  if (Array.isArray(x)) {
    if (s.minItems != null && x.length < s.minItems) erreurs.push(`${chemin} : ${x.length} éléments, au moins ${s.minItems}`);
    if (s.maxItems != null && x.length > s.maxItems) erreurs.push(`${chemin} : ${x.length} éléments, au plus ${s.maxItems}`);
    if (s.items) x.forEach((v, i) => verifier(s.items, v, `${chemin}/${i}`, erreurs));
  } else if (typeof x === 'object') {
    for (const k of s.required || []) if (!(k in x)) erreurs.push(`${chemin}/${k} : manque`);
    for (const [k, v] of Object.entries(x)) {
      if (s.propertyNames && s.propertyNames.pattern && !new RegExp(s.propertyNames.pattern).test(k)) erreurs.push(`${chemin} : la clé « ${k} » ne suit pas ${s.propertyNames.pattern}`);
      if (s.properties && s.properties[k]) verifier(s.properties[k], v, `${chemin}/${k}`, erreurs);
      else if (s.additionalProperties && typeof s.additionalProperties === 'object') verifier(s.additionalProperties, v, `${chemin}/${k}`, erreurs);
    }
  }
}
function valider(instantane) { const erreurs = []; verifier(INSTANTANE, instantane, '', erreurs); return { ok: !erreurs.length, erreurs }; }

// migrer un instantané vers la version de ce contrat : 0.5 → 1.0 ne change que la version (la 1.0 fixe ce que publiait la 0.5)
function migrer(I) {
  const v = lireVersion(I && I.contrat);
  if (!v) throw new Error(`pas un instantané d'Orvane V2 (contrat : ${I && I.contrat})`);
  if (compatible(I.contrat)) return I;
  if (v.majeure === 0 && v.mineure === 5) {
    // la 0.5 publiait les noix cassées (comportement.casses) non comptées (NaN, null une fois écrit) : la migration retire ce champ
    // perdu, plutôt que d'inventer un compte
    const J = JSON.parse(JSON.stringify(I)); J.contrat = VERSION;
    for (const l of J.lignees || []) for (const f of l.fiches || []) if (f.comportement && f.comportement.casses == null) delete f.comportement.casses;
    return J;
  }
  throw new Error(`l'instantané ${I.contrat} est d'avant le contrat (sans signature, stratégies, arbre ni réplications) : il ne se migre pas`);
}

// LIRE LES PRESSIONS d'un jeu, contre l'instantané qu'il a lu : celles qui passent (réunies par lignée et par zone), et celles qui
// sont refusées, chacune avec sa raison. Le monde applique les premières au cycle suivant (W.cycle(M, { pressions })), par son tampon.
// (la 1.5) par le tampon (tampon.js) : rend aussi ce que les populations ont vécu (vecu, que le monde fait entrer dans l'arène), les
// libérations, et l'état du tampon (les identifiants déjà lus : etat, à repasser au message suivant)
function lirePressions(message, instantane, etat) {
  const erreurs = []; verifier(PRESSIONS, message, '', erreurs);
  if (erreurs.length) return { pressions: [], vecu: {}, liberations: [], refusees: [{ raison: 'le message ne suit pas le schéma des pressions : ' + erreurs.slice(0, 5).join(' ; ') }], etat: etat || {} };
  if (!compatible(message.contrat)) return { pressions: [], vecu: {}, liberations: [], refusees: [{ raison: `le jeu a lu le contrat ${message.contrat}, le monde publie ${VERSION}` }], etat: etat || {} };
  const vue = instantane ? { lignees: instantane.lignees, carte: instantane.carte } : { lignees: [], carte: { zones: [] } };
  if (!instantane) { const ids = [...new Set(message.pressions.map(p => p.lignee))]; vue.lignees = ids.map(id => ({ id, zones: [] })); vue.carte = { zones: new Array(1 + Math.max(0, ...message.pressions.map(p => p.zone))).fill({}) }; }
  // chaque pression, vérifiée seule (pour dire pourquoi elle est refusée) ; celles qui passent vont ensemble au tampon
  const X = { lignees: new Map(vue.lignees.map(l => [l.id, l])), nz: vue.carte.zones.length }, refusees = [], bonnes = [];
  for (const p of message.pressions) { const v = Tampon.valider(p, X); if (typeof v === 'string') refusees.push({ pression: p, raison: v }); else if (!((p.type === 'prelevement' || p.type === 'capture') && p.part === 0 && p.n == null)) bonnes.push(p); }
  const r = Tampon.agreger([{ ...message, pressions: bonnes }], vue, etat || {});
  if (r.doublons) refusees.push({ raison: 'un message déjà lu (le même identifiant)' });
  return { pressions: r.pressions, vecu: r.vecu, liberations: r.liberations, refusees, etat: r.etat };
}

const API = { VERSION, ACTIONS, MOYENS, compatible, lireVersion, INSTANTANE, PRESSIONS, GESTES, valider, migrer, lirePressions };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Contrat = API;

// ——— en ligne de commande ———
if (typeof module !== 'undefined' && require.main === module) {
  const fs = require('fs'), path = require('path'), a = process.argv.slice(2);
  if (a.includes('--ecrire')) {
    const dir = path.join(__dirname, 'contrat'); fs.mkdirSync(dir, { recursive: true });
    const v = VERSION.split('/')[1];   // (les schémas des versions d'avant restent là, pour qui les lit encore)
    fs.writeFileSync(path.join(dir, `instantane-${v}.schema.json`), JSON.stringify(INSTANTANE, null, 1) + '\n');
    fs.writeFileSync(path.join(dir, `pressions-${v}.schema.json`), JSON.stringify(PRESSIONS, null, 1) + '\n');
    // un instantané d'exemple : la graine 1 du lot M (le continent, sa flore et ses eaux), au cycle 2 000, avec deux lignées (une de la
    // terre, une des eaux), deux zones de terre, deux zones de mer, et trois plantes de chaque lieu gardé (pour la lecture)
    const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'resultats', 'lot-m', 'graine-1.json'), 'utf8')), I = migrer(R.instantane);
    const T = I.lignees.find(l => l.famille === 'brouteur'), z = T.zones.indexOf(Math.max(...T.zones));
    // (la 1.5) un joueur, une nuit de chasse au feu : une prise (en part, comme la 1.0), des bêtes blessées, d'autres effarouchées par le feu
    fs.writeFileSync(path.join(dir, 'exemple-pressions.json'), JSON.stringify({ contrat: VERSION, cycle: I.cycle, jeu: 'un jeu de chasse', compte: '7f3a9c', id: 'nuit-0001',
      pressions: [{ type: 'prelevement', lignee: T.id, zone: z, part: 0.01, raison: 'chasse' }, { type: 'blessure', lignee: T.id, zone: z, n: 2, moyen: 'melee' },
        { type: 'effarouchement', lignee: T.id, zone: z, n: 5, moyen: 'feu' }, { type: 'rencontre', lignee: T.id, zone: z, n: 12 }] }, null, 1) + '\n');
    const garder = [T.id, (I.lignees.find(l => l.famille === 'brouteur-eau') || {}).id];
    const ex = { ...I, carte: { ...I.carte, zones: I.carte.zones.slice(0, 2), ...(I.carte.mers ? { mers: I.carte.mers.slice(0, 2) } : {}), ...(I.carte.eaux ? { eaux: I.carte.eaux.slice(0, 2) } : {}) },
      lignees: I.lignees.filter(l => garder.includes(l.id)).map(l => ({ ...l, zones: l.zones.slice(0, 2), fiches: l.fiches.slice(0, 1), ...(l.eaux ? { eaux: { douces: l.eaux.douces.slice(0, 2), mers: l.eaux.mers.slice(0, 2) } } : {}) })),
      eteintes: I.eteintes.slice(0, 1),
      ...(I.herbier ? (() => {
        // (les plantes des lieux gardés, et les lignées qu'elles nomment : l'exemple se tient)
        const zs = I.herbier.zones.slice(0, 2).map(z => z.slice(0, 3));
        const eaux = I.herbier.eaux ? { douces: I.herbier.eaux.douces.slice(0, 2).map(x => x.slice(0, 3)), mers: I.herbier.eaux.mers.slice(0, 2).map(x => x.slice(0, 3)) } : null;
        const ids = new Set([...zs.flat(), ...(eaux ? [...eaux.douces.flat(), ...eaux.mers.flat()] : [])].map(q => q.lignee));
        const habs = Object.fromEntries(Object.entries(I.herbier.habitats).slice(0, 2).map(([h, x]) => [h, x.filter(q => ids.has(q.lignee)).slice(0, 3)]));
        return { herbier: { ...I.herbier, lignees: I.herbier.lignees.filter(l => ids.has(l.id)), zones: zs, habitats: habs, brulees: I.herbier.brulees.slice(0, 2), ...(eaux ? { eaux } : {}) } };
      })() : {}) };
    fs.writeFileSync(path.join(dir, 'exemple-instantane.json'), JSON.stringify(ex, null, 1) + '\n');
    console.log(`écrit dans ${path.relative(process.cwd(), dir)} : les deux schémas (${VERSION}) et deux exemples`);
  } else if (a.includes('--valider')) {
    const x = JSON.parse(fs.readFileSync(a[a.indexOf('--valider') + 1], 'utf8')), I = x.instantane || x;
    let J = I; try { J = migrer(I); } catch (e) { console.log(e.message); process.exit(1); }
    const r = valider(J); console.log(r.ok ? `valide (${I.contrat}${I.contrat !== J.contrat ? ' → ' + J.contrat : ''})` : `${r.erreurs.length} erreurs :\n` + r.erreurs.slice(0, 20).join('\n')); process.exit(r.ok ? 0 : 1);
  } else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 11).join('\n'));
}
})(typeof globalThis !== 'undefined' ? globalThis : this);
