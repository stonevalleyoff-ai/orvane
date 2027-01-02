# Le lot C : un génome qui construit un corps, deux âges, deux parents

26 novembre 2026. Le lot C remplace le génome plat (une masse, une liste d'appendices) par un génome de développement : un axe de segments et un petit réseau de gènes régulateurs. Ce génome se lit à deux âges, et les petits naissent d'un parent ou de deux (voir `LISEZ-MOI.md`, « La biologie »). Les critères ont été scellés dans `protocole.json` (version 4) avant les séries. Ce rapport contient :

- trois séries de 2 000 cycles (`resultats/graine-*.json`) ;
- l'étalon intégré (`resultats/etalon-integre.md`) ;
- cinq ablations sur trois graines et 1 000 cycles (`resultats/ablations-c/`) ;
- l'explorateur (`resultats/explorations.md`).

En bref :

- **Le développement marche.** Aucun des 183 000 génomes nouveaux n'a fait un corps impossible.
- **Dans les séries, rien de nouveau n'est sorti du corps.** Aucune structure nouvelle qui sert, aucune métamorphose. Un seul plan de corps nouveau est apparu, par une perte : un segment et sa paire de membres.
- **Le sexe reste à sa valeur de départ.** Pourtant, les mondes sans sexe portent plus de bêtes et n'ont aucune extinction.
- **Le jeune du chasseur ne chasse pas.** Il mange des feuilles et des insectes.
- **La lignée du rampeur s'éteint dans les trois graines.** Avant le lot C, elle ne s'éteignait que dans une. Les ablations ne trouvent pas quel mécanisme du lot C en est la cause. Seul le doublement des naissances la sauve.
- **Le bruit est grand.** Deux mondes presque identiques diffèrent du simple au double, si bien que la plupart des écarts entre conditions ne se lisent pas.

## 1. Les critères du protocole, et ce que les séries mesurent

`node orvane-v2/lotc.js`. Les trois séries tournent en mode complet. Chacune a pris de 2 030 à 2 430 s (de 1,0 à 1,2 s par cycle, quatre calculs à la fois sur cette machine, un cœur chacun) et de 200 000 à 220 000 évaluations dans l'arène.

Protocole version 4 (`99cf482d2376`), séries : resultats/graine-1.json, resultats/graine-2.json, resultats/graine-3.json.

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✓ | developpement-viable | garde-fou | 1.0000 · 1.0000 · 1.0000 |
| ✗ | innovation-anatomique | validation | graine 1 : aucune · graine 2 : aucune · graine 3 : aucune |
| ≈ | plans-anatomiques | validation | 1 · 1 · 2 plans |

**Graine 1.** Le sexe (la part des petits nés de deux parents, pesée par l'effectif) : 1 au cycle 0, 1 au cycle 200, 0.997 au cycle 500, 0.994 au cycle 1000, 0.993 au cycle 1500, 0.993 au cycle 2000. La métamorphose : 0 → 0 → 0 → 0 → 0 → 0. Le plan moyen à la fin : 2 segments, 4 membres, 0 fourches. Spéciations : 0 (dont 0 de lignées sexuées qui ne se croisent plus). Structures nouvelles qui servent, au journal : aucune. Génomes nouveaux : 57174, dont 55243 nés de deux parents.

| lignée | masse adulte | plan adulte | le jeune (masse, membres) | métamorphose | ce que mange l'adulte | ce que mange le jeune | sexe |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Luqui casseur de noix des forêts | 6.2291 kg | 2 segments, 4 membres, 0 fourches | 0.7763 kg, 4 | 0.0009 | plantes 100 %, insectes 0 %, proies 0 % | feuilles 53 %, graines 23 %, fruits 23 % | 0.97 |
| Rovelna écouteur des forêts | 10.5718 kg | 2 segments, 4 membres, 0 fourches | 1.3215 kg, 4 | 0 | plantes 29 %, insectes 0 %, proies 71 % | feuilles 53 %, insectes 17 %, graines 15 % | 1 |

**Graine 2.** Le sexe (la part des petits nés de deux parents, pesée par l'effectif) : 1 au cycle 0, 0.998 au cycle 200, 0.986 au cycle 500, 0.983 au cycle 1000, 0.984 au cycle 1500, 0.987 au cycle 2000. La métamorphose : 0 → 0 → 0 → 0 → 0 → 0. Le plan moyen à la fin : 2 segments, 4 membres, 0 fourches. Spéciations : 0 (dont 0 de lignées sexuées qui ne se croisent plus). Structures nouvelles qui servent, au journal : aucune. Génomes nouveaux : 54768, dont 52827 nés de deux parents.

| lignée | masse adulte | plan adulte | le jeune (masse, membres) | métamorphose | ce que mange l'adulte | ce que mange le jeune | sexe |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Quiel brouteur des plaines | 6.6694 kg | 2 segments, 4 membres, 0 fourches | 0.8337 kg, 4 | 0 | plantes 100 %, insectes 0 %, proies 0 % | feuilles 55 %, graines 22 %, fruits 22 % | 0.95 |
| Luso brouteur des plaines | 9 kg | 2 segments, 4 membres, 0 fourches | 1.125 kg, 4 | 0 | plantes 100 %, insectes 0 %, proies 0 % | feuilles 50 %, insectes 19 %, graines 16 % | 1 |

**Graine 3.** Le sexe (la part des petits nés de deux parents, pesée par l'effectif) : 1 au cycle 0, 1 au cycle 200, 0.999 au cycle 500, 1 au cycle 1000, 1 au cycle 1500, 0.999 au cycle 2000. La métamorphose : 0 → 0 → 0.001 → 0 → 0 → 0. Le plan moyen à la fin : 1.627 segments, 3.254 membres, 0 fourches. Spéciations : 2 (dont 2 de lignées sexuées qui ne se croisent plus). Structures nouvelles qui servent, au journal : aucune. Génomes nouveaux : 71178, dont 69774 nés de deux parents.

| lignée | masse adulte | plan adulte | le jeune (masse, membres) | métamorphose | ce que mange l'adulte | ce que mange le jeune | sexe |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kaarel brouteur des plaines | 6.8434 kg | 2 segments, 4 membres, 0 fourches | 0.8554 kg, 4 | 0 | plantes 100 %, insectes 0 %, proies 0 % | feuilles 55 %, graines 22 %, fruits 22 % | 1 |
| Rothi brouteur des plaines | 7.3795 kg | 2 segments, 4 membres, 0 fourches | 0.9224 kg, 4 | 0 | plantes 100 %, insectes 0 %, proies 0 % | feuilles 55 %, graines 20 %, fruits 20 % | 1 |
| Velthimo brouteur des plaines | 6.2549 kg | 1 segments, 2 membres, 0 fourches | 0.7819 kg, 2 | 0 | plantes 100 %, insectes 0 %, proies 0 % | feuilles 39 %, insectes 28 %, graines 16 % | 1 |


### Ce qui se lit

**Le développement est viable (✓, garde-fou).** Les trois séries ont produit 183 120 génomes nouveaux. Aucun n'a fait un corps hors des masses possibles (de 3 g à 150 kg). C'est un garde-fou, pas une découverte : la fenêtre est large par rapport à l'écart des masses, qui restent de 6,2 à 10,6 kg.

**Aucune innovation anatomique (✗).** Aucune structure nouvelle ne sert, dans aucune graine. À la fin, aucune fiche n'a même de structure nouvelle sans effet : les plans sont ceux de l'ancêtre, ou un plan réduit (Velthimo). Le génome a pourtant ce qu'il faut. L'étalon le montre : une duplication, puis une dérive, peut faire une paire de membres de plus. Un segment s'ajoute ou se perd en une mutation, avec trois chances sur cent par candidat. Mais les génomes bougent peu. À la fin, la distance des lignées vivantes à leur ancêtre va de 0,02 à 0,75, comme avant le lot C (de 0,11 à 0,29 pour les lignées du brouteur et du chasseur). La seule exception est Velthimo, à 2,27. C'est la même sélection faible qu'avant le lot C (voir `LISEZ-MOI.md`). Deux hypothèses s'y ajoutent, sans preuve :

- Dans l'arène, le corps reste un point. Un membre de plus n'y apporte que de la force et de la vitesse, et il pèse et coûte.
- Une structure doit franchir un seuil d'expression (une excroissance au-delà de 0,5) pour exister.

**Un seul plan nouveau, et c'est une perte (≈).** Il faut deux plans dans au moins deux graines ; il y en a 1, 1 et 2. Dans la graine 3, au cycle 1 730, une variante de Rothi (la lignée du chasseur) perd un segment et la paire de membres qu'il portait. Elle passe de 2 segments et 4 membres à 1 segment et 2 membres, et devient Velthimo. À la fin, Velthimo compte 110 millions de bêtes de 6,3 kg, qui broutent dans les plaines. Dans l'arène, Velthimo vaut moins que son ancêtre (0,62 contre 10,13, selon l'explorateur). Il prospère quand même dans le moteur.

**La spéciation sexuée se fait d'un coup.** Les deux spéciations des séries (graine 3) sont celles de lignées sexuées dont deux groupes ne se croisent plus :

- Kaso se sépare de Quilu (la lignée du rampeur) au cycle 50, le premier où la règle le permet, à une distance de 3,23.
- Velthimo se sépare de Rothi au cycle 1 730, à une distance de 2,25.

Ni l'une ni l'autre ne vient d'une divergence lente : les autres lignées n'ont pas dépassé 0,75 en 2 000 cycles. Une seule mutation (un segment perdu, pour Velthimo) place la variante au-delà de la distance où l'on se croise encore (1,2). Dès qu'elle pèse 5 % de sa lignée, la lignée se sépare. C'est la règle telle qu'elle est écrite. Mais une spéciation par une seule macromutation est un cas limite, pas le cas ordinaire du vivant. Une compatibilité qui baisse avec la distance, au lieu d'un seuil, serait plus juste (une piste, à éprouver).

**Le sexe reste où il était.** Les ancêtres naissent tous de deux parents : c'est un choix, et l'ablation « asexués » part de zéro. À la fin, le sexe vaut de 0,987 à 0,999, et 97 % des génomes nouveaux sont nés de deux parents. Ce n'est pas la preuve que le sexe se maintient par sélection : il n'a presque pas bougé de sa valeur de départ. Son coût est pourtant réel. Une variante à 0,955 a 4,5 % de mères de plus, et les mondes asexués de l'ablation portent plus de bêtes (voir § 2). Pourquoi la sélection ne le fait-elle pas baisser ? Le code donne une piste, qui reste une hypothèse :

- un candidat entre d'après ce que mesure l'arène, et l'arène ne voit pas le coût du sexe ;
- ce coût n'agit qu'ensuite, dans le moteur des populations, parmi dix représentants au plus par lignée ;
- les plus petits de ces représentants se fondent dans le plus proche.

Un avantage de quelques pour cent n'a sans doute pas le temps de compter.

**Pas de métamorphose.** Elle reste nulle partout (0,001 au plus). Le jeune est l'adulte en petit, huit fois plus léger.

**Ce que mangent les jeunes.** Le jeune ne mange pas ce que mange l'adulte, et cela vient du corps, pas d'une règle :

- Rovelna (graine 1), un chasseur de 10,6 kg, tire 71 % de son énergie de proies. Son jeune de 1,3 kg ne chasse pas : il mange des feuilles (53 %), des insectes (17 %) et des graines (15 %).
- Les jeunes des brouteurs mangent des plantes, comme leurs parents. Certains ajoutent des insectes : 19 % chez Luso, 28 % chez Velthimo.

**La lignée du rampeur s'éteint dans les trois graines** :

| graine | lignée | cycle de l'extinction |
| --- | --- | --- |
| 1 | Sofamo | 1 185 |
| 2 | Omel | 959 |
| 3 | Quilu | 924 |
| 3 | Kaso, sa fille | 1 196 |

Avant le lot C, sur le même moteur, elle ne s'éteignait que dans la graine 3 (au cycle 1 292). C'était alors la lignée dont le génome bougeait le plus (de 1,0 à 2,2 de son ancêtre). Le monde perd ainsi ses milliards de petites bêtes : à la fin, il compte de 97 à 295 millions de bêtes (avant le lot C : de 0,2 à 2,6 milliards). La biomasse animale est de 620 000, 768 000 et 2 017 000 t. Les ablations cherchent la cause (§ 2).

**Ce qui ne change pas.** Le gène d'apprentissage finit entre 0,091 et 0,097, celui d'imitation entre 0,18 et 0,21 : ils dérivent, comme avant le lot C.

- Dans la graine 1, Luqui (6,2 kg, la lignée du brouteur) casse les noix en sautant dessus, de naissance, à partir du cycle 850. Sans bondir, Luqui prend 74 % de moins (selon l'explorateur).
- Rovelna a une ouïe nocturne innée : sourde, elle prend 42 % de moins dans le noir.
- La lignée du chasseur chasse dans la graine 1 et broute dans les graines 2 et 3. Avant le lot C, elle ne chassait que dans la graine 2. Cela dépend de la graine.
- Toujours pas d'outil.

## 2. Les ablations : un mécanisme à la fois

`node orvane-v2/ablations.js --condition C --graine G --cycles 1000`, puis `--rapport resultats/ablations-c`. Chaque condition change une seule chose, à départ égal, sur trois graines et 1 000 cycles :

- **référence** : les 1 000 premiers cycles des séries. C'est le même monde au bit près : le mode complet de l'étalon intégré, calculé à part, tombe sur la même biomasse au kilogramme près, dans les trois graines.
- **génome plat** : le génome d'avant le lot C. Il construit les mêmes ancêtres à 0,05 % près, avec ses deux âges et ses deux parents.
- **sans stades** : aucun gène ne lit l'âge, et le jeune est l'adulte en petit.
- **jeunes adultes** : les jeunes mangent comme les adultes.
- **asexués** : tous naissent d'un seul parent.
- **sexués** : tous naissent de deux parents.

| condition | graine | apprentissage (0,1 au départ) : cycle 200 · 400 · 1000 | imitation · exploration à la fin | ampleur de l'appris à la fin | lignées à la fin | nouveautés (capacités révélées) | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries)) | 1 | 0.095 · 0.095 · 0.096 | 0.181 · 0.499 | 0.02 | 3 | ouïe nocturne, casse des noix en sautant dessus | — s |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries)) | 2 | 0.099 · 0.097 · 0.096 | 0.207 · 0.512 | 0.017 | 2 | ouïe nocturne | — s |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries)) | 3 | 0.083 · 0.05 · 0.103 | 0.201 · 0.495 | 0.118 | 3 | ouïe nocturne | — s |
| genome_plat (le génome plat d'avant) | 1 | 0.103 · 0.122 · 0.106 | 0.217 · 0.502 | 0.009 | 3 | ouïe nocturne, casse des noix en sautant dessus | 1246 s |
| genome_plat (le génome plat d'avant) | 2 | 0.131 · 0.1 · 0.09 | 0.195 · 0.504 | 0.086 | 2 | ouïe nocturne, émission utile, casse des noix en sautant dessus, leurre | 1045 s |
| genome_plat (le génome plat d'avant) | 3 | 0.101 · 0.074 · 0.097 | 0.209 · 0.495 | 0.018 | 3 | ouïe nocturne | 1000 s |
| sans_stades (le jeune est l'adulte en petit) | 1 | 0.097 · 0.091 · 0.101 | 0.2 · 0.501 | 0.021 | 5 | ouïe nocturne, casse des noix en sautant dessus | 1247 s |
| sans_stades (le jeune est l'adulte en petit) | 2 | 0.098 · 0.098 · 0.098 | 0.21 · 0.497 | 0.018 | 2 | aucune | 1106 s |
| sans_stades (le jeune est l'adulte en petit) | 3 | 0.105 · 0.1 · 0.098 | 0.277 · 0.527 | 0.013 | 7 | ouïe nocturne, émission utile, casse des noix en sautant dessus | 1718 s |
| jeunes_adultes (les jeunes mangent comme les adultes) | 1 | 0.1 · 0.101 · 0.097 | 0.148 · 0.492 | 0.02 | 3 | ouïe nocturne, casse des noix en sautant dessus | 1166 s |
| jeunes_adultes (les jeunes mangent comme les adultes) | 2 | 0.099 · 0.1 · 0.1 | 0.204 · 0.502 | 0.061 | 3 | ouïe nocturne | 1163 s |
| jeunes_adultes (les jeunes mangent comme les adultes) | 3 | 0.099 · 0.115 · 0.098 | 0.199 · 0.511 | 0.092 | 3 | ouïe nocturne | 1227 s |
| asexues (tous naissent d'un seul parent) | 1 | 0.099 · 0.065 · 0.094 | 0.202 · 0.503 | 0.06 | 3 | ouïe nocturne | 1171 s |
| asexues (tous naissent d'un seul parent) | 2 | 0.101 · 0.127 · 0.1 | 0.211 · 0.498 | 0.105 | 3 | ouïe nocturne, écholocation, casse des noix en sautant dessus | 1156 s |
| asexues (tous naissent d'un seul parent) | 3 | 0.1 · 0.092 · 0.1 | 0.201 · 0.503 | 0.099 | 3 | ouïe nocturne | 1100 s |
| sexues (tous naissent de deux parents) | 1 | 0.104 · 0.096 · 0.089 | 0.193 · 0.504 | 0.019 | 3 | ouïe nocturne, casse des noix en sautant dessus | 1270 s |
| sexues (tous naissent de deux parents) | 2 | 0.096 · 0.098 · 0.099 | 0.209 · 0.505 | 0.109 | 2 | ouïe nocturne | 1070 s |
| sexues (tous naissent de deux parents) | 3 | 0.043 · 0.032 · 0.103 | 0.2 · 0.492 | 0.136 | 4 | ouïe nocturne | 1264 s |

**La biologie (lot C)**

| condition | graine | lignées à la fin | spéciations (dont sexuées) · extinctions | sexe à la fin | métamorphose | segments · membres · fourches | plans de corps | structures nouvelles qui servent | biomasse animale | gène d'apprentissage | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| reference | 1 | 3 | 0 (0) · 0 | 0.994 | 0 | 2 · 4 · 0 | 1 | aucune | 555 658 t | 0.096 | — s |
| reference | 2 | 2 | 0 (0) · 1 | 0.983 | 0 | 2 · 4 · 0 | 1 | aucune | 733 840 t | 0.096 | — s |
| reference | 3 | 3 | 1 (1) · 1 | 1 | 0 | 2 · 4 · 0 | 2 | aucune | 1 063 878 t | 0.103 | — s |
| genome_plat | 1 | 3 | 0 (0) · 0 | 1 | 0 | 1 · 3.082 · 0 | 2 | aucune | 711 773 t | 0.106 | 1246 s |
| genome_plat | 2 | 2 | 0 (0) · 1 | 1 | 0 | 1 · 4.029 · 0 | 1 | aucune | 1 238 775 t | 0.09 | 1045 s |
| genome_plat | 3 | 3 | 0 (0) · 0 | 1 | 0 | 1 · 4.056 · 0 | 2 | aucune | 784 377 t | 0.097 | 1000 s |
| sans_stades | 1 | 5 | 2 (2) · 0 | 0.993 | 0 | 2.001 · 4.001 · 0 | 3 | aucune | 632 078 t | 0.101 | 1247 s |
| sans_stades | 2 | 2 | 0 (0) · 1 | 0.997 | 0 | 2 · 4 · 0 | 1 | aucune | 664 678 t | 0.098 | 1106 s |
| sans_stades | 3 | 7 | 5 (5) · 1 | 0.994 | 0 | 1.582 · 3.163 · 0 | 2 | aucune | 726 102 t | 0.098 | 1718 s |
| jeunes_adultes | 1 | 3 | 0 (0) · 0 | 0.995 | 0.001 | 2 · 4 · 0 | 1 | aucune | 620 976 t | 0.097 | 1166 s |
| jeunes_adultes | 2 | 3 | 0 (0) · 0 | 0.988 | 0 | 2 · 4.001 · 0 | 1 | aucune | 552 023 t | 0.1 | 1163 s |
| jeunes_adultes | 3 | 3 | 2 (2) · 2 | 1 | 0.001 | 2 · 4 · 0 | 1 | aucune | 1 208 570 t | 0.098 | 1227 s |
| asexues | 1 | 3 | 0 (0) · 0 | 0 | 0 | 1.786 · 3.572 · 0 | 2 | aucune | 1 059 503 t | 0.094 | 1171 s |
| asexues | 2 | 3 | 0 (0) · 0 | 0 | 0 | 2.014 · 4.029 · 0 | 1 | aucune | 1 477 377 t | 0.1 | 1156 s |
| asexues | 3 | 3 | 0 (0) · 0 | 0 | 0.001 | 1.586 · 3.173 · 0 | 2 | aucune | 1 629 507 t | 0.1 | 1100 s |
| sexues | 1 | 3 | 0 (0) · 0 | 1 | 0.001 | 2 · 4 · 0 | 1 | aucune | 641 204 t | 0.089 | 1270 s |
| sexues | 2 | 2 | 0 (0) · 1 | 1 | 0 | 2 · 4 · 0 | 1 | aucune | 1 289 368 t | 0.099 | 1070 s |
| sexues | 3 | 4 | 2 (2) · 1 | 1 | 0.001 | 2.356 · 4.712 · 0 | 2 | aucune | 1 860 256 t | 0.103 | 1264 s |

| condition | apprentissage à la fin (moyenne des graines) | imitation | exploration |
| --- | --- | --- | --- |
| reference | 0.098 | 0.196 | 0.502 |
| genome_plat | 0.098 | 0.207 | 0.500 |
| sans_stades | 0.099 | 0.229 | 0.508 |
| jeunes_adultes | 0.098 | 0.184 | 0.502 |
| asexues | 0.098 | 0.205 | 0.501 |
| sexues | 0.097 | 0.201 | 0.500 |

### Ce qui se lit

**D'abord, le bruit.** Les conditions « sexués » et « référence » sont presque le même monde : le sexe vaut 1 au lieu de 0,98 à 1. Pourtant, à 1 000 cycles, elles diffèrent beaucoup :

| graine | biomasse, sexués | biomasse, référence | lignées, sexués | lignées, référence |
| --- | --- | --- | --- | --- |
| 1 | 641 000 t | 556 000 t | 3 | 3 |
| 2 | 1 289 000 t | 734 000 t | 2 | 2 |
| 3 | 1 860 000 t | 1 064 000 t | 4 | 3 |

De même, la métamorphose reste nulle dans la référence, si bien que l'interdire ne change presque rien au mécanisme. Pourtant, dans la graine 3, la condition « sans stades » compte 7 lignées et 5 spéciations, contre 3 lignées et 1 spéciation. Un mutant qui diffère à peine, et toute la suite des tirages diverge. Il faut donc lire ces écarts comme la largeur du bruit d'une seule série : jusqu'à 1,8 fois la biomasse, et quatre lignées. Avec trois graines, rien de plus petit ne se lit. Le plan en demande dix.

**Le génome de développement ne change rien de mesurable à 1 000 cycles.** Le génome plat donne 3, 2 et 3 lignées, et de 712 000 à 1 239 000 t : c'est dans la bande des autres conditions. Il fait même varier les corps un peu plus :

- avec le génome plat, de 3,1 à 4,1 membres en moyenne, et 2 plans dans deux graines ;
- avec le génome de développement, 4 membres exactement, et 2 plans dans une seule graine.

Le génome plat ajoute ou retire un membre à la fois. Le génome de développement fait ses membres par paires, et une paire de plus demande qu'une expression franchisse un seuil. Il est plus contraint (« canalisé »), ce qui va contre l'innovation que le lot C cherchait. Une seule fois, une structure nouvelle apparaît, dans la graine 3 des mondes « sexués » : une part des bêtes porte un segment de plus (2,36 segments et 4,7 membres en moyenne). Le compilateur ne l'a pas vue servir.

**Les stades ne servent pas encore.** La métamorphose n'apparaît pas quand elle est permise, si bien que l'interdire (« sans stades ») ne change rien qui se lise. Nourrir les jeunes comme les adultes (« jeunes adultes ») donne 3, 3 et 3 lignées, et 0, 0 et 2 extinctions : c'est dans le bruit. À 1 000 cycles, la diète à part des jeunes ne change rien qui se lise.

**Sans sexe, deux fois plus de mères : le seul effet net.**

- **Aucune extinction.** Les mondes asexués n'en ont aucune, dans aucune graine. Dans les graines 2 et 3, 8 des 10 séries des autres conditions perdent une lignée avant le cycle 1 000. La graine 1 n'en perd dans aucune condition.
- **Plus de biomasse, mais pas partout.** Les mondes asexués pèsent 1 060 000, 1 477 000 et 1 630 000 t. C'est au-dessus de toutes les autres conditions dans la graine 1 (de 556 000 à 712 000 t), en haut de la bande dans la graine 2 (de 552 000 à 1 289 000 t), et dans la bande dans la graine 3 (de 726 000 à 1 860 000 t).
- **Aucune spéciation.** La règle sexuée ne s'applique qu'aux lignées sexuées. Une lignée asexuée ne se sépare que par l'ancienne règle (une part qui dérive loin du type et vit ailleurs), et celle-ci ne s'est pas déclenchée en 1 000 cycles.
- **Des plans plus variés.** Il y a 2 plans dans les graines 1 et 3, et de 1,6 à 2,0 segments en moyenne. Une variante qui perd un segment reste dans sa lignée, au lieu de la quitter.

Ces chiffres suggèrent le résultat sans le prouver : 0 série sur 2 asexuée, contre 8 sur 10, dans les mêmes graines.

**Ce que cela dit de l'extinction du rampeur.** Avant le lot C, toutes les lignées avaient déjà la moitié de leurs adultes mâles (les naissances valaient adultes × 0,5 × portée). Le coût du sexe n'a donc pas été ajouté par le lot C : ce qui est nouveau, c'est qu'une lignée peut y échapper. Que les mondes asexués gardent toutes leurs lignées dit que plus de naissances sauvent la lignée fragile. Cela ne dit pas que le lot C l'a tuée. Aucune ablation d'un mécanisme du lot C ne la sauve de façon régulière :

- avec le génome plat, elle survit dans la graine 3 et meurt dans la graine 2 ;
- avec les jeunes nourris comme les adultes, c'est l'inverse.

Avant le lot C, elle mourait déjà dans une graine sur trois. Un essai antérieur (sans évolution, graine 1, 500 cycles) la voyait vivre avec ou sans la diète à part des jeunes. La cause de son extinction dans les trois séries n'est pas établie. Les fichiers d'ablation comptent les extinctions sans nommer les lignées, et le dire demanderait de les relancer en gardant le journal (un défaut à corriger dans `ablations.js`).

## 3. L'étalon intégré

Voir `resultats/etalon-integre.md`. Les quatre modes partent du même monde et tournent 1 000 cycles. Le mode complet est la référence ci-dessus, au bit près.

- **Sans évolution**, la biomasse est de 2 à 8 fois plus faible, et une lignée s'éteint dans les graines 1 et 3, comme avant le lot C.
- **Les modes qui évoluent ne se ressemblent plus tous.** Avant le lot C, aucun mode n'avait de spéciation. Ici, les mondes aux cerveaux figés en ont 5 dans la graine 1 (8 lignées, mais 84 000 t de bêtes seulement) et 3 dans la graine 3 (6 lignées). Les autres modes ont de 2 à 3 lignées. Toutes ces spéciations sont sexuées. Sur trois graines, et avec ce bruit, rien ne permet de les attribuer aux cerveaux figés.
- **Le gène d'apprentissage** reste à 0,096, 0,096 et 0,103.

## 4. Ce que le lot C ne dit pas, et ce qu'il faudrait faire

- **Trois graines, pas dix.** Le plan demande dix graines par lot. Avec le bruit mesuré au § 2, trois graines ne départagent que les effets de plus d'un facteur deux.
- **La sélection reste faible.** C'est le défaut qui pèse sur tout le reste : le lot C n'a pas d'innovation parce que rien ne trie fort, et non parce que le génome ne peut pas en faire (ses étalons le montrent). Le monde plus maigre de B2 reste la première ablation à faire. Elle passe maintenant avant toute nouvelle biologie.
- **L'entrée d'un candidat ne voit pas le coût du sexe**, ni rien de ce que seul le moteur compte. C'est une hypothèse sur la stabilité du sexe, à éprouver : faire entrer les candidats sur ce que le moteur mesure, ou mesurer ce que deviennent les variantes à faible sexe.
- **La compatibilité est un seuil.** Une seule mutation à grand effet fait une espèce. Une compatibilité graduelle (moins de petits viables avec la distance) serait plus juste.
- **Le corps de l'arène reste un point.** La place d'un membre ne compte pas, et une articulation ne bouge pas. Tant que l'arène ne voit pas le graphe, une structure nouvelle ne peut servir que par sa force, sa vitesse et ses capteurs.
- **Le calcul est plus lourd.** L'enfance se vit maintenant dans l'arène avec le corps du jeune, même sans apprentissage. Un cycle passe de 0,72–0,85 s à 1,0–1,2 s (quatre calculs à la fois au lieu de trois). Sans apprentissage, l'étalon intégré passe de 500 s à 900 s.
