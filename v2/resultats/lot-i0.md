# I0 : comprendre l'exclusion

28 novembre 2026. C'est la première étape du lot I (`REMPLACER-LA-V1.md`). Avant de rien changer, il faut comprendre pourquoi la V2 a si peu de lignées animales : de 11 à 20 au lot M, contre 300 dans la v1.

Ce rapport n'apporte pas de code nouveau au moteur. Il lit :
- les séries du lot M ;
- la graine 3 du lot D, rejouée avec son propre code pour voir ce que faisaient ses lignées ;
- le code d'aujourd'hui, avec les mêmes compteurs, sur les mondes du lot M et sur un monde dont les fondateurs sont les lignées de la v1.

**En bref.**

- **Ce n'est pas la concurrence.** Dans la graine 3 du lot D, les seize petits brouteurs de la famille du rampeur (de 14 à 84 g) ne sont pas chassés par les trois grands (de 6,6 à 8,1 kg).
  - Ils vivent ailleurs : leurs zones recouvrent celles des survivantes de 5 à 28 % seulement.
  - Ils ont de quoi manger : leur condition d'énergie vaut 0,98, et la limite de leur place ne joue pas.
  - Ils ne naissent plus : pendant la saison, leur condition de naissance vaut 0 dans dix lignées sur seize, et 0,16 au plus dans les autres. Ils meurent surtout de vieillesse, d'environ 3 % par cycle, jusqu'au dernier.
- **Les insectes ont disparu, et une règle a fait le reste.**
  - La guilde des insectes du monde tombe de 193 000 t au cycle 500 à zéro au cycle 800, et ne revient jamais. Au lot D, elle disparaît dans les trois graines.
  - Le moteur traite en chasseur toute variante dont la diète de l'arène a plus de 30 % de chair, insectes compris. Un chasseur ne se reproduit plus quand il demande déjà à ses proies le tiers de ce qu'elles peuvent donner : ses territoires.
  - Sans insectes, cette limite vaut zéro. Une variante qui chassait les insectes dans l'arène ne naît plus, même quand elle vit de plantes dans le monde.
- **Les maladies ne tuent pas les petits.** Elles touchent de 0 à 15 % des grands, et les tiennent ; chez les petits, trop clairsemés, jamais plus de 1,2 %.
- **Le lot M dit la même chose.** Dix de ses 19 extinctions sont des « insectivores ». La règle des territoires est toujours là, telle quelle. Au cycle 2 000, les vrais chasseurs vivent à leur limite (de 0,11 à 0,23), comme prévu. Les variantes mangeuses d'insectes des familles du rampeur, elles, ont souvent une limite nulle.
- **Les séparations sont rares**, et de plus en plus (§ 1). Le nuage des représentants d'une lignée reste d'un seul tenant : ses abondants sont à 0,65 l'un de l'autre en moyenne, sous la compatibilité de 1,2. Le budget de l'arène ne donne qu'environ 18 naissances éprouvées par cycle, pour tout le monde.
- **Les fondateurs de la v1 : les carnivores meurent de faim** (§ 3). Dans un monde dont les fondateurs sont les 300 lignées de la v1, 287 vivent après six cycles. Onze des treize éteintes sont des carnivores. Chez ceux qui vivent :
  - la faim tue 26 fois plus que l'âge (la médiane) ;
  - leurs naissances ne valent que 3 % des morts de leurs adultes ;
  - la règle des territoires n'y est pour rien : elle vaut 1 pour plus de la moitié d'entre eux.

  Ils partent trop nombreux pour leurs proies : 19 % de la biomasse des autres bêtes au départ, et encore 10 % après six cycles. La v1 en porte 11 %, la Terre environ 1 %.
- **Ce que le lot I en tire** (§ 4) :
  - des insectes qui ne disparaissent pas ;
  - des territoires qui ne pèsent que sur la chair qu'une bête mange vraiment ;
  - des chasseurs à la mesure de leurs proies, quand le monde commence ;
  - un ordonnanceur pour le budget de l'arène.

## 1. Le lot M : des séparations rares, des filles qui ne grandissent pas

