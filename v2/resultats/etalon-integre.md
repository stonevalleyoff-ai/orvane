# L'étalon intégré : avec et sans cognition, à départ égal

Commande : `node orvane-v2/etalons.js --integre --cycles 1000 --graines N` (26 novembre 2026). Le monde est celui du lot D : celui du lot C (un génome de développement, deux âges, deux parents), plus les maladies, des plantes dont la défense évolue, le cycle de l'azote, quatre tissus nouveaux, un corps plastique et un cerveau dont la taille mute. Il tourne sur le moteur des populations commun, avec la physique et la cognition complètes. L'étalon fait tourner trois graines et quatre modes, 1 000 cycles (83 ans) chacun. Dans une graine, les quatre modes partent du même monde :

- **complet** : le corps, le cerveau et la façon d'apprendre des représentants mutent. Les bêtes apprennent pendant leur vie et transmettent ce qu'elles savent.
- **sans apprentissage** : le corps et le cerveau mutent, mais aucune bête n'apprend de sa vie.
- **cerveaux figés** : le corps mute, mais le cerveau reste l'instinct de l'ancêtre et n'apprend rien. C'est le monde « sans cognition ».
- **sans évolution** : rien ne mute. Les ancêtres apprennent et transmettent, ce qui montre ce que la culture fait seule.

Le mode complet est le même monde que les 1 000 premiers cycles des séries de 2 000 cycles, au bit près : il tombe sur la même biomasse, au kilogramme près, dans les trois graines. Les 119 étalons et les trois critères de l'étalon intégré tiennent dans les trois calculs (122 sur 122).

| graine | mode | lignées vivantes | Shannon (moyenne des 100 derniers cycles) | biomasse animale | spéciations | extinctions | capacités révélées à la fin | gène d'apprentissage à la fin | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | complet | 5 | 1,06 | 117 000 t | 2 | 0 | ouïe nocturne, casse des noix en sautant dessus | 0,089 | 910 s |
| 1 | sans apprentissage | 7 | 0,10 | 174 000 t | 4 | 0 | ouïe nocturne | — | 1 336 s |
| 1 | cerveaux figés | 3 | 0,60 | 582 000 t | 0 | 0 | aucune | — | 666 s |
| 1 | sans évolution | 2 | 0,00 | 120 000 t | 0 | 1 | aucune | 0,1 | 69 s |
| 2 | complet | 4 | 1,09 | 1 373 000 t | 1 | 0 | aucune | 0,099 | 880 s |
| 2 | sans apprentissage | 12 | 1,08 | 524 000 t | 9 | 0 | ouïe nocturne | — | 1 484 s |
| 2 | cerveaux figés | 3 | 0,01 | 503 000 t | 0 | 0 | aucune | — | 733 s |
| 2 | sans évolution | 2 | 0,01 | 451 000 t | 0 | 1 | aucune | 0,1 | 70 s |
| 3 | complet | 18 | 0,92 | 710 000 t | 16 | 1 | aucune | 0,106 | 1 764 s |
| 3 | sans apprentissage | 4 | 0,54 | 823 000 t | 4 | 3 | casse des noix en sautant dessus | — | 983 s |
| 3 | cerveaux figés | 6 | 0,71 | 280 000 t | 4 | 1 | ouïe nocturne | — | 1 084 s |
| 3 | sans évolution | 2 | 0,00 | 329 000 t | 0 | 1 | aucune | 0,1 | 58 s |

## Ce qui se lit

- **L'évolution ne compte plus partout à 1 000 cycles.** Sans évolution, la biomasse va de 120 000 à 451 000 t, et une lignée s'éteint dans chacune des trois graines (au lot C, dans deux). Les modes qui évoluent font de 117 000 à 1 373 000 t. Dans la graine 1, le monde complet (117 000 t) ne pèse pas plus que le monde sans évolution (120 000 t) : il met longtemps à se peupler (8 000 t au cycle 500), puis rattrape (1 223 000 t au cycle 1 500, dans la série).
- **Beaucoup plus de spéciations, et un bruit plus grand encore.** Les modes qui évoluent en ont 40 en tout, contre 11 au lot C. Le nombre de lignées va de 3 à 18 selon la graine et le mode, sans ordre :
  - les cerveaux figés en ont le moins (4 en tout), alors qu'au lot C ils en avaient le plus (8 sur 11) ;
  - le mode sans apprentissage en a 9 dans la graine 2, le complet 16 dans la graine 3.

  Rien ne permet de les attribuer à la cognition.
- **La cognition ne change rien de net.** Les biomasses des modes qui évoluent se recouvrent, avec ou sans apprentissage, avec ou sans cerveau qui évolue.
- **Le gène d'apprentissage ne tombe pas** à 1 000 cycles : 0,089, 0,099 et 0,106. (Dans la série de la graine 1, il tombe ensuite, chez les petits brouteurs : voir `resultats/lot-d.md`.)
- **Les capacités.** Le monde complet de la graine 1 casse les noix en sautant dessus, comme au lot C. L'ouïe nocturne apparaît dans trois mondes qui évoluent.
- **Le coût.** Pour 1 000 cycles, il faut de 880 à 1 760 s en complet, de 670 à 1 480 s sans apprentissage ou avec des cerveaux figés, et de 58 à 70 s sans évolution, quatre calculs à la fois. Le temps croît avec le nombre de lignées, car chacune a ses représentants à éprouver dans l'arène : il faut 1 764 s pour les 18 lignées de la graine 3 complète.

