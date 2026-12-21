# La quête partagée : le correctif d'après le lot D

26 novembre 2026. Le lot D a trouvé un défaut dans le branchement du monde V2 sur le moteur des populations (lot B2) : la quête était comptée mets par mets (`resultats/lot-d.md`, § 3). Ce rapport le corrige, puis refait ce qu'il faussait : les séries et le monde plus maigre. Il contient :

- le correctif, son interrupteur et ses étalons ;
- la règle du choix de la quête, scellée avant le calcul, et ce qu'elle a donné ;
- les critères du protocole (version 7, `d0701e8648cb`), écrits avant tout calcul avec la quête partagée ;
- trois séries de 2 000 cycles (`resultats/quete/graine-*.json`) ;
- deux ablations sur trois graines et 1 000 cycles (`resultats/quete/ablations/`) ;
- les critères des lots C et D, rejugés sur le monde corrigé.

**En bref.**

- **Le défaut est corrigé** : la quête est un temps que les mets végétaux se partagent. L'ancien comptage reste un interrupteur, et il redonne le lot D au kilogramme près. La règle scellée garde la quête à 150 s.
- **La quête limite maintenant.** Deux jumelles, l'une trois fois meilleure dans l'arène : après un an, 1 009 bêtes contre 3, quand l'ancien comptage donnait 1 050 contre 1 029. Prendre mieux fait vivre, ce que B2 attendait et que le défaut cachait.
- **Le chasseur chasse de nouveau** dans deux graines (88 et 82 % de proies), et la famille du rampeur vit dans les trois. Une seule extinction en tout, contre 18 au lot D. Le monde pèse de 39 à 50 % de celui du lot D.
- **Une structure nouvelle sert, pour la première fois** : la troisième paire de membres de Testes (sans elle, de 42 à 57 % de moins). Les trois critères du lot C tiennent ; ceux du lot D donnent ce qu'ils donnaient, sauf la plasticité, qui ne se montre plus.
- **Le monde maigre est refait.** Il pèse moins dans deux graines, et le gène d'apprentissage y tombe (0,031 et 0,041, contre 0,119 et 0,084). La troisième graine dit l'inverse, et le hasard de la date où le monde se peuple domine encore.
- **Les critères scellés : trois tiennent, un garde-fou échoue.** Il demandait que les bêtes du monde maigre reçoivent une part plus petite de leur demande. Elles en reçoivent autant : la densité s'ajuste à la nourriture. Le critère était mal posé, et il est compté comme un échec.

## 1. Le défaut, et le correctif

**Le défaut.** Ce qu'une bête du monde V2 peut prendre en une semaine vient de l'arène : ses taux de prise, multipliés par une quête effective de deux minutes et demie par jour. L'arène mesure un taux pour les plantes, un pour les insectes, un pour les proies. Le moteur des populations, lui, compte trois mets végétaux : les feuilles, les graines et les fruits. Il donnait à chacun toute la quête, si bien qu'un mangeur de plantes pouvait prendre trois fois ce que sa quête permettait : ce que la quête refusait en feuilles se reportait sur les graines et les fruits. La valeur que l'arène donne à une bête (`ecologie.js`, `valeur`) comptait déjà les plantes ensemble : seul le moteur des populations faisait l'erreur.

**Le correctif** (`populations.js`, `plafond`). La quête d'une semaine est un temps que les mets végétaux se partagent. Ce qu'une bête a pris d'un mets végétal, rapporté à ce qu'elle en prendrait avec toute sa quête, n'est plus disponible pour les autres. À la première passe, chaque mets a sa part de la quête selon la diète. À la seconde, ce qui reste de la quête va à ce qui reste à prendre. Les insectes et les proies ont chacun leur taux, mesuré dans l'arène en même temps que celui des plantes : ils gardent leur propre capacité.

**L'interrupteur** : `quete_mets: 'par_mets'` (dans `ecologie.js`, `REGLES`) redonne l'ancien comptage. C'est l'ablation « quete_par_mets ».