Les sondes (§ 5) lisent les séries du lot M et leurs états au cycle 2 000. Une extinction est rangée ainsi :
- **petite** : la lignée n'a jamais dépassé 10 000 bêtes ;
- **remplacée** : une parente proche (sa mère, une sœur, une fille) a grandi d'au moins deux fois dans les 200 cycles d'avant ;
- **déclin** : sinon, sa famille baisse avec elle.

| graine | séparations (par tranches de 500 cycles) | extinctions : petites · remplacées · déclin | transformations (toute la lignée dérive) | lignées au cycle 2 000 |
| --- | --- | --- | --- | --- |
| 1 | 14 (11 · 3 · 0 · 0) | 9 : 4 · 4 · 1 | 10 | 11 |
| 2 | 21 (4 · 4 · 10 · 3) | 7 : 1 · 3 · 3 | 11 | 20 |
| 3 | 10 (5 · 2 · 2 · 1) | 3 : 0 · 2 · 1 | 4 | 13 |

- **Toutes les séparations sont sexuées.** Toutes les extinctions touchent la famille du rampeur, sauf, dans la graine 1, le premier brouteur. **Aucune lignée d'eau ne s'éteint.**
- **Dix extinctions sur 19 sont des insectivores** : leur épithète, qui dit ce qu'elles mangent le plus, est « insectivore » (Arthi, Gatesni, Elzu, Luvelna et Berthimo dans la graine 1 ; Tesluqui, Niro, Quizu et Elom dans la 2 ; Thinaga dans la 3).
- **Des filles qui ne grandissent jamais** : 5 extinctions sur 19. Une lignée fille naît dès que sa part dépasse 50 bêtes. Celles-ci s'éteignent de 6 à 119 cycles après leur naissance, et la plus grande n'a jamais compté plus de 8 856 bêtes (Arthi : 6 cycles, et 119 bêtes au plus ; Lugavel : 20 cycles ; Niro : 29). Ce n'est pas une exclusion : elles n'ont jamais tenu.
- **Des remplacements dans la famille** : 9 sur 19.
  - Ces lignées avaient compté des millions de bêtes : Nicri 277 millions, Quizu 208, Sofamo 73.
  - Dans les 200 cycles avant leur fin, une parente proche, de la même niche, grandit de 5 à plus de 1 000 fois. Par exemple, Zuvel, « brouteur des marais », s'éteint pendant que sa sœur Faka passe de 3 millions à 3,5 milliards de bêtes.
  - La place se prend dans la famille.
- **Des déclins** : 5 sur 19, où la famille proche baisse aussi (Tesluqui et Thinaga, des insectivores de 11 à 15 millions de bêtes).
- **Les séparations ralentissent.** Dans la graine 1, il y en a onze dans les 500 premiers cycles, et aucune après le cycle 1 000.

**Pourquoi si peu de séparations : le nuage d'une lignée.** Une lignée de la V2 est un petit nuage de représentants : au plus dix établis et dix nouveaux venus (`REGLES.variantes`). Une lignée sexuée (toutes le sont) se sépare quand ses représentants abondants (plus de 5 % de ses bêtes) forment deux groupes dont aucune paire ne se croise, c'est-à-dire à plus de 1,2 l'une de l'autre (`REGLES.compatibilite`). Au cycle 2 000 :
- dans les 44 lignées vivantes des trois graines, la plus grande distance entre deux représentants abondants vaut 0,65 en moyenne ; elle ne passe 1,2 que dans trois lignées ;
- les nouveaux venus naissent des abondants, par croisement (95 % des naissances éprouvées) et par mutation. Ils remplissent l'espace entre les groupes, et le nuage reste d'un seul tenant.

**Le budget.** Un cycle a 120 épreuves dans l'arène (`REGLES.budget`), et une naissance en coûte 6 : six mutants sont éprouvés, et le meilleur entre. 88 % du budget va aux naissances, soit de 17 à 18 naissances éprouvées par cycle, pour tout le monde.
- Avec 11 à 20 lignées, chacune en a à peu près une par cycle.
- Avec les 300 lignées de la v1, une sur quinze en aurait une.

## 2. La graine 3 du lot D : seize lignées éteintes, une seule règle

