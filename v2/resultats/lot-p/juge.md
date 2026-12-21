# Le lot P, jugé

Protocole version 15 (`ded2bd070f7a`), séries : graine-1.json, graine-2.json, graine-3.json.

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✗ | chasseurs-p | validation | graine 1 : 14 lignées de chasseurs, 3,8 % de la biomasse des autres · graine 2 : 11 lignées de chasseurs, 4,77 % de la biomasse des autres · graine 3 : 6 lignées de chasseurs, 1,95 % de la biomasse des autres (il en fallait 30, dans une fourchette de 1 à 12 %) |
| ✗ | chair-p | validation | graine 1 : 1 lignée de terre qui vit de chair · graine 2 : 2 lignées de terre qui vivent de chair · graine 3 : 1 lignée de terre qui vit de chair (il en fallait 10, de 100 bêtes au moins) |
| ≈ | nuits-p | validation | graine 1 : 16 habitats de terre jouables sur 17 · graine 2 : 13 habitats de terre jouables sur 14 · graine 3 : 12 habitats de terre jouables sur 16 (il en fallait 80 %) |
| ✗ | nuits-solides-p | validation | graine 1 : un chasseur d'au moins 100 bêtes dans 7 habitats sur 17, 2 lignées (Sonouan glaneur de récif, Nesil glaneur de mangrove) · graine 2 : un chasseur d'au moins 100 bêtes dans 9 habitats sur 14, 1 lignée (Sonouan glaneur de récif) · graine 3 : un chasseur d'au moins 100 bêtes dans 4 habitats sur 16, 1 lignée (Kafir glaneur de delta) (il fallait 60 % et 3 lignées) |
| ✓ | tenue-p | validation | graine 1 : 723 804 t au cycle 2 000, 1,05 fois la moyenne des cycles 1 500 à 1 999 · graine 2 : 618 033 t au cycle 2 000, 0,72 fois la moyenne des cycles 1 500 à 1 999 · graine 3 : 253 501 t au cycle 2 000, 0,98 fois la moyenne des cycles 1 500 à 1 999 (il fallait 0,5) |
| ✗ | fondateurs-p | validation | graine 1 : 159 fondatrices de la v1 avec une descendance · graine 2 : 149 fondatrices de la v1 avec une descendance · graine 3 : 135 fondatrices de la v1 avec une descendance (il en fallait 150) |
| ✓ | monde-p | garde-fou | graine 1 : 263 lignées, Shannon 4,66 · graine 2 : 257 lignées, Shannon 4,86 · graine 3 : 224 lignées, Shannon 4,77 |
| ✓ | peur-p | validation | graine 1 : méfiance 0,24, à découvert près du joueur 0,35 contre 0,46 (écart 0,11 ± 0,01) · graine 2 : méfiance 0,46, à découvert près du joueur 0,4 contre 0,74 (écart 0,34 ± 0,02) · graine 3 : méfiance 0,24, à découvert près du joueur 0,65 contre 0,86 (écart 0,21 ± 0) |
| ✓ | tradition-p | validation | graine 1 : méfiance des jeunes 0,28 (écart 0,13 ± 0,01) · graine 2 : méfiance des jeunes 0,42 (écart 0,31 ± 0,01) · graine 3 : méfiance des jeunes 0,24 (écart 0,21 ± 0) |
| ✓ | oubli-p | validation | graine 1 : écart 0,11 au cycle 700, fondu au cycle 1 000 ; demi-vie 18 cycles · graine 2 : écart 0,34 au cycle 700, fondu au cycle 1 000 ; demi-vie 18 cycles · graine 3 : écart 0,21 au cycle 700, fondu au cycle 1 000 ; demi-vie 18 cycles (il fallait moins de 50) |
| ✓ | lieu-p | garde-fou | graine 1 : 3 troupeaux suivis, tous du joueur écrit · graine 2 : 3 troupeaux suivis, tous du joueur écrit · graine 3 : 3 troupeaux suivis, tous du joueur écrit |
| ✓ | cout-p | garde-fou | graine 1 : 25,37 s par cycle avec 50 troupeaux, 1 068 Mo au plus haut · graine 2 : 26,7 s par cycle avec 50 troupeaux, 1 091 Mo au plus haut · graine 3 : 22,96 s par cycle avec 50 troupeaux, 1 005 Mo au plus haut (il fallait moins de 27 s et de 2 000 Mo) |

| | guide | ce qu'il a donné |
| --- | --- | --- |
| ✗ | en-ligne-p | au cycle 3 000 : 13 habitats jouables sur 16 ; la biomasse qui vit de proies, 0,47 fois celle du cycle 2 200 ; 2 lignées de terre qui vivent de chair (100 bêtes au moins) ; un chasseur d'au moins 100 bêtes dans 7 habitats sur 16 (Sonouan glaneur de récif, Kafir glaneur de delta, Tiskata fureteur de côte) ; 292 lignées, Shannon 4,95 |
| ✓ | douce-p | au cycle 2 600 : 12 habitats jouables sur 15 ; la biomasse qui vit de proies, 1,25 fois celle du cycle 2 000 ; 2 lignées de terre qui vivent de chair (100 bêtes au moins) ; un chasseur d'au moins 100 bêtes dans 9 habitats sur 15 (Sonouan glaneur de récif) ; 260 lignées, Shannon 4,93 |

| graine | | lignées · Shannon | lignées de terre qui vivent de chair | habitats jouables | un chasseur de 100 bêtes au moins (habitats, lignées) | biomasse qui vit de proies |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | avec la règle (le lot P) | 263 · 4,66 | 1 | 16 sur 17 | 7 sur 17, 2 | 723 804 t |
| 1 | sans (le lot N) | 255 · 4,72 | 0 | 0 sur 17 | 0 sur 17, 0 | 70 909 t |
| 2 | avec la règle (le lot P) | 257 · 4,86 | 2 | 13 sur 14 | 9 sur 14, 1 | 618 033 t |
| 2 | sans (le lot N) | 255 · 4,88 | 0 | 0 sur 14 | 0 sur 14, 0 | 79 683 t |
| 3 | avec la règle (le lot P) | 224 · 4,77 | 1 | 12 sur 16 | 4 sur 16, 1 | 253 501 t |
| 3 | sans (le lot N) | 247 · 4,88 | 0 | 0 sur 16 | 0 sur 16, 0 | 74 983 t |
