# Le lot P : un chasseur tire peu des plantes

11 décembre 2026. Le plan A (`REMPLACER-LA-V1.md`) : la V2 remplace la v1 couche par couche, et la v1 sert d'étalon. Le lot N avait laissé des chasseurs de terre qui vivent de plantes, et Lisière sans nuits (`lot-n.md`, § 4). Il proposait une règle : que ce qu'un chasseur tire des feuilles tombe bien plus vite avec sa part végétale. Le lot P l'essaie.

Ce rapport contient :
- la règle, son interrupteur et ses étalons (§ 1) ;
- les critères du protocole (version 15, `ded2bd070f7a`), scellés avant les séries, et ce qu'ont donné trois séries de 2 000 cycles nées avec la règle (`resultats/lot-p/graine-*.json`, dans Fourretout) (§ 2) ;
- les chasseurs (§ 3) ;
- les nuits de Lisière, et les chasseurs à nageoires (§ 4) ;
- les deux guides pour le monde en ligne : la règle mise au monde en ligne, et une règle plus douce (§ 5) ;
- la mémoire (§ 6) ;
- ce que le lot P ne dit pas, et ce qu'il faudrait faire (§ 7).

Les séries et les guides n'ont pas touché le monde en ligne. Après ce rapport, avec l'accord demandé, la règle stricte y a été mise : depuis son jour du 12 décembre 2026, `mondes/orvane-v2/profil.json` porte `monde.lois.digestion_chasseur`, que le service applique une fois à l'état et à ses corps (`changerlois.js`).

**En bref.**