**Ce que dit la série** (`resultats/lot-d.md`) : la famille du rampeur s'y divise 18 fois, puis, du cycle 1 023 au cycle 1 519, seize de ses lignées s'éteignent l'une après l'autre. Au lot D, les ablations avaient montré que la radiation tenait au hasard. Restait à savoir ce qui tuait ses lignées.

**La sonde.** Le monde est rejoué avec le code du lot D (le commit `8b89a7a`, dans un arbre à part), du cycle 1 au cycle 1 530. Ce sont les mêmes séparations, aux mêmes cycles. Deux passages :
1. Tous les dix cycles, du cycle 600 au cycle 1 530, ce que fait chaque lignée : ses bêtes par zone, ce qu'elle mange, sa masse, ses malades, ses naissances et ses morts.
2. Une copie du moteur des populations, avec des compteurs qui ne changent rien au monde, du cycle 880 au cycle 1 200. Elle note ce qui borne les naissances de chaque adulte, à chaque semaine et dans chaque lieu :
   - s'il est actif, et si c'est sa saison ;
   - sa condition d'énergie ;
   - sa place : la part de la production de ses plantes qu'il demande déjà ;
   - ses territoires, s'il chasse ;
   - et s'il meurt de faim ou d'âge.

   Le monde reste le même qu'au premier passage, à 10⁻¹⁵ près.

**Au cycle 1 000, dix-huit lignées, toutes de brouteurs.** Toutes mangent des plantes, et rien d'autre.
- **Trois grands**, Kaarel, Ommo et Rothi (de 6,6 à 8,1 kg). Ils vivent dans les 40 zones, de 7 à 50 millions de bêtes chacun.
- **Quinze petits** de la famille du rampeur (de 14 à 84 g), dans 2 à 23 zones. Ils ont de 4 à 6 302 bêtes chacun. Avant le cycle 800, ils en avaient des millions : Zuvel 80 millions au cycle 670, Velthimo 16 millions au cycle 600.
- Au cycle 1 530, il reste cinq lignées : les trois grands, et deux petits, Gadra (379 millions de bêtes) et sa fille Quites (187 millions).

**Les petits ne sont pas chassés par les grands.**
- **Ils vivent ailleurs** : de 5 à 28 % de leurs bêtes seulement sont là où vivent les survivantes. Les brouteurs des falaises, dans 5 zones, en ont 6 %.
- **Ils ont de quoi manger.** Leur condition d'énergie vaut 0,98 en moyenne, de 0,75 à 1 : leur réserve est pleine. La limite de leur place ne joue pas (1,00) : ils demandent moins de 5 % de leurs plantes.
- **Les maladies ne les touchent pas.** Chez les petits, il n'y a jamais plus de 1,2 % de malades. Les grands en portent de 0 à 15 % selon la saison, et elles les tiennent avec leur place : depuis le cycle 780, Kaarel va et vient entre 52 et 90 millions de bêtes.

**Ils ne naissent plus.**
- Pendant leur saison, la condition de naissance des petits vaut 0,00 dans dix lignées sur seize, et 0,01 à 0,16 dans les six autres. Celle des grands vaut 0,59, bornée par leur place, ce qui les tient.
- Ils meurent surtout de vieillesse : la faim ne fait que 27 % de leurs morts.
- Sans naissances, une lignée perd environ 3 % de ses bêtes par cycle. Zuvel passe de 125 000 bêtes au cycle 900 à 3 500 au cycle 1 020 ; Tesso, de 3 500 à 5 au cycle 1 100.

**Ce qui les en empêche : la règle des territoires.** Leur condition d'énergie et leur place valent à peu près 1, et leur condition de naissance vaut 0. Le seul facteur qui reste est celui des chasseurs (`populations.js`) :
- une variante dont la diète a plus de 30 % de chair, insectes compris, est traitée en chasseur ;
- un chasseur ne se reproduit plus quand il demande déjà à ses proies le tiers de ce qu'elles peuvent donner (`K.territoire`) ;
- la diète d'une variante vient de ce qu'elle sait prendre dans l'arène, où il y a des insectes. Ce n'est pas ce qu'elle mange dans le monde, où elle trouve des plantes.

