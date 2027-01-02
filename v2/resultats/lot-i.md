# Le lot I : la diversité

29 novembre 2026. Le plan A (`REMPLACER-LA-V1.md`) : la V2 remplace la v1 couche par couche, et la v1 sert d'étalon. Le lot I donne au monde sa diversité : les 300 lignées de la v1 deviennent ses fondatrices, chacune avec un corps ; l'arène partage ses épreuves entre elles ; il n'y a plus de plafond ; et deux défauts du moteur, qui faisaient exclure, sont corrigés (I0, `resultats/lot-i0.md`).

Ce rapport contient :
- ce qui a changé, ses interrupteurs et ses étalons (§ 1) ;
- les critères du protocole (version 12, `47b6ee45cf20`), scellés avant les séries, et ce qu'ont donné trois séries de 2 000 cycles (`resultats/lot-i/graine-*.json`) (§ 2) ;
- les ablations : une arène de six, sans ordonnanceur, la diète de l'arène, les règles d'avant I4 (`resultats/lot-i/ablations/`) (§ 3) ;
- la table de parité, la v1 contre le monde du lot I (`resultats/parite.md`) (§ 4) ;
- le monde du lot I dans Lisière (§ 5) ;
- ce que le lot I ne dit pas, et ce qu'il faudrait faire (§ 6).

**En bref.**

- **Trois critères tiennent (✓), cinq échouent (✗)**, dont le coût (§ 2).
- **La diversité est là (✓).** Au cycle 2 000, 188, 238 et 156 lignées animales vivent, avec un indice de Shannon de 3,7, 4,9 et 3,3. Le lot M en avait de 11 à 20 ; la v1 en a 300 (4,5).
- **Elles vivent ensemble (✓).** Une zone de terre porte, en médiane, de 27 à 64 lignées nées avant le cycle 1 500 qui y ont chacune au moins 100 bêtes ; une parcelle de la v1 en porte 23.
- **Elles se séparent là où les barrières séparent (✓)** : 11, 35 et 10 séparations entre des lieux presque disjoints.
- **Mais il manque les chasseurs (✗).** Il en vit 12, 13 et 4 lignées, quand il en fallait 30 ; la v1 en a 86. Leur biomasse, elle, est dans la mesure (de 3,6 à 6,4 % de celle des autres bêtes). La plupart meurent tôt : dans la graine 3, 70 des 86 carnivores de la v1 étaient éteints au cycle 250.
- **Sans chasseurs, Lisière n'a pas ses nuits (✗)** : 31, 57 et 0 % des habitats de terre ont trois proies le jour et un chasseur, quand il en fallait 80 %. Et les « chasseurs » qui survivent vivent de plantes et d'insectes : par ce qu'ils mangent, il n'y en a qu'un dans les trois mondes. Le monde du lot I ne se joue pas encore dans Lisière (§ 5).
- **Les fondateurs (✗)** : 143, 154 et 122 lignées de la v1 sur 300 ont une descendance vivante ; il en fallait 150 dans chaque série.
- **La stabilité (✗)** : 30, 53 et 42 % des lignées restent dans un facteur 2 sur 19 cycles, quand il en fallait 70 % (la v1 : 80 %). Le monde respire fort : sa biomasse animale monte de 0,3 à 1,5 millions de tonnes au cycle 100 jusqu'à 8,6 à 11,8 au cycle 1 500, puis redescend d'un quart à la moitié.
- **Les extinctions viennent surtout au début** : de 68 à 100 dans les cent premiers cycles, de 18 à 27 après le cycle 1 000.
- **Les ablations (§ 3) trouvent un coupable** : l'arène de quarante lignées, une correction d'I4. Avec six, chaque graine garde de 231 à 251 lignées au cycle 1 000 (contre 147 à 218), et plus de carnivores. L'ordonnanceur fait les séparations (sans lui, de 7 à 14 au lieu de 21 à 57) ; la diète mangée aide.
- **Le coût (✗)** : un cycle coûte, seul sur la machine, de 13,0 à 23,5 s en moyenne (une compilation de 80 à 130 s tous les 50 cycles comprise), quand il fallait moins de 10 s. Le processus tient sous 1,1 Go (✓). Les représentants ont suivi les lignées : de 593 à 902 au cycle 2 000.

