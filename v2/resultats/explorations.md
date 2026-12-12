# Ce que le compilateur ne nomme pas

`node orvane-v2/explorer.js --etat resultats/graine-N.etat.json` (26 novembre 2026, le lot D : les maladies, des plantes qui évoluent, un sol, quatre tissus nouveaux, un corps qui dépend du milieu, un cerveau dont la taille mute ; avec le compilateur corrigé du contrat `orvane-v2/0.4`, où chaque corps grandit dans le milieu de la bête). Pour chaque lignée vivante au cycle 2 000, contre l'ancêtre de sa famille, dans son habitat principal, sur 12 scénarios neufs et appariés ; chaque bête grandit d'abord (dans son corps de jeune, dans la tradition des siens) et l'adulte est éprouvé. *(capacité)* : ce que le compilateur nomme ; *(compilateur)* : ce qu'il observe sans nommer ; *(explorateur)* : ce que seul l'explorateur cherche.

## Graine 1, cycle 2000 (empreinte `7abd701e28d8bef3`)

Chaque lignée vivante contre son ancêtre, dans son habitat principal, sur 12 scénarios neufs et appariés.

**Sofamo** casseur de noix des forêts — lignée du rampeur, 0.051 kg, foret, 1 596 289 436 bêtes
- *casse des noix en sautant dessus* (capacité) : sans bondir, elle prend 64 % de moins ; 29 noix cassées sous son poids en retombant
- *se tient près d'un repère* (compilateur) : 28 % du temps au pied de la paroi, contre 0 % pour l'ancêtre
- *bondit* (explorateur) : 0.49 bonds par seconde (l'ancêtre 0), et sans bondir elle prend -64 %

**Luqui** casseur de noix des forêts — lignée du brouteur, 7.14 kg, foret, 63 482 929 bêtes
- *casse des noix en sautant dessus* (capacité) : sans bondir, elle prend 40 % de moins ; 9 noix cassées sous son poids en retombant
- *se tient près d'un repère* (compilateur) : 27 % du temps au pied de la paroi, contre 4 % pour l'ancêtre
- *vaut moins que son ancêtre ici* (explorateur) : 0.45 contre 0.6 (énergie tirée sur besoin, à l'abondance de référence) : ce qu'elle fait n'est pas forcément une adaptation

**Rovelna** brouteur des plaines — lignée du chasseur, 9 kg, plaine, 314 656 bêtes
- rien qui se distingue de l'ancêtre et du hasard

**Testes** brouteur des plaines — lignée du chasseur, 1.68 kg, plaine, 11 036 925 bêtes
- *vaut moins que son ancêtre ici* (explorateur) : 0.27 contre 0.61 (énergie tirée sur besoin, à l'abondance de référence) : ce qu'elle fait n'est pas forcément une adaptation

**Omvel** casseur de noix des forêts — lignée du brouteur, 6.42 kg, foret, 58 577 363 bêtes
- *casse des noix en sautant dessus* (capacité) : sans bondir, elle prend 61 % de moins ; 23 noix cassées sous son poids en retombant
- *apprend* (compilateur) : naïve (sans rien apprendre de sa vie), elle prend 54 % de moins : ce qu'elle apprend en grandissant la nourrit

**Gael** brouteur des plaines — lignée du rampeur, 0.0375 kg, plaine, 1 148 202 204 bêtes
- *va-et-vient* (explorateur) : 17 demi-tours par minute, contre 8 pour l'ancêtre


## Graine 2, cycle 2000 (empreinte `a9d55b813abd7133`)

Chaque lignée vivante contre son ancêtre, dans son habitat principal, sur 12 scénarios neufs et appariés.

**Quiel** brouteur des plaines — lignée du brouteur, 6.62 kg, plaine, 92 339 208 bêtes
- *vaut moins que son ancêtre ici* (explorateur) : 1.48 contre 1.89 (énergie tirée sur besoin, à l'abondance de référence) : ce qu'elle fait n'est pas forcément une adaptation

**Luso** brouteur des plaines — lignée du chasseur, 8.41 kg, plaine, 48 204 883 bêtes
- *à contre-emploi* (compilateur) : sans bondir, elle prend 32 % de plus (12 scénarios appariés) : ici, cela la dessert
- *apprend à contre-emploi* (compilateur) : naïve (sans rien apprendre de sa vie), elle prend 23 % de plus : ce qu'elle apprend la dessert
- *vaut moins que son ancêtre ici* (explorateur) : 0.42 contre 6.91 (énergie tirée sur besoin, à l'abondance de référence) : ce qu'elle fait n'est pas forcément une adaptation

**Movel** brouteur des plaines — lignée du chasseur, 6.31 kg, plaine, 61 493 713 bêtes
- *vaut moins que son ancêtre ici* (explorateur) : 0.57 contre 6.91 (énergie tirée sur besoin, à l'abondance de référence) : ce qu'elle fait n'est pas forcément une adaptation


## Graine 3, cycle 2000 (empreinte `98aa1e5cb414380f`)

Chaque lignée vivante contre son ancêtre, dans son habitat principal, sur 12 scénarios neufs et appariés.

**Kaarel** brouteur des plaines — lignée du brouteur, 6.51 kg, plaine, 77 833 024 bêtes
- *apprend* (compilateur) : naïve (sans rien apprendre de sa vie), elle prend 53 % de moins : ce qu'elle apprend en grandissant la nourrit

**Rothi** casseur de noix des forêts — lignée du chasseur, 8.03 kg, foret, 22 636 872 bêtes
- *casse des noix en sautant dessus* (capacité) : sans bondir, elle prend 54 % de moins ; 38 noix cassées sous son poids en retombant
- *apprend* (compilateur) : naïve (sans rien apprendre de sa vie), elle prend 63 % de moins : ce qu'elle apprend en grandissant la nourrit
- *vaut moins que son ancêtre ici* (explorateur) : 0.39 contre 5.12 (énergie tirée sur besoin, à l'abondance de référence) : ce qu'elle fait n'est pas forcément une adaptation

**Ommo** brouteur des plaines — lignée du brouteur, 6.75 kg, plaine, 72 255 720 bêtes
- *apprend* (compilateur) : naïve (sans rien apprendre de sa vie), elle prend 47 % de moins : ce qu'elle apprend en grandissant la nourrit
- *tradition* (compilateur) : grandie sans la tradition des siens, elle prend 20 % de moins : ce que ses aînés ont appris lui sert

**Gadra** brouteur des plaines — lignée du rampeur, 0.04 kg, plaine, 2 450 650 707 bêtes
- *bondit* (explorateur) : 0.29 bonds par seconde (l'ancêtre 0), sans effet mesurable sur ce qu'elle prend

**Quites** brouteur des plaines — lignée du rampeur, 0.0424 kg, plaine, 1 869 814 512 bêtes
- *dépend de l'état de son réseau* (explorateur) : sa mémoire coupée : -43 % le jour, -12 % la nuit ; figée à sa moyenne, rien de mesurable : c'est un réglage, pas un souvenir