**Et les insectes avaient disparu.** La guilde des insectes du monde (`INSECTES`, des bêtes de 3 g qui vivent des feuilles) passe de 235 000 t au cycle 300 à 193 000 au cycle 500, puis 37 000 au cycle 600, 3 000 au cycle 750, et zéro au cycle 800, jusqu'au cycle 2 000.
- Dans le même temps, les bêtes passent de 2 000 à 855 000 t. Celles qui vivent surtout d'insectes ne pèsent jamais plus de 700 t. Ce qui a vidé la guilde (les mangeurs mixtes, ou les brouteurs qui prennent ses feuilles) n'est pas mesuré ici.
- Ce n'est pas propre à la graine 3 : au lot D, la guilde disparaît dans les trois graines (aux cycles 1 000 et 1 250 dans les graines 1 et 2).
- C'est une population comme les autres. À zéro partout, rien ne la ramène. Et son refuge (une proie rare se trouve mal) se mesure sur sa biomasse des dernières années (`b0`), qui baisse avec elle : il ne la protège pas d'un déclin lent.
- Sans insectes, leur limite de territoire vaut zéro : toute variante qui chassait les insectes dans l'arène ne naît plus, même en vivant de plantes.

**Les deux petits qui survivent.** Gadra et Quites ont, par moments, une condition de naissance qui s'ouvre, de 0,07 à 0,60 entre les cycles 1 020 et 1 100. Gadra passe alors de 345 bêtes à 50 000. Il retombe à 48 bêtes au cycle 1 350, puis gagne 379 millions de bêtes au cycle 1 530. Ce sont aussi les deux lignées qui ont une panse (le lot D, § 2). Une panse digère mieux les plantes, et fait baisser la part de chair de la diète, peut-être sous 30 %. Ce lien n'est pas mesuré ici.

**La leçon.** L'exclusion de la graine 3 n'est pas une lutte entre lignées. Deux défauts du moteur la font :
- une guilde de proies qui peut disparaître sans retour ;
- une limite de chasseur qui frappe toute la reproduction d'une bête qui ne mange qu'un peu de chair, et pas du tout dans le monde.

## 3. La même règle aujourd'hui, et les fondateurs de la v1

**Les mondes du lot M au cycle 2 000.** La même sonde, sur le code d'aujourd'hui (copié, avec les compteurs) : trois cycles depuis l'état entier de chaque série.
- Les insectes sont là : de 1,7 à 3,2 millions de t.
- **Les vrais chasseurs vivent à leur limite**, comme prévu : leur facteur de territoire vaut de 0,11 à 0,23 (Rovelna, Luso et Rothi, les chasseurs de 9 à 11 kg ; les chasseurs d'eau, de 2,8 à 3 kg).
- **Dans les familles du rampeur, les variantes mangeuses d'insectes ont une limite nulle.** Dans la graine 2, les huit lignées du rampeur sont des brouteurs des marais de 18 à 44 g, de 1,5 à 13 milliards de bêtes chacune. Les variantes dont la diète de l'arène a plus de 30 % de chair n'y naissent pas (0,00). Les lignées tiennent par leurs autres variantes : leur condition vaut de 0,25 à 0,69. La règle trie donc, dans chaque lignée, contre la chair.
- Elludra (« insectivore des marais », 11 g, 840 bêtes) et Naber (34 g, 350 bêtes), dans la graine 1, ont des conditions de 0,05 et 0,02 : ce sont les prochaines « petites » extinctions.

**Les fondateurs de la v1.** Un monde de la graine 1, dont les fondateurs sont les 300 lignées de la v1 incarnées (le lot I, I1), avec l'ordonnanceur (I2) et sans plafond (I3). Après six cycles, 287 lignées vivent :

| régime dans la v1 | lignées | vivantes au cycle 6 |
| --- | --- | --- |
| herbivores | 108 | 107 |
| omnivores | 91 | 91 |
| carnivores | 86 | 75 |
| filtreurs | 14 | 13 |
| détritivore | 1 | 1 |

- Des treize éteintes, onze sont des carnivores. Les deux autres sont un filtreur des abysses et un brouteur de torrent. Sept des treize vivaient dans les abysses (quatre) ou les torrents (trois) : la V2 n'a pas d'abysses, et ses torrents sont rares (le lot M, § 6).
- **Les carnivores meurent de faim.** Chez les 75 qui vivent (les médianes) :
  - la faim tue 26 fois plus que l'âge (de 7 à 39 fois pour la moitié d'entre eux) ;
  - pendant leur saison, leur condition d'énergie vaut 0,66 ;
  - leurs naissances ne valent que 3 % des morts de leurs adultes ;
  - leur saison des naissances ne couvre que 8 % de leurs semaines.
