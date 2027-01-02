# Orvane V2, prototype — graine 3, mode complet, 2000 cycles

3078 s de calcul (1539 ms par cycle), 223590 évaluations dans l'arène. Empreinte : `cdbc3c2dc885e00a`.

| | au départ | à la fin |
| --- | --- | --- |
| lignées vivantes | 3 | 6 |
| représentants | 3 | 120 |
| Shannon (biomasse des lignées) | 0.383 | 0.769 |
| habitats | plaine 32, marais 1, falaise 6, grotte 1 | plaine 21, foret 10, marais 2, falaise 6, grotte 1 |

Spéciations : 4 · extinctions : 1 · transformations : 4 · zones qui changent d'habitat : 12

Apprendre (moyennes pesées par l'effectif) : au départ apprentissage 0.1, exploration 0.5, imitation 0.2, ampleur de l'appris 0.034 ; à la fin apprentissage 0.008, exploration 0.659, imitation 0.14, ampleur de l'appris 0.001 ; 29 traditions vivantes.

La biologie (moyennes pesées par l'effectif) : au départ sexe 1, métamorphose 0, 2 segments, 4 membres, 0 fourches ; à la fin sexe 0.988, métamorphose 0.076, 2 segments, 2.585 membres, 0 fourches ; 3 plans de corps parmi les lignées vivantes. Génomes nouveaux : 111480, dont 106272 nés de deux parents et 0 qui n'ont pas abouti (0.0 %).

L'écologie II et la biologie II (le lot D ; moyennes pesées par l'effectif) : 6.06 % des bêtes malades, 91165768 mortes de leur maladie au dernier cycle ; la défense des plantes 0.02 (de 0 à 1), la part de leur pousse broutée 0.021, le gène de détoxication 0.061 ; l'azote des sols 21157.6 kg par km², la pousse que le sol permet de 0.61 à 2 fois celle du climat, l'écart du bilan de la matière 1.5e-14 ; toxine 0, écart de couleur 0, panse 0.143, réserve 0.033 ; 10 neurones cachés ; une plasticité de 0.094.

## Les lignées vivantes

| lignée | effectif | masse | plan (segments, membres, fourches) · jeune | sexe | régime | habitats | ce qu'elle doit à sa vie | capacités révélées | structures nouvelles qui servent | tissus · cerveau | comportements observés |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kaarel casseur de noix des forêts | 60446199 | 6.5616 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 1 | plantes 100 %, insectes 0 %, proies 0 % | foret 52 %, plaine 41 %, marais 7 %, falaise 0 %, grotte 0 % | appris 6 %, transmis 12 % | casse des noix en sautant dessus (innée) |  | toxine 0, contraste 1, panse 0, réserve 0 · 10 neurones |  |
| Rothi brouteur des plaines | 5320352 | 7.9869 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0 | 0.95 | plantes 98 %, insectes 0 %, proies 2 % | plaine 96 %, marais 3 %, foret 1 %, falaise 0 %, grotte 0 % | appris 28 %, transmis -42 % |  |  | toxine 0, contraste 1, panse 0.023, réserve 0 · 10 neurones, plasticité 0.001 | tradition à contre-emploi (tradition) |
| Kaso brouteur des plaines | 2712021 | 0.0386 kg | 2 · 4 · 0 · jeune 4 membres, métamorphose 0.0036 | 1 | plantes 96 %, insectes 0 %, proies 4 % | plaine 99 %, marais 1 %, foret 0 %, falaise 0 %, grotte 0 % | appris -4 %, transmis 2 % |  |  | toxine 0, contraste 1, panse 0.107, réserve 0.063 · 10 neurones |  |
| Velthimo brouteur des plaines | 3871798 | 0.0322 kg | 1 · 2 · 0 · jeune 2 membres, métamorphose 0.1285 | 0.89 | plantes 98 %, insectes 0 %, proies 2 % | plaine 99 %, marais 0 %, falaise 0 %, foret 0 %, grotte 0 % | rien |  |  | toxine 0.052, contraste 1.027, panse 0.224, réserve 0.063 · 10 neurones, plasticité 0.001 |  |
| Ommo brouteur des plaines | 1150533091 | 0.0201 kg | 2 · 2 · 0 · jeune 4 membres, métamorphose 0.109 | 1 | plantes 100 %, insectes 0 %, proies 0 % | plaine 98 %, marais 1 %, falaise 1 %, foret 0 %, grotte 0 % | appris 2 %, transmis 1 % |  |  | toxine 0, contraste 1, panse 0.114, réserve 0.031 · 10 neurones, plasticité 0.014 |  |
| Tesso brouteur des plaines | 2625863233 | 0.0219 kg | 2 · 2 · 0 · jeune 4 membres, métamorphose 0.1016 | 0.98 | plantes 100 %, insectes 0 %, proies 0 % | plaine 81 %, marais 19 %, falaise 0 %, foret 0 %, grotte 0 % | appris 6 %, transmis 0 % |  |  | toxine 0, contraste 1, panse 0.182, réserve 0.031 · 10 neurones, plasticité 0.004 |  |

## Le journal

- cycle 25 : PREMIÈRE ouïe nocturne chez Rothi (plaine) : sourde, elle prend 72 % de moins dans le noir
- cycle 40 : Quilu change de forme (distance 3.2)
- cycle 50 : Kaso se sépare de Quilu (distance 3.2, chevauchement 0.26 ; elles ne se croisent plus)
- cycle 75 : {"cycle":75,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":4,"nom":"Kaso","habitat":"plaine","preuve":"sans voir, le jour, elle prend 36 % de moins","premiere":true}
- cycle 150 : premier comportement observé chez Rothi (plaine), apprend : naïve (sans rien apprendre de sa vie), elle prend 42 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 200 : {"cycle":200,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":2,"nom":"Kaarel","habitat":"plaine","preuve":"« courir → bondir → courir » finit 6 fois sur 9 là où elle prend quelque chose : 2.9 fois plus souvent que le hasard ; chez l'ancêtre, 1.1 fois","premiere":true}
- cycle 300 : {"cycle":300,"type":"stratégie","cle":"seq:bondir → attendre → courir","quoi":"bondir → attendre → courir","lignee":3,"nom":"Rothi","habitat":"plaine","preuve":"« bondir → attendre → courir » finit 6 fois sur 6 là où elle prend quelque chose : 3.5 fois plus souvent que le hasard ; chez l'ancêtre, 1.1 fois","premiere":true}
- cycle 300 : {"cycle":300,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":4,"nom":"Kaso","habitat":"plaine","preuve":"sans voir, la nuit, elle prend 68 % de moins","premiere":true}
- cycle 325 : premier comportement observé chez Kaarel (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 24 % de plus : ce qu'elle apprend la dessert
- cycle 350 : Velthimo se sépare de Kaso (distance 1.75, chevauchement 0.28 ; elles ne se croisent plus)
- cycle 350 : {"cycle":350,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":2,"nom":"Kaarel","habitat":"plaine","preuve":"« courir → attendre → courir » finit 7 fois sur 17 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":true}
- cycle 375 : premier comportement observé chez Kaarel (plaine), tradition : grandie sans la tradition des siens, elle prend 30 % de moins : ce que ses aînés ont appris lui sert
- cycle 475 : {"cycle":475,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":3,"nom":"Rothi","habitat":"plaine","preuve":"sans voir, le jour, elle prend 71 % de moins","premiere":false}
- cycle 475 : {"cycle":475,"type":"convergence","cle":"aveugle@jour","quoi":"dépend de voir le jour","familles":["rampeur","chasseur"],"lignee":3,"nom":"Rothi","habitat":"plaine","preuve":"deux familles (rampeur et chasseur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, le jour, elle prend 71 % de moins"}
- cycle 525 : {"cycle":525,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":2,"nom":"Kaarel","habitat":"plaine","preuve":"sans voir, la nuit, elle prend 25 % de moins","premiere":false}
- cycle 525 : {"cycle":525,"type":"convergence","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","familles":["rampeur","brouteur"],"lignee":2,"nom":"Kaarel","habitat":"plaine","preuve":"deux familles (rampeur et brouteur) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : sans voir, la nuit, elle prend 25 % de moins"}
- cycle 725 : {"cycle":725,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":2,"nom":"Kaarel","habitat":"plaine","preuve":"sans voir, le jour, elle prend 82 % de moins","premiere":false}
- cycle 750 : comportement observé chez Kaarel (plaine), apprend : naïve (sans rien apprendre de sa vie), elle prend 47 % de moins : ce qu'elle apprend en grandissant la nourrit
- cycle 800 : {"cycle":800,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":5,"nom":"Velthimo","habitat":"plaine","preuve":"sans voir, le jour, elle prend 87 % de moins","premiere":false}
- cycle 830 : Quilu change de forme (distance 1.22)
- cycle 925 : premier comportement observé chez Kaarel (plaine), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 39 % de plus : la tradition des siens la dessert ici
- cycle 925 : comportement observé chez Rothi (plaine), tradition : grandie sans la tradition des siens, elle prend 54 % de moins : ce que ses aînés ont appris lui sert
- cycle 1000 : Ommo se sépare de Kaso (distance 1.98, chevauchement 0.14 ; elles ne se croisent plus)
- cycle 1025 : premier comportement observé chez Rothi (plaine), à contre-emploi : sans bondir, elle prend 25 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 1025 : premier comportement observé chez Ommo (marais), évite un repère : 8 % du temps à moins de 50 cm de la rive, contre 24 % pour l'ancêtre
- cycle 1050 : {"cycle":1050,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":6,"nom":"Ommo","habitat":"marais","preuve":"sans voir, la nuit, elle prend 61 % de moins","premiere":false}
- cycle 1100 : ouïe nocturne chez Kaso (plaine) : sourde, elle prend 41 % de moins dans le noir
- cycle 1200 : Ommo change de forme (distance 1.29)
- cycle 1225 : {"cycle":1225,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":5,"nom":"Velthimo","habitat":"plaine","preuve":"sans voir, la nuit, elle prend 73 % de moins","premiere":false}
- cycle 1325 : comportement observé chez Rothi (plaine), tradition à contre-emploi : grandie sans la tradition des siens, elle prend 38 % de plus : la tradition des siens la dessert ici
- cycle 1350 : {"cycle":1350,"type":"stratégie","cle":"seq:courir → bondir → attendre","quoi":"courir → bondir → attendre","lignee":3,"nom":"Rothi","habitat":"plaine","preuve":"« courir → bondir → attendre » finit 12 fois sur 18 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; l'ancêtre ne l'enchaîne pas","premiere":true}
- cycle 1425 : Quilu insectivore des plaines s'éteint
- cycle 1450 : {"cycle":1450,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":6,"nom":"Ommo","habitat":"plaine","preuve":"sans voir, le jour, elle prend 83 % de moins","premiere":false}
- cycle 1475 : {"cycle":1475,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":2,"nom":"Kaarel","habitat":"plaine","preuve":"« attendre → courir » finit 28 fois sur 47 là où elle prend quelque chose : 3.4 fois plus souvent que le hasard ; chez l'ancêtre, 1.5 fois","premiere":true}
- cycle 1475 : {"cycle":1475,"type":"stratégie","cle":"seq:courir → attendre → courir","quoi":"courir → attendre → courir","lignee":3,"nom":"Rothi","habitat":"plaine","preuve":"« courir → attendre → courir » finit 12 fois sur 30 là où elle prend quelque chose : 2.7 fois plus souvent que le hasard ; chez l'ancêtre, 1.4 fois","premiere":false}
- cycle 1475 : {"cycle":1475,"type":"stratégie","cle":"seq:attendre → courir","quoi":"attendre → courir","lignee":3,"nom":"Rothi","habitat":"plaine","preuve":"« attendre → courir » finit 12 fois sur 32 là où elle prend quelque chose : 2.4 fois plus souvent que le hasard ; chez l'ancêtre, 1.4 fois","premiere":false}
- cycle 1475 : {"cycle":1475,"type":"stratégie","cle":"seq:courir → bondir → courir","quoi":"courir → bondir → courir","lignee":3,"nom":"Rothi","habitat":"plaine","preuve":"« courir → bondir → courir » finit 66 fois sur 195 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; chez l'ancêtre, 0 fois","premiere":false}
- cycle 1475 : {"cycle":1475,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":3,"nom":"Rothi","habitat":"plaine","preuve":"« bondir → courir » finit 76 fois sur 236 là où elle prend quelque chose : 2.1 fois plus souvent que le hasard ; chez l'ancêtre, 0 fois","premiere":true}
- cycle 1475 : comportement observé chez Rothi (plaine), apprend à contre-emploi : naïve (sans rien apprendre de sa vie), elle prend 70 % de plus : ce qu'elle apprend la dessert
- cycle 1475 : ouïe nocturne chez Velthimo (plaine) : sourde, elle prend 48 % de moins dans le noir
- cycle 1500 : PREMIÈRE casse des noix en sautant dessus chez Kaarel (foret) : sans bondir, elle prend 61 % de moins ; 30 noix cassées sous son poids en retombant
- cycle 1500 : premier comportement observé chez Kaarel (foret), se tient près d'un repère : 19 % du temps au pied de la paroi, contre 0 % pour l'ancêtre
- cycle 1525 : {"cycle":1525,"type":"stratégie","cle":"seq:bondir → courir","quoi":"bondir → courir","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« bondir → courir » finit 36 fois sur 82 là où elle prend quelque chose : 2.3 fois plus souvent que le hasard ; chez l'ancêtre, 9 fois","premiere":false}
- cycle 1675 : PREMIÈRE structure nouvelle qui sert chez Velthimo (plaine) : sans sa panse (0.22), elle prend 65 % de moins, et son bilan d'énergie vaut 1.202 contre 2.626 (8 scénarios appariés)
- cycle 1830 : Ommo change de forme (distance 1.36)
- cycle 1860 : Tesso se sépare de Ommo (distance 1.21, chevauchement 0.73 ; elles ne se croisent plus)
- cycle 1875 : {"cycle":1875,"type":"dépendance","cle":"aveugle@nuit","quoi":"dépend de voir la nuit","lignee":7,"nom":"Tesso","habitat":"plaine","preuve":"sans voir, la nuit, elle prend 47 % de moins","premiere":false}
- cycle 1900 : premier comportement observé chez Rothi (plaine), à contre-emploi : sans entendre, elle prend 55 % de plus (8 scénarios appariés) : ici, cela la dessert
- cycle 1925 : {"cycle":1925,"type":"stratégie","cle":"seq:attendre → bondir → courir","quoi":"attendre → bondir → courir","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« attendre → bondir → courir » finit 9 fois sur 17 là où elle prend quelque chose : 2.8 fois plus souvent que le hasard ; chez l'ancêtre, 14.8 fois","premiere":true}
- cycle 1950 : {"cycle":1950,"type":"dépendance","cle":"aveugle@jour","quoi":"dépend de voir le jour","lignee":7,"nom":"Tesso","habitat":"plaine","preuve":"sans voir, le jour, elle prend 73 % de moins","premiere":false}
- cycle 1975 : {"cycle":1975,"type":"stratégie","cle":"seq:bondir → attendre","quoi":"bondir → attendre","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« bondir → attendre » finit 12 fois sur 22 là où elle prend quelque chose : 2.6 fois plus souvent que le hasard ; chez l'ancêtre, 1.6 fois","premiere":true}
- cycle 1975 : {"cycle":1975,"type":"stratégie","cle":"seq:attendre → bondir → attendre","quoi":"attendre → bondir → attendre","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« attendre → bondir → attendre » finit 6 fois sur 14 là où elle prend quelque chose : 2.2 fois plus souvent que le hasard ; chez l'ancêtre, 2 fois","premiere":true}
- cycle 2000 : {"cycle":2000,"type":"stratégie","cle":"seq:courir → bondir → attendre","quoi":"courir → bondir → attendre","lignee":2,"nom":"Kaarel","habitat":"foret","preuve":"« courir → bondir → attendre » finit 10 fois sur 28 là où elle prend quelque chose : 3.3 fois plus souvent que le hasard ; chez l'ancêtre, 0 fois","premiere":false}
