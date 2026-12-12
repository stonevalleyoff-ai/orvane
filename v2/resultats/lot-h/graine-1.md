# Orvane V2, prototype — graine 1, mode complet, 2000 cycles

3800 s de calcul (1900 ms par cycle, sur 2000 cycles), 238517 évaluations dans l'arène. Empreinte : `6802b88cf5966fe3`.

| | au départ | à la fin |
| --- | --- | --- |
| lignées vivantes | 3 | 3 |
| représentants | 3 | 60 |
| Shannon (biomasse des lignées) | 0.383 | 0.218 |
| habitats | savane 27, cote 3, desert 8, falaise 31, grotte 6, montagne 14, sommets 14, marais 7, prairie 11, maquis 10, steppe 28, desert-froid 18, toundra 13 | savane 17, foret 19, mangrove 1, cote 2, desert 14, falaise 30, grotte 6, montagne 15, sommets 14, steppe 4, marais 15, maquis 8, desert-froid 16, taiga 16, toundra 13 |

Spéciations : 7 · extinctions : 7 · transformations : 5 · zones qui changent d'habitat : 10631

Apprendre (moyennes pesées par l'effectif) : au départ apprentissage 0.1, exploration 0.5, imitation 0.2, ampleur de l'appris 0.018 ; à la fin apprentissage 0.038, exploration 0.586, imitation 0.204, ampleur de l'appris 0.003 ; 45 traditions vivantes.

La biologie (moyennes pesées par l'effectif) : au départ sexe 1, métamorphose 0, 2 segments, 4 membres, 0 fourches ; à la fin sexe 0.847, métamorphose 0.288, 1.094 segments, 2.189 membres, 0 fourches ; 2 plans de corps parmi les lignées vivantes. Génomes nouveaux : 82110, dont 76319 nés de deux parents et 0 qui n'ont pas abouti (0.0 %).

L'écologie II et la biologie II (le lot D ; moyennes pesées par l'effectif) : 18.93 % des bêtes malades, 91347961 mortes de leur maladie au dernier cycle ; la défense des plantes 0.015 (de 0 à 1), la part de leur pousse broutée 0.009, le gène de détoxication 0.035 ; l'azote des sols 40948.7 kg par km², la pousse que le sol permet de 0.38 à 2 fois celle du climat, l'écart du bilan de la matière -1.6e-15 ; toxine 0, écart de couleur 0.065, panse 0.022, réserve 0.002 ; 9.078 neurones cachés ; une plasticité de 0.177.

## Les lignées vivantes

| lignée | effectif | masse | plan (segments, membres, fourches) · jeune | sexe | régime | habitats | ce qu'elle doit à sa vie | capacités révélées | structures nouvelles qui servent | tissus · cerveau | comportements observés |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Luqui casseur de noix | 268086854 | 6.8719 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 1 | plantes 100 %, insectes 0 %, proies 0 % | foret 22 %, savane 17 %, taiga 12 %, desert-froid 10 %, maquis 7 %, marais 6 %, desert 4 %, toundra 4 %, sommets 4 %, steppe 3 %, montagne 3 %, falaise 3 %, cote 2 %, mangrove 2 %, grotte 0 % | appris 56 %, transmis 60 % | casse des noix en sautant dessus (transmise) |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones | évite un repère (au pied de la paroi), apprend, tradition |
| Rovelna chasseur | 307509 | 9.9232 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 1 | plantes 8 %, insectes 0 %, proies 92 % | savane 31 %, foret 20 %, marais 11 %, maquis 10 %, sommets 7 %, desert 5 %, falaise 4 %, steppe 4 %, cote 3 %, mangrove 3 %, desert-froid 1 %, montagne 1 %, grotte 0 %, taiga 0 %, toundra 0 % | appris 5 %, transmis 0 % |  |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones |  |
| Testes brouteur des marais | 2576015446 | 0.0399 kg | 1 · 2 · 0 · jeune 2 membres, métamorphose 0.3629 | 0.83 | plantes 100 %, insectes 0 %, proies 0 % | marais 49 %, maquis 35 %, steppe 10 %, falaise 6 %, foret 0 %, toundra 0 %, desert-froid 0 %, sommets 0 %, montagne 0 %, grotte 0 %, desert 0 %, taiga 0 % | appris 13 %, transmis -2 % |  |  | toxine 0, contraste 1.071, panse 0.024, réserve 0.002 · 9 neurones, plasticité 0.215 | se tient près d'un repère (à moins de 50 cm de la rive) |

## Le journal

- cycle 25 : premier comportement observé chez Luqui (steppe), à contre-emploi : sans bondir, elle prend 73 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 75 : PREMIÈRE ouïe nocturne chez Rovelna (marais) : sourde, elle prend 43 % de moins dans le noir
- cycle 75 : {"cycle":75,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":3,"nom":"Rovelna","habitat":"marais","preuve":"sans voir, le jour, elle prend 59 % de moins","premiere":true}
- cycle 75 : {"cycle":75,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":3,"nom":"Rovelna","habitat":"marais","preuve":"sans voir, la nuit, elle prend 57 % de moins","premiere":true}
- cycle 75 : premier comportement observé chez Rovelna (marais), tradition : grandie sans la tradition des siens, elle prend 63 % de moins : ce que ses aînés ont appris lui sert
- cycle 100 : Testes se sépare de Sofamo (distance 1.77, chevauchement 0.4 ; elles ne se croisent plus)
- cycle 100 : {"cycle":100,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":1,"nom":"Sofamo","habitat":"falaise","preuve":"sans voir, la nuit, elle prend 63 % de moins","premiere":false}
- cycle 100 : {"cycle":100,"type":"convergence","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","familles":["chasseur","rampeur"],"lignee":1,"nom":"Sofamo","habitat":"falaise","preuve":"deux familles (chasseur et rampeur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, la nuit, elle prend 63 % de moins"}
- cycle 125 : {"cycle":125,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":1,"nom":"Sofamo","habitat":"falaise","preuve":"« courir → attendre → courir » finit 8 fois sur 109 là où elle prend quelque chose : 2 fois plus souvent que le hasard ; chez l'ancêtre, 1.3 fois","premiere":true}
- cycle 175 : comportement observé chez Sofamo (steppe), à contre-emploi : sans bondir, elle prend 61 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 210 : Omvel se sépare de Sofamo (distance 3.38, chevauchement 0.34 ; elles ne se croisent plus)
- cycle 230 : Gael se sépare de Testes (distance 0.68, chevauchement 0.69 ; elles ne se croisent plus)
- cycle 280 : Naar se sépare de Sofamo (distance 1.93, chevauchement 0.25 ; elles ne se croisent plus)
- cycle 325 : {"cycle":325,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":1,"nom":"Sofamo","habitat":"marais","preuve":"sans voir, le jour, elle prend 59 % de moins","premiere":false}
- cycle 325 : {"cycle":325,"type":"convergence","cle":"aveugle@jour","quoi":"dépend de voir le jour","familles":["chasseur","rampeur"],"lignee":1,"nom":"Sofamo","habitat":"marais","preuve":"deux familles (chasseur et rampeur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, le jour, elle prend 59 % de moins"}
- cycle 325 : {"cycle":325,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":4,"nom":"Testes","habitat":"prairie","preuve":"sans voir, le jour, elle prend 29 % de moins","premiere":false}
- cycle 350 : {"cycle":350,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":7,"nom":"Naar","habitat":"marais","preuve":"sans voir, le jour, elle prend 59 % de moins","premiere":false}
- cycle 360 : Thivel se sépare de Sofamo (distance 2.85, chevauchement 0.87 ; elles ne se croisent plus)
- cycle 370 : Naar change de forme (distance 1.8)
- cycle 375 : {"cycle":375,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":8,"nom":"Thivel","habitat":"marais","preuve":"sans voir, la nuit, elle prend 40 % de moins","premiere":false}
- cycle 380 : Nicri se sépare de Gael (distance 1.21, chevauchement 0.99 ; elles ne se croisent plus)
- cycle 380 : Naar change de forme (distance 1.32)
- cycle 390 : Naber se sépare de Gael (distance 2.59, chevauchement 0.97 ; elles ne se croisent plus)
- cycle 400 : Gael brouteur des forêts s'éteint
- cycle 400 : Sofamo change de forme (distance 1.27)
- cycle 400 : premier comportement observé chez Rovelna (foret), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 63 % de plus : ce qu'elle apprend la dessert
- cycle 401 : Naber brouteur des forêts s'éteint
- cycle 413 : Omvel insectivore des falaises s'éteint
- cycle 425 : PREMIÈRE casse des noix en sautant dessus chez Luqui (savane) : sans bondir, elle prend 20 % de moins ; 11 noix cassées sous son poids en retombant
- cycle 425 : {"cycle":425,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":2,"nom":"Luqui","habitat":"savane","preuve":"« courir → attendre → courir » finit 22 fois sur 41 là où elle prend quelque chose : 2.6 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":false}
- cycle 425 : {"cycle":425,"type":"stratégie","cle":"seq:bondir → attendre → courir","quoi":"bondir → attendre → courir","lignee":2,"nom":"Luqui","habitat":"savane","preuve":"« bondir → attendre → courir » finit 5 fois sur 11 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; chez l'ancêtre, 3.1 fois","premiere":true}
- cycle 446 : Thivel brouteur des marais s'éteint
- cycle 450 : premier comportement observé chez Luqui (savane), apprend : naïve (sans rien apprendre de sa vie), elle prend 25 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 459 : Sofamo brouteur des marais s'éteint
- cycle 473 : Naar insectivore des forêts s'éteint
- cycle 475 : {"cycle":475,"type":"dépendance","cle":"sansSaut@jour","quoi":"dépend de bondir le jour","lignee":2,"nom":"Luqui","habitat":"savane","preuve":"sans bondir, le jour, elle prend 24 % de moins","premiere":true}
- cycle 508 : Nicri insectivore des forêts s'éteint
- cycle 550 : {"cycle":550,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":2,"nom":"Luqui","habitat":"savane","preuve":"« courir → bondir → courir » finit 109 fois sur 315 là où elle prend quelque chose : 2.7 fois plus souvent que le hasard ; chez l'ancêtre, 1.4 fois","premiere":true}
- cycle 550 : {"cycle":550,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":4,"nom":"Testes","habitat":"marais","preuve":"« courir → attendre → courir » finit 7 fois sur 10 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; chez l'ancêtre, 1 fois","premiere":false}
- cycle 575 : {"cycle":575,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":2,"nom":"Luqui","habitat":"savane","preuve":"« attendre → courir » finit 40 fois sur 78 là où elle prend quelque chose : 2.4 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":true}
- cycle 680 : Testes change de forme (distance 1.24)
- cycle 700 : comportement observé chez Luqui (taiga), tradition : grandie sans la tradition des siens, elle prend 61 % de moins : ce que ses aînés ont appris lui sert
- cycle 800 : premier comportement observé chez Luqui (foret), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 117 % de plus : la tradition des siens la dessert ici
- cycle 825 : PREMIÈRE structure nouvelle qui sert chez Testes (maquis) : sans le corps de son milieu (avec celui qu'elle ferait dans un milieu froid, à −5 °C : sa plasticité vaut 0.215), elle prend 8 % de moins, et son bilan d'énergie vaut 0.929 contre 1.14 (8 scénarios appariés)
- cycle 850 : {"cycle":850,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"sans voir, le jour, elle prend 85 % de moins","premiere":false}
- cycle 850 : {"cycle":850,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"sans voir, la nuit, elle prend 59 % de moins","premiere":false}
- cycle 850 : {"cycle":850,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"« bondir → courir » finit 53 fois sur 159 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 925 : premier comportement observé chez Luqui (foret), se tient près d'un repère : 31 % du temps au pied de la paroi, contre 8 % pour l'ancêtre
- cycle 1025 : {"cycle":1025,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":4,"nom":"Testes","habitat":"steppe","preuve":"« attendre → courir » finit 11 fois sur 19 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; chez l'ancêtre, 1.2 fois","premiere":false}
- cycle 1125 : {"cycle":1125,"type":"stratégie","cle":"seq:attendre → bondir → courir","quoi":"attendre → bondir → courir","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"« attendre → bondir → courir » finit 8 fois sur 29 là où elle prend quelque chose : 2.7 fois plus souvent que le hasard ; chez l'ancêtre, 0 fois","premiere":true}
- cycle 1125 : {"cycle":1125,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":3,"nom":"Rovelna","habitat":"savane","preuve":"« courir → attendre → courir » finit 43 fois sur 64 là où elle prend quelque chose : 2.6 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":false}
- cycle 1125 : {"cycle":1125,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":3,"nom":"Rovelna","habitat":"savane","preuve":"« attendre → courir » finit 52 fois sur 81 là où elle prend quelque chose : 2.5 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":false}
- cycle 1175 : {"cycle":1175,"type":"stratégie","cle":"seq:bondir → attendre → courir","quoi":"bondir → attendre → courir","lignee":3,"nom":"Rovelna","habitat":"savane","preuve":"« bondir → attendre → courir » finit 5 fois sur 9 là où elle prend quelque chose : 2 fois plus souvent que le hasard ; chez l'ancêtre, 0.7 fois","premiere":false}
- cycle 1175 : premier comportement observé chez Testes (maquis), à contre-emploi : sans voir, elle prend 28 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 1250 : {"cycle":1250,"type":"stratégie","cle":"seq:bondir → courir → attendre","quoi":"bondir → courir → attendre","lignee":3,"nom":"Rovelna","habitat":"foret","preuve":"« bondir → courir → attendre » finit 9 fois sur 17 là où elle prend quelque chose : 2.8 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1400 : {"cycle":1400,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":3,"nom":"Rovelna","habitat":"foret","preuve":"« courir → bondir → courir » finit 17 fois sur 34 là où elle prend quelque chose : 3.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1400 : {"cycle":1400,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":3,"nom":"Rovelna","habitat":"foret","preuve":"« bondir → courir » finit 19 fois sur 39 là où elle prend quelque chose : 2.9 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1830 : Testes change de forme (distance 1.29)
