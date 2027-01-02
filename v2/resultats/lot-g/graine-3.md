# Orvane V2, prototype — graine 3, mode complet, 2000 cycles

403 s de calcul (1612 ms par cycle, sur 250 cycles, repris au cycle 1750 ; la série a été reprise deux fois : au cycle 1500, puis au cycle 1750), 238448 évaluations dans l'arène. Empreinte : `f5278abe2682d044`.

| | au départ | à la fin |
| --- | --- | --- |
| lignées vivantes | 3 | 3 |
| représentants | 3 | 60 |
| Shannon (biomasse des lignées) | 0.383 | 0.139 |
| habitats | savane 29, cote 7, mangrove 1, marais 11, falaise 33, montagne 15, sommets 1, desert 18, maquis 17, steppe 27, prairie 9, desert-froid 13, toundra 13, grotte 4 | foret 77, mangrove 1, marais 17, jungle 1, cote 1, savane 3, falaise 33, montagne 15, sommets 1, desert 12, steppe 3, taiga 19, toundra 8, grotte 4, desert-froid 3 |

Spéciations : 6 · extinctions : 6 · transformations : 5 · zones qui changent d'habitat : 8304

Apprendre (moyennes pesées par l'effectif) : au départ apprentissage 0.1, exploration 0.5, imitation 0.2, ampleur de l'appris 0.025 ; à la fin apprentissage 0.197, exploration 0.411, imitation 0.256, ampleur de l'appris 0.011 ; 43 traditions vivantes.

La biologie (moyennes pesées par l'effectif) : au départ sexe 1, métamorphose 0, 2 segments, 4 membres, 0 fourches ; à la fin sexe 0.92, métamorphose 0.152, 1.05 segments, 2.101 membres, 0 fourches ; 2 plans de corps parmi les lignées vivantes. Génomes nouveaux : 84882, dont 78881 nés de deux parents et 0 qui n'ont pas abouti (0.0 %).

L'écologie II et la biologie II (le lot D ; moyennes pesées par l'effectif) : 13.13 % des bêtes malades, 312760204 mortes de leur maladie au dernier cycle ; la défense des plantes 0.019 (de 0 à 1), la part de leur pousse broutée 0.008, le gène de détoxication 0.009 ; l'azote des sols 46998.6 kg par km², la pousse que le sol permet de 0.33 à 2 fois celle du climat, l'écart du bilan de la matière -6.0e-14 ; toxine 0, écart de couleur 0.03, panse 0.044, réserve 0.006 ; 10 neurones cachés ; une plasticité de 0.118.

## Les lignées vivantes

| lignée | effectif | masse | plan (segments, membres, fourches) · jeune | sexe | régime | habitats | ce qu'elle doit à sa vie | capacités révélées | structures nouvelles qui servent | tissus · cerveau | comportements observés |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Quilu brouteur des marais | 6417644289 | 0.0098 kg | 1 · 2 · 0 · jeune 2 membres, métamorphose 0.1553 | 0.92 | plantes 100 %, insectes 0 %, proies 0 % | marais 79 %, savane 9 %, steppe 8 %, cote 2 %, foret 2 %, falaise 0 %, taiga 0 %, jungle 0 %, montagne 0 %, desert 0 %, mangrove 0 %, sommets 0 %, toundra 0 % | appris -2 %, transmis 1 % |  |  | toxine 0, contraste 1.027, panse 0.047, réserve 0 · 10 neurones, plasticité 0.129 |  |
| Kaarel casseur de noix des forêts | 339840968 | 5.9869 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 1 | plantes 100 %, insectes 0 %, proies 0 % | foret 64 %, marais 11 %, taiga 8 %, montagne 6 %, falaise 4 %, desert 3 %, jungle 2 %, steppe 1 %, savane 1 %, toundra 1 %, cote 0 %, desert-froid 0 %, mangrove 0 %, sommets 0 %, grotte 0 % | appris -14 %, transmis -40 % | casse des noix en sautant dessus (innée) |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones | tradition à contre-emploi (tradition) |
| Rothi écouteur des forêts | 320394 | 9.9166 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 1 | plantes 8 %, insectes 0 %, proies 92 % | foret 67 %, marais 15 %, falaise 6 %, montagne 4 %, desert 3 %, steppe 2 %, jungle 1 %, savane 1 %, mangrove 1 %, cote 0 %, taiga 0 %, sommets 0 %, toundra 0 % | appris -25 %, transmis -33 % | ouïe nocturne (innée) |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones |  |

## Le journal

- cycle 25 : {"cycle":25,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":2,"nom":"Kaarel","habitat":"prairie","preuve":"sans voir, le jour, elle prend 54 % de moins","premiere":true}
- cycle 50 : Kaso se sépare de Quilu (distance 3.22, chevauchement 0.01 ; elles ne se croisent plus)
- cycle 50 : premier comportement observé chez Kaarel (savane), à contre-emploi : sans bondir, elle prend 93 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 50 : premier comportement observé chez Rothi (savane), à contre-emploi : sans entendre, elle prend 45 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 100 : {"cycle":100,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":3,"nom":"Rothi","habitat":"savane","preuve":"sans voir, le jour, elle prend 67 % de moins","premiere":false}
- cycle 100 : {"cycle":100,"type":"convergence","cle":"aveugle@jour","quoi":"dépend de voir le jour","familles":["brouteur","chasseur"],"lignee":3,"nom":"Rothi","habitat":"savane","preuve":"deux familles (brouteur et chasseur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, le jour, elle prend 67 % de moins"}
- cycle 100 : {"cycle":100,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":3,"nom":"Rothi","habitat":"savane","preuve":"« courir → bondir → courir » finit 43 fois sur 128 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 100 : {"cycle":100,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":3,"nom":"Rothi","habitat":"savane","preuve":"« courir → attendre → courir » finit 33 fois sur 99 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; chez l'ancêtre, 1.3 fois","premiere":true}
- cycle 100 : {"cycle":100,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":3,"nom":"Rothi","habitat":"savane","preuve":"« bondir → courir » finit 55 fois sur 165 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 100 : premier comportement observé chez Rothi (savane), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 26 % de plus : la tradition des siens la dessert ici
- cycle 125 : {"cycle":125,"type":"dépendance","cle":"sourd@jour","quoi":"dépend de entendre le jour","lignee":3,"nom":"Rothi","habitat":"savane","preuve":"sans entendre, le jour, elle prend 48 % de moins","premiere":true}
- cycle 125 : premier comportement observé chez Kaso (marais), évite un repère : 1 % du temps à moins de 50 cm de la rive, contre 21 % pour l'ancêtre
- cycle 150 : PREMIÈRE structure nouvelle qui sert chez Kaso (falaise) : sans le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 0.314), elle prend 30 % de moins, et son bilan d'énergie vaut 0.139 contre 0.186 (8 scénarios appariés)
- cycle 200 : premier comportement observé chez Kaarel (steppe), apprend : naïve (sans rien apprendre de sa vie), elle prend 47 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 225 : PREMIÈRE ouïe nocturne chez Rothi (marais) : sourde, elle prend 72 % de moins dans le noir
- cycle 230 : Velthimo se sépare de Quilu (distance 4.08, chevauchement 0.64 ; elles ne se croisent plus)
- cycle 250 : {"cycle":250,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":2,"nom":"Kaarel","habitat":"steppe","preuve":"sans voir, la nuit, elle prend 28 % de moins","premiere":true}
- cycle 250 : premier comportement observé chez Kaarel (steppe), tradition : grandie sans la tradition des siens, elle prend 39 % de moins : ce que ses aînés ont appris lui sert
- cycle 275 : premier comportement observé chez Kaso (foret), à contre-emploi : sans voir, elle prend 31 % de plus la nuit (8 scénarios appariés) : ici, cela la dessert
- cycle 290 : Ommo se sépare de Quilu (distance 2.3, chevauchement 0.95 ; elles ne se croisent plus)
- cycle 300 : {"cycle":300,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":1,"nom":"Quilu","habitat":"marais","preuve":"« attendre → courir » finit 11 fois sur 20 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":true}
- cycle 325 : {"cycle":325,"type":"stratégie","cle":"seq:courir → attendre","quoi":"courir → attendre","lignee":2,"nom":"Kaarel","habitat":"maquis","preuve":"« courir → attendre » finit 11 fois sur 42 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; chez l'ancêtre, 0.9 fois","premiere":true}
- cycle 340 : Tesso se sépare de Quilu (distance 1.4, chevauchement 0.06 ; elles ne se croisent plus)
- cycle 350 : {"cycle":350,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":1,"nom":"Quilu","habitat":"marais","preuve":"sans voir, le jour, elle prend 35 % de moins","premiere":false}
- cycle 350 : PREMIÈRE casse des noix en sautant dessus chez Kaarel (foret) : sans bondir, elle prend 56 % de moins ; 18 noix cassées sous son poids en retombant
- cycle 350 : {"cycle":350,"type":"stratégie","cle":"seq:bondir → attendre","quoi":"bondir → attendre","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« bondir → attendre » finit 9 fois sur 25 là où elle prend quelque chose : 2.7 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 350 : {"cycle":350,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« bondir → courir » finit 18 fois sur 59 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 375 : {"cycle":375,"type":"stratégie","cle":"seq:courir → bondir → attendre","quoi":"courir → bondir → attendre","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« courir → bondir → attendre » finit 5 fois sur 9 là où elle prend quelque chose : 3.7 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 375 : {"cycle":375,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« courir → bondir → courir » finit 20 fois sur 62 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 375 : {"cycle":375,"type":"stratégie","cle":"seq:courir → attendre","quoi":"courir → attendre","lignee":7,"nom":"Tesso","habitat":"marais","preuve":"« courir → attendre » finit 7 fois sur 18 là où elle prend quelque chose : 2.6 fois plus souvent que le hasard ; chez l'ancêtre, 0.6 fois","premiere":false}
- cycle 400 : Niel se sépare de Quilu (distance 1.96, chevauchement 0.76 ; elles ne se croisent plus)
- cycle 400 : Kaso change de forme (distance 1.31)
- cycle 400 : {"cycle":400,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":7,"nom":"Tesso","habitat":"marais","preuve":"sans voir, le jour, elle prend 39 % de moins","premiere":false}
- cycle 400 : {"cycle":400,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":7,"nom":"Tesso","habitat":"marais","preuve":"« courir → bondir → courir » finit 9 fois sur 14 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 424 : Velthimo insectivore des forêts s'éteint
- cycle 425 : {"cycle":425,"type":"stratégie","cle":"seq:bondir → courir → attendre","quoi":"bondir → courir → attendre","lignee":7,"nom":"Tesso","habitat":"marais","preuve":"« bondir → courir → attendre » finit 7 fois sur 17 là où elle prend quelque chose : 2.8 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 435 : Kaso insectivore des marais s'éteint
- cycle 450 : {"cycle":450,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":7,"nom":"Tesso","habitat":"falaise","preuve":"« bondir → courir » finit 14 fois sur 114 là où elle prend quelque chose : 2.7 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 450 : {"cycle":450,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":8,"nom":"Niel","habitat":"marais","preuve":"sans voir, la nuit, elle prend 25 % de moins","premiere":false}
- cycle 450 : {"cycle":450,"type":"convergence","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","familles":["brouteur","rampeur"],"lignee":8,"nom":"Niel","habitat":"marais","preuve":"deux familles (brouteur et rampeur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, la nuit, elle prend 25 % de moins"}
- cycle 460 : Quilu change de forme (distance 1.42)
- cycle 475 : {"cycle":475,"type":"stratégie","cle":"seq:attendre → bondir → attendre","quoi":"attendre → bondir → attendre","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« attendre → bondir → attendre » finit 10 fois sur 19 là où elle prend quelque chose : 2.8 fois plus souvent que le hasard ; chez l'ancêtre, 7.6 fois","premiere":true}
- cycle 475 : {"cycle":475,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":3,"nom":"Rothi","habitat":"montagne","preuve":"sans voir, la nuit, elle prend 45 % de moins","premiere":false}
- cycle 475 : {"cycle":475,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":8,"nom":"Niel","habitat":"foret","preuve":"« courir → attendre → courir » finit 9 fois sur 45 là où elle prend quelque chose : 4.3 fois plus souvent que le hasard ; chez l'ancêtre, 1.4 fois","premiere":false}
- cycle 475 : {"cycle":475,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":8,"nom":"Niel","habitat":"foret","preuve":"« attendre → courir » finit 13 fois sur 75 là où elle prend quelque chose : 3.2 fois plus souvent que le hasard ; chez l'ancêtre, 1.3 fois","premiere":false}
- cycle 500 : {"cycle":500,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":8,"nom":"Niel","habitat":"foret","preuve":"« courir → bondir → courir » finit 6 fois sur 39 là où elle prend quelque chose : 5.7 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 500 : {"cycle":500,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":8,"nom":"Niel","habitat":"foret","preuve":"« bondir → courir » finit 6 fois sur 55 là où elle prend quelque chose : 3.2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 500 : {"cycle":500,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":8,"nom":"Niel","habitat":"marais","preuve":"sans voir, le jour, elle prend 38 % de moins","premiere":false}
- cycle 525 : {"cycle":525,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":1,"nom":"Quilu","habitat":"marais","preuve":"« courir → bondir → courir » finit 17 fois sur 37 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 540 : Quilu change de forme (distance 1.33)
- cycle 590 : Zuvel se sépare de Quilu (distance 1.27, chevauchement 1 ; elles ne se croisent plus)
- cycle 600 : {"cycle":600,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":9,"nom":"Zuvel","habitat":"marais","preuve":"« courir → attendre → courir » finit 8 fois sur 14 là où elle prend quelque chose : 4.2 fois plus souvent que le hasard ; chez l'ancêtre, 1.3 fois","premiere":false}
- cycle 600 : {"cycle":600,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":9,"nom":"Zuvel","habitat":"marais","preuve":"« attendre → courir » finit 9 fois sur 15 là où elle prend quelque chose : 4.1 fois plus souvent que le hasard ; chez l'ancêtre, 1.3 fois","premiere":false}
- cycle 600 : {"cycle":600,"type":"stratégie","cle":"seq:courir → attendre","quoi":"courir → attendre","lignee":9,"nom":"Zuvel","habitat":"marais","preuve":"« courir → attendre » finit 10 fois sur 26 là où elle prend quelque chose : 2.6 fois plus souvent que le hasard ; chez l'ancêtre, 0.8 fois","premiere":false}
- cycle 600 : {"cycle":600,"type":"stratégie","cle":"seq:bondir → courir → attendre","quoi":"bondir → courir → attendre","lignee":9,"nom":"Zuvel","habitat":"marais","preuve":"« bondir → courir → attendre » finit 6 fois sur 18 là où elle prend quelque chose : 2.5 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 607 : Zuvel brouteur des marais s'éteint
- cycle 620 : Tesso change de forme (distance 1.24)
- cycle 625 : Ommo brouteur des marais s'éteint
- cycle 625 : {"cycle":625,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":1,"nom":"Quilu","habitat":"marais","preuve":"sans voir, la nuit, elle prend 29 % de moins","premiere":false}
- cycle 628 : Tesso brouteur des forêts s'éteint
- cycle 775 : {"cycle":775,"type":"stratégie","cle":"seq:bondir → attendre → courir","quoi":"bondir → attendre → courir","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« bondir → attendre → courir » finit 5 fois sur 10 là où elle prend quelque chose : 2.9 fois plus souvent que le hasard ; chez l'ancêtre, 0 fois","premiere":true}
- cycle 833 : Niel insectivore des forêts s'éteint
- cycle 850 : comportement observé chez Quilu (marais), évite un repère : 5 % du temps à moins de 50 cm de la rive, contre 23 % pour l'ancêtre
- cycle 1125 : {"cycle":1125,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« courir → attendre → courir » finit 5 fois sur 20 là où elle prend quelque chose : 2.9 fois plus souvent que le hasard ; chez l'ancêtre, 1 fois","premiere":false}
- cycle 1125 : {"cycle":1125,"type":"stratégie","cle":"seq:attendre → bondir → courir","quoi":"attendre → bondir → courir","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« attendre → bondir → courir » finit 6 fois sur 29 là où elle prend quelque chose : 2.4 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1480 : Quilu change de forme (distance 1.6)
- cycle 1825 : comportement observé chez Rothi (foret), apprend : naïve (sans rien apprendre de sa vie), elle prend 26 % de moins : ce qu'elle apprend en grandissant la nourrit