## Avant le lot D

Le lot C (le même étalon, sans aucun mécanisme du lot D ; dans l'historique du dépôt) :

| graine | mode | lignées vivantes | Shannon (moyenne des 100 derniers cycles) | biomasse animale | spéciations | extinctions | capacités révélées à la fin | gène d'apprentissage à la fin | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | complet | 3 | 0,01 | 556 000 t | 0 | 0 | casse des noix en sautant dessus, ouïe nocturne | 0,096 | 1 156 s |
| 1 | sans apprentissage | 3 | 0,01 | 548 000 t | 0 | 0 | ouïe nocturne | — | 997 s |
| 1 | cerveaux figés | 8 | 0,55 | 84 000 t | 5 | 0 | ouïe nocturne | — | 1 181 s |
| 1 | sans évolution | 2 | 0,00 | 194 000 t | 0 | 1 | aucune | 0,1 | 79 s |
| 2 | complet | 2 | 0,01 | 734 000 t | 0 | 1 | aucune | 0,096 | 1 111 s |
| 2 | sans apprentissage | 2 | 0,69 | 1 359 000 t | 0 | 1 | aucune | — | 881 s |
| 2 | cerveaux figés | 2 | 0,67 | 1 251 000 t | 0 | 1 | aucune | — | 879 s |
| 2 | sans évolution | 3 | 0,10 | 97 000 t | 0 | 0 | aucune | 0,1 | 77 s |
| 3 | complet | 3 | 0,66 | 1 064 000 t | 1 | 1 | aucune | 0,103 | 1 135 s |
| 3 | sans apprentissage | 2 | 0,55 | 871 000 t | 2 | 3 | aucune | — | 893 s |
| 3 | cerveaux figés | 6 | 1,22 | 1 434 000 t | 3 | 0 | aucune | — | 1 158 s |
| 3 | sans évolution | 2 | 0,00 | 504 000 t | 0 | 1 | aucune | 0,1 | 79 s |

- **L'évolution compte toujours.** Sans évolution, la biomasse est de 2 à 8 fois plus faible (de 97 000 à 504 000 t). Une lignée s'éteint dans les graines 1 et 3, comme avant le lot C.
- **Les modes qui évoluent ne se ressemblent plus tous.** Avant le lot C, il n'y avait aucune spéciation, dans aucun mode. Ici, il y en a 11 en tout, toutes sexuées : des groupes d'une lignée qui ne se croisent plus. Elles se concentrent dans deux mondes aux cerveaux figés :
  - graine 1 : 8 lignées, mais seulement 84 000 t de bêtes ;
  - graine 3 : 6 lignées.

  Les mondes complets et sans apprentissage ont de 2 à 3 lignées. Le bruit d'une seule série est grand : deux mondes presque identiques diffèrent jusqu'à 1,8 fois en biomasse (voir `resultats/lot-c.md`, § 2). Rien ne permet donc d'attribuer ces spéciations aux cerveaux figés. Le lot C rend la spéciation plus facile (une seule mutation à grand effet suffit), et le hasard décide où elle tombe.
- **La cognition ne change rien de net.** Les biomasses des modes qui évoluent vont de 548 000 à 1 434 000 t, avec ou sans apprentissage, et de même avec un cerveau qui évolue. Seul le monde aux cerveaux figés de la graine 1 (84 000 t) sort de cette bande. L'indice de Shannon saute d'un mode à l'autre sans ordre : il dit surtout quelle lignée a les plus gros corps.
- **Le gène d'apprentissage ne tombe pas** : il finit à 0,096, 0,096 et 0,103, comme dans les séries.
- **Les capacités.** La seule nouveauté apprise est dans la graine 1 complète : casser les noix en sautant dessus, de naissance chez Luqui à partir du cycle 850. Avant le lot C, elle n'arrivait qu'au cycle 1 025. L'ouïe nocturne est là, dans la graine 1, dans les trois modes qui évoluent.
- **Le coût a augmenté.** Pour 1 000 cycles, il faut de 1 110 à 1 160 s en complet, de 880 à 1 180 s sans apprentissage ou avec des cerveaux figés, et 77 à 79 s sans évolution. La machine faisait quatre calculs à la fois, un cœur chacun. Avant le lot C, c'était de 770 à 820 s en complet et de 470 à 510 s sans apprentissage, avec trois calculs à la fois. L'enfance se vit maintenant avec le corps du jeune, même sans apprentissage, pour mesurer ce que le jeune prend.

**Avant le lot C** (le moteur commun, le génome plat ; dans l'historique du dépôt) :

- les trois modes qui évoluent avaient trois lignées partout, sans spéciation ni extinction, et des biomasses de 710 000 à 860 000 t (1 400 000 t dans la graine 3 complète) ;
- sans évolution, la biomasse était de 2 à 35 fois plus faible ;
- aucune capacité nouvelle n'apparaissait à 1 000 cycles, sauf l'ouïe nocturne dans la graine 3.

**Avant le moteur commun** :

- en complet, 3, 5 et 4 lignées ;
- faire évoluer le cerveau donnait un peu plus de lignées ;
- apprendre seul faisait naître une nouveauté (casser les noix).