## 1. Ce qui a changé

Le monde du lot I est un préréglage, `W.LOT_I` (`lancer.js --lot-i`). Le monde par défaut, parti des six ancêtres du génome, ne change pas : son empreinte au cycle 12 reste `76b5bdf2442477e0`, et les étalons tournent sur lui.

| étape | ce qu'elle fait | interrupteur (l'ablation) |
| --- | --- | --- |
| I1, les fondateurs de la v1 | Les 300 lignées vivantes du monde publié de la v1 (`donnees/v1-lignees.json`, copiées d'un commit nommé) deviennent chacune un génome de développement : sa masse, ses segments et ses membres d'après sa forme, ses membranes si elle nageait, des branchies si elle ne faisait que nager, sa part végétale d'après sa diète (`v1.js`). Chacune part des lieux de la V2 qui répondent à ses biomes (une table de 47 biomes). Elle garde son nom, et le numéro de la v1 dont elle descend. **Ses chasseurs** partent ensemble à 11 % de la biomasse des autres bêtes, la part de la v1 (`chasseurs_part`) : la règle d'avant (le dixième de la densité d'un herbivore de même masse) les faisait partir à 19 %. | `fondateurs: 'genome'` ; `chasseurs_part: null` |
| I2, l'ordonnanceur | Les naissances éprouvées d'un cycle se partagent en crédits : la moitié selon la racine de l'effectif de chaque lignée, l'autre à parts égales, le double pour une lignée de moins de 50 cycles. Les représentants d'une lignée suivent son effectif, de 1 à 10. | `ordonnanceur: false` |
| I3, plus de plafond | Plus de plafond pour les bêtes (40 lignées vivantes jusqu'au lot M). Les plantes ont un plafond par milieu : 1 500 lignées de terre, 500 des eaux. | `lignees: 40` ; `plafond: 'commun'` |
| I4, la diète mangée | La part de chaque catégorie de mets (les plantes, les insectes, la chair) suit ce que la variante a vraiment mangé dans le monde (une moyenne des derniers mois), et non plus seulement ce qu'elle sait prendre dans l'arène. Chaque catégorie garde au moins le dixième de sa part de l'arène, pour qu'elle la cherche encore. | `diete: 'arene'` |
| I4, les territoires sur la chair | La limite des territoires d'une bête qui chasse ne pèse que sur la part de chair de ce qu'elle a mangé cette semaine. Le chasseur pur reste borné comme avant ; l'omnivore qui vit de plantes ne l'est plus. | `territoires: 'diete'` |
| I4, la guilde des insectes | Son refuge (une proie rare se trouve mal) se mesure sur sa biomasse de départ, et non plus sur celle des dernières années, qui baissait avec elle. Chaque zone reçoit, chaque mois, des insectes de la région : un millième de sa biomasse de départ. | `insectes: 'population'` |
| I4, ce que l'arène fait rencontrer | Les rencontres de l'arène (deux proies plus petites, un chasseur plus gros) se tirent parmi les 40 lignées les plus lourdes de l'habitat, pesées par leur biomasse, et non plus parmi les 6 plus lourdes. | `communaute: 6` |
| le contrat 1.4 | Chaque lignée publie la lignée de la v1 dont elle descend (`lignees[].v1` : son identifiant, son nom, son plan de corps dans la v1). Lisière la dessine d'après ce plan. | |

**Pourquoi I4.** I0 (`resultats/lot-i0.md`) avait trouvé deux défauts : la guilde des insectes qui disparaît sans retour, et la limite des chasseurs qui arrête les naissances de toute variante qui chasse un peu dans l'arène. Les essais du monde aux fondateurs de la v1 en ont montré deux autres :
- **la diète de l'arène.** L'arène fait rencontrer à une bête de petites proies de son habitat. Un brouteur d'eau qui les attrape y devenait à moitié chasseur : 41 à 54 % de viande dans sa diète, quand il ne mange dans le monde que 0,4 % de chair. Sa saison des naissances et la limite des territoires suivaient cette diète, et il ne naissait plus ;
- **les six plus lourdes.** Avec 300 lignées, les six plus lourdes d'un habitat sont souvent toutes trop petites pour un chasseur : dans la prairie et la savane, un chasseur de 10 kg n'y voyait aucune proie à sa mesure. Avec 40, il en voit de 14 à 31, et en prend (de 0 à 0,16 dans la prairie).

**Ce que les essais ont donné, avant les séries** (la graine 1, le monde aux fondateurs de la v1) :

| sur 12 cycles | lignées vivantes | dont carnivores (sur 86) | les autres bêtes au cycle 12 |
| --- | --- | --- | --- |
| les règles d'avant I4 | 277 | 74 | 56 000 t |
| les insectes et les territoires corrigés | 277 | 74 | 57 000 t |
| et la diète mangée | 278 | 74 | 59 000 t |
| et les chasseurs à 11 % | 281 | 77 | 32 000 t |
| et les chasseurs à 3 % | 274 | 70 | 32 000 t |
| et les chasseurs à 1 % (sans la diète mangée) | 258 | 55 | 22 000 t |

- Sur 12 cycles, les insectes et les territoires ne changent presque rien : il y a encore des insectes, de 1,5 à 2 millions de t. Ce sont des corrections pour les longues séries (au lot D, les insectes disparaissaient vers le cycle 800).
- Avec trop peu de chasseurs, il en meurt plus : ils sont trop clairsemés pour tenir. La part de la v1 (11 %) en garde le plus.
- Sur 120 cycles (les corrections d'I4 sans la communauté de 40), 242 lignées vivent au cycle 120, dont 46 carnivores ; 8 séparations ; les extinctions ralentissent, de 19 dans les dix premiers cycles à 3 dans les dix derniers. Les bêtes passent de 22 000 à 1,4 million de t : le continent se remplit (le lot M en portait 2 millions).

**Ce qui meurt encore.** Au cycle 50 de cet essai, 33 des 86 carnivores étaient éteints. Ce ne sont pas les plus rares de la v1 (ils y comptaient en médiane 6 400 bêtes, contre 2 900 pour les survivants) : ce sont les petits (0,4 kg en médiane, contre 2,4 kg), qui prennent dans l'arène 2,7 fois moins d'insectes et 5 fois moins de proies. Faute de proies, ils mangent surtout des plantes, qu'ils digèrent mal, et meurent de faim. Les huit serpents de terre de la v1 (sans membres) ont un défaut de plus : la V2 n'a pas de reptation à terre, et un corps sans membres n'y avance qu'à 0,18 m/s, contre 1,2 m/s pour un chasseur à pattes de même masse. Les herbivores, omnivores et filtreurs éteints (17 au cycle 50) étaient rares dans la v1, avec un seul habitat dans la V2.

**Le coût.** Un monde de 300 lignées passait 90 % de son cycle dans le moteur des populations : la chasse (chaque chasseur pèse chaque proie de chaque lieu, chaque semaine) et les saisons des naissances. Trois changements, au bit près (les mêmes empreintes, celle du monde par défaut et celle du monde du lot I repris au cycle 50 et mené au cycle 52, `1e63aa71c66c23d1`), font passer un cycle de ce monde de 19 à 7 s :
- la saison d'une espèce ne se fait que dans les lieux où on la lit ;
- la gamme de tailles d'un chasseur se garde le temps d'un pas ;
- les poids des chasseurs sur les proies d'un lieu sont dans un tableau à plat.

Tous les 50 cycles, le compilateur fait les fiches des 300 lignées : environ 110 s.

**Les étalons** (`etalons.js`, « 2 bis » et « 4 quater ») : 179 sur 179 tiennent, dont quatre nouveaux pour I4 :
- **la diète** : un chasseur que l'arène dit à 96 % de chair, qui n'a mangé que des feuilles, n'en garde que 9 % (le dixième de sa part de l'arène) ;
- **les territoires** : un lièvre qui mangerait 40 % d'insectes, seul dans une prairie sans insectes, a 410 616 petits en un an sur la chair mangée, aucun sur toute la diète ;
- **un chasseur pur sans proies** ne se reproduit pas, sous les deux règles ;
- **la guilde des insectes**, vidée, revient : 4,7 % de ses insectes de départ deux ans après, 10,7 % trois ans après (elle double à peu près chaque année) ; sans la règle, jamais.

## 2. Les critères

Les critères du lot I sont dans le protocole (version 12, `47b6ee45cf20`), scellés avant les séries. Les séries sont celles du monde du lot I (`lancer.js --lot-i`, le code du commit `6c008a2`), trois graines, 2 000 cycles chacune. La machine qui les faisait tourner a été reprise trois fois en chemin ; chaque série a repris de son dernier point de reprise, au bit près (le lot G0 : `reprise.js`). Les empreintes au cycle 2 000 : `4686e47c7e1753a7`, `509e1df5d7ebc695`, `5f1515ef0816b5d3`. Le juge est `loti.js` (le détail : `resultats/lot-i/juge.md`).

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✓ | diversite-i | validation | graine 1 : 188 lignées animales, un indice de Shannon de 3.7 · graine 2 : 238 lignées animales, un indice de Shannon de 4.9 · graine 3 : 156 lignées animales, un indice de Shannon de 3.26 |
| ✗ | fondateurs-i | validation | graine 1 : 143 lignées de la v1 sur 300 ont une descendance vivante · graine 2 : 154 lignées de la v1 sur 300 ont une descendance vivante · graine 3 : 122 lignées de la v1 sur 300 ont une descendance vivante |
| ✗ | chasseurs-i | validation | graine 1 : 12 lignées de chasseurs, 375 734 t, 4.72 % de la biomasse des autres · graine 2 : 13 lignées de chasseurs, 365 043 t, 6.36 % de la biomasse des autres · graine 3 : 4 lignées de chasseurs, 142 009 t, 3.63 % de la biomasse des autres |
| ✓ | separations-i | guide | graine 1 : 11 séparations entre des lieux presque disjoints (sur 66) · graine 2 : 35 séparations entre des lieux presque disjoints (sur 97) · graine 3 : 10 séparations entre des lieux presque disjoints (sur 48) |
| ✓ | cohabitation-i | guide | graine 1 : 54 lignées nées avant le cycle 1500 par zone de terre (la médiane ; au plus 88) · graine 2 : 63.5 lignées nées avant le cycle 1500 par zone de terre (la médiane ; au plus 129) · graine 3 : 27 lignées nées avant le cycle 1500 par zone de terre (la médiane ; au plus 94) |
| ✗ | stabilite-i | validation | graine 1 : 30 % de 177 lignées dans un facteur 2 sur 19 cycles · graine 2 : 53 % de 230 lignées dans un facteur 2 sur 19 cycles · graine 3 : 42 % de 148 lignées dans un facteur 2 sur 19 cycles |
| ✗ | lisiere-i | guide | graine 1 : 31 % de 13 habitats de terre ont trois proies et un chasseur (manquent : savane, desert, grotte, montagne, sommets, glacier, steppe, desert-froid, toundra) · graine 2 : 57 % de 14 habitats de terre ont trois proies et un chasseur (manquent : grotte, montagne, cote, glacier, desert-froid, toundra) · graine 3 : 0 % de 13 habitats de terre ont trois proies et un chasseur (manquent : foret, savane, marais, cote, desert, steppe, falaise, grotte, montagne, desert-froid, glacier, taiga, toundra) |
| ✗ | cout-i | garde-fou | graine 1 : 15.6 s par cycle, 926 Mo au plus haut · graine 2 : 23.51 s par cycle, 1102 Mo au plus haut · graine 3 : 13.02 s par cycle, 916 Mo au plus haut |

**Ce qui tient.**
- **La diversité.** Le nombre de lignées baisse vite au début (de 300 à 258 à 276 au cycle 10, à 200 à 238 au cycle 100), puis tient : de 182 à 196 dans la graine 1 entre les cycles 500 et 2 000, de 215 à 238 dans la graine 2, de 146 à 156 dans la graine 3 (relevés tous les 100 cycles). Dans les trois, il remonte un peu à la fin : les séparations (de 48 à 97 par série) compensent les extinctions tardives (de 18 à 27 après le cycle 1 000).
- **La cohabitation.** Ce n'était pas acquis : au lot D, une lignée en excluait d'autres. Ici, une zone de terre porte en médiane de 27 à 64 lignées anciennes, et jusqu'à 88 à 129.
- **Les séparations.** Il y en a de 10 à 35 par série entre des lieux presque disjoints (un chevauchement sous 0,2) : les barrières du lot G et les eaux du lot M séparent.

**Ce qui échoue.**
- **Les chasseurs.** Les carnivores de la v1 partent à 11 % de la biomasse des autres bêtes (la part de la v1) ; la plupart meurent dans les premiers cycles. Les survivants sont peu nombreux, mais pas maigres : leur biomasse fait de 3,6 à 6,4 % de celle des autres, entre la Terre (environ 1 %) et la v1 (11 %). Ce qui manque, c'est le nombre de lignées. I0 avait trouvé pourquoi les petits chasseurs meurent : ils prennent peu dans l'arène, et vivent mal de plantes (`resultats/lot-i0.md`).
- **Lisière.** Son critère suit celui des chasseurs : dans la graine 3, aucun habitat de terre n'a un chasseur de 100 bêtes ; dans la graine 2, la plus riche, il en manque dans six habitats sur quatorze (la grotte, la montagne, la côte, le glacier, le désert froid, la toundra).
- **Les fondateurs.** Il en fallait la moitié ; une graine y arrive (154), deux non (143, 122). Ceux qui s'éteignent sont d'abord les carnivores (de 73 à 82 sur 86), puis la moitié des omnivores (de 40 à 55 sur 91) et des filtreurs (de 7 à 10 sur 14) ; les herbivores tiennent (de 73 à 83 sur 108 vivent encore).
- **Le coût.** Seul sur la machine, un cycle du monde au cycle 2 000 coûte 15,6, 23,5 et 13,0 s en moyenne, la compilation comprise (82 à 132 s, tous les 50 cycles) ; sans elle, de 12 à 21 s. Au début des séries, il coûtait 7 s (§ 1). Le monde a grossi : l'ordonnanceur donne à une lignée nombreuse jusqu'à dix représentants, et il y en a 715, 902 et 593 au cycle 2 000, contre 300 au départ. Chaque représentant est une espèce du moteur des populations, et chaque chasseur pèse chaque proie de chaque lieu. La mémoire tient : de 916 à 1 102 Mo.
- **La stabilité.** La v1 est un monde calme : 80 % de ses lignées restent dans un facteur 2 sur 19 cycles. La V2 ne l'est pas : la biomasse animale monte de 0,3 à 1,5 Mt au cycle 100 jusqu'à 8,6 à 11,8 Mt au cycle 1 500, puis redescend de 24 à 53 % au cycle 2 000. Ce n'est pas un défaut du juge : ce sont des cycles de populations, que la v1 ne connaît pas.

## 3. Les ablations

Douze mondes de 1 000 cycles : quatre conditions, trois graines (`resultats/lot-i/ablations/`), tous finis. Chacune retire une chose au monde du lot I :
- **avant I4** : les règles d'avant les corrections d'I4 (la diète de l'arène, la guilde des insectes d'avant, la limite des territoires sur toute la diète, une arène de six lignées, les chasseurs au dixième de la densité d'un herbivore) ;
- **une arène de six** (`communaute: 6`) : l'arène ne fait rencontrer que les six lignées les plus lourdes de l'habitat ;
- **sans ordonnanceur** : une naissance éprouvée par lignée et par cycle ;
- **la diète de l'arène** : la part de chaque mets suit ce que la bête sait prendre dans l'arène, et non ce qu'elle a mangé.

Toutes les ablations sont jugées au cycle 1 000, contre les séries au même cycle (`loti.js --ablations`, `resultats/lot-i/juge.md`).

**La vie :**

| condition | graine | lignées au cycle 1 000 | séparations · extinctions | biomasse (moyenne des cycles 500 à 1 000) | Shannon au cycle 1 000 |
| --- | --- | --- | --- | --- | --- |
| le lot I (la référence) | 1 | 189 | 40 · 151 | 5.63 Mt | 3.66 |
| le lot I (la référence) | 2 | 218 | 57 · 139 | 10.85 Mt | 4.55 |
| le lot I (la référence) | 3 | 147 | 21 · 174 | 5.91 Mt | 3.71 |
| avant-i4 | 1 | 218 | 46 · 128 | 2.75 Mt | 3.9 |
| avant-i4 | 2 | 225 | 35 · 110 | 4.52 Mt | 4.43 |
| avant-i4 | 3 | 226 | 56 · 130 | 4.13 Mt | 4.43 |
| communaute-6 | 1 | 236 | 54 · 118 | 8.08 Mt | 4.33 |
| communaute-6 | 2 | 251 | 70 · 119 | 12.35 Mt | 4.93 |
| communaute-6 | 3 | 231 | 72 · 141 | 16.14 Mt | 4.67 |
| diete-arene | 1 | 186 | 39 · 153 | 4.80 Mt | 3.35 |
| diete-arene | 2 | 170 | 35 · 165 | 6.18 Mt | 4 |
| diete-arene | 3 | 128 | 20 · 192 | 4.56 Mt | 3.33 |
| sans-ordonnanceur | 1 | 189 | 7 · 118 | 9.09 Mt | 4.24 |
| sans-ordonnanceur | 2 | 210 | 14 · 104 | 15.99 Mt | 4.53 |
| sans-ordonnanceur | 3 | 144 | 9 · 165 | 7.66 Mt | 3.85 |

**Les chasseurs** (les fondatrices carnivores de la v1 encore vivantes au cycle 1 000, et les lignées qui descendent d'une carnivore ; lus dans l'historique de chaque monde) :

| condition | graine | lignées au cycle 1 000 | fondatrices carnivores de la v1 vivantes (sur 86) | lignées qui descendent d'une carnivore |
| --- | --- | --- | --- | --- |
| lot I | 1 | 189 | 16 | 16 |
| lot I | 2 | 218 | 16 | 16 |
| lot I | 3 | 147 | 5 | 5 |
| avant-i4 | 1 | 218 | 22 | 24 |
| avant-i4 | 2 | 225 | 25 | 27 |
| avant-i4 | 3 | 226 | 13 | 13 |
| communaute-6 | 1 | 236 | 22 | 26 |
| communaute-6 | 2 | 251 | 19 | 23 |
| communaute-6 | 3 | 231 | 17 | 17 |
| diete-arene | 1 | 186 | 14 | 14 |
| diete-arene | 2 | 170 | 5 | 5 |
| diete-arene | 3 | 128 | 2 | 2 |
| sans-ordonnanceur | 1 | 189 | 23 | 25 |
| sans-ordonnanceur | 2 | 210 | 27 | 28 |
| sans-ordonnanceur | 3 | 144 | 17 | 17 |

**L'arène de quarante lignées dessert le monde.** Avec une arène de six, comme avant I4 :
- **chaque graine garde plus de lignées** : de 231 à 251, contre 147 à 218 ;
- **elles se séparent plus** : de 54 à 72 séparations, contre 21 à 57 ;
- **il s'en éteint moins** : de 118 à 141, contre 139 à 174 ;
- **le monde pèse plus**, de 8,1 à 16,1 Mt (contre 5,6 à 10,9), et **son indice de Shannon est plus haut** : de 4,3 à 4,9, contre 3,7 à 4,6 ;
- **il reste plus de carnivores** dans deux graines sur trois : 22 et 17, contre 16 et 5 (19 contre 16 dans la troisième).

La communauté de quarante était la correction d'I4 qui devait aider les chasseurs : avec six, un chasseur de 10 kg ne voyait aucune proie à sa mesure dans la prairie. Elle les aide moins qu'elle ne nuit au reste. Ce qui le fait n'est pas mesuré ici. Une hypothèse : avec quarante lignées, l'arène tire plus souvent un chasseur pour chaque bête, et le risque mesuré de chacune monte.

**Les règles d'avant I4, toutes ensemble**, gardent aussi plus de lignées (de 218 à 226), avec moins d'extinctions (de 110 à 130). Mais le monde y pèse deux fois moins (de 2,8 à 4,5 Mt) : la guilde des insectes s'y vide, et les territoires y arrêtent les naissances de qui chasse un peu (I0). Les carnivores y tiennent un peu mieux (de 13 à 25).

**Sans ordonnanceur**, une naissance éprouvée par lignée et par cycle :
- **les séparations s'effondrent** : de 7 à 14, contre 21 à 57. Ce sont les naissances que l'ordonnanceur donne aux lignées nombreuses qui font les espèces nouvelles ;
- **il s'en éteint moins** (de 104 à 165), et le nombre de lignées est le même (de 144 à 210) ;
- **il reste plus de carnivores** : de 17 à 27, contre 5 à 16. L'ordonnanceur partage les naissances selon l'effectif ; les chasseurs, rares, en reçoivent moins, et s'adaptent moins vite.

**La diète de l'arène, à la place de la diète mangée**, fait le pire : moins de lignées (de 128 à 186), plus d'extinctions (de 153 à 192), et moins de carnivores (de 2 à 14). La diète mangée est la correction d'I4 qui aide.

**Ce que les ablations disent au lot suivant :**
- revenir à une arène de six lignées, ou plutôt choisir les rencontres autrement (des proies à la mesure de chaque chasseur, sans faire rencontrer plus de chasseurs aux autres) ;
- garder l'ordonnanceur pour les séparations, mais donner aux lignées rares, et d'abord aux chasseurs, de quoi s'adapter ;
- garder la diète mangée.

Une seule série par graine et par condition : seuls comptent les effets lus dans les trois graines. Ceux-là le sont.

## 4. La table de parité

La v1 contre le monde du lot I (`resultats/parite.md`, `parite.js`) :

| mesure | v1, cycle 67 | V2, lot I (graines 1, 2, 3), cycle 2 000 |
| --- | --- | --- |
| lignées animales vivantes | 300 | 188, 238, 156 |
| lignées animales par lieu (médiane) | 23 par parcelle | 72, 110,5, 36,5 par zone |
| lieux jouables pour Lisière (son banc : 3 proies le jour, 1 chasseur la nuit) | 23 sur 28 | 1 sur 17, 0 sur 14, 0 sur 16 |
| chasseurs la nuit, par lieu (médiane) | 3 | 0, 0, 0 |
| lignées de plantes | 631 | 1 998, 1 956, 1 808 |
| diversité (Shannon) | 4,49 | 3,7, 4,9, 3,25 |
| stabilité (dans un facteur 2 sur 19 cycles) | 80 % | 63, 62, 61 % |
| populations qui portent une mémoire des joueurs | 162 | 0 (le lot J) |
| mémoire du processus | 1 045 Mo | de 1 293 à 1 451 Mo (en série) |

- **Pour la première fois, la V2 dépasse la v1 par lieu** : de 36 à 110 lignées animales par zone, contre 23 par parcelle. Le seuil de bascule en demandait 10.
- **Le monde en compte moins** : de 156 à 238, contre 300 ; le seuil de bascule en demandait 100 de terre.
- **Mais Lisière n'y a pas ses nuits.** Son banc compte pour chasseur une bête qui vit de chair, ou un omnivore d'au moins 15 kg, et la nuit celle qui a l'ouïe nocturne ou l'écho. Il n'en trouve presque aucune. Le juge du lot I, plus large (un chasseur : une part végétale sous un tiers, au moins 100 bêtes dans l'habitat), en trouve dans 31 et 57 % des habitats de deux graines.
- **La stabilité** se mesure ici comme dans la v1 (toutes les lignées des 19 derniers cycles) : de 61 à 63 %. Le juge ne compte que celles d'au moins 1 000 bêtes, présentes à chacun des 19 cycles : de 30 à 53 %.


## 5. Le monde du lot I dans Lisière

**Il ne s'y joue pas encore.** Lisière n'ouvre une partie que dans un lieu qui a au moins une proie et un chasseur la nuit. Il compte pour chasseur une bête dont la diète tient pour moitié au moins de proies, ou un omnivore d'au moins 15 kg (son traducteur, `scripts/orvane_v2.gd`, d'après le régime de la fiche : ce que la bête prend dans l'arène). Dans les mondes du lot I, il n'en trouve presque pas :

| graine | lignées qui vivent surtout de proies (fiche) | omnivores d'au moins 15 kg | « chasseurs » du juge (le gène : part végétale sous un tiers) |
| --- | --- | --- | --- |
| 1 | 0 | 1 | 12 |
| 2 | 1 (Elmu, 2,8 kg, 77 % de proies) | 0 | 13 |
| 3 | 0 | 0 | 4 |

- **Les chasseurs du juge ne chassent presque pas.** Leurs gènes les disent mangeurs de chair ; dans l'arène, ils vivent de plantes et d'insectes. C'est ce que I0 avait vu chez les petits carnivores de la v1, qui meurent : ceux qui survivent sont ceux qui ont trouvé à manger autre chose.
- **Sur le continent de la graine 1**, la prairie où l'on s'éveille n'a pas de chasseur de nuit : le jeu refuse d'y ouvrir une partie (« Aucune bête de ce lieu… »). Son essai le montre (449 vérifications sur 451). Un seul lieu sur dix-sept serait jouable (la table de parité).
- **Lisière garde donc le continent du lot M**, qui se joue. Régler le jeu pour qu'il accepte des insectivores comme chasseurs de nuit serait régler le résultat.
- **L'instantané est prêt** pour le jour où le monde aura ses chasseurs. Les instantanés des séries sont au contrat 1.3 : le code figé des séries (le commit `6c008a2`) précède le contrat 1.4. Celui de la graine 1 est refait au contrat 1.5 depuis le monde gardé au cycle 2 000 (`resultats/lot-i/lisiere/graine-1.json`), sans rien recompiler : les fiches sont dans l'état, et l'empreinte du monde repris est celle de la série. Il porte, pour chacune de ses 188 lignées, la lignée de la v1 dont elle descend : Lisière les dessine d'après leur plan de la v1, et il les lit (son essai : 188 sur 188).

## 6. Ce que le lot I ne dit pas, et ce qu'il faudrait faire

- **Les chasseurs.** C'est le défaut du lot : de 4 à 13 lignées survivent sur 86, et elles vivent de plantes ; Lisière n'a pas ses nuits. Ils meurent surtout tôt. I0 et I4 en ont trouvé des causes (les petits chasseurs prennent peu dans l'arène et vivent mal de plantes ; trop nombreux au départ, ils mangent leurs proies), et I4 en a corrigé une part. Les ablations le disent en partie : l'arène de quarante lignées les dessert, l'ordonnanceur aussi (§ 3). Il faudrait mesurer, chasseur par chasseur, ce qui les tue : la faim, la place, les proies qui fuient.
- **Le coût.** Un cycle coûte de 13 à 23 s seul, au lieu de moins de 10 : les représentants ont suivi les lignées (de 593 à 902). C'est un risque pour le service en ligne (le lot K). Trois voies : moins de représentants par lignée (l'ordonnanceur en donne jusqu'à dix), l'arène sur plusieurs cœurs (le lot A : 2,2 fois plus vite sur cette machine), une compilation moins fréquente.
- **La stabilité.** Le monde fait des cycles de populations que la v1 ne fait pas. Ce n'est pas un défaut à corriger en soi, mais la mesure de la v1 ne leur convient pas : il faudrait la mesurer sur des fenêtres plus longues.
- **Les serpents de terre** de la v1 (huit lignées) ne rampent pas : la V2 n'a pas de reptation à terre.
- **Les séries ont été reprises** trois fois, la machine qui les faisait tourner ayant été rendue. La reprise est au bit près ; les rapports le disent (`repris_au`).