- **La règle fait manger de la chair aux chasseurs, mais elle n'en fait pas plus** (§ 3). Avec elle, les chasseurs qui restent vivent de proies à 97–100 %, et la biomasse qui vit de proies est de 3 à 10 fois celle du lot N (de 253 000 à 724 000 t au cycle 2 000, contre 71 000 à 80 000 t). Mais il y a moins de lignées de chasseurs par le génome (14, 11 et 6 ; le lot N : 22, 10 et 12), et une ou deux lignées de terre seulement vivent de chair avec au moins 100 bêtes (il en fallait 10). Les critères des chasseurs et de la chair échouent (✗).
- **Les nuits de Lisière, presque** (≈, § 4). Avec la règle de `parite.js`, 16 habitats jouables sur 17, 13 sur 14 et 12 sur 16 (il en fallait 80 % ; le lot N : aucun). Mais ces nuits tiennent à une ou deux lignées, et souvent à des chasseurs à nageoires que Lisière dessine en poissons et ne met pas dans ses lieux : sans eux, 12 sur 17, 6 sur 14 et 8 sur 16. Des nuits solides (un chasseur d'au moins 100 bêtes, dans 60 % des habitats, et trois lignées dans ce rôle), aucune graine n'en a (✗).
- **Ce qui tient** (✓) : la biomasse qui vit de proies ne s'effondre pas en fin de série ; le monde (de 224 à 263 lignées) ; la peur, sa tradition, son oubli et le lieu, comme au lot N ; le coût, qui ne dépasse pas celui du lot N (25,4, 26,7 et 23,0 s par cycle sur un cœur ; il fallait moins de 27).
- **Les fondatrices de la v1 échouent** (✗) : 159, 149 et 135 ont une descendance au cycle 2 000 (il en fallait 150 ; le lot N : 159, 151 et 148). La graine 3 en perd 28 et en gagne 15 ; parmi les perdues, six des douze fondatrices de chasseurs qu'elle avait au lot N.
- **Sur le monde en ligne, aucune des deux règles ne fait tout** (§ 5).
  - **La règle stricte**, mise au cycle 2 000 du monde en ligne et suivie jusqu'au cycle 3 000 : 13 habitats jouables sur 16 (10 sans les nageurs) ; trois lignées de chasseurs dans le rôle ; la biomasse qui vit de proies retombe à 0,47 fois son pic du cycle 2 200 (il fallait 0,5 : le guide échoue, de peu), mais reste 3,7 fois celle d'avant la règle. Les chasseurs perdent beaucoup, puis se stabilisent.
  - **La règle douce** (un chasseur pur garde le tiers de ce qu'il tirait des plantes), du cycle 2 000 au cycle 2 600 : 12 habitats jouables sur 15, nageurs ou non ; la biomasse qui vit de proies, 1,25 fois celle du cycle 2 000 (le guide tient). Mais les chasseurs restent omnivores (Tiskata : 48 % de chair), une seule lignée, Sonouan, porte les nuits, et Kafir disparaît presque.
- **Ce qu'il faudrait faire** (§ 7) : que les chasseurs prennent assez de proies pour être nombreux (la règle leur ôte les plantes, elle ne leur donne pas plus de chair) ; décider si un chasseur des côtes qui nage peut être celui des nuits de Lisière ; et décider de la règle pour le monde en ligne.

## 1. Ce qui a changé

**La règle** (`biologie.js`, `lois.digestion_chasseur`, éteinte par défaut ; sans la clé, le monde est le même au bit près). La part végétale d'un corps se relit sur sa digestion de la chair (0,2 + 0,7 × (1 − part végétale)). Sous une part végétale de 0,5, ce que la bête tire des plantes est multiplié par ((part − 0,1) / 0,4)², et vaut zéro sous 0,1. Un chasseur pur (0,9 de chair) ne tire plus rien des plantes ; un omnivore de la v1, à 70 % végétal, ne change pas.

| | ce qui a changé | l'interrupteur |
| --- | --- | --- |
| P1, la digestion des chasseurs | Sous une part végétale de 0,5, ce qu'une bête tire des plantes tombe vite, et vaut zéro sous 0,1. Le monde du lot P est celui du lot N, plus la règle (`lancer.js --lot-p`). | `lois.digestion_chasseur` absente (le défaut) |

**Les essais de P0** (`resultats/lot-p0.md`) : la règle, mise aux mondes des trois graines du lot N au cycle 2 000, pendant 200 cycles. Partout, les chasseurs de terre se sont mis à vivre de chair, et Lisière a eu des nuits presque partout (17 sur 17, 14 sur 14, 16 sur 17), contre 6 sur 17 pour le témoin sans la règle. Le choc était immédiat : sept lignées de chasseurs sur treize perdaient de 57 à 98 % de leurs bêtes en 25 cycles.

**Les étalons** : 212 sur 212, sur le code des séries (`908f747`), dont trois du lot P (`etalons.js`, § 5 septies) :
- ce qu'un corps tire des plantes, pour une part végétale de 1, 0,7, 0,3 et 0 ;
- sans la clé, la digestion est le même objet ;
- dans un monde né avec la règle (graine 3, deux cycles), les représentants à 10 % végétaux ou moins ne tirent rien des plantes, et ceux à 50 % ou plus en tirent encore.

## 2. Les critères

Les critères du lot P sont dans le protocole (version 15, `ded2bd070f7a`), scellés avant les séries. Ce sont ceux du lot N, sauf l'attrait et la chasse au feu de Lisière, que la règle ne touche pas, et avec trois changements :
- **les nuits solides** (nouveau) : dans 60 % des habitats au moins, un chasseur d'au moins 1 kg et 100 bêtes, et au moins trois lignées différentes dans ce rôle. C'est la faiblesse que le lot N avait relevée : des habitats jouables qui tiennent à une lignée au bord du seuil ;
- **la tenue** (nouveau) : la biomasse qui vit de proies, au cycle 2 000, doit valoir au moins la moitié de sa moyenne des cycles 1 500 à 1 999 ;
- **le coût** : la règle ne doit rien coûter de plus que le lot N (moins de 27 s par cycle, le plus haut du lot N étant de 24,7 s). La cible de 10 s n'était pas tenue, et ce lot n'y change rien.

Deux guides, jugés à part, servent à décider pour le monde en ligne (§ 5).

Les séries sont celles du monde du lot P (`lancer.js --lot-p`, le code du commit `908f747`), trois graines, 2 000 cycles chacune, quatre processus au plus sur la machine. Chacune gardait un point de reprise tous les 50 cycles. Le conteneur a redémarré une fois, vers le cycle 700 à 950 des séries : elles ont repris de leur dernier point de reprise, au bit près. Le juge : `lotp.js` (`resultats/lot-p/juge.md`). La comparaison sans la règle : les séries du lot N (le code du lot N, `2e387f6` dans Fourretout).

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✗ | chasseurs-p | validation | graine 1 : 14 lignées de chasseurs, 3,8 % de la biomasse des autres · graine 2 : 11 lignées, 4,77 % · graine 3 : 6 lignées, 1,95 % (il en fallait 30, dans une fourchette de 1 à 12 %) |
| ✗ | chair-p | validation | graine 1 : 1 lignée de terre qui vit de chair · graine 2 : 2 · graine 3 : 1 (il en fallait 10, de 100 bêtes au moins) |
| ≈ | nuits-p | validation | graine 1 : 16 habitats de terre jouables sur 17 · graine 2 : 13 sur 14 · graine 3 : 12 sur 16 (il en fallait 80 %) |
| ✗ | nuits-solides-p | validation | graine 1 : un chasseur d'au moins 100 bêtes dans 7 habitats sur 17, 2 lignées (Sonouan, Nesil) · graine 2 : 9 sur 14, 1 lignée (Sonouan) · graine 3 : 4 sur 16, 1 lignée (Kafir) (il fallait 60 % et 3 lignées) |
| ✓ | tenue-p | validation | graine 1 : 723 804 t au cycle 2 000, 1,05 fois la moyenne des cycles 1 500 à 1 999 · graine 2 : 618 033 t, 0,72 fois · graine 3 : 253 501 t, 0,98 fois (il fallait 0,5) |
| ✗ | fondateurs-p | validation | graine 1 : 159 fondatrices de la v1 avec une descendance · graine 2 : 149 · graine 3 : 135 (il en fallait 150) |
| ✓ | monde-p | garde-fou | graine 1 : 263 lignées, Shannon 4,66 · graine 2 : 257 lignées, Shannon 4,86 · graine 3 : 224 lignées, Shannon 4,77 |
| ✓ | peur-p | validation | graine 1 : méfiance 0,24, à découvert près du joueur 0,35 contre 0,46 (écart 0,11 ± 0,01) · graine 2 : méfiance 0,46, 0,40 contre 0,74 (0,34 ± 0,02) · graine 3 : méfiance 0,24, 0,65 contre 0,86 (0,21 ± 0) |
| ✓ | tradition-p | validation | les jeunes qui n'ont jamais vu le joueur : graine 1 : méfiance 0,28 (écart 0,13 ± 0,01) · graine 2 : 0,42 (0,31 ± 0,01) · graine 3 : 0,24 (0,21 ± 0) |
| ✓ | oubli-p | validation | graine 1 : écart 0,11 au cycle 700, fondu au cycle 1 000 ; demi-vie 18 cycles · graine 2 : 0,34, fondu ; 18 cycles · graine 3 : 0,21, fondu ; 18 cycles (il fallait moins de 50) |
| ✓ | lieu-p | garde-fou | graine 1 : 3 troupeaux suivis, tous du joueur écrit · graine 2 : 3 · graine 3 : 3 |
| ✓ | cout-p | garde-fou | seul sur la machine, sur un cœur, repris du cycle 2 000 : graine 1 : 25,37 s par cycle avec 50 troupeaux, 1 068 Mo au plus haut · graine 2 : 26,70 s, 1 091 Mo · graine 3 : 22,96 s, 1 005 Mo (il fallait moins de 27 s et de 2 000 Mo) |

**Le coût, mesuré deux fois pour la graine 1.** La première mesure (`cout-1.json`) a donné 27,5 s par cycle : pendant qu'elle tournait, j'ai lancé deux courtes analyses à côté, et la mesure doit se faire seule sur la machine. Refaite seule (`cout-1-seul.json`), elle donne 25,4 s, et c'est celle que le juge retient. Les deux fichiers sont gardés. Au lot N : 22,4, 24,7 et 23,7 s. La règle ne coûte presque rien en elle-même ; la graine 1 a un peu plus de lignées (265 contre 260) et de représentants (1 022 contre 986).

**La comparaison avec le lot N, au cycle 2 000 :**

| graine | | lignées · Shannon | lignées de terre qui vivent de chair | habitats jouables | un chasseur de 100 bêtes au moins (habitats, lignées) | biomasse qui vit de proies |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | avec la règle (le lot P) | 263 · 4,66 | 1 | 16 sur 17 | 7 sur 17, 2 | 723 804 t |
| 1 | sans (le lot N) | 255 · 4,72 | 0 | 0 sur 17 | 0 sur 17, 0 | 70 909 t |
| 2 | avec la règle | 257 · 4,86 | 2 | 13 sur 14 | 9 sur 14, 1 | 618 033 t |
| 2 | sans | 255 · 4,88 | 0 | 0 sur 14 | 0 sur 14, 0 | 79 683 t |
| 3 | avec la règle | 224 · 4,77 | 1 | 12 sur 16 | 4 sur 16, 1 | 253 501 t |
| 3 | sans | 247 · 4,88 | 0 | 0 sur 16 | 0 sur 16, 0 | 74 983 t |

Le lot P n'a pas d'autres ablations : la règle est un seul interrupteur, et les séries du lot N sont les mondes sans elle.

## 3. Les chasseurs

**Ce que la règle change.** Sans elle, un chasseur de terre vivait des plantes, qu'il digérait au tiers d'un brouteur, et ne prenait qu'un cinquième à un quart de la chair qu'il demandait (`lot-n.md`, § 4). Avec elle, il n'a plus que la chair. Ceux qui restent en vivent entièrement : leur fiche donne de 97 à 100 % de proies. Mais la règle ne leur fait pas prendre plus de proies : elle ôte la béquille des plantes, et une partie des chasseurs tombe avec.

**Moins de lignées de chasseurs.** Nées avec la règle, les graines ont moins de lignées de chasseurs par le génome au cycle 2 000 : 14 au lieu de 22 (graine 1), 11 au lieu de 10 (graine 2), 6 au lieu de 12 (graine 3). Leur part de la biomasse des autres baisse aussi (de 11,2 à 3,8 %, de 7,1 à 4,8 %, de 4,7 à 2,0 %).

**Peu de chasseurs de terre.** Les lignées qui vivent de chair et ont des bêtes sur la terre, au cycle 2 000 :

| graine | lignée | masse | bêtes sur la terre | bêtes dans l'eau | ce qu'elle devient |
| --- | --- | --- | --- | --- | --- |
| 1 | Nesil, glaneur de mangrove | 40 kg | 10 202 | 0 | 452 648 bêtes au cycle 1 000, 120 259 au cycle 1 500, 10 198 au cycle 2 000 : elle décline encore |
| 1 | Tiskata, fureteur de côte | 35 kg | 12 | 0 | au bord de l'extinction depuis le cycle 1 000 |
| 1 | Sonouan, glaneur de récif | 50 kg | 4 580 | 6 255 405 | une lignée des récifs, en forte hausse (2,5 millions au cycle 1 500, 6,3 millions au cycle 2 000) |
| 2 | Sonouan | 50 kg | 65 057 | 189 538 | en hausse (de 34 000 au cycle 500 à 255 000 au cycle 2 000) |
| 2 | Tiskata | 35 kg | 152 | 0 | de 1 743 au cycle 500 à 154 |
| 2 | Nesil | 40 kg | 138 | 0 | de 1 759 au cycle 500 à 138 |
| 3 | Kafir, glaneur de delta | 7,4 kg | 63 619 | 0 | stable depuis le cycle 1 000 (de 92 000 à 64 000) |

Le critère de la chair en compte une, deux et une (de 100 bêtes au moins, plus sur la terre que dans l'eau). Les autres chasseurs nombreux vivent dans l'eau : Corfirne (35 millions de bêtes, graine 1), Kaorvi (8,8 millions, graine 2), Elsil (21 millions, graine 3), et de petits chasseurs des lacs.

**Les fondatrices de la v1.** La graine 3 perd 28 fondatrices du lot N et en garde 15 que le lot N n'avait plus. Parmi les 28 perdues, six chasseurs : Tiskata, Nesil, Silka, Elmu, Tays et Graloren, soit la moitié des douze fondatrices de chasseurs de cette graine au lot N, quand elle ne perd qu'une sur six environ des autres fondatrices (22 sur 136). Les mondes nés avec la règle divergent dès le début de ceux du lot N : toutes ces pertes ne sont pas dues à la règle, mais celles des chasseurs le sont sans doute.

## 4. Les nuits de Lisière

**Selon la règle de `parite.js`**, celle des critères (trois proies le jour, un chasseur d'au moins 1 kg la nuit), les nuits passent de 0 à 16 sur 17, 13 sur 14 et 12 sur 16. Mais cette règle compte toute lignée qui a des bêtes dans l'habitat, comme si elle marchait.

**Lisière ne met pas les nageurs dans ses lieux.** Depuis le 10 décembre, une lignée des eaux à nageoires est dessinée en poisson, avec la locomotion « nage », et Lisière la laisse hors de ses lieux de terre. Or c'est souvent un nageur qui est le chasseur de la nuit : Sonouan, une lignée des récifs dont une petite part vit sur les côtes, l'est dans 9 habitats de la graine 1 et 12 de la graine 2. Sans les lignées à nageoires des eaux :

| monde | habitats jouables, selon `parite.js` | sans les nageurs |
| --- | --- | --- |
| graine 1, née avec la règle | 16 sur 17 | 12 sur 17 |
| graine 2, née avec la règle | 13 sur 14 | 6 sur 14 |
| graine 3, née avec la règle | 12 sur 16 | 8 sur 16 |
| le monde en ligne, règle stricte (cycle 3 000) | 13 sur 16 | 10 sur 16 |
| le monde en ligne, règle douce (cycle 2 600) | 12 sur 15 | 12 sur 15 |

Ce décompte n'est pas un critère scellé ; il dit ce que Lisière verrait. Dans la règle douce, le représentant de Sonouan vit en forêt : il est dessiné en bête de terre, avec ses membres palmés, et compte donc dans les deux colonnes.

**Les nuits solides.** Même en comptant les nageurs, aucune graine n'a de chasseur d'au moins 100 bêtes dans 60 % de ses habitats avec trois lignées dans ce rôle. Dans les habitats jouables, le chasseur de la nuit compte souvent moins de 100 bêtes : 2 à la toundra, 3 à la grotte, 15 au marais (graine 1).

## 5. Le monde en ligne : les deux guides

Le monde en ligne est la graine 3 du lot N, reprise au cycle 2 000. Les deux guides partent de ce monde, à part : le monde en ligne n'est pas touché.

| | la règle stricte (cycles 2 000 à 3 000) | la règle douce (cycles 2 000 à 2 600) |
| --- | --- | --- |
| la règle | celle des séries : un chasseur pur ne tire rien des plantes | un plancher de −0,25 et une puissance de 1 : un chasseur pur garde le tiers de ce qu'il tirait des plantes |
| le guide | ✗ | ✓ |
| habitats jouables, selon `parite.js` | 13 sur 16 | 12 sur 15 |
| sans les nageurs | 10 sur 16 | 12 sur 15 |
| la biomasse qui vit de proies | 0,47 fois celle du cycle 2 200 (il fallait 0,5) ; 3,7 fois celle du cycle 2 000, avant la règle | 1,25 fois celle du cycle 2 000 |
| un chasseur d'au moins 100 bêtes | dans 7 habitats sur 16, trois lignées (Sonouan, Kafir, Tiskata) | dans 9 habitats sur 15, une lignée (Sonouan) |
| ce que mangent les chasseurs | 100 % de proies | Tiskata 48 %, Sonouan 63 %, Kafir 93 % |
| Sonouan (50 kg, des récifs et des côtes) | de 1,03 million à 790 000 bêtes, stable | de 1,03 million à 100 000 bêtes |
| Kafir (9 kg, des deltas) | de 440 000 à 44 000 bêtes en 400 cycles, puis de 20 000 à 28 000 | de 440 000 à 202 bêtes : presque éteint |
| Tiskata (33 kg, des côtes) | de 86 000 à 25 500 bêtes, stable depuis le cycle 2 600 | de 86 000 à 73 000 bêtes |
| lignées · Shannon | 292 · 4,95 | 260 · 4,93 |

**La règle stricte** fait de vrais chasseurs, et trois lignées dans le rôle de la nuit. Le guide échoue de peu, et surtout à cause de son point de départ : au cycle 2 200, les chasseurs venaient de passer à la chair, et leur biomasse faisait un pic (589 000 t qui vivent de proies, contre 75 000 t au cycle 2 000). Elle oscille ensuite, entre 157 000 et 544 000 t, sans tendance nette depuis le cycle 2 600 (275 000 t au cycle 3 000). Le prix est le choc : Kafir perd 95 % de ses bêtes, Tiskata 70 %.

**La règle douce** passe son guide, et laisse plus de nuits sans les nageurs. Mais les chasseurs y restent des omnivores, une seule lignée porte les nuits, et Kafir disparaît presque. Elle n'a été essayée que sur ce monde, pendant 600 cycles, et pas dans des séries nées avec elle.

Mille cycles, au rythme du service (13 cycles par jour), font 77 jours ; 600 cycles, 46 jours.

## 6. La mémoire

La règle ne touche pas la mémoire, et elle tient comme au lot N.
- **La peur se voit** : au cycle 700, à la fin de la chasse du joueur écrit, la proie passe moins de temps que ses témoins à découvert près de lui (écarts de 0,11, 0,34 et 0,21 ; le lot N : 0,08, 0,43 et 0,31).
- **Elle se transmet** : ses jeunes qui ne l'ont jamais vu aussi (écarts de 0,13, 0,31 et 0,21).
- **Elle s'oublie** : trois cents cycles après le départ du joueur, elle a fondu dans les trois graines, avec une demi-vie de 18 cycles.
- **Le lieu** : les seuls troupeaux que le monde suit sont ceux du joueur écrit.

## 7. Ce que le lot P ne dit pas, et ce qu'il faudrait faire

**Ce qu'il ne dit pas.**
- **Pourquoi les chasseurs de terre restent si peu nombreux.** La règle ôte les plantes ; elle ne dit rien de ce qu'un chasseur prend dans l'arène. Au lot N, ils ne recevaient qu'un cinquième à un quart de la chair qu'ils demandaient, et rien ne l'a changé.
- **Ce que deviennent Nesil et Sonouan.** Dans la graine 1, Nesil décline encore au cycle 2 000 ; Sonouan, une lignée des récifs, monte partout.
- **La règle douce dans des séries nées avec elle** : elle n'a tourné que 600 cycles, sur un seul monde.

**Ce qu'il faudrait faire.**
- **Des chasseurs qui prennent assez de proies pour être nombreux** : mesurer, comme N0 l'avait fait, ce qu'un chasseur de terre prend dans l'arène et ce qu'il lui faudrait, maintenant qu'il ne vit que de chair, et corriger la capture ou les rencontres en conséquence.
- **Les nageurs des côtes** : décider si une lignée des récifs qui vit aussi sur les côtes, comme Sonouan, peut être le chasseur des nuits de Lisière, ou si seul un marcheur le peut. C'est une décision de jeu, pas de simulation.
- **Le monde en ligne** : la règle stricte, la règle douce, ou rien jusqu'à la fin de l'essai de trente jours. C'est la règle stricte qui a été choisie, le 11 décembre 2026, pendant l'essai du lot L : il faudra suivre le choc des chasseurs au fil des jours publiés.
