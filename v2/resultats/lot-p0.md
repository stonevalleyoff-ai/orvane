# P0 : un chasseur qui tire peu des plantes, essayé sur les mondes du lot N

10 décembre 2026. C'est la première mesure du lot P. Au lot N, les chasseurs de terre avaient un génome de chasseur (ils digèrent la chair à 0,9) mais vivaient de plantes : sans la règle, leur génome en tire encore le tiers de ce qu'en tire un brouteur, et cela leur suffit (`lot-n.md`). Lisière n'avait donc presque jamais de nuits.

**La règle** (`biologie.js`, `lois.digestion_chasseur`, éteinte par défaut ; le monde est alors le même au bit près). Sous une part végétale de 0,5 dans le génome, ce qu'une bête tire des plantes est multiplié par ((part − 0,1) / 0,4)², et vaut zéro sous 0,1. Les chasseurs du lot N, à 0,9 de chair, ont une part végétale nulle : ils ne tirent plus rien des plantes. Les omnivores de la v1, à 70 % végétaux, ne changent pas.

**Les essais.** Quatre essais de 200 cycles, du cycle 2 000 au cycle 2 200 :
- la règle, sur les mondes des trois graines du lot N au cycle 2 000 (`p0preparer.js` les reprend et ajoute la clé à leurs lois) ;
- un témoin sans la règle, sur la graine 3. C'est le monde mis en ligne le 10 décembre.

Les mesures :
- les chasseurs de terre : un génome à 0,7 de chair au moins, hors des habitats d'eau ;
- ce qu'ils mangent dans l'arène : leur part de proies ;
- les habitats jouables pour Lisière, selon la règle de `parite.js` (des proies le jour, un chasseur d'au moins 1 kg la nuit).

## En bref

| | graine 1 | graine 2 | graine 3 | témoin (graine 3) |
| --- | --- | --- | --- | --- |
| chasseurs de terre au cycle 2 000 | 6, dont 0 qui vit de chair | 3, dont 0 | 4, dont 0 | 4, dont 0 |
| au cycle 2 200 | 7, dont 7 qui vivent de chair | 3, dont 3 | 3, dont 3 | 4, dont 1 |
| leur part de proies au cycle 2 200 | 100 % | 100 % | 100 % | de 5 à 55 % |
| habitats jouables pour Lisière, au cycle 2 000 | 0 sur 17 | 0 sur 14 | 0 sur 16 | 0 sur 16 |
| au cycle 2 200 | **17 sur 17** | **14 sur 14** | **16 sur 17** | 6 sur 17 |
| habitats où le chasseur le plus nombreux compte au moins 100 bêtes | 16 | 12 | 13 | 2 |
| au moins 1 000 bêtes | 11 | 10 | 9 | 0 |

- **La règle fait ce qu'on attendait.** Partout, les chasseurs de terre vivent de chair, et Lisière a des nuits presque partout. Sans elle, en 200 cycles, une seule lignée, Nesil, en arrive à 55 % de chair.
- **Le reste du monde ne bouge presque pas.** Le nombre de lignées vivantes est le même (251 avec la règle, 253 dans le témoin), et le total des bêtes suit celui du témoin cycle par cycle : les chasseurs en sont une très petite part.

## Ce que cela coûte aux chasseurs

Le choc est immédiat. Dans les 25 premiers cycles, sept lignées de chasseurs sur treize perdent de 57 à 98 % de leurs bêtes, les six autres de 18 à 43 %. Kafir passe de 440 000 à 140 000 dans la graine 3 ; Sonouan, de 2,1 millions à 350 000 dans la graine 2.

Ensuite, cela dépend des lignées :
- **certaines se stabilisent ou remontent** : Tiskata dans les graines 1 et 2, Nesil dans la graine 3, Silvamu dans la graine 2 (après une chute brutale au cycle 2 075) ;
- **certaines déclinent encore** : de moitié en 100 cycles pour Kafir dans la graine 3 (de 78 000 à 41 000) et pour Sonouan dans la graine 2 (de 190 000 à 100 000) ; Nesil, dans la graine 1, perd 40 % dans les 75 derniers cycles (de 490 000 à 290 000) ;
- **les plus rares restent au bord de l'extinction** : Negra (2 bêtes), Silvamu (1) et Ouvaan (10) dans la graine 1. Silka (5 bêtes au départ) s'éteint dans la graine 3, alors qu'elle tient dans le témoin.

## Ce qui reste à surveiller

- **Un chasseur à 100 % de chair** : la règle ne laisse rien des plantes à un génome à 0,9 de chair. C'est le but, mais c'est la forme la plus dure de la règle (seuil 0,5, plancher 0,1, puissance 2) ; un réglage plus doux laisserait un peu d'omnivorie.
- **Un poisson qui chasse sur terre.** Dans la graine 3, Sonouan est une lignée de récif, avec des nageoires, dont le tiers des bêtes vit dans des zones de terre. Avec la règle, elle devient le chasseur le plus nombreux de 13 habitats. Lisière la dessine maintenant en poisson et ne la met pas dans ses lieux. Sans elle, il reste 12 habitats où un chasseur compte au moins 100 bêtes.
- **200 cycles ne disent pas la suite** : le déclin de Kafir, de Sonouan et de Nesil peut continuer. Ce sont les séries complètes de P2-P3 qui le diront.

## La suite

Le lot P, P2-P3 : les étalons, le protocole 15 scellé, les séries des trois graines depuis leur naissance avec la règle, les ablations, le jugement et le rapport (`lot-p.md`).

Rien de tout cela ne touche le monde en ligne. L'y mettre changerait une loi du monde pendant les trente jours d'essai du lot L : c'est une décision à prendre à part.
