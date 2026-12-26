# Orvane V2, prototype — graine 2, mode complet, 2000 cycles

3834 s de calcul (1917 ms par cycle), 237160 évaluations dans l'arène. Empreinte : `b4e75f304c16e701`.

| | au départ | à la fin |
| --- | --- | --- |
| lignées vivantes | 3 | 4 |
| représentants | 3 | 79 |
| Shannon (biomasse des lignées) | 0.383 | 0.104 |
| habitats | falaise 20, desert 23, montagne 13, grotte 4, sommets 4, savane 12, marais 17, cote 17, steppe 25, maquis 12, prairie 12, desert-froid 19, toundra 12 | falaise 20, savane 6, montagne 13, grotte 4, sommets 4, mangrove 2, marais 25, foret 54, jungle 2, cote 7, desert 19, taiga 20, desert-froid 6, toundra 8 |

Spéciations : 6 · extinctions : 5 · transformations : 3 · zones qui changent d'habitat : 9289

Apprendre (moyennes pesées par l'effectif) : au départ apprentissage 0.1, exploration 0.5, imitation 0.2, ampleur de l'appris 0.019 ; à la fin apprentissage 0.267, exploration 0.414, imitation 0.147, ampleur de l'appris 0.016 ; 51 traditions vivantes.

La biologie (moyennes pesées par l'effectif) : au départ sexe 1, métamorphose 0, 2 segments, 4 membres, 0 fourches ; à la fin sexe 0.949, métamorphose 0.004, 2 segments, 3.003 membres, 0 fourches ; 2 plans de corps parmi les lignées vivantes. Génomes nouveaux : 84270, dont 79977 nés de deux parents et 0 qui n'ont pas abouti (0.0 %).

L'écologie II et la biologie II (le lot D ; moyennes pesées par l'effectif) : 12.35 % des bêtes malades, 130948471 mortes de leur maladie au dernier cycle ; la défense des plantes 0.019 (de 0 à 1), la part de leur pousse broutée 0.009, le gène de détoxication 0.049 ; l'azote des sols 46373.1 kg par km², la pousse que le sol permet de 0.42 à 2 fois celle du climat, l'écart du bilan de la matière -7.1e-14 ; toxine 0.083, écart de couleur 0.207, panse 0.295, réserve 0.253 ; 10.306 neurones cachés ; une plasticité de 0.006.

## Les lignées vivantes

| lignée | effectif | masse | plan (segments, membres, fourches) · jeune | sexe | régime | habitats | ce qu'elle doit à sa vie | capacités révélées | structures nouvelles qui servent | tissus · cerveau | comportements observés |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Quiel casseur de noix des forêts | 375193598 | 6 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 0.96 | plantes 100 %, insectes 0 %, proies 0 % | foret 35 %, marais 19 %, falaise 14 %, montagne 10 %, taiga 7 %, desert 5 %, savane 3 %, mangrove 2 %, jungle 1 %, cote 1 %, toundra 1 %, desert-froid 1 %, grotte 0 %, sommets 0 % | appris 75 %, transmis 26 % | casse des noix en sautant dessus (apprise) |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones | évite un repère (au pied de la paroi), apprend |
| Luso chasseur des marais | 323676 | 9.0058 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0.0006 | 1 | plantes 7 %, insectes 0 %, proies 93 % | foret 31 %, marais 23 %, falaise 17 %, montagne 9 %, desert 6 %, mangrove 5 %, savane 4 %, jungle 3 %, taiga 2 %, cote 1 %, grotte 0 %, sommets 0 %, desert-froid 0 %, toundra 0 % | appris 5 %, transmis 3 % |  |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones, plasticité 0.01 |  |
| Omna insectivore | 15685461 | 0.0131 kg | 2 · 2 · 0 · jeune 2 membres, métamorphose 0.0046 | 0.89 | plantes 26 %, insectes 74 %, proies 0 % | taiga 49 %, toundra 42 %, cote 8 %, foret 1 %, desert-froid 0 %, marais 0 % | appris 6 %, transmis 3 % |  |  | toxine 0.239, contraste 0.988, panse 0.003, réserve 0.327 · 10 neurones, plasticité 0.005 | se tient près d'un repère (au pied de la paroi) |
| Criro brouteur des marais | 2513898697 | 0.0194 kg | 2 · 2 · 0 · jeune 2 membres, métamorphose 0.0007 | 0.94 | plantes 99 %, insectes 2 %, proies 0 % | marais 87 %, savane 11 %, montagne 1 %, foret 1 %, taiga 0 %, cote 0 %, toundra 0 %, falaise 0 %, mangrove 0 %, jungle 0 %, desert 0 %, grotte 0 %, sommets 0 %, desert-froid 0 % | appris 1 %, transmis -1 % |  |  | toxine 0.063, contraste 1.238, panse 0.321, réserve 0.263 · 10 neurones, plasticité 0.007 | évite un repère (à moins de 50 cm de la rive) |

## Le journal

- cycle 25 : premier comportement observé chez Quiel (prairie), apprend : naïve (sans rien apprendre de sa vie), elle prend 36 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 50 : premier comportement observé chez Luso (prairie), à contre-emploi : sans entendre, elle prend 139 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 50 : premier comportement observé chez Luso (prairie), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 194 % de plus : ce qu'elle apprend la dessert
- cycle 75 : {"cycle":75,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":1,"nom":"Omel","habitat":"marais","preuve":"sans voir, la nuit, elle prend 52 % de moins","premiere":true}
- cycle 225 : PREMIÈRE casse des noix en sautant dessus chez Quiel (foret) : sans bondir, elle prend 36 % de moins ; 6 noix cassées sous son poids en retombant
- cycle 280 : Movel se sépare de Omel (distance 2.09, chevauchement 0.43 ; elles ne se croisent plus)
- cycle 300 : premier comportement observé chez Quiel (foret), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 162 % de plus : la tradition des siens la dessert ici
- cycle 325 : premier comportement observé chez Quiel (foret), se tient près d'un repère : 43 % du temps au pied de la paroi, contre 20 % pour l'ancêtre
- cycle 375 : {"cycle":375,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":2,"nom":"Quiel","habitat":"foret","preuve":"sans voir, le jour, elle prend 45 % de moins","premiere":true}
- cycle 400 : Fakaom se sépare de Omel (distance 2.12, chevauchement 0.08 ; elles ne se croisent plus)
- cycle 425 : premier comportement observé chez Movel (foret), à contre-emploi : sans voir, elle prend 26 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 450 : casse des noix en sautant dessus chez Omel (foret) : sans bondir, elle prend 31 % de moins ; 7 noix cassées sous son poids en retombant
- cycle 450 : {"cycle":450,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":1,"nom":"Omel","habitat":"foret","preuve":"sans voir, le jour, elle prend 48 % de moins","premiere":false}
- cycle 450 : {"cycle":450,"type":"convergence","cle":"aveugle@jour","quoi":"dépend de voir le jour","familles":["brouteur","rampeur"],"lignee":1,"nom":"Omel","habitat":"foret","preuve":"deux familles (brouteur et rampeur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, le jour, elle prend 48 % de moins"}
- cycle 450 : {"cycle":450,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":1,"nom":"Omel","habitat":"foret","preuve":"« attendre → courir » finit 11 fois sur 57 là où elle prend quelque chose : 2.4 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":true}
- cycle 450 : comportement observé chez Omel (foret), apprend : naïve (sans rien apprendre de sa vie), elle prend 30 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 450 : {"cycle":450,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":2,"nom":"Quiel","habitat":"foret","preuve":"« bondir → courir » finit 24 fois sur 47 là où elle prend quelque chose : 6.7 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 450 : {"cycle":450,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":2,"nom":"Quiel","habitat":"foret","preuve":"« courir → bondir → courir » finit 19 fois sur 41 là où elle prend quelque chose : 6.6 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 450 : premier comportement observé chez Quiel (foret), tradition : grandie sans la tradition des siens, elle prend 56 % de moins : ce que ses aînés ont appris lui sert
- cycle 450 : {"cycle":450,"type":"dépendance","cle":"sourd@jour","quoi":"dépend de entendre le jour","lignee":3,"nom":"Luso","habitat":"montagne","preuve":"sans entendre, le jour, elle prend 59 % de moins","premiere":true}
- cycle 450 : {"cycle":450,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":3,"nom":"Luso","habitat":"montagne","preuve":"sans voir, la nuit, elle prend 66 % de moins","premiere":false}
- cycle 450 : {"cycle":450,"type":"convergence","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","familles":["rampeur","chasseur"],"lignee":3,"nom":"Luso","habitat":"montagne","preuve":"deux familles (rampeur et chasseur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, la nuit, elle prend 66 % de moins"}
- cycle 450 : {"cycle":450,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":3,"nom":"Luso","habitat":"montagne","preuve":"« courir → bondir → courir » finit 14 fois sur 35 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; chez l'ancêtre, 0.3 fois","premiere":false}
- cycle 450 : {"cycle":450,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":3,"nom":"Luso","habitat":"montagne","preuve":"« bondir → courir » finit 14 fois sur 37 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; chez l'ancêtre, 0.2 fois","premiere":false}
- cycle 451 : Omel insectivore des forêts s'éteint
- cycle 473 : Fakaom insectivore des forêts s'éteint
- cycle 475 : {"cycle":475,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":3,"nom":"Luso","habitat":"foret","preuve":"sans voir, le jour, elle prend 90 % de moins","premiere":false}
- cycle 600 : casse des noix en sautant dessus chez Luso (foret) : sans bondir, elle prend 34 % de moins ; 18 noix cassées sous son poids en retombant
- cycle 625 : {"cycle":625,"type":"stratégie","cle":"seq:attendre → bondir → courir","quoi":"attendre → bondir → courir","lignee":2,"nom":"Quiel","habitat":"foret","preuve":"« attendre → bondir → courir » finit 6 fois sur 10 là où elle prend quelque chose : 7.5 fois plus souvent que le hasard ; chez l'ancêtre, 40.6 fois","premiere":true}
- cycle 625 : comportement observé chez Luso (foret), apprend : naïve (sans rien apprendre de sa vie), elle prend 47 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 625 : {"cycle":625,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":4,"nom":"Movel","habitat":"foret","preuve":"« attendre → courir » finit 8 fois sur 256 là où elle prend quelque chose : 2 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":false}
- cycle 720 : Movel change de forme (distance 1.22)
- cycle 900 : Omna se sépare de Movel (distance 1.01, chevauchement 0.21 ; elles ne se croisent plus)
- cycle 900 : premier comportement observé chez Quiel (foret), évite un repère : 6 % du temps au pied de la paroi, contre 43 % pour l'ancêtre
- cycle 900 : comportement observé chez Omna (foret), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 47 % de plus : la tradition des siens la dessert ici
- cycle 975 : premier comportement observé chez Movel (marais), évite un repère : 6 % du temps à moins de 50 cm de la rive, contre 27 % pour l'ancêtre
- cycle 980 : Tesluqui se sépare de Omna (distance 2.22, chevauchement 0.89 ; elles ne se croisent plus)
- cycle 1015 : Tesluqui brouteur s'éteint
- cycle 1020 : Luarka se sépare de Omna (distance 0.78, chevauchement 0 ; elles ne se croisent plus)
- cycle 1049 : Movel brouteur des forêts s'éteint
- cycle 1100 : {"cycle":1100,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":2,"nom":"Quiel","habitat":"foret","preuve":"sans voir, la nuit, elle prend 60 % de moins","premiere":false}
- cycle 1150 : {"cycle":1150,"type":"stratégie","cle":"seq:attendre → bondir → courir","quoi":"attendre → bondir → courir","lignee":3,"nom":"Luso","habitat":"foret","preuve":"« attendre → bondir → courir » finit 5 fois sur 11 là où elle prend quelque chose : 3 fois plus souvent que le hasard ; chez l'ancêtre, 7.3 fois","premiere":false}
- cycle 1200 : {"cycle":1200,"type":"stratégie","cle":"seq:bondir → attendre → courir","quoi":"bondir → attendre → courir","lignee":3,"nom":"Luso","habitat":"foret","preuve":"« bondir → attendre → courir » finit 5 fois sur 15 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1200 : {"cycle":1200,"type":"stratégie","cle":"seq:attendre → bondir → attendre","quoi":"attendre → bondir → attendre","lignee":3,"nom":"Luso","habitat":"foret","preuve":"« attendre → bondir → attendre » finit 7 fois sur 22 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1200 : {"cycle":1200,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":8,"nom":"Luarka","habitat":"desert-froid","preuve":"« courir → bondir → courir » finit 6 fois sur 224 là où elle prend quelque chose : 3.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1200 : {"cycle":1200,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":8,"nom":"Luarka","habitat":"desert-froid","preuve":"« bondir → courir » finit 6 fois sur 245 là où elle prend quelque chose : 3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1230 : Criro se sépare de Omna (distance 1.49, chevauchement 0.09 ; elles ne se croisent plus)
- cycle 1300 : {"cycle":1300,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":9,"nom":"Criro","habitat":"marais","preuve":"« attendre → courir » finit 7 fois sur 11 là où elle prend quelque chose : 2.7 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":false}
- cycle 1300 : {"cycle":1300,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":9,"nom":"Criro","habitat":"marais","preuve":"« courir → attendre → courir » finit 6 fois sur 10 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; chez l'ancêtre, 1.4 fois","premiere":true}
- cycle 1300 : comportement observé chez Criro (marais), évite un repère : 8 % du temps à moins de 50 cm de la rive, contre 24 % pour l'ancêtre
- cycle 1325 : Luarka brouteur s'éteint
- cycle 1450 : Omna change de forme (distance 1.56)
- cycle 1450 : {"cycle":1450,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":9,"nom":"Criro","habitat":"marais","preuve":"« bondir → courir » finit 7 fois sur 10 là où elle prend quelque chose : 4 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1450 : {"cycle":1450,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":9,"nom":"Criro","habitat":"marais","preuve":"« courir → bondir → courir » finit 5 fois sur 8 là où elle prend quelque chose : 3.4 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1500 : {"cycle":1500,"type":"dépendance","cle":"sansSaut@jour","quoi":"dépend de bondir le jour","lignee":3,"nom":"Luso","habitat":"foret","preuve":"sans bondir, le jour, elle prend 48 % de moins","premiere":true}
- cycle 1600 : {"cycle":1600,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":2,"nom":"Quiel","habitat":"foret","preuve":"« attendre → courir » finit 12 fois sur 25 là où elle prend quelque chose : 5.2 fois plus souvent que le hasard ; chez l'ancêtre, 1 fois","premiere":false}
- cycle 1600 : {"cycle":1600,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":2,"nom":"Quiel","habitat":"foret","preuve":"« courir → attendre → courir » finit 8 fois sur 19 là où elle prend quelque chose : 5.1 fois plus souvent que le hasard ; chez l'ancêtre, 1 fois","premiere":false}
- cycle 1600 : {"cycle":1600,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":6,"nom":"Omna","habitat":"toundra","preuve":"« courir → bondir → courir » finit 32 fois sur 408 là où elle prend quelque chose : 3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1600 : {"cycle":1600,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":6,"nom":"Omna","habitat":"toundra","preuve":"« bondir → courir » finit 33 fois sur 429 là où elle prend quelque chose : 2.9 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1600 : premier comportement observé chez Omna (toundra), à contre-emploi : sans bondir, elle prend 54 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 1640 : Criro change de forme (distance 1.27)
- cycle 1675 : PREMIÈRE structure nouvelle qui sert chez Criro (marais) : sans sa panse (0.32), elle prend 23 % de moins, et son bilan d'énergie vaut 0.618 contre 0.752 (8 scénarios appariés)
- cycle 1700 : comportement observé chez Omna (toundra), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 30 % de plus : ce qu'elle apprend la dessert
- cycle 1800 : comportement observé chez Omna (foret), se tient près d'un repère : 22 % du temps au pied de la paroi, contre 0 % pour l'ancêtre
