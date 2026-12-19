# Orvane V2, prototype — graine 1, mode complet, 2000 cycles

2640 s de calcul (1320 ms par cycle), 231545 évaluations dans l'arène. Empreinte : `789db576884fa349`.

| | au départ | à la fin |
| --- | --- | --- |
| lignées vivantes | 3 | 4 |
| représentants | 3 | 80 |
| Shannon (biomasse des lignées) | 0.383 | 0.633 |
| habitats | plaine 25, marais 3, falaise 11, grotte 1 | plaine 16, foret 10, marais 2, falaise 11, grotte 1 |

Spéciations : 1 · extinctions : 0 · transformations : 1 · zones qui changent d'habitat : 11

Apprendre (moyennes pesées par l'effectif) : au départ apprentissage 0.1, exploration 0.5, imitation 0.2, ampleur de l'appris 0.018 ; à la fin apprentissage 0.061, exploration 0.507, imitation 0.144, ampleur de l'appris 0.005 ; 20 traditions vivantes.

La biologie (moyennes pesées par l'effectif) : au départ sexe 1, métamorphose 0, 2 segments, 4 membres, 0 fourches ; à la fin sexe 0.948, métamorphose 0.004, 2.627 segments, 5.255 membres, 0 fourches ; 2 plans de corps parmi les lignées vivantes. Génomes nouveaux : 80424, dont 78482 nés de deux parents et 0 qui n'ont pas abouti (0.0 %).

L'écologie II et la biologie II (le lot D ; moyennes pesées par l'effectif) : 4.73 % des bêtes malades, 36139638 mortes de leur maladie au dernier cycle ; la défense des plantes 0.02 (de 0 à 1), la part de leur pousse broutée 0.019, le gène de détoxication 0.002 ; l'azote des sols 19575.1 kg par km², la pousse que le sol permet de 0.52 à 2 fois celle du climat, l'écart du bilan de la matière 8.5e-15 ; toxine 0, écart de couleur 0.094, panse 0.16, réserve 0.081 ; 10 neurones cachés ; une plasticité de 0.023.

## Les lignées vivantes

| lignée | effectif | masse | plan (segments, membres, fourches) · jeune | sexe | régime | habitats | ce qu'elle doit à sa vie | capacités révélées | structures nouvelles qui servent | tissus · cerveau | comportements observés |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Sofamo brouteur des plaines | 767897445 | 0.0441 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 0.98 | plantes 100 %, insectes 0 %, proies 0 % | plaine 92 %, marais 8 %, falaise 1 %, foret 0 %, grotte 0 % | appris 3 %, transmis 0 % |  |  | toxine 0, contraste 0.874, panse 0.096, réserve 0.068 · 10 neurones, plasticité 0.013 |  |
| Luqui casseur de noix des forêts | 55238743 | 7.1553 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 1 | plantes 100 %, insectes 0 %, proies 0 % | foret 37 %, plaine 34 %, falaise 22 %, marais 7 %, grotte 0 % | appris 74 %, transmis 12 % | casse des noix en sautant dessus (apprise) |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones | apprend |
| Rovelna écouteur des forêts | 82058 | 10.5635 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 1 | plantes 12 %, insectes 0 %, proies 88 % | foret 47 %, plaine 40 %, marais 7 %, falaise 6 %, grotte 0 % | appris -1 %, transmis 19 % | ouïe nocturne (innée) |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones, plasticité 0.004 |  |
| Testes casseur de noix des forêts | 1386179783 | 0.0414 kg | 3 · 6 · 0 · jeune 6 membres, métamorphose 0 | 0.94 | plantes 100 %, insectes 0 %, proies 0 % | plaine 54 %, foret 38 %, marais 8 %, falaise 1 %, grotte 0 % | appris 41 %, transmis -2 % | casse des noix en sautant dessus (innée) | la paire de membres du segment 3 sur 3 (57 %), sa panse (0.22) (23 %) | toxine 0, contraste 0.894, panse 0.224, réserve 0.106 · 10 neurones, plasticité 0.03 | apprend |

## Le journal

- cycle 25 : PREMIÈRE ouïe nocturne chez Rovelna (plaine) : sourde, elle prend 26 % de moins dans le noir
- cycle 150 : premier comportement observé chez Rovelna (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 33 % de plus : ce qu'elle apprend la dessert
- cycle 250 : comportement observé chez Luqui (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 26 % de plus : ce qu'elle apprend la dessert
- cycle 475 : premier comportement observé chez Sofamo (plaine), à contre-emploi : sans entendre, elle prend 26 % de plus la nuit (8 scénarios appariés) : ici, cela la dessert
- cycle 500 : premier comportement observé chez Sofamo (marais), se tient près d'un repère : 16 % du temps à moins de 50 cm de la rive, contre 8 % pour l'ancêtre
- cycle 825 : PREMIÈRE casse des noix en sautant dessus chez Luqui (foret) : sans bondir, elle prend 65 % de moins ; 27 noix cassées sous son poids en retombant
- cycle 825 : premier comportement observé chez Luqui (foret), se tient près d'un repère : 30 % du temps au pied de la paroi, contre 17 % pour l'ancêtre
- cycle 825 : premier comportement observé chez Luqui (foret), apprend : naïve (sans rien apprendre de sa vie), elle prend 67 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 925 : ouïe nocturne chez Luqui (foret) : sourde, elle prend 26 % de moins dans le noir
- cycle 975 : premier comportement observé chez Luqui (foret), tradition : grandie sans la tradition des siens, elle prend 32 % de moins : ce que ses aînés ont appris lui sert
- cycle 1000 : premier comportement observé chez Luqui (foret), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 20 % de plus : la tradition des siens la dessert ici
- cycle 1070 : Testes se sépare de Sofamo (distance 2.07, chevauchement 0.95 ; elles ne se croisent plus)
- cycle 1475 : premier comportement observé chez Luqui (foret), évite un repère : 14 % du temps au pied de la paroi, contre 29 % pour l'ancêtre
- cycle 1475 : PREMIÈRE structure nouvelle qui sert chez Testes (plaine) : sans sa panse (0.22), elle prend 21 % de moins, et son bilan d'énergie vaut 1.162 contre 1.455 (8 scénarios appariés)
- cycle 1500 : comportement observé chez Rovelna (foret), tradition : grandie sans la tradition des siens, elle prend 39 % de moins : ce que ses aînés ont appris lui sert
- cycle 1525 : comportement observé chez Rovelna (foret), évite un repère : 10 % du temps au pied de la paroi, contre 31 % pour l'ancêtre
- cycle 1650 : casse des noix en sautant dessus chez Testes (foret) : sans bondir, elle prend 63 % de moins ; 17 noix cassées sous son poids en retombant
- cycle 1650 : PREMIÈRE structure nouvelle qui sert chez Testes (foret) : sans la paire de membres du segment 3 sur 3, elle prend 63 % de moins (8 scénarios appariés)
- cycle 1650 : comportement observé chez Testes (foret), apprend : naïve (sans rien apprendre de sa vie), elle prend 34 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 1740 : Sofamo change de forme (distance 1.24)
