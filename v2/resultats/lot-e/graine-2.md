# Orvane V2, prototype — graine 2, mode complet, 2000 cycles

3155 s de calcul (1577 ms par cycle), 227613 évaluations dans l'arène. Empreinte : `217d17dc2047187b`.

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

- cycle 25 : premier comportement observé chez Luso (plaine), à contre-emploi : sans entendre, elle prend 42 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 50 : premier comportement observé chez Luso (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 24 % de plus : ce qu'elle apprend la dessert
- cycle 150 : {"cycle":150,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":2,"nom":"Quiel","habitat":"plaine","preuve":"sans voir, le jour, elle prend 85 % de moins","premiere":true}
- cycle 225 : {"cycle":225,"type":"stratégie","cle":"seq:attendre → courir → attendre","quoi":"attendre → courir → attendre","lignee":3,"nom":"Luso","habitat":"plaine","preuve":"« attendre → courir → attendre » finit 11 fois sur 34 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; chez l'ancêtre, 1 fois","premiere":true}
- cycle 225 : {"cycle":225,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":3,"nom":"Luso","habitat":"plaine","preuve":"« bondir → courir » finit 46 fois sur 142 là où elle prend quelque chose : 2 fois plus souvent que le hasard ; chez l'ancêtre, 1.4 fois","premiere":true}
- cycle 420 : Movel se sépare de Omel (distance 1.6, chevauchement 0.84 ; elles ne se croisent plus)
- cycle 450 : {"cycle":450,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":2,"nom":"Quiel","habitat":"plaine","preuve":"« courir → attendre → courir » finit 28 fois sur 40 là où elle prend quelque chose : 6.1 fois plus souvent que le hasard ; chez l'ancêtre, 1.3 fois","premiere":true}
- cycle 450 : {"cycle":450,"type":"stratégie","cle":"seq:attendre → bondir → courir","quoi":"attendre → bondir → courir","lignee":2,"nom":"Quiel","habitat":"plaine","preuve":"« attendre → bondir → courir » finit 12 fois sur 48 là où elle prend quelque chose : 2.5 fois plus souvent que le hasard ; chez l'ancêtre, 0 fois","premiere":true}
- cycle 450 : premier comportement observé chez Quiel (plaine), à contre-emploi : sans bondir, elle prend 34 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 450 : comportement observé chez Quiel (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 34 % de plus : ce qu'elle apprend la dessert
- cycle 730 : Fakaom se sépare de Movel (distance 1.87, chevauchement 0.39 ; elles ne se croisent plus)
- cycle 750 : {"cycle":750,"type":"dépendance","cle":"sourd@jour","quoi":"dépend de entendre le jour","lignee":3,"nom":"Luso","habitat":"plaine","preuve":"sans entendre, le jour, elle prend 22 % de moins","premiere":true}
- cycle 800 : {"cycle":800,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":3,"nom":"Luso","habitat":"plaine","preuve":"sans voir, la nuit, elle prend 72 % de moins","premiere":true}
- cycle 1000 : {"cycle":1000,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":4,"nom":"Movel","habitat":"plaine","preuve":"« attendre → courir » finit 18 fois sur 23 là où elle prend quelque chose : 2 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":true}
- cycle 1025 : {"cycle":1025,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":5,"nom":"Fakaom","habitat":"plaine","preuve":"« bondir → courir » finit 6 fois sur 6 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1100 : premier comportement observé chez Luso (plaine), tradition : grandie sans la tradition des siens, elle prend 28 % de moins : ce que ses aînés ont appris lui sert
- cycle 1225 : PREMIÈRE casse des noix en sautant dessus chez Movel (foret) : sans bondir, elle prend 57 % de moins ; 13 noix cassées sous son poids en retombant
- cycle 1225 : {"cycle":1225,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":4,"nom":"Movel","habitat":"foret","preuve":"« courir → bondir → courir » finit 19 fois sur 96 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1225 : {"cycle":1225,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":4,"nom":"Movel","habitat":"foret","preuve":"« bondir → courir » finit 22 fois sur 114 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1225 : premier comportement observé chez Movel (foret), se tient près d'un repère : 23 % du temps au pied de la paroi, contre 0 % pour l'ancêtre
- cycle 1300 : {"cycle":1300,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":4,"nom":"Movel","habitat":"foret","preuve":"sans voir, le jour, elle prend 59 % de moins","premiere":false}
- cycle 1300 : {"cycle":1300,"type":"convergence","cle":"aveugle@jour","quoi":"dépend de voir le jour","familles":["brouteur","rampeur"],"lignee":4,"nom":"Movel","habitat":"foret","preuve":"deux familles (brouteur et rampeur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, le jour, elle prend 59 % de moins"}
- cycle 1320 : Omel change de forme (distance 1.36)
- cycle 1400 : comportement observé chez Movel (plaine), à contre-emploi : sans bondir, elle prend 22 % de plus la nuit (8 scénarios appariés) : ici, cela la dessert
- cycle 1475 : {"cycle":1475,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":2,"nom":"Quiel","habitat":"plaine","preuve":"sans voir, la nuit, elle prend 45 % de moins","premiere":false}
- cycle 1475 : {"cycle":1475,"type":"convergence","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","familles":["chasseur","brouteur"],"lignee":2,"nom":"Quiel","habitat":"plaine","preuve":"deux familles (chasseur et brouteur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, la nuit, elle prend 45 % de moins"}
- cycle 1475 : {"cycle":1475,"type":"stratégie","cle":"seq:bondir → attendre → courir","quoi":"bondir → attendre → courir","lignee":4,"nom":"Movel","habitat":"foret","preuve":"« bondir → attendre → courir » finit 8 fois sur 20 là où elle prend quelque chose : 4.2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1475 : {"cycle":1475,"type":"stratégie","cle":"seq:attendre → bondir → courir","quoi":"attendre → bondir → courir","lignee":4,"nom":"Movel","habitat":"foret","preuve":"« attendre → bondir → courir » finit 5 fois sur 23 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1525 : premier comportement observé chez Luso (plaine), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 48 % de plus : la tradition des siens la dessert ici
- cycle 1550 : {"cycle":1550,"type":"stratégie","cle":"seq:courir → bondir → attendre","quoi":"courir → bondir → attendre","lignee":4,"nom":"Movel","habitat":"foret","preuve":"« courir → bondir → attendre » finit 12 fois sur 36 là où elle prend quelque chose : 3.6 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1875 : {"cycle":1875,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":1,"nom":"Omel","habitat":"plaine","preuve":"« courir → attendre → courir » finit 19 fois sur 31 là où elle prend quelque chose : 3.5 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":false}
- cycle 1875 : {"cycle":1875,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":1,"nom":"Omel","habitat":"plaine","preuve":"« attendre → courir » finit 22 fois sur 38 là où elle prend quelque chose : 3.3 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":false}
- cycle 1875 : {"cycle":1875,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":4,"nom":"Movel","habitat":"plaine","preuve":"« courir → attendre → courir » finit 12 fois sur 22 là où elle prend quelque chose : 4.1 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":false}
- cycle 2000 : {"cycle":2000,"type":"stratégie","cle":"seq:bondir → attendre","quoi":"bondir → attendre","lignee":4,"nom":"Movel","habitat":"foret","preuve":"« bondir → attendre » finit 10 fois sur 41 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
