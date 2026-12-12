# Le lot D : l'écologie II et la biologie II

26 novembre 2026. Le lot D ajoute au moteur des populations trois choses : les maladies, des plantes dont la défense évolue, et le cycle de l'azote. Il ajoute au génome trois autres : quatre tissus nouveaux, un corps qui peut dépendre du milieu où il grandit, et un cerveau dont la taille mute (voir `LISEZ-MOI.md`). Chaque mécanisme a son interrupteur et ses étalons. Les critères ont été scellés avant les calculs : dans `protocole.json`, la version 5 pour les maladies, jugées sur l'Europe de la v1, et la version 6 (`c21ac35f4ee4`) pour le reste. Ce rapport contient :

- l'Europe rejugée avec les maladies (`resultats/europe-maladies/`, `resultats/etalon-europe.md`) ;
- trois séries de 2 000 cycles (`resultats/graine-*.json`) ;
- l'étalon intégré (`resultats/etalon-integre.md`) ;
- neuf ablations sur trois graines et 1 000 cycles (`resultats/ablations-d/`) ;
- l'explorateur (`resultats/explorations.md`).

**En bref.**

- **Les maladies tiennent leurs critères sur l'Europe de la v1** : moins d'espèces hors du facteur 2 dans les dix graines de validation, sans extinction de plus. Isle Royale va mieux ; les rapaces et les petits carnivores en pâtissent.
- **Sur le monde V2, deux critères tiennent, un presque, trois échouent.** Le bilan de la matière se referme, et un tissu nouveau sert : la panse de Sofamo. La plasticité ne se montre pas utile à la fin (≈). La défense des plantes reste faible, aucune lignée n'est toxique, et le cerveau ne change pas de taille.
- **Les chasseurs ont presque disparu** : les mangeurs de proies pèsent moins de 0,3 % des bêtes. Sans prédateurs, une toxine ne sert à rien, et l'aposématisme ne peut pas être éprouvé sur le monde.
- **La lignée du rampeur survit dans deux graines sur trois** (aucune au lot C). Dans la graine 3, sa famille se divise 18 fois, puis seize de ses lignées s'éteignent.
- **Les ablations ne montrent aucun effet qui dépasse le bruit**, qui est grand : à 1 000 cycles, une seule série varie d'un facteur 4. Le départ lent des séries est surtout du hasard. Les tissus et la plasticité agissent après le cycle 1 000, quand les ablations s'arrêtent.
- **Le monde plus maigre que B2 avait laissé à faire n'est pas maigre.** La quête est comptée mets par mets : une bête qui mange trois mets végétaux a, en fait, trois fois sa quête. C'est le premier défaut à corriger, avant toute nouvelle biologie.
- **Un défaut du compilateur a été trouvé et corrigé** (contrat `orvane-v2/0.4`). Les verdicts de la fin n'en dépendent pas.

## 1. Les maladies, sur l'Europe de la v1

`node orvane-v2/lotd.js --europe resultats/europe-maladies` (le détail est dans `resultats/etalon-europe.md`, « Le lot D »). L'Europe a tourné cinq ans sur treize graines, avec et sans maladies, tout le reste égal. Les deux critères tiennent dans les dix graines de validation :

| | test | nature | ce qu'il a donné, sur les dix graines de validation |
| --- | --- | --- | --- |
| ✓ | maladies-hors | validation | moins d'espèces hors du facteur 2 avec les maladies dans les dix graines : de 9 à 17, contre 13 à 18 sans |
| ✓ | maladies-extinctions | garde-fou | pas d'extinction de plus dans aucune : de 3 à 5 avec, de 3 à 5 sans |

- **Les maladies tiennent les petites bêtes qui montaient trop.** Avec maladies, les campagnols, les mulots, les souris, les perdrix et les lapins finissent à 0,46–0,78 fois leur effectif sans maladies.
- **Isle Royale va mieux.** Les orignaux sont à 1,2 fois le vrai (sans maladies, 1,7 fois) et les loups à 2,1 fois (sans maladies, 4,4 fois).
- **Les rapaces et les petits carnivores en pâtissent.** Ils ont moins de proies, et leur propre maladie : l'épervier finit à 0,03 fois son effectif sans maladies, la belette à 0,19 fois.
- **La pente de Damuth se dégrade un peu**, de −0,49 à −0,65 sans maladies à −0,45 à −0,60 avec.
- **La stabilité échoue toujours.** Quatre ou cinq espèces s'éteignent dans chaque graine, avec ou sans maladies : les chauves-souris, le vison, les coquillages filtreurs.