**Les étalons** (`etalons.js`, « 2. L'écologie ») : 123 sur 123 tiennent, dont trois nouveaux.
- **Le partage.** Une bête qui a une quête de 100 par mets, et une diète de feuilles (la moitié), de graines et de fruits, prend d'abord 50 de feuilles. Après 60 de feuilles, il lui reste 40 pour les graines. Avant le correctif, elle en avait encore 100.
- **Les insectes gardent leur capacité**, quoi qu'on ait mangé de plantes.
- **L'interrupteur redonne le lot D au kilogramme près** : 77 374 kg au cycle 3 de la graine 1. Vérifié aussi au cycle 30 (847 062 kg).

**Deux mesures nouvelles**, qui ne changent rien à la dynamique : la part de leur demande que les bêtes reçoivent, chaque cycle (`ecologie.rassasie`), et l'écart des génomes à leurs ancêtres (`biologie.ecart` : la distance génétique de la variante dominante de chaque lignée vivante à l'ancêtre de sa famille, pesée par l'effectif).

## 2. Le choix de la quête

La quête effective (150 s par jour) avait été « calée pour que les ancêtres vivent » avec le défaut. La règle pour la rechoisir a été scellée avant le calcul (`quete-calage`, un réglage) : garder 150 s si les trois familles d'ancêtres ont encore une lignée vivante au cycle 300, sur les graines 4, 5 et 6 ; sinon, prendre la plus petite valeur de 200, 300 et 450 s qui le fait. Les graines des séries n'y servent pas.

`node orvane-v2/quete.js --calibrer` (`resultats/quete/calibrage.json`) :

| graine | familles vivantes au cycle 300 | biomasse animale | part de la demande reçue, ce cycle |
| --- | --- | --- | --- |
| 4 | les trois | 513 642 t | 0,989 |
| 5 | les trois | 589 t | 0,934 |
| 6 | les trois | 135 t | 0,948 |

**La quête reste à 150 s, et le monde maigre à 75 s.** Les graines 5 et 6 ne se sont pas encore peuplées au cycle 300 : comme au lot D, le moment où les populations s'envolent varie beaucoup d'un monde à l'autre.

## 3. Les critères

`node orvane-v2/quete.js --juger --series … --ablations … --jumelles resultats/quete/jumelles.json`. Protocole version 7 (`d0701e8648cb`).

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✓ | quete-calage | réglage | la quête reste à 150 s (§ 2) |
| ✓ | quete-mord | garde-fou | la part de leur demande que les bêtes reçoivent, avec la quête partagée et par mets : 0,925 et 0,986 (graine 1) · 0,966 et 0,971 (graine 2) · 0,911 et 0,942 (graine 3) |
| ✗ | maigre-mord | garde-fou | dans le monde maigre et dans la référence : 0,959 et 0,925 (graine 1) · 0,963 et 0,966 (graine 2) · 0,923 et 0,911 (graine 3) |
| ✓ | jumelles-quete | validation | à 150 s, avec la quête partagée : 1 009 bêtes contre 3 ; par mets : 1 050 contre 1 029 |
| ✓ | maigre-ecart | validation | l'écart à l'ancêtre au cycle 1 000, dans le monde maigre et dans la référence : 2,64 et 0,44 (graine 1) · 1,79 et 0,16 (graine 2) · 1,36 et 1,90 (graine 3) |

(Le détail est dans `resultats/quete/juge.md`. La part reçue est la moyenne des cycles 200, 400, 600, 800 et 1 000.)

**Le correctif mord (✓).** Dans les trois graines, les bêtes reçoivent une part plus petite de ce qu'elles demandent avec la quête partagée. L'écart paraît petit, de 0,5 à 6 points, mais il porte sur ce qui fait grandir et engraisser : la demande comprend l'entretien, la croissance et la graisse à mettre de côté.

**Le monde maigre n'est pas moins rassasié (✗) : le garde-fou était mal posé.** Dans les graines 1 et 3, les bêtes du monde maigre reçoivent une part *plus grande* de leur demande que celles de la référence. La part reçue se règle sur la densité : un monde plus maigre porte moins de bêtes, et celles qui restent mangent presque à leur faim. C'est la biomasse qui dit qu'un monde est maigre, pas la part reçue (§ 5). L'échec est compté comme tel : le critère avait été écrit avant, et il était faux.

**L'écart à l'ancêtre est plus grand dans le monde maigre (✓), mais il mesure surtout la famille du rampeur.** L'écart est pesé par l'effectif, et les lignées de la famille du rampeur sont à la fois les plus nombreuses (des milliards de bêtes de 20 à 45 g) et les plus éloignées de leur ancêtre (de 1,1 à 3,0). Les brouteurs et les chasseurs restent à moins de 0,7 du leur. Un monde où la famille du rampeur se divise plus pèse donc plus lourd dans cette mesure. Elle dit que les génomes ont bougé, pas que c'est la sélection, et non la dérive, qui les a fait bouger. Dans la graine 3 de la référence, presque vide jusqu'au cycle 1 000, l'écart vaut déjà 3,2 au cycle 100.

**Les jumelles (`node orvane-v2/quete.js --jumelles`).** C'est l'étalon des jumelles du lot B2, à la quête ordinaire. Deux jumelles ont le même corps et vivent au même endroit (graine 5, 1 000 bêtes chacune). L'une prend dans l'arène trois fois moins que l'autre. Après une année d'écologie :
- **avec la quête partagée, la meilleure compte 1 009 bêtes, et l'autre 3** ;
- avec la quête par mets, 1 050 et 1 029.

Avant le correctif, prendre trois fois moins dans l'arène ne coûtait presque rien. Maintenant, cela tue en un an. C'est ce que B2 attendait d'un monde où la quête limite, et que le défaut cachait.

## 4. Les séries : le monde du lot D, avec la quête partagée

`node orvane-v2/lancer.js --cycles 2000 --graine G --coeurs 1 --sortie resultats/quete/graine-G.json …`. Le même monde que le lot D, avec tous ses mécanismes ; seule la quête change. Les séries ont pris de 2 640 à 2 954 s, soit de 1,3 à 1,5 s par cycle (le lot D : de 1,8 à 2,8 s), pour un nombre d'évaluations voisin (de 224 000 à 232 000).

| | graine 1 | graine 2 | graine 3 |
| --- | --- | --- | --- |
| lignées à la fin · au lot D | 4 · 6 | 5 · 3 | 6 · 5 |
| spéciations · extinctions (au lot D) | 1 · 0 (3 · 0) | 2 · 0 (1 · 1) | 4 · 1 (19 · 17) |
| biomasse animale à la fin · au lot D | 474 000 · 946 000 t | 542 000 · 1 376 000 t | 522 000 · 1 339 000 t |
| bêtes à la fin | 2,2 milliards | 5,9 milliards | 3,9 milliards |
| au-dessus de 100 000 t à partir du cycle · au lot D | 431 · 610 | 551 · 311 | 1 161 · 621 |
| la part de leur demande que les bêtes reçoivent (cycles 1 000 à 2 000) | 0,976 | 0,983 | 0,975 |
| la lignée du chasseur | **chasse** : Rovelna, 10,6 kg, 88 % de proies | **chasse** : Luso, 11,2 kg, 82 % de proies | broute : Rothi, 8 kg, 2 % de proies |
| la famille du rampeur | 2 lignées (au lot D : 2) | 3 lignées (au lot D : éteinte) | 4 lignées (au lot D : 2) |
| la panse à la fin · au lot D | 0,16 · 0,21 | 0,14 · 0 | 0,14 · 0,29 |
| le gène d'apprentissage · au lot D | 0,061 · 0,015 | 0,099 · 0,098 | 0,008 · 0,083 |
| le sexe à la fin · au lot D | 0,948 · 0,998 | 0,959 · 0,995 | 0,988 · 0,987 |
| l'écart à l'ancêtre à la fin · au lot D | 1,75 · 1,90 | 1,70 · 0,77 | 2,68 · 2,76 |

**Le chasseur chasse de nouveau, dans deux graines.** Au lot D, la lignée du chasseur broutait dans les trois graines. Avec la quête partagée, Rovelna (graine 1) tire 88 % de son énergie de proies, et Luso (graine 2) 82 %. Seule la quête a changé : l'ablation « par mets » redonne le lot D, où il broute. Une explication probable : la quête par mets lui donnait trois fois sa quête en plantes, si bien que brouter payait plus que chasser, dont la capacité n'a pas changé. Les chasseurs restent rares : ils pèsent 0,3 % de la biomasse animale (au lot D, de 0,03 à 0,26 %).

**La famille du rampeur vit dans les trois graines**, avec de 2 à 4 lignées. Au lot C, elle s'éteignait partout ; au lot D, dans la graine 2. Il n'y a presque plus d'extinctions : une seule en tout, contre 18 au lot D. La radiation de la graine 3, puis ses seize extinctions, n'a pas lieu : 4 spéciations seulement. Au lot D déjà, les ablations montraient que cette radiation tenait au hasard (§ 3 de `resultats/lot-d.md`).

**Un monde à moitié aussi lourd, qui se peuple à des dates très différentes.** La biomasse finit à 474 000, 542 000 et 522 000 t, de 39 à 50 % de celle du lot D, pour un nombre de bêtes du même ordre : 2,2, 5,9 et 3,9 milliards, contre 2,9 milliards, 202 millions et 4,5 milliards au lot D. Le moment où le monde s'envole varie encore beaucoup : la graine 3 reste presque vide jusqu'au cycle 1 000 (1 555 t), puis passe les 100 000 t au cycle 1 161.

**Les critères des lots C et D, rejugés** (`resultats/quete/lotc-rejuge.md`, `resultats/quete/lotd-rejuge.md`). Ces critères avaient été écrits avant les séries de leur lot ; ils sont appliqués ici tels quels.

| critère | au lot C | au lot D | avec la quête partagée |
| --- | --- | --- | --- |
| developpement-viable (garde-fou) | ✓ | — | ✓ |
| innovation-anatomique : une structure nouvelle qui sert | ✗ | — | **✓** |
| plans-anatomiques | ≈ | — | ✓ (2, 2 et 3 plans) |
| matiere-bilan (garde-fou) | — | ✓ | ✓ |
| defenses-plantes | — | ✗ | ✗ |
| organes-nouveaux : un tissu nouveau qui sert | — | ✓ | ✓ |
| aposematisme | — | ✗ | ✗ |
| plasticite-sert | — | ≈ | ✗ |
| cerveau-varie (guide) | — | ✗ | ✗ |

- **Une structure nouvelle sert, pour la première fois.** Dans la graine 1, Testes (famille du rampeur, 41 g, née de Sofamo au cycle 1 070) porte une troisième paire de membres. Sans elle, la même bête prend de 42 à 57 % de moins, selon l'habitat. Sa panse (0,22) sert aussi : sans elle, 18 à 23 % de moins. Testes casse les noix en sautant dessus (sans bondir, 66 % de moins), et apprend (naïve, 36 % de moins). C'est une seule lignée, dans une seule graine. Le critère n'en demandait pas plus.
- **La panse est dans les trois graines**, et elle sert au journal chez Testes (cycle 1 475), Omel (1 400) et Velthimo (1 675), tous de la famille du rampeur.
- **Toujours pas de toxine** (au plus 0,052) : les chasseurs chassent, mais ils sont encore trop rares pour qu'elle paie. Toujours pas de défense des plantes, ni de cerveau qui change de taille.
- **La plasticité ne se montre plus** : au dernier cycle, aucune variante dominante n'a un corps plastique (au lot D : ≈).

**L'explorateur** (`resultats/quete/explorations.md`) : Testes, comme on l'a dit ; Luqui et Kaarel cassent les noix ; Luqui apprend (naïve, 44 % de moins), mais la tradition des siens la dessert (sans elle, 114 % de plus) ; Rovelna a l'ouïe nocturne (sourde, 63 % de moins dans le noir).

## 5. Le monde maigre, refait

`node orvane-v2/ablations.js --condition monde_maigre --graine G --cycles 1000` (75 s au lieu de 150), et `--condition quete_par_mets` (le comptage d'avant). La référence est faite des 1 000 premiers cycles des séries ; le tableau complet est dans `resultats/quete/ablations/rapport.md`.

| graine | biomasse des cycles 600 à 1 000, monde maigre · référence (rapport) | au lot D, par mets (rapport) | spéciations · extinctions, maigre · référence | gène d'apprentissage au cycle 1 000, maigre · référence |
| --- | --- | --- | --- | --- |
| 1 | 216 000 · 454 000 t (0,48) | 2,76 | 5 · 4 · 0 · 0 | 0,031 · 0,119 |
| 2 | 331 000 · 377 000 t (0,88) | 0,45 | 5 · 1 · 2 · 0 | 0,041 · 0,084 |
| 3 | 51 000 · 310 t (165) | 3,05 | 1 · 0 · 3 · 0 | 0,090 · 0,004 |

(La biomasse est la moyenne géométrique des cycles 600, 800 et 1 000.)

**La quête par mets redonne le lot D au kilogramme près** dans les trois graines, au cycle 1 000 (116 796 889, 1 373 490 056 et 710 081 737 kg) : c'est le même monde, puisque seule la quête a changé.

**Le monde maigre pèse moins dans deux graines sur trois.** Dans les graines 1 et 2, il pèse 0,48 et 0,88 fois la référence. Avant le correctif, il pesait 2,76 et 0,45 fois la sienne. Dans la graine 3, la référence est presque vide jusqu'au cycle 1 000, et le monde maigre s'est peuplé plus tôt : le rapport de 165 ne dit que la date de l'envol. Le hasard de cette date domine encore tout ce qui se mesure à 1 000 cycles.

**Des signes de sélection, dans deux graines.**
- **Le gène d'apprentissage tombe** : 0,031 et 0,041 au cycle 1 000, contre 0,119 et 0,084 dans la référence. Apprendre coûte, et dans un monde maigre ce coût se paie. Dans le monde maigre d'avant le correctif, il restait à 0,121 et 0,100.
- **La famille du rampeur se renouvelle** : 5 spéciations et 4 extinctions dans la graine 1, 5 et 1 dans la graine 2, contre 0 · 0 et 2 · 0 dans la référence. Toutes les lignées éteintes sont de cette famille.
- **Des structures servent** dans la graine 2 : deux panses (0,08 et 0,41) et une troisième paire de membres.

Dans la graine 3, c'est l'inverse : la référence, presque vide, a le gène d'apprentissage le plus bas (0,004). Trois graines ne suffisent pas à dire que ces signes tiennent ; ils disent où chercher.

## 6. Ce que ce correctif ne dit pas, et ce qu'il faudrait faire

- **Trois graines, pas dix**, et un bruit qui reste énorme à 1 000 cycles. La date où le monde se peuple varie de 431 à 1 161 cycles entre les trois séries ; elle décide de presque tout ce qui se mesure avant.
- **La part reçue n'est pas une mesure de la maigreur** : la densité s'ajuste. Pour dire qu'un monde est maigre, il faudrait mesurer la faim des individus d'une densité donnée, ou les morts de faim, pas ce que reçoivent les survivants.
- **L'écart à l'ancêtre mesure surtout la famille du rampeur**, nombreuse et éloignée de son ancêtre. Il dit que les génomes bougent, pas pourquoi. Une mesure de la sélection elle-même manque encore : par exemple, les jumelles refaites sur les bêtes vivantes de chaque série.
- **Les chasseurs restent rares** (0,3 % de la biomasse) : l'aposématisme reste impossible à éprouver sur le monde.
- **La quête de l'arène et celle du moteur ne sont toujours qu'une conversion** (deux minutes et demie par jour, une réponse qui sature avec l'abondance), pas une agrégation démontrée.
- **Les séries et les ablations du lot D décrivent le monde d'avant le correctif.** Leurs conclusions sur le bruit tiennent ; celles sur le chasseur qui broute, la radiation de la graine 3 et le monde maigre sont à lire à la lumière de ce rapport.