- **Ce n'est pas la règle des territoires** : sa limite vaut 1 pour plus de la moitié d'entre eux, et 0,92 pour les trois quarts.
- **Ils sont trop nombreux pour leurs proies.** Leur densité de fondation (le dixième de celle d'un herbivore de même masse, `fondateursV1`) les fait partir à 19 % de la biomasse des autres bêtes. Après six cycles de faim, ils pèsent encore 3 000 t, 10 % de celle des autres (30 000 t). La v1 en porte 11 % (ses populations publiées). Sur Terre, 10 000 kg de proies nourrissent environ 90 kg d'une espèce de carnivore (Carbone et Gittleman 2002).

## 4. Ce que le lot I en tire

Chaque point a son interrupteur et son ablation, comme le reste du lot I.
- **Des insectes qui ne disparaissent pas.** Ce sont des guildes, pas des lignées, et la v1 en a plusieurs. Une guilde ne doit pas s'éteindre pour toujours parce qu'une radiation l'a mangée :
  - un refuge mesuré sur la biomasse de départ, et non sur celle des dernières années ;
  - et une immigration depuis les zones voisines.
- **Des territoires qui ne pèsent que sur la chair.** Une bête ne défend un territoire de chasse que pour la part de chair qu'elle mange vraiment dans le monde, et non pour celle qu'elle sait prendre dans l'arène. Sa limite de naissance n'en prend que cette part. Le chasseur pur reste borné comme aujourd'hui ; l'omnivore qui vit de plantes ne l'est plus.
- **Des proies avant les chasseurs.** Au départ, un carnivore de la v1 ne doit pas peser plus que ce que ses proies peuvent nourrir. Deux façons :
  - une densité de fondation tirée de ses proies : une part de leur biomasse, partagée entre les chasseurs, entre le 1 % de la Terre (Carbone et Gittleman) et les 11 % de la v1, à mesurer ;
  - ou les herbivores d'abord, et les chasseurs quelques années après.
- **L'ordonnanceur de l'arène** (I2), déjà écrit : le budget se partage selon les effectifs, avec un plancher, et le nombre de représentants suit l'effectif.
- **Ce que I0 ne dit pas** : si la séparation reste rare quand ces défauts sont levés. Le lot I ne règle pas la compatibilité pour gonfler le compte (`REMPLACER-LA-V1.md`) : il mesure d'abord, sur les séries, combien de lignées tiennent.

## 5. Les sondes

Ce sont des scripts à part, qui ne changent pas le moteur :
- `extinctions.js` lit le journal et l'historique d'une série : les séparations, les extinctions, l'effectif de chaque lignée à chaque cycle.
- `nuage.js` lit l'état entier d'un monde (`reprise.js`) : les représentants de chaque lignée, et leurs distances.
- `sonde-lot-d.js` rejoue la graine 3 du lot D avec le code du lot D. Tous les dix cycles, du cycle 600 au cycle 1 530, il note ce que fait chaque lignée : ses bêtes par zone, ce qu'elle mange, sa masse, ses malades, ses naissances et ses morts.
- `sonde-naissances.js` fait de même avec une copie de ce code, et des compteurs dans le moteur des populations : la saison, l'énergie, la place, les territoires, la faim et l'âge, pondérés par les adultes. Les compteurs ne lisent que des valeurs déjà calculées : le monde reste celui de la série, à 10⁻¹⁵ près (l'ordre des sommes).
- `sonde-v2.js` pose les mêmes compteurs sur une copie du code d'aujourd'hui. Il fait quelques cycles depuis un état entier, ou depuis un monde neuf, comme celui des fondateurs de la v1.

Les sondes sont dans le dossier de travail de la session, pas dans le dépôt. Les nombres de ce rapport en viennent.