## 2. Les critères du protocole, et ce que les séries mesurent

`node orvane-v2/lotd.js --series resultats/graine-1.json,resultats/graine-2.json,resultats/graine-3.json`.

**Le calcul.** Les trois séries tournent en mode complet, avec tous les mécanismes du lot D. Elles ont pris 5 062, 3 536 et 5 574 s, soit de 1,8 à 2,8 s par cycle, quatre calculs à la fois sur cette machine. Au lot C, il fallait de 1,0 à 1,2 s par cycle. L'arène a fait de 232 000 à 236 000 évaluations par série.

Protocole version 6 (`c21ac35f4ee4`).

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✓ | matiere-bilan | garde-fou | le pire écart d'un cycle : 2.1e-14 · 2.5e-14 · 2.4e-14 |
| ✗ | defenses-plantes | validation | ρ 0.90, la défense la plus haute 0.040, la part broutée la plus haute 0.1735 · ρ 0.98, la défense la plus haute 0.033, la part broutée la plus haute 0.1641 · ρ 0.92, la défense la plus haute 0.028, la part broutée la plus haute 0.1698 |
| ✓ | organes-nouveaux | validation | graine 1 : Sofamo, son pigment (un camouflage, un contraste de 0.96) ; Sofamo, sa panse (0.31) (sert) ; Gael, sa panse (0.09) · graine 2 : aucun · graine 3 : Gadra, son pigment (un camouflage, un contraste de 0.96) ; Gadra, sa panse (0.32) ; Quites, son pigment (un camouflage, un contraste de 0.96) ; Quites, sa panse (0.29) |
| ✗ | aposematisme | validation | aucune lignée toxique (la toxine la plus haute : 0.024) |
| ≈ | plasticite-sert | validation | graine 1 : Gael (0.153) · graine 2 : Movel (0.213) · graine 3 : aucune |
| ✗ | cerveau-varie | guide | graine 1 : Sofamo 10, Luqui 10, Rovelna 10, Testes 10, Omvel 10, Gael 10 · graine 2 : Quiel 10, Luso 10, Movel 10 · graine 3 : Kaarel 10, Rothi 10, Ommo 10, Gadra 10, Quites 10 |

Au fil des cycles (0, 200, 500, 1 000, 1 500, 2 000), dans les trois graines :

| graine | malades | défense des plantes | part de la pousse broutée | panse | plasticité | neurones |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 → 0 → 0,06 → 0,72 → 8,2 → 4,0 % | 0 → 0,011 → 0,017 → 0,019 → 0,020 → 0,021 | 0 → 0,001 → 0,001 → 0,006 → 0,054 → 0,036 | 0 → 0 → 0 → 0,001 → 0,172 → 0,208 | 0 → 0 → 0,002 → 0,001 → 0,097 → 0,074 | 10 → 10 → 10,00 → 10,03 → 10 → 10 |
| 2 | 0 → 10,5 → 5,6 → 6,5 → 13,1 → 6,4 % | 0 → 0,011 → 0,017 → 0,022 → 0,023 → 0,023 | 0 → 0,001 → 0,031 → 0,105 → 0,053 → 0,067 | 0 partout | 0 → 0,001 → 0,044 → 0,050 → 0,056 → 0,075 | 10 → 10,00 → 10 → 10 → 10 → 10 |
| 3 | 0 → 0 → 0 → 5,9 → 9,0 → 6,3 % | 0 → 0,011 → 0,017 → 0,019 → 0,020 → 0,021 | 0 → 0,001 → 0,001 → 0,025 → 0,021 → 0,059 | 0 → 0,010 → 0,004 → 0 → 0,064 → 0,290 | 0 → 0,024 → 0,137 → 0,001 → 0,005 → 0,020 | 10 → 10,56 → 10,23 → 9,94 → 9,96 → 10,00 |

