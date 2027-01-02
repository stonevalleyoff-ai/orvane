# Orvane V2, prototype — graine 1, mode complet, 2000 cycles

2852 s de calcul (1426 ms par cycle), 231545 évaluations dans l'arène. Empreinte : `789db576884fa349`.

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
- cycle 125 : {"cycle":125,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":1,"nom":"Sofamo","habitat":"plaine","preuve":"sans voir, le jour, elle prend 78 % de moins","premiere":true}
- cycle 125 : {"cycle":125,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":1,"nom":"Sofamo","habitat":"plaine","preuve":"sans voir, la nuit, elle prend 36 % de moins","premiere":true}
- cycle 150 : premier comportement observé chez Rovelna (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 33 % de plus : ce qu'elle apprend la dessert
- cycle 825 : PREMIÈRE casse des noix en sautant dessus chez Luqui (foret) : sans bondir, elle prend 65 % de moins ; 27 noix cassées sous son poids en retombant
- cycle 825 : premier comportement observé chez Luqui (foret), apprend : naïve (sans rien apprendre de sa vie), elle prend 67 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 875 : premier comportement observé chez Luqui (foret), se tient près d'un repère : 33 % du temps au pied de la paroi, contre 4 % pour l'ancêtre
- cycle 975 : {"cycle":975,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"sans voir, le jour, elle prend 79 % de moins","premiere":false}
- cycle 975 : {"cycle":975,"type":"convergence","cle":"aveugle@jour","quoi":"dépend de voir le jour","familles":["rampeur","brouteur"],"lignee":2,"nom":"Luqui","habitat":"foret","preuve":"deux familles (rampeur et brouteur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, le jour, elle prend 79 % de moins"}
- cycle 975 : {"cycle":975,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"sans voir, la nuit, elle prend 53 % de moins","premiere":false}
- cycle 975 : {"cycle":975,"type":"convergence","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","familles":["rampeur","brouteur"],"lignee":2,"nom":"Luqui","habitat":"foret","preuve":"deux familles (rampeur et brouteur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, la nuit, elle prend 53 % de moins"}
- cycle 975 : {"cycle":975,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"« attendre → courir » finit 20 fois sur 59 là où elle prend quelque chose : 3 fois plus souvent que le hasard ; chez l'ancêtre, 1.2 fois","premiere":true}
- cycle 975 : {"cycle":975,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"« courir → attendre → courir » finit 13 fois sur 44 là où elle prend quelque chose : 2.7 fois plus souvent que le hasard ; chez l'ancêtre, 1 fois","premiere":true}
- cycle 1000 : premier comportement observé chez Luqui (foret), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 20 % de plus : la tradition des siens la dessert ici
- cycle 1000 : {"cycle":1000,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"« courir → bondir → courir » finit 31 fois sur 98 là où elle prend quelque chose : 3.4 fois plus souvent que le hasard ; chez l'ancêtre, 2.3 fois","premiere":true}
- cycle 1025 : premier comportement observé chez Luqui (foret), tradition : grandie sans la tradition des siens, elle prend 27 % de moins : ce que ses aînés ont appris lui sert
- cycle 1070 : Testes se sépare de Sofamo (distance 2.07, chevauchement 0.95 ; elles ne se croisent plus)
- cycle 1075 : {"cycle":1075,"type":"stratégie","cle":"seq:attendre → bondir → courir","quoi":"attendre → bondir → courir","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"« attendre → bondir → courir » finit 8 fois sur 42 là où elle prend quelque chose : 2 fois plus souvent que le hasard ; chez l'ancêtre, 11 fois","premiere":true}
- cycle 1075 : {"cycle":1075,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":4,"nom":"Testes","habitat":"plaine","preuve":"sans voir, le jour, elle prend 94 % de moins","premiere":false}
- cycle 1075 : {"cycle":1075,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":4,"nom":"Testes","habitat":"plaine","preuve":"sans voir, la nuit, elle prend 88 % de moins","premiere":false}
- cycle 1150 : {"cycle":1150,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"« bondir → courir » finit 39 fois sur 119 là où elle prend quelque chose : 3.1 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1225 : premier comportement observé chez Testes (plaine), à contre-emploi : sans entendre, elle prend 33 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 1300 : {"cycle":1300,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":3,"nom":"Rovelna","habitat":"foret","preuve":"sans voir, le jour, elle prend 38 % de moins","premiere":false}
- cycle 1350 : {"cycle":1350,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":3,"nom":"Rovelna","habitat":"foret","preuve":"sans voir, la nuit, elle prend 49 % de moins","premiere":false}
- cycle 1375 : {"cycle":1375,"type":"stratégie","cle":"seq:bondir → attendre → courir","quoi":"bondir → attendre → courir","lignee":2,"nom":"Luqui","habitat":"foret","preuve":"« bondir → attendre → courir » finit 7 fois sur 15 là où elle prend quelque chose : 5.4 fois plus souvent que le hasard ; chez l'ancêtre, 2.4 fois","premiere":true}
- cycle 1475 : premier comportement observé chez Luqui (foret), évite un repère : 14 % du temps au pied de la paroi, contre 29 % pour l'ancêtre
- cycle 1525 : comportement observé chez Rovelna (foret), évite un repère : 10 % du temps au pied de la paroi, contre 31 % pour l'ancêtre
- cycle 1650 : casse des noix en sautant dessus chez Testes (foret) : sans bondir, elle prend 63 % de moins ; 17 noix cassées sous son poids en retombant
- cycle 1650 : PREMIÈRE structure nouvelle qui sert chez Testes (foret) : sans la paire de membres du segment 3 sur 3, elle prend 63 % de moins (8 scénarios appariés)
- cycle 1650 : PREMIÈRE structure nouvelle qui sert chez Testes (foret) : sans sa panse (0.22), elle prend 31 % de moins, et son bilan d'énergie vaut 0.681 contre 0.978 (8 scénarios appariés)
- cycle 1650 : {"cycle":1650,"type":"stratégie","cle":"seq:attendre → bondir → attendre","quoi":"attendre → bondir → attendre","lignee":4,"nom":"Testes","habitat":"foret","preuve":"« attendre → bondir → attendre » finit 9 fois sur 27 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1650 : comportement observé chez Testes (foret), apprend : naïve (sans rien apprendre de sa vie), elle prend 34 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 1700 : {"cycle":1700,"type":"stratégie","cle":"seq:bondir → attendre → courir","quoi":"bondir → attendre → courir","lignee":4,"nom":"Testes","habitat":"foret","preuve":"« bondir → attendre → courir » finit 6 fois sur 17 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 1725 : {"cycle":1725,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":4,"nom":"Testes","habitat":"foret","preuve":"« courir → attendre → courir » finit 13 fois sur 46 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; chez l'ancêtre, 1.4 fois","premiere":false}
- cycle 1740 : Sofamo change de forme (distance 1.24)
- cycle 1750 : {"cycle":1750,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":4,"nom":"Testes","habitat":"foret","preuve":"« courir → bondir → courir » finit 8 fois sur 25 là où elle prend quelque chose : 2 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
- cycle 2000 : {"cycle":2000,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":4,"nom":"Testes","habitat":"foret","preuve":"« bondir → courir » finit 12 fois sur 55 là où elle prend quelque chose : 2.8 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":false}
