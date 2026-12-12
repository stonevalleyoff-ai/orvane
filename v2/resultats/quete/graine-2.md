# Orvane V2, prototype — graine 2, mode complet, 2000 cycles

2954 s de calcul (1477 ms par cycle), 227613 évaluations dans l'arène. Empreinte : `217d17dc2047187b`.

| | au départ | à la fin |
| --- | --- | --- |
| lignées vivantes | 3 | 5 |
| représentants | 3 | 100 |
| Shannon (biomasse des lignées) | 0.383 | 1.121 |
| habitats | plaine 28, marais 3, falaise 6, grotte 3 | plaine 20, foret 7, marais 4, falaise 7, grotte 2 |

Spéciations : 2 · extinctions : 0 · transformations : 1 · zones qui changent d'habitat : 9

Apprendre (moyennes pesées par l'effectif) : au départ apprentissage 0.1, exploration 0.5, imitation 0.2, ampleur de l'appris 0.031 ; à la fin apprentissage 0.099, exploration 0.476, imitation 0.2, ampleur de l'appris 0.006 ; 25 traditions vivantes.

La biologie (moyennes pesées par l'effectif) : au départ sexe 1, métamorphose 0, 2 segments, 4 membres, 0 fourches ; à la fin sexe 0.959, métamorphose 0.004, 1.641 segments, 3.283 membres, 0 fourches ; 2 plans de corps parmi les lignées vivantes. Génomes nouveaux : 104298, dont 100993 nés de deux parents et 0 qui n'ont pas abouti (0.0 %).

L'écologie II et la biologie II (le lot D ; moyennes pesées par l'effectif) : 11.94 % des bêtes malades, 216374928 mortes de leur maladie au dernier cycle ; la défense des plantes 0.021 (de 0 à 1), la part de leur pousse broutée 0.03, le gène de détoxication 0.07 ; l'azote des sols 16262.2 kg par km², la pousse que le sol permet de 0.46 à 2 fois celle du climat, l'écart du bilan de la matière 9.6e-15 ; toxine 0.016, écart de couleur 0.025, panse 0.136, réserve 0.02 ; 10 neurones cachés ; une plasticité de 0.005.

## Les lignées vivantes

| lignée | effectif | masse | plan (segments, membres, fourches) · jeune | sexe | régime | habitats | ce qu'elle doit à sa vie | capacités révélées | structures nouvelles qui servent | tissus · cerveau | comportements observés |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Omel brouteur des plaines | 1976403164 | 0.0385 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0.0048 | 0.9 | plantes 100 %, insectes 0 %, proies 0 % | plaine 83 %, marais 16 %, falaise 1 %, foret 0 %, grotte 0 % | appris -3 %, transmis 3 % |  |  | toxine 0, contraste 1.046, panse 0.211, réserve 0.064 · 10 neurones, plasticité 0.001 |  |
| Quiel brouteur des plaines | 47926846 | 7.0514 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 1 | plantes 100 %, insectes 0 %, proies 0 % | plaine 48 %, foret 26 %, marais 21 %, falaise 5 %, grotte 0 % | appris 8 %, transmis 2 % |  |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones |  |
| Luso chasseur des plaines | 78726 | 11.2246 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 0.96 | plantes 18 %, insectes 0 %, proies 82 % | plaine 60 %, foret 28 %, marais 9 %, falaise 3 %, grotte 0 % | appris 4 %, transmis 2 % |  |  | toxine 0.038, contraste 1, panse 0, réserve 0 · 10 neurones |  |
| Movel brouteur des plaines | 2122991575 | 0.0362 kg | 1 · 2 · 0 · jeune 2 membres, métamorphose 0.0017 | 1 | plantes 100 %, insectes 0 %, proies 0 % | plaine 66 %, foret 19 %, marais 14 %, falaise 0 %, grotte 0 % | appris -9 %, transmis 3 % |  |  | toxine 0.025, contraste 1, panse 0, réserve 0 · 10 neurones |  |
| Fakaom brouteur des plaines | 1777254066 | 0.032 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0.002 | 1 | plantes 100 %, insectes 0 %, proies 0 % | plaine 86 %, marais 13 %, falaise 1 %, foret 0 %, grotte 0 % | appris 4 %, transmis 1 % |  |  | toxine 0.025, contraste 1, panse 0.216, réserve 0 · 10 neurones, plasticité 0.014 |  |

## Le journal

- cycle 25 : premier comportement observé chez Quiel (plaine), à contre-emploi : sans entendre, elle meurt 12 fois au lieu de 16 (8 scénarios appariés) : ici, cela la dessert
- cycle 25 : comportement observé chez Luso (plaine), à contre-emploi : sans entendre, elle prend 42 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 50 : premier comportement observé chez Luso (plaine), à contre-emploi : sans bondir, elle prend 28 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 50 : premier comportement observé chez Luso (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 24 % de plus : ce qu'elle apprend la dessert
- cycle 200 : premier comportement observé chez Quiel (plaine), tradition : grandie sans la tradition des siens, elle prend 26 % de moins : ce que ses aînés ont appris lui sert
- cycle 420 : Movel se sépare de Omel (distance 1.6, chevauchement 0.84 ; elles ne se croisent plus)
- cycle 425 : comportement observé chez Movel (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 21 % de plus : ce qu'elle apprend la dessert
- cycle 450 : comportement observé chez Quiel (plaine), à contre-emploi : sans bondir, elle prend 34 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 450 : comportement observé chez Quiel (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 34 % de plus : ce qu'elle apprend la dessert
- cycle 650 : premier comportement observé chez Omel (marais), évite un repère : 10 % du temps à moins de 50 cm de la rive, contre 21 % pour l'ancêtre
- cycle 730 : Fakaom se sépare de Movel (distance 1.87, chevauchement 0.39 ; elles ne se croisent plus)
- cycle 800 : premier comportement observé chez Luso (plaine), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 21 % de plus : la tradition des siens la dessert ici
- cycle 1025 : comportement observé chez Luso (plaine), tradition : grandie sans la tradition des siens, elle prend 25 % de moins : ce que ses aînés ont appris lui sert
- cycle 1025 : premier comportement observé chez Movel (plaine), à contre-emploi : sans voir, elle prend 20 % de plus la nuit (8 scénarios appariés) : ici, cela la dessert
- cycle 1225 : PREMIÈRE casse des noix en sautant dessus chez Movel (foret) : sans bondir, elle prend 57 % de moins ; 13 noix cassées sous son poids en retombant
- cycle 1225 : premier comportement observé chez Movel (foret), se tient près d'un repère : 23 % du temps au pied de la paroi, contre 0 % pour l'ancêtre
- cycle 1320 : Omel change de forme (distance 1.36)
- cycle 1400 : PREMIÈRE structure nouvelle qui sert chez Omel (plaine) : sans sa panse (0.21), elle prend 19 % de moins, et son bilan d'énergie vaut 1.37 contre 1.648 (8 scénarios appariés)
- cycle 1400 : comportement observé chez Movel (plaine), à contre-emploi : sans bondir, elle prend 22 % de plus la nuit (8 scénarios appariés) : ici, cela la dessert
- cycle 1475 : PREMIÈRE ouïe nocturne chez Omel (plaine) : sourde, elle prend 20 % de moins dans le noir
- cycle 1475 : comportement observé chez Fakaom (plaine), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 21 % de plus : la tradition des siens la dessert ici
- cycle 1875 : comportement observé chez Omel (plaine), à contre-emploi : sans bondir, elle prend 22 % de plus la nuit (8 scénarios appariés) : ici, cela la dessert
