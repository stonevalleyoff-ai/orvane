Protocole version 5 (`ad3ce5174981`).

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✓ | maladies-hors | validation | moins d'espèces hors du facteur avec les maladies dans 10 graines de validation sur 10 (13 contre 16, 12 contre 14, 13 contre 17, 12 contre 15, 14 contre 17, 13 contre 14, 10 contre 15, 17 contre 18, 15 contre 16, 9 contre 13) |
| ✓ | maladies-extinctions | garde-fou | pas plus d'une extinction de plus dans 10 graines sur 10 (3 contre 4, 3 contre 3, 5 contre 5, 4 contre 5, 4 contre 4, 5 contre 5, 4 contre 4, 4 contre 4, 4 contre 5, 4 contre 4) |

Les tests de l'étalon, graine par graine (13 graines : conception 1, 2, 3, validation 11, 12, 13, 14, 15, 16, 17, 18, 19, 20) :

| test | nature | conception, avec · sans | validation, avec | validation, sans |
| --- | --- | --- | --- | --- |
| stabilite | garde-fou | ✗✗✗ · ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ |
| hors | garde-fou | ✗✗✗ · ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ |
| naissances-chevreuil | guide | ✓✓✓ · ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ |
| naissances-cerf-elaphe | guide | ✗✗✗ · ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ |
| cigogne-depart | guide | ✓✓✓ · ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ |
| cigogne-retour | validation | ✓✓✓ · ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ |
| carnivores | guide | ≈≈≈ · ≈≈≈ | ≈≈≈≈≈≈≈≈≈≈ | ≈≈≈≈≈≈≈≈≈≈ |
| grands-carnivores | guide | ✓✓✓ · ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ |
| rendement | reglage | ✓✓✓ · ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ |
| diversite | garde-fou | ✓✓✓ · ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ |
| damuth | garde-fou | ≈≈✗ · ≈≈✓ | ≈≈≈≈≈≈≈≈≈≈ | ≈≈✓✓≈✓≈≈✓≈ |
| ir-orignaux (Isle Royale) | guide | ✓✓✓ · ≈≈≈ | ✓✓✓✓✓✓✓✓✓✓ | ≈≈≈≈≈≈≈≈≈≈ |
| ir-loups (Isle Royale) | guide | ≈≈≈ · ✗✗✗ | ≈≈≈≈≈≈≈≈≈≈ | ✗✗✗✗✗✗✗✗✗✗ |
| ir-predation (Isle Royale) | guide | ✓✓✓ · ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ |
| ir-kill (Isle Royale) | guide | ✗✗✗ · ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ |
| ir-fluctuations (Isle Royale) | guide | ≈≈≈ · ✓✓✓ | ≈≈≈≈≈≈≈≈≈≈ | ✓✓✓✓✓✓✓✓✓✓ |

Les espèces que les maladies changent le plus (l'effectif au bout de cinq ans avec, rapporté à sans ; moyennes géométriques sur les graines de validation ; entre parenthèses, la fin sur le départ, avec et sans) :

| espèce | avec / sans | avec : fin / départ | sans : fin / départ |
| --- | --- | --- | --- |
| epervier | 0.03 | 0.00 | 0.00 |
| faucon-crecerelle | 0.08 | 0.05 | 0.58 |
| effraie | 0.13 | 0.76 | 5.81 |
| brochet | 0.15 | 0.00 | 0.02 |
| belette | 0.19 | 0.01 | 0.06 |
| gardon | 0.30 | 0.11 | 0.32 |
| hermine | 0.32 | 0.22 | 0.71 |
| souris-grise | 0.46 | 22.84 | 48.58 |
| faucon-pelerin | 0.47 | 0.33 | 0.71 |
| campagnol-terrestre | 0.48 | 5.66 | 11.70 |
| salamandre | 0.48 | 4.20 | 8.66 |
| sandre | 0.49 | 0.11 | 0.21 |
| couleuvre-collier | 0.51 | 7.45 | 14.56 |
| buse-variable | 0.53 | 0.01 | 0.02 |
| mulot-sylvestre | 0.54 | 2.16 | 3.91 |
| campagnol-champs | 0.55 | 2.34 | 3.44 |
| carpe | 0.55 | 0.35 | 0.60 |
| putois | 0.56 | 2.22 | 3.91 |
| silure | 0.57 | 0.29 | 0.49 |
| heron-cendre | 0.58 | 0.42 | 0.70 |
| perdrix-rouge | 0.61 | 38.74 | 63.19 |
| lezard-vert | 0.64 | 4.09 | 6.36 |
| chouette-hulotte | 0.65 | 0.01 | 0.01 |
| cigogne-blanche | 0.65 | 2.28 | 3.44 |
| cheveche | 0.67 | 0.65 | 0.97 |
| campagnol-roussatre | 0.67 | 1.48 | 2.06 |
| herisson | 0.70 | 0.89 | 1.27 |
| vipere-aspic | 0.70 | 8.15 | 11.55 |
| alouette | 0.70 | 4.45 | 6.33 |
| autour | 0.71 | 0.33 | 0.47 |
| rat-musque | 0.71 | 18.80 | 26.20 |
| lapin | 0.71 | 8.45 | 11.79 |
| moineau-domestique | 0.74 | 7.14 | 9.61 |
| perche | 0.74 | 0.01 | 0.01 |
| lievre-europe | 0.74 | 4.99 | 6.73 |
| ragondin | 0.77 | 11.43 | 14.69 |
| perdrix-grise | 0.77 | 36.04 | 46.27 |
| vipere-peliade | 0.77 | 4.57 | 5.88 |
| mulot-collier | 0.78 | 1.34 | 1.68 |
| lezard-vivipare | 0.79 | 0.55 | 0.70 |
| coucou | 1.34 | 2.44 | 1.81 |
| loir | 1.36 | 0.18 | 0.13 |
| milan-royal | 1.39 | 0.56 | 0.40 |
| hirondelle-rustique | 1.45 | 0.84 | 0.58 |
| grand-rhinolophe | 1.88 | 0.00 | 0.00 |
| sterne-pierregarin | 2.57 | 2.80 | 1.63 |
| grand-murin | 2.61 | 0.00 | 0.00 |
| pipistrelle | 3.62 | 0.00 | 0.00 |
| noctule | 5.68 | 0.00 | 0.00 |
| ombre | 49.03 | 0.00 | 0.00 |