(Moyennes pesées par l'effectif des bêtes, ou par zone pour les plantes. La toxine reste à 0 dans les graines 1 et 2, et à 0,01 au plus dans la graine 3.)

### Ce qui se lit

**Le bilan de la matière se referme (✓, garde-fou).** Au pire cycle, l'écart est de 2,5e-14, pour un seuil de 1e-9. À la fin, les sols portent de 16 à 21 t d'azote par km². Selon la zone, ils permettent une pousse de 0,46 à 2 fois celle que permet le climat (2 est le plafond).

**La défense des plantes suit le broutage, mais reste faible (✗, comme le protocole le prévoyait).**
- La corrélation de rang entre la part broutée et la défense, sur les 40 zones, vaut 0,90, 0,98 et 0,92 : la sélection va dans le bon sens.
- Mais la défense la plus haute n'est que de 0,028 à 0,040, pour un seuil de 0,1.

Le protocole prévoyait cet échec : une défense ne paie que si plus d'un tiers environ de la pousse est brouté. La raison qu'il donnait était fausse, en revanche. Il disait qu'on broute de 0,1 à 0,3 % de la pousse, un chiffre pris sur des mondes jeunes. À 2 000 cycles, on en broute de 3,6 à 6,7 % en moyenne, et de 16 à 17 % dans la zone la plus broutée. C'est plus, mais encore loin du tiers.

**Un tissu nouveau sert (✓).** Dans la graine 1, Sofamo a une panse (0,31). C'est la lignée du rampeur, avec 1,6 milliard de bêtes de 51 g. Sans sa panse, la même bête adulte prend 28 % de moins, et son bilan d'énergie tombe de 0,94 à 0,70. Le critère demandait une seule graine. Ce qu'il faut en dire :
- **La fonction de la panse est écrite d'avance.** Elle fait mieux digérer les feuilles, et elle pèse et coûte. Ce qui est nouveau, c'est que la sélection l'a mise là, chez des brouteurs. Ce n'est pas l'invention d'une fonction.
- **Les panses sont toutes chez de petits brouteurs de la famille du rampeur**, de 38 à 51 g : Sofamo et Gael dans la graine 1, Gadra et Quites dans la graine 3. Au journal, la panse a servi chez Gael (cycle 1 200), Sofamo (1 350), Gadra (1 650) et Quites (1 850). À la fin, celles de Gael, Gadra et Quites ne passent plus le seuil : sans elles, la bête prend de 3 à 8 % de moins.
- **Les pigments de la fin sont de petits camouflages**, un contraste de 0,96 contre 1 chez les ancêtres, sans effet mesurable.

**Aucune lignée toxique (✗).** La toxine la plus haute est de 0,024, pour un seuil de 0,2. Une toxine ne sert que contre un prédateur, et il n'y en a presque pas :
- dans les trois séries, les bêtes qui mangent des proies pèsent moins de 0,3 % de la biomasse animale ;
- la lignée du chasseur broute dans les trois graines.

Le mécanisme marche pourtant quand il y a des chasseurs : dans l'arène, une proie toxique et voyante court un risque de 0,0004, contre 0,235 sans toxine (`etalons.js`, « 3. La cognition »).

**Des corps plastiques, mais rien ne montre à la fin qu'ils servent (≈).**
- Gael (graine 1) a une plasticité de 0,15, et Movel (graine 2) de 0,21 : leur corps change avec le milieu où il grandit.
- Avec le corps qu'elles feraient dans le froid, Gael prend 7 % de plus et Movel 4 % de moins. Ces écarts ne se distinguent pas du hasard.
- Pendant les séries, la plasticité a servi plusieurs fois. Chez Gael au cycle 1 200, son bilan d'énergie tombait de 1,29 à 1,06 sans elle. Dans la graine 3, entre les cycles 475 et 1 000, elle a servi chez cinq lignées du rampeur : Velthimo, Zuvel, Criberqui, Dranadra et Rothilu, dont trois avec une plasticité de 1. Toutes se sont éteintes ensuite.

**Le cerveau ne change pas de taille (✗, un guide).** À la fin, toutes les variantes dominantes ont dix neurones. La moyenne a bougé un moment (10,56 au cycle 200 dans la graine 3), puis elle est revenue à 10. Un neurone de plus naît muet et coûte : il faut une seconde mutation pour qu'il serve.

**Ce que les séries montrent d'autre (des mesures, pas des critères) :**

| graine | lignées à la fin, lot D · lot C | spéciations, lot D · lot C | extinctions, lot D · lot C | biomasse animale à la fin, lot D · lot C |
| --- | --- | --- | --- | --- |
| 1 | 6 · 2 | 3 · 0 | 0 · 1 | 946 000 t · 620 000 t |
| 2 | 3 · 2 | 1 · 0 | 1 · 1 | 1 376 000 t · 768 000 t |
| 3 | 5 · 3 | 19 · 2 | 17 · 2 | 1 339 000 t · 2 017 000 t |

- **La lignée du rampeur survit dans deux graines.** Au lot C, elle s'éteignait dans les trois.
  - Graine 1 : Sofamo vit jusqu'au bout et fait naître Gael. Elles comptent 1,6 milliard de bêtes de 51 g et 1,1 milliard de bêtes de 38 g.
  - Graine 3 : ses descendantes Gadra et Quites comptent 4,3 milliards de bêtes de 40 g.
  - Graine 2 : elle s'éteint (Omel, au cycle 1 309 ; au lot C, au cycle 959).
- **Dans la graine 3, une radiation, puis un remplacement.**
  - Du cycle 50 au cycle 1 460, la famille du rampeur se divise 18 fois. La dix-neuvième spéciation, Ommo, vient du brouteur.
  - Au cycle 1 000, le monde compte 18 lignées. Puis, du cycle 1 023 au cycle 1 519, seize lignées du rampeur s'éteignent l'une après l'autre.
  - Il reste Gadra et sa fille Quites, de petits brouteurs à panse.
  - Pendant ces extinctions, ni la biomasse, ni la part de malades, ni le climat ne changent de tendance. Les lignées éteintes sont remplacées par leurs cousines.
  - La distance qui décide d'une spéciation ne lit aucun des gènes du lot D (`biologie.js`, `profil`). La radiation ne vient donc pas de ce que le génome aurait plus de dimensions. Au lot C, le bruit d'une seule série allait déjà jusqu'à 7 lignées et 5 spéciations dans cette graine.
- **Les mondes mettent plus longtemps à se peupler.** Au cycle 500, la biomasse animale est de 8 000, 903 000 et 10 000 t, contre 111 000, 713 000 et 571 000 t au lot C. Elle rattrape ensuite. Aucune ablation ne l'explique : c'est surtout le hasard du monde, et les séries sont tombées tard (§ 3).
- **Les gènes d'apprendre.** Pesé par l'effectif, l'apprentissage finit à 0,015, 0,098 et 0,083 (au lot C, de 0,091 à 0,097). Dans la graine 1, il tombe chez les deux lignées les plus nombreuses, Sofamo (0,015) et Gael (0,004), qui font 2,7 milliards de bêtes. Chez les autres lignées, il reste de 0,04 à 0,17. L'imitation finit à 0,20–0,21.
- **Les capacités.** L'ouïe nocturne arrive dans les trois graines (aux cycles 25, 450 et 25), la casse des noix en sautant dessus aussi (525, 1 875 et 1 950). L'écholocation apparaît dans les graines 2 et 3 : chez Luso au cycle 1 025 (dans le noir, muette, elle prend 51 % de moins), chez Ommo au cycle 975. Toujours pas d'outil.

## 3. Les ablations : un mécanisme à la fois

`node orvane-v2/ablations.js --condition C --graine G --cycles 1000`, puis `--rapport resultats/ablations-d` (le tableau complet est dans `resultats/ablations-d/rapport.md`). Chaque condition retire une seule chose, à départ égal, sur trois graines et 1 000 cycles. La référence est faite des 1 000 premiers cycles des séries : c'est le même monde au bit près (§ 4). Les ablations nomment maintenant les lignées qui s'éteignent.

| condition | ce qu'elle retire | biomasse animale des cycles 600 à 1 000, rapportée à la référence : graine 1 · 2 · 3 (moyenne) | lignées à la fin | spéciations · extinctions | au-dessus de 100 000 t à partir du cycle (mesuré aux cycles 400, 600, 800) |
| --- | --- | --- | --- | --- | --- |
| référence | rien : les 1 000 premiers cycles des séries | 179 000 · 1 214 000 · 323 000 t (les valeurs, en moyenne géométrique) | 5 · 4 · 18 | 2 · 0 ; 1 · 0 ; 16 · 1 | 800 · 400 · 800 |
| sans maladies | les maladies | 0,88 · 1,52 · 4,10 (1,84) | 4 · 4 · 11 | 1 · 0 ; 2 · 1 ; 9 · 1 | 800 · 400 · 600 |
| plantes fixes | l'évolution des défenses des plantes (elles restent nulles) | 1,01 · 0,94 · 1,36 (1,11) | 5 · 5 · 4 | 2 · 0 ; 2 · 0 ; 2 · 1 | 600 · 400 · 600 |
| sans matière | le sol : la pousse est celle du climat seul | 2,53 · 1,06 · 1,89 (1,72) | 3 · 7 · 4 | 0 · 0 ; 4 · 0 ; 1 · 0 | 600 · 400 · 600 |
| sans organes | les quatre tissus nouveaux | 1,90 · 0,83 · 1,19 (1,31) | 3 · 5 · 12 | 0 · 0 ; 2 · 0 ; 12 · 3 | 600 · 400 · 800 |
| sans couleurs | le pigment | 0,42 · 1,18 · 1,45 (1,20) | 5 · 5 · 22 | 2 · 0 ; 2 · 0 ; 23 · 4 | 800 · 400 · 800 |
| sans toxines | la glande | 2,95 · 0,68 · 0,94 (1,43) | 3 · 4 · 6 | 2 · 2 ; 1 · 0 ; 4 · 1 | 600 · 400 · 600 |
| sans plasticité | la lecture du milieu : un seul corps partout | 2,55 · 0,30 · 1,14 (1,43) | 5 · 4 · 6 | 2 · 0 ; 1 · 0 ; 3 · 0 | 600 · 600 · 600 |
| cerveau fixe | la mutation de la taille du cerveau (dix neurones) | 3,47 · 0,37 · 4,35 (2,47) | 7 · 3 · 3 | 4 · 0 ; 0 · 0 ; 2 · 2 | 600 · 400 · 600 |
| monde maigre | la moitié de la quête : 75 s par jour au lieu de 150 | 2,76 · 0,45 · 3,05 (2,03) | 5 · 3 · 5 | 2 · 0 ; 0 · 0 ; 3 · 1 | 600 · 400 · 600 |

La biomasse est la moyenne géométrique des cycles 600, 800 et 1 000, pour qu'un creux d'un seul cycle ne décide pas. La référence de la graine 1, par exemple, passe de 617 000 t au cycle 800 à 117 000 t au cycle 1 000.

### Ce qui se lit

**D'abord, le bruit.** Deux conditions retirent un mécanisme qui ne fait presque rien dans la référence : la toxine n'y dépasse pas 0,024, et le cerveau y garde ses dix neurones. Pourtant :
- sans toxine, le monde pèse de 0,68 à 2,95 fois la référence, et la graine 3 finit avec 6 lignées au lieu de 18 ;
- avec le cerveau fixe, de 0,37 à 4,35 fois, et la graine 3 finit avec 3 lignées.

Retirer la glande change un peu la valeur de quelques variantes : d'autres l'emportent, et toute la suite diverge. Le cerveau fixe change aussi la suite des tirages. À 1 000 cycles, une seule série varie donc d'un facteur 4 en biomasse, dans un sens ou dans l'autre, et d'une quinzaine de lignées dans la graine 3. Au lot C, ce bruit allait jusqu'à un facteur 1,8. Avec trois graines, aucun effet plus petit ne se lit, et aucune condition n'en montre un plus grand dans les trois graines.

**La référence est tombée bas dans les graines 1 et 3, et le départ lent n'a pas de cause unique.**
- Dans ces deux graines, 7 et 8 des 9 mondes ablatés pèsent plus que la référence. Dans la graine 2, seulement 3.
- Dans les graines 1 et 3, la référence ne passe les 100 000 t qu'au cycle 800 ; 7 des 9 mondes ablatés les passent dès le cycle 600.
- Retirer la glande, qui ne fait presque rien, suffit à avancer ce départ de 200 cycles dans les deux graines.

Le moment où les populations s'envolent tient donc surtout au hasard du monde, et les séries sont tombées tard (§ 2). Au lot C, les trois séries passaient les 100 000 t entre les cycles 400 et 500.

**La radiation de la graine 3 est un hasard.** Au cycle 1 000, la référence de la graine 3 compte 16 spéciations. Sans pigment, il y en a 23 ; sans les tissus nouveaux, 12 ; sans maladies, 9. Les six autres conditions en ont de 1 à 4 : sans toxine, 4 ; avec le cerveau fixe, 2. Une radiation se produit dans 4 des 10 mondes de cette graine, et retirer un mécanisme qui ne fait rien suffit à l'empêcher. Elle ne s'attribue à aucun mécanisme du lot D.

**La famille du rampeur fait toutes les extinctions.** Les 17 lignées éteintes avant le cycle 1 000, dans les 30 mondes, sont toutes de la famille du rampeur. C'est aussi elle qui se divise le plus. Elles sont nommées dans le tableau complet. Kaso s'éteint dans sept des dix mondes de la graine 3, entre les cycles 583 et 940 : sans doute la même lignée, née au cycle 50 dans la série, avant que ces mondes ne divergent. Mais un nom ne désigne pas forcément la même lignée d'un monde à l'autre : Testes, éteinte sans toxine dans la graine 1, y descend du rampeur, quand la Testes des séries descend du chasseur.

**Les maladies : dans le sens de l'Europe, sans le prouver ici.** Sans elles, le monde pèse 0,88, 1,52 et 4,10 fois la référence.
- Dans les graines 2 et 3, c'est la biomasse la plus haute au cycle 1 000 : 2 622 000 et 1 380 000 t. Mais le cerveau fixe arrive presque au même niveau dans la graine 3 (1 362 000 t).
- Dans la graine 1, sur les cycles 600 à 1 000, le monde sans maladies pèse un peu moins que la référence (0,88 fois).

Dans la référence, 0,7 %, 6,5 % et 5,9 % des bêtes sont malades au cycle 1 000. L'effet va dans le sens de l'Europe, où les maladies tiennent les petites bêtes, mais il reste dans le bruit.

**Les plantes fixes ne changent rien.** C'est la condition qui s'écarte le moins de la référence, de 0,94 à 1,36 fois. La défense des plantes reste sous 0,04 dans la référence, trop faible pour compter : cela confirme le ✗ du § 2.

**Sans sol, rien qui se lise.** La pousse est alors celle du climat seul. Avec le sol, elle va d'environ 0,45 à 2 fois celle-ci selon la zone. Sans lui, le monde pèse 2,53, 1,06 et 1,89 fois la référence, sans aucune extinction, avec une seule spéciation dans la graine 3 : dans le bruit.

**Les tissus et la plasticité agissent surtout après le cycle 1 000.**
- Au cycle 1 000, la référence n'a presque pas de tissus nouveaux : la panse y vaut au plus 0,001 en moyenne. Dans la graine 1, elle monte ensuite à 0,17 au cycle 1 500, et celle de Sofamo vaut 0,31 à la fin. Les lignées plastiques de la graine 3 s'éteignent, elles, après le cycle 1 023.
- Une ablation de 1 000 cycles s'arrête donc avant ce qu'elle devrait éprouver. « Sans tissus nouveaux » (1,90, 0,83 et 1,19 fois la référence) et « sans plasticité » (2,55, 0,30 et 1,14 fois) ne disent rien de la panse ni de la plasticité : il faudrait des ablations de 2 000 cycles.

**Ailleurs, la panse revient, et une toxine monte une fois.**
- La panse sert dans deux autres mondes : sans plasticité dans la graine 1 (0,16), et sans pigment dans la graine 3 (0,06 et 0,07). C'est le tissu qui sert le plus souvent : dans les séries des graines 1 et 3, et dans ces deux mondes. Les pigments « qui servent » (dans la référence de la graine 3, et sans toxine dans la graine 1) peuvent venir du défaut du compilateur (§ 5).
- Dans la graine 2, sans plasticité, la toxine monte dès le début : 0,05 au cycle 100, 0,16 au cycle 200, 0,18 au cycle 1 000 (pesée par l'effectif). Une glande y sert, avec une toxine de 0,09. C'est le seul des 27 mondes ablatés où une toxine monte. Le contraste y reste à 0,007 : la bête est toxique, mais pas voyante. Ce n'est qu'un monde, et rien ne relie l'absence de plasticité à la toxine.
- Les entrées « qui servent » de ces mondes viennent du compilateur d'avant la correction (§ 5). Celles des mondes sans plasticité ne sont pas touchées par le défaut, puisqu'il ne joue que chez une bête plastique.

**Le cerveau fixe ne change rien qu'on puisse attribuer.** Dans la référence, le nombre de neurones ne s'écarte pas de dix. Le cerveau fixe ne fait donc que changer la suite des tirages : c'est la mesure du bruit donnée plus haut. Le gène d'apprentissage y finit à 0,074, 0,102 et 0,106.

**Le monde maigre n'est pas maigre.** C'est l'ablation que B2 avait laissée à faire : une quête moitié moindre, 75 s par jour au lieu de 150.
- Le monde pèse 2,76, 0,45 et 3,05 fois la référence : pas plus léger, et dans le bruit.
- Il n'a pas plus de spéciations (2, 0 et 3), et rien de plus n'y sert.
- Le gène d'apprentissage finit à 0,121, 0,100 et 0,080. L'imitation tombe à 0,12 dans la graine 1, la plus basse des 30 mondes (les autres vont de 0,16 à 0,24), mais dans une seule graine.

**Pourquoi : la quête est comptée mets par mets.** Une mesure faite après coup le montre (`resultats/ablations-d/quete/`). Sur la graine 1 et les 400 premiers cycles, une copie du moteur compte, semaine par semaine, ce que les bêtes demandent et ce qu'elles reçoivent, sans rien changer à la dynamique : elle retombe sur la biomasse des ablations aux cycles 100, 200 et 400.
- Avec 150 s, les bêtes reçoivent de 84 à 100 % de ce qu'elles demandent (98 % en moyenne). Avec 75 s, de 95 à 100 % (99 %).
- La capacité de prise s'applique à chaque mets à part. Ce que la quête refuse en feuilles se reporte sur les graines et les fruits, et chacun de ces mets a sa propre capacité, celle de toute la quête. Dans la graine 1, au premier cycle, une variante peut ainsi prendre, par bête et par semaine, 3 690 de feuilles, 3 490 de graines et autant de fruits (en énergie brute).
- Une bête qui mange trois mets végétaux peut donc en prendre trois fois ce que permet sa quête. Les « deux minutes et demie de quête effective par jour » en valent jusqu'à sept et demie pour un mangeur de plantes, et un monde à 75 s reste un monde où l'on mange à sa faim.

C'est un défaut du branchement de B2, ou au moins une hypothèse qui n'était dite nulle part. Il peut expliquer une part de la faiblesse de la sélection : une bête qui prend mal un mets se rattrape sur les autres. Le corriger change tout le monde V2, car la quête a été choisie pour que les ancêtres vivent, avec ce défaut. C'est fait depuis, et le monde maigre refait : voir `resultats/quete.md`.

**En somme.**
- Aucun mécanisme du lot D n'a, à 1 000 cycles, un effet qui dépasse le bruit de trois graines. Les maladies vont dans le sens de l'Europe, sans le prouver ici.
- Trois mécanismes ne font presque rien dans la référence à 1 000 cycles : la défense des plantes, la toxine, la taille du cerveau. Leur ablation mesure le bruit.
- Les tissus et la plasticité agissent surtout après le cycle 1 000. Il faudrait des ablations de 2 000 cycles pour les éprouver.
- La quête ne limite pas ce que mangent les bêtes, parce qu'elle est comptée mets par mets.

## 4. L'étalon intégré

Voir `resultats/etalon-integre.md`. Les quatre modes partent du même monde et tournent 1 000 cycles. Le mode complet tombe sur la même biomasse que les séries au cycle 1 000, au kilogramme près, dans les trois graines. Les 119 étalons et les trois critères de l'étalon intégré tiennent dans les trois calculs (122 sur 122).

- **Sans évolution**, la biomasse va de 120 000 à 451 000 t, et une lignée s'éteint dans chaque graine. Les modes qui évoluent font de 117 000 à 1 373 000 t. Dans la graine 1, le monde complet ne pèse pas plus, au cycle 1 000, que le monde sans évolution : c'est le départ lent du § 2.
- **Les modes qui évoluent ont 40 spéciations en tout**, contre 11 au lot C, et de 3 à 18 lignées, sans ordre. Les cerveaux figés en ont le moins (4), alors qu'au lot C ils en avaient le plus. Rien ne s'attribue à la cognition.
- **Le gène d'apprentissage** est à 0,089, 0,099 et 0,106 au cycle 1 000.

## 5. Un défaut du compilateur, trouvé après les calculs

**Le défaut.** Pour dire si un tissu ou une structure sert, le compilateur éprouve la même bête sans lui. Ce corps contrefactuel se développait dans un milieu neutre (10 °C), alors que l'original grandit dans le sien. Chez une lignée plastique, retirer un tissu changeait donc aussi le milieu, et l'effet du milieu passait pour celui du tissu. Le contrefactuel de la plasticité, lui, était juste.

**Ce qu'il touche.** Les fiches ne reviennent pas dans la dynamique, si bien que les séries et les ablations restent valables telles quelles. Seules des mesures sont touchées :
- **Les verdicts du dernier cycle ne changent pas.** Les fiches ont été refaites à partir de l'état sauvé des trois séries. Avec le code des séries, elles retombent exactement sur celles des séries ; avec le compilateur corrigé, la panse de Sofamo sert toujours (28 % de moins sans elle, un bilan de 0,70 contre 0,94), et rien d'autre ne passe le seuil.
- **Quatre entrées du journal de la graine 3 sont douteuses.** Ce sont les pigments « qui servent » chez Zuvel (cycle 625), Niel (675), Dranadra (925) et Rothilu (1 000) : des couleurs vives, sans toxine, qui ne devraient que nuire. Chez Zuvel, Dranadra et Rothilu, la plasticité valait 1, et le pigment donnait exactement le même effet que le corps du milieu (68 % de moins pour Zuvel, dans les deux cas). Ces lignées sont éteintes, et l'entrée ne peut pas être refaite.

Le compilateur est corrigé (contrat `orvane-v2/0.4`) : chaque corps contrefactuel se développe dans le milieu de la bête. L'explorateur avait le même défaut, corrigé aussi. Un étalon de plus l'aurait vu : une bête plastique, au froid et sans chasseur, doit vivre exactement la même chose avec et sans son pigment. Il échoue avec le compilateur d'avant et tient avec le nouveau. Les 120 étalons tiennent.

## 6. Ce que l'explorateur trouve

`node orvane-v2/explorer.js --etat resultats/graine-N.etat.json`, avec le compilateur corrigé (`resultats/explorations.md`). Chaque lignée vivante au cycle 2 000 est éprouvée contre l'ancêtre de sa famille, sur 12 scénarios neufs.

- **De petites bêtes cassent des noix.** Sofamo (51 g, famille du rampeur, graine 1) casse les noix en sautant dessus. Sans bondir, elle prend 64 % de moins, et elle passe 28 % de son temps au pied de la paroi (l'ancêtre : jamais). Au lot C, seule une bête de 6,2 kg cassait les noix. Trois autres lignées le font : Luqui et Omvel dans la graine 1, Rothi dans la graine 3.
- **Apprendre nourrit quatre lignées.** Naïves, Omvel, Kaarel, Rothi et Ommo prennent de 47 à 63 % de moins. Ommo tient aussi de la tradition des siens : sans elle, 20 % de moins. Chez Luso, c'est l'inverse : naïve, elle prend 23 % de plus.
- **Plusieurs lignées valent moins que leur ancêtre au même endroit** : Luqui, Testes, Quiel, Luso, Movel et Rothi. Comme au lot C, ce qu'elles font n'est pas forcément une adaptation.
- **Rien sur la plasticité ni sur les tissus** : l'explorateur cherche des conduites, pas des corps. C'est le compilateur qui les éprouve (§ 2 et § 5).

## 7. Ce que le lot D ne dit pas, et ce qu'il faudrait faire

- **La quête est comptée mets par mets (§ 3).** C'est à corriger d'abord : une capacité de prise des plantes partagée entre les mets, puis une quête choisie de nouveau pour que les ancêtres vivent, puis le monde maigre refait. Cela changera tout le monde V2, et les séries seront à refaire.
- **Trois graines, pas dix.** Avec un bruit d'un facteur 4 à 1 000 cycles, trois graines ne départagent rien de plus petit. Le plan en demande dix.
- **Les ablations s'arrêtent à 1 000 cycles**, avant que la panse et la plasticité n'agissent. Il faudrait les refaire sur 2 000 cycles, au moins pour les tissus et la plasticité : de 60 à 90 minutes par calcul.
- **Les fonctions des tissus sont écrites d'avance.** La glande fait une toxine, le pigment un contraste, la cavité une panse, la réserve de la graisse. La sélection les met en place, elle ne les invente pas.
- **Pas de prédateurs, donc pas d'aposématisme à éprouver.** Le mécanisme marche dans l'arène, mais le monde n'a pas de chasseurs pour le sélectionner. La lignée du chasseur broute dans les trois graines.
- **La défense des plantes ne paie qu'au-delà d'un tiers de la pousse broutée.** On en broute au plus 17 %, dans la zone la plus broutée : le critère ne pouvait guère tenir.
- **Un neurone nouveau demande deux mutations.** Il naît muet et coûte avant de servir : la taille du cerveau n'a pas de raison de monter tant que la sélection reste faible.
- **La réserve n'est pas éprouvée par l'arène.** Elle compte dans le moteur des populations (la graisse mise de côté pour l'hiver), mais le compilateur ne peut pas dire si elle sert.
- **La spéciation reste un seuil**, et sa distance ne lit aucun gène du lot D.
- **Le compilateur avait un défaut** (§ 5). Quatre entrées du journal de la graine 3 sont douteuses, et les journaux des ablations ont été faits avec le compilateur d'avant.
- **Le calcul s'alourdit** : de 1,8 à 2,8 s par cycle, contre 1,0 à 1,2 au lot C, pour un nombre d'évaluations voisin (232 000 à 236 000 par série, contre 200 000 à 220 000). La cause n'est pas établie.
