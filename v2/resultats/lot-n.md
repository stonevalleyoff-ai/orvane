# Le lot N : les chasseurs et la mémoire, repris

10 décembre 2026. Le plan A (`REMPLACER-LA-V1.md`) : la V2 remplace la v1 couche par couche, et la v1 sert d'étalon. Le lot I avait laissé un monde sans chasseurs qui vivent de chair, et sans nuits pour Lisière ; le lot J, une mémoire des joueurs que les bêtes apprennent et transmettent, mais qui ne change presque rien à ce qu'elles font. Le lot N les reprend, avant le service en ligne (le lot K).

Ce rapport contient :
- ce qui a changé, ses interrupteurs et ses étalons (§ 1) ;
- les critères du protocole (version 14, `ba97dea24f30`), scellés avant les séries, et ce qu'ont donné trois séries de 2 000 cycles (`resultats/lot-n/graine-*.json`) (§ 2) ;
- une première tentative des séries, arrêtée au cycle 700 (§ 3) ;
- les chasseurs (§ 4) et la mémoire (§ 5) ;
- les ablations (`resultats/lot-n/ablations/`) (§ 6) ;
- Lisière (§ 7) ;
- ce que le lot N ne dit pas, et ce qu'il faudrait faire (§ 8).

**En bref.**

- **La mémoire tient, les chasseurs non** (§ 2). Cinq critères tiennent (✓) : la peur, sa tradition, son oubli, le lieu et le monde ; les fondatrices de la v1, presque (≈ : 159, 151 et 148, il en fallait 150) ; six échouent (✗) : les chasseurs, la chair, les nuits de Lisière, l'attrait, la chasse au feu de Lisière et le coût (de 22 à 25 s par cycle sur un cœur, quand il en fallait moins de 10 ; le service en ligne, sur les quatre cœurs de la machine des Actions, fait un cycle en 8,5 s).
- **La peur se voit, et s'oublie** (§ 5). Au cycle 700, à la fin de la chasse du joueur écrit, la proie passe moins de temps que ses témoins à découvert près de lui, dans les trois séries (écarts de 0,08 à 0,43), et ses jeunes qui ne l'ont jamais vu aussi. Trois cents cycles après son départ, plus rien : la peur du troupeau perd la moitié de sa force en 18 cycles (la v1 : de 6 à 20). Au lot J, elle ne se voyait pas et ne s'oubliait jamais.
- **C'est le geste qui la fait voir** (§ 6). Sans le geste de s'enfouir, le troupeau a appris la même peur, et passe autant de temps à découvert que ses témoins (écarts de 0,01 et 0,02) ; une proie qui ne sait pas creuser ne la montre pas. Sans la règle de l'oubli, la peur du troupeau ne s'efface plus : trois cents cycles après le départ du joueur, elle est entière dans les graines 2 et 3.
- **L'attrait ne prend toujours pas** (§ 5) : la lignée nourrie, 17 g et de petits yeux, ne perçoit pas un joueur à plus de 5 m ; même un attrait imposé de +1 n'y change rien. Lisière, après dix nuits de chasse au feu, ne laisse presque rien (méfiance 0,001) à une proie de 12 g (§ 7). Le chemin, lui, marche : Lisière lit ce que le monde publie.
- **Les chasseurs de terre vivent de plantes** (§ 4). Il y en a, par le génome (22, 10 et 12 lignées), mais aucune lignée de terre ne vit de chair au cycle 2 000, et Lisière n'a aucune nuit. Ils prennent une proie toutes les sept à dix secondes, ne reçoivent qu'un cinquième à un quart de la chair qu'ils demandent, et vivent bien des plantes, qu'ils digèrent au tiers d'un brouteur. Sans N1, c'est pareil (§ 6) : N1 a ôté aux brouteurs la chair qu'ils prenaient, pas les plantes aux chasseurs.
- **Les habitats jouables tiennent à une lignée** (§ 4, § 6). Les essais de N1 (17 habitats jouables sur 17), les ablations qui en ont, les graines 2 et 3 au cycle 1 000 (7 et 9 sur 16) : chaque fois, une à trois lignées à peine au-dessus du seuil, qui le repassent dans l'autre sens. `REMPLACER-LA-V1.md` annonçait les essais comme un résultat : c'est corrigé.
- **Ce qu'il faudrait faire** (§ 8) : que ce qu'un chasseur tire des feuilles tombe bien plus vite avec sa part végétale (un chat ne vit pas d'herbe) ; que le joueur qui nourrit s'approche de la bête, à la portée de ses sens.

## 1. Ce qui a changé

Le monde du lot N est un préréglage, `W.LOT_N` (`lancer.js --lot-n`) : le monde du lot J, plus les corrections de N1 et de N2, chacune derrière son interrupteur (éteint par défaut ; le monde par défaut reste le même au bit près). N0 (`resultats/lot-n0.md`) avait trouvé pourquoi les chasseurs meurent.

| | ce qui a changé | l'interrupteur (l'ablation) |
| --- | --- | --- |
| N1, attraper selon ce qu'on est | Une bête n'attrape une proie ou un insecte qu'elle touche dans l'arène qu'à la mesure de ce qu'elle a de chasseur (sa chair digérée : de 0 pour un brouteur pur à 1 pour un chasseur pur), adulte comme jeune. Avant, les brouteurs prenaient des proies et des insectes, et, des centaines de millions, toute la chair et les insectes du monde. | `chasse_regime: false` |
| N1, manger selon le lieu | Dans chaque lieu, une bête mange selon ce qu'elle sait prendre dans l'arène de son habitat, et non selon la moyenne de ses habitats : elle ne demande pas de chair là où elle n'en prend aucune. | `eco.diete_lieu: false` |
| N1, l'arène de six | L'arène fait rencontrer les six lignées les plus lourdes de l'habitat, comme avant I4, et non quarante (les ablations du lot I : avec six, plus de lignées et plus de carnivores ; N0 : les proies à la mesure d'un chasseur y sont). | `communaute: 40` |
| N2, les gestes de la peur | Une bête qui sait creuser s'enfouit devant ce qu'elle craint (la réponse innée ne faisait que s'éloigner ; une bête de 17 g ne distance pas un homme). | `peur_gestes: false` |
| N2, la peur qui s'oublie | Tant que des joueurs viennent, les jeunes voient les adultes du troupeau s'alarmer devant eux, et gardent sa peur entière ; quand ils ne viennent plus, sans démonstration, ils n'en gardent que la moitié : ce que le troupeau craint de plus que sa population s'efface de génération en génération. | `valeurs_fidelite: null` |
| N2, le joueur sur la terre ferme | Le joueur de l'arène part du bord de l'eau, et ses appâts sont sur la terre (au marais, il les posait dans l'eau). | `joueur_sec: false` |
| N2, la méfiance par le temps à découvert | La méfiance se lit sur le temps que la bête passe à moins de 1,5 m d'un joueur qui approche, à découvert (ni loin de lui, ni enfouie), contre le témoin ; les échappées restent dans la réplication. | `mefiance_mesure: 'echappees'` |
| N2, le joueur écrit | Il ne choisit que des lignées qui apprennent, et, au début de chaque rôle, remplace une cible qui n'a plus de bêtes dans sa zone. | `joueur_choix: 'nombre'` |

Deux corrections ont été essayées et écartées (N0, `resultats/lot-n0.md`, et les notes de N1) : une proie ne donne pas plus que ce qu'elle renouvelle (`eco.proies_renouvellement`), ce qui manque va d'abord à ce que la bête digère le mieux (`eco.repli: 'digestion'`). Au cycle 300, ni l'une ni l'autre ne gardait plus de chasseurs.

Les étalons : 208 sur 208, sur le code des séries (`2e387f6`), dont sept du lot N (`etalons.js`, § 5 sexies) : un brouteur pur n'attrape plus d'insectes (82 sans la règle, 0 avec) et un chasseur pur, la même expérience au bit près ; la diète du lieu ; une bête qui creuse et craint ce qui est grand passe 43 % du temps près du joueur à découvert, contre 74 % sans les gestes ; la peur propre au troupeau passe entière tant que les joueurs viennent, à moitié après ; le joueur au marais part du bord de l'eau ; la mesure ; le joueur écrit.

## 2. Les critères

Les critères du lot N sont dans le protocole (version 14, `ba97dea24f30`), scellés avant les séries : ceux du lot I sur les chasseurs et Lisière, ceux du lot J sur la mémoire, revus d'après N0 et N2 (la méfiance se lit sur le temps passé à découvert près du joueur, plus sur les échappées). Les séries sont celles du monde du lot N (`lancer.js --lot-n`, le code du commit `2e387f6`), trois graines, 2 000 cycles chacune, quatre processus au plus sur la machine ; chacune gardait un point de reprise tous les 50 cycles, d'où un processus interrompu reprend au bit près. Le juge : `lotn.js` (`resultats/lot-n/juge.md`).

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✗ | chasseurs-n | validation | graine 1 : 22 lignées de chasseurs, 11,17 % de la biomasse des autres · graine 2 : 10 lignées, 7,1 % · graine 3 : 12 lignées, 4,72 % (il en fallait 30, dans une fourchette de 1 à 12 %) |
| ✗ | chair-n | validation | graine 1 : 0 lignée de terre qui vit de chair · graine 2 : 0 · graine 3 : 0 (il en fallait 10, de 100 bêtes au moins, dont la fiche est au moins pour moitié de la chair) |
| ✗ | nuits-n | validation | graine 1 : 0 habitat de terre jouable sur 17 · graine 2 : 0 sur 14 · graine 3 : 0 sur 16 (il en fallait 80 %) |
| ≈ | fondateurs-n | validation | graine 1 : 159 fondatrices de la v1 avec une descendance · graine 2 : 151 · graine 3 : 148 (il en fallait 150) |
| ✓ | monde-n | garde-fou | graine 1 : 255 lignées, Shannon 4,72 · graine 2 : 255 lignées, Shannon 4,88 · graine 3 : 247 lignées, Shannon 4,88 |
| ✓ | peur-n | validation | graine 1 : méfiance 0,17, à découvert près du joueur 0,40 contre 0,48 (écart 0,08 ± 0,03) · graine 2 : méfiance 0,52, 0,40 contre 0,83 (0,43 ± 0,01) · graine 3 : méfiance 0,36, 0,56 contre 0,86 (0,31 ± 0,01) |
| ✓ | tradition-n | validation | les jeunes qui n'ont jamais vu le joueur : graine 1 : méfiance 0,24 (écart 0,11 ± 0,01) · graine 2 : 0,50 (0,41 ± 0,01) · graine 3 : 0,35 (0,31 ± 0,01) |
| ✗ | attrait-n | validation | graine 1 : attrait 0,01 (appâts 32 contre 30) · graine 2 : 0 (13 contre 13) · graine 3 : 0,01 (34 contre 31) (il fallait 0,05) |
| ✓ | oubli-n | validation | graine 1 : écart 0,08 au cycle 700, −0,01 au cycle 1 000 ; la valeur de ce qui est grand, −0,10, demi-vie 18 cycles · graine 2 : 0,43, fondu ; −0,49, 18 cycles · graine 3 : 0,31, fondu ; −0,48, 18 cycles (il fallait moins de 50) |
| ✓ | lieu-n | garde-fou | graine 1 : 2 troupeaux suivis, tous du joueur écrit · graine 2 : 3 · graine 3 : 3 |
| ✗ | cout-n | garde-fou | seul sur la machine, sur un cœur, repris du cycle 2 000 : graine 1 : 22,43 s par cycle avec 51 troupeaux, 1 113 Mo au plus haut · graine 2 : 24,70 s, 51 troupeaux, 1 244 Mo · graine 3 : 23,72 s, 50 troupeaux, 1 034 Mo (il fallait moins de 10 s et de 2 000 Mo) |
| ✗ | lisiere-n | validation | (`lisierej.js`, à part ; le critère juge la graine 1) la lignée 332 (zone 89, marais), à découvert près du joueur 0,46 contre 0,46 (écart 0 ± 0), méfiance 0,001, publiée et lue par Lisière |

**Ce qui tient.**
- **La peur, sa tradition et son oubli** (§ 5). Au lot J, ces trois critères échouaient.
- **Le lieu.** Les seuls troupeaux que le monde suit sont ceux du joueur écrit : rien ne change là où personne n'est venu.
- **Le monde.** De 247 à 255 lignées animales au cycle 2 000 (le lot J : de 171 à 265 ; le lot I : de 156 à 238), un indice de Shannon de 4,72 à 4,88.
- **Les fondatrices de la v1, presque** : 159, 151 et 148 ont encore une descendance au cycle 2 000 ; il en fallait 150.

**Ce qui échoue.**
- **Les chasseurs, la chair et les nuits** (§ 4) : des chasseurs par le génome, mais aucun qui vive de chair sur la terre, et aucune nuit pour Lisière.
- **L'attrait** (§ 5) et **la chasse au feu de Lisière** (§ 7) : de petites proies qui perçoivent mal un joueur.
- **Le coût.** Seul sur la machine, sur un cœur, repris de l'état du cycle 2 000 de chaque série, avec cinquante troupeaux que des joueurs rencontrent chaque cycle (`couti.js --troupeaux 50`, `resultats/lot-n/cout-*.json`), un cycle coûte 22,4, 24,7 et 23,7 s en moyenne, la compilation comprise (le lot J : de 17,9 à 29,7 s) ; il fallait moins de 10 s. La mémoire tient : de 1,0 à 1,2 Go, il en fallait moins de 2. Le monde a de 974 à 1 029 représentants. Le critère mesure un cœur ; le service en ligne en a quatre : sur la machine des Actions, le lot K mesure un cycle à 8,5 s (la médiane) et un jour de 13 cycles en 3 à 4 minutes, loin de son seuil (20 minutes ; K1, dans `REMPLACER-LA-V1.md`). Le coût n'empêche donc pas la mise en ligne.

## 3. Une première tentative, arrêtée au cycle 700

Les séries ont d'abord tourné avec un défaut : la fidélité de la peur héritée s'appliquait à toute la peur des jeunes, que le joueur vienne ou non. Au cycle 700, la méfiance de la proie valait 0 dans les trois séries, et la peur du troupeau ne s'accumulait pas (l'écart de sa tradition, de −0,002 à −0,09, en dents de scie ; au lot J, sans la règle, −0,38). Le défaut contredisait la définition de la règle (« sans démonstration »). Les séries ont été arrêtées, la règle corrigée (2e387f6 : elle ne vaut que pour la part propre au troupeau, et seulement quand les joueurs ne viennent plus), le code refigé, et les séries relancées de zéro. Les critères du protocole 14 n'ont pas changé. Un essai l'avait vérifié avant : le monde de la première tentative au cycle 700, le joueur écrit qui chasse de nouveau la même proie soixante cycles ; la méfiance monte à 0,05, 0,14, 0,17 (nette), et retombe à 0,01 vingt cycles après son départ ; la peur du troupeau perd la moitié de sa force en 12 cycles environ.

Les chasseurs de la première tentative étaient ceux des essais (graine 1, cycle 700 : 23 fondatrices carnivores, 7 chasseurs de terre de 100 bêtes au moins).

## 4. Les chasseurs

**N1 ne tient pas.** Au cycle 2 000, les trois séries ont 22, 10 et 12 lignées de chasseurs par le génome (une part végétale sous un tiers ; il en fallait 30), qui pèsent 11, 7 et 5 % de la biomasse des autres bêtes (dans la fourchette, de 1 à 12 %). Le lot I en avait de 4 à 13. Mais aucune lignée de terre ne vit de chair : la fiche de chacune (ce qu'elle a mangé dans l'arène de son habitat) donne au plus 27 % de proies. Et Lisière n'a aucun habitat de terre jouable, dans aucune série (0 sur 17, 14, 16 ; la v1, 23 sur 28).

Les seules lignées dont la fiche est au moins pour moitié de la chair vivent dans l'eau, et sont minuscules :

| graine | les lignées qui vivent de chair (la fiche) | les chasseurs de terre qui en mangent le plus |
| --- | --- | --- |
| 1 | Vaumenou, 88 %, 24 bêtes ; Beromga, 83 %, 71 bêtes (rivière) | Sonouan 23 %, Silvamu 23 %, Ouvaan 21 % (de 8 à 68 bêtes) |
| 2 | Ouumetor, 69 %, 2 bêtes (torrent) | Lotor 20 %, 79 502 bêtes |
| 3 | Graloren, 57 %, 894 bêtes (lac) | Kafir 27 %, 438 679 bêtes ; Nesil 26 % ; Tiskata 22 % |

**Le génome dit chasseur, la fiche dit brouteur.** Sur la terre, l'arène fait rencontrer les six lignées les plus lourdes de l'habitat. Dans 10 habitats de terre sur 17 (graine 1), 11 sur 14 (graine 2) et 14 sur 16 (graine 3), il n'y a aucun chasseur parmi elles. Les chasseurs de 9 à 40 kg de la graine 3 (Kafir, Tiskata, Nesil) y rencontrent des proies de 0,5 à 20 kg, et en tirent de 22 à 27 % de ce qu'ils mangent : le reste, ce sont des plantes. Dans les eaux, c'est l'inverse : au large, les six plus lourdes sont six chasseurs, au récif trois ou quatre ; les grands chasseurs marins s'y croisent entre eux, n'ont rien à prendre, et leur fiche dit qu'ils mangent des algues (de 94 à 100 %). **Les chasseurs de terre vivent de plantes, et s'en portent bien.** L'outil de N0 (`lotn0.js --essais 20`), sur le monde de la graine 3 au cycle 2 000 (`resultats/lot-n/diagnostic/n0-graine-3-2000.txt`), pour les quatre chasseurs de terre (Kafir, 9 kg, au marais ; Tiskata, 33 kg, et Nesil, 40 kg, à la savane ; Silka, 7 kg, au marais) :

| | dans l'arène, par seconde : proies · insectes · plantes | la chair de sa diète | la chair reçue sur la chair demandée | rassasié | nés · morts au dernier cycle |
| --- | --- | --- | --- | --- | --- |
| Kafir | 0,10 · 0,03 · 0,29 | 30 % | 18 % | 99 % | 41 507 · 15 297 |
| Tiskata | 0,14 · 0,45 · 0,61 | 22 % | 28 % | 92 % | 5 398 · 2 333 |
| Nesil | 0,10 · 0,40 · 0,53 | 26 % | 27 % | 80 % | 12 · 8 |
| Silka | 0,10 · 0,04 · 0,38 | 9 % | 15 % | 100 % | 0,9 · 0,2 |

Ils rencontrent des proies à leur mesure (de 3 à 5 lignées sur les six de l'arène), en prennent une toutes les sept à dix secondes, et trois à cinq fois plus de bouchées de plantes. Dans le monde, ils ne reçoivent qu'un cinquième à un quart de la chair qu'ils demandent ; le reste va aux plantes, qu'ils digèrent mal (un tiers de ce qu'un brouteur en tire), mais qui suffisent : ils sont rassasiés de 80 à 100 %, et leurs naissances dépassent leurs morts. Rien ne les pousse à chasser. Et la même bête, éprouvée de nouveau dans son habitat avec les 6, les 40 ou toutes les lignées, prend des proies au même rythme (Kafir : 0,14, 0,10, 0,12 ; Silka : 0,11, 0,11, 0,12 ; Tiskata et Nesil, moins avec plus de lignées). Ce n'est donc ni la rencontre, ni la taille de l'arène : un chasseur de terre de la V2 attrape peu, et peut vivre d'autre chose. Sur la Terre, un chasseur ne vit pas de feuilles.

**Sans N1, c'est pareil.** L'ablation `sans-chasse` (les brouteurs reprennent proies et insectes, chaque lieu mange selon la moyenne des habitats), au cycle 1 000, a plus de chasseurs par le génome (31, 26 et 16 lignées), et les mêmes chasseurs de terre, qui vivent de la même façon (le même outil, sans les essais, sur ses états gardés : `resultats/lot-n/diagnostic/n0-sans-chasse-graine-*-1000.txt`) : Nesil, Sonouan, Kafir, Tiskata, Negra, Elelcri, Muphéne, de 5 à 50 kg, reçoivent de 9 à 33 % de la chair qu'ils demandent, en mangent de 3 à 42 %, et sont rassasiés de 85 à 100 %. N1 n'a donc pas fait de mal aux chasseurs ; il ne leur a pas fait de bien non plus. Ce qui les tient loin de la chair était là avant lui.

**L'arène de quarante ne sauve rien.** L'ablation `communaute-40` (au cycle 1 000) : 6 habitats de terre jouables sur 17 (graine 1), 0 sur 15 et 0 sur 16, et une seule lignée de terre qui vit de chair (graine 1) ; elle a moins de lignées que le lot N (188, 177, 159, contre 238, 223 et 231 au cycle 1 000). L'arène de six n'est donc pas la seule cause.

**Les essais de N1 tenaient à une lignée.** Les essais du cycle 1 000 (17 habitats jouables sur 17 pour la graine 1, 8 sur 16 pour la graine 3 ; `REMPLACER-LA-V1.md` les annonçait) sont mesurés de la même façon que les séries (`parite.js`). Mais chacun ne tenait qu'à une lignée, à peine au-dessus du seuil : Belnou, un picoreur de marais dont la fiche est à 50,5 % de chair, 1,9 million de bêtes (graine 1), et Silvamu, un traqueur de bois à 50,4 %, 57 000 bêtes (graine 3). Un chasseur à la moitié de chair suffit à rendre jouables tous les habitats où il vit ; à 49 %, il n'en rend plus aucun. Dans les séries, la graine 1 avait encore une telle lignée au cycle 1 100 (Dunlinro, 5 041 bêtes : 5 habitats jouables), plus au cycle 1 750 ; la graine 2, trois au cycle 1 000 (Kafir, 90 bêtes, Rograka et Dunlinro, 4 chacune : 7 habitats jouables sur 16, § 6), plus aucune au cycle 2 000 ; la graine 3, Nesil au cycle 1 000 (59 % de chair : 9 habitats jouables sur 16), le même Nesil à 26 % au cycle 2 000. Et le monde de la graine 3, repris par le service 26 cycles après le cycle 2 000, en a de nouveau une (Moquina, 2,9 kg : Lisière y a quatre lieux, § 7). Les chasseurs de terre sont au bord du seuil : une compilation les montre, la suivante non. Ce qui manque n'est pas un réglage fin du seuil, mais des chasseurs qui vivent franchement de chair.

## 5. La mémoire

Au cycle 700, à la fin de la chasse du joueur écrit, la proie est méfiante dans les trois séries :

| | méfiance | à découvert près du joueur : le troupeau, les témoins (écart ± erreur) | les jeunes qui n'ont jamais vu le joueur |
| --- | --- | --- | --- |
| graine 1 | 0,17 | 0,40 · 0,48 (0,083 ± 0,028) | 0,112 ± 0,007 |
| graine 2 | 0,52 | 0,40 · 0,83 (0,426 ± 0,012) | 0,414 ± 0,011 |
| graine 3 | 0,36 | 0,56 · 0,86 (0,306 ± 0,005) | 0,305 ± 0,006 |

Cinquante cycles après son départ, plus rien (0,01 au plus).

**L'attrait ne prend toujours pas.** Au cycle 1 100, à la fin des deux cents cycles où le joueur écrit la nourrit, la lignée nourrie prend autant d'appâts que ses témoins : graine 2, 13 contre 13 (attrait 0) ; graine 3, 34 contre 31 (0,012) ; graine 1, 32 contre 30 (0,008), la lignée chassée puis nourrie (Tismusil, 8 g, au marais : le défaut du joueur écrit, plus bas). Il fallait 0,05. La valeur que le troupeau donne à ce qui est grand ne monte qu'à +0,06 (graine 2), quand la chasse la faisait descendre à −0,49. Et même imposée, elle ne change rien : le témoin adulte de la graine 2 (Arel, 17 g, de petits yeux, 0,30, et presque pas d'oreilles, 0,08), avec un attrait de 0 à +1 pour ce qui est grand, pour l'objet, ou pour les deux, prend 2 appâts sur 16 épreuves dans tous les cas, et reste à 5,5 à 5,9 m du joueur (`resultats/lot-n/diagnostic/appats-n.js`). C'est la deuxième raison du lot J : une petite bête qui voit mal ne perçoit pas un joueur à plus de 5 m, et sa réponse est à la mesure de la netteté de ce qu'elle perçoit. Le joueur sur la terre ferme ôtait l'eau, pas la distance. Il faudrait que le joueur qui nourrit s'approche de la bête, à la portée de ses sens, et y pose ses appâts, comme le fait un joueur de la v1 qui lance à manger à une bête.

**La peur s'oublie.** Au cycle 1 000, trois cents cycles après le départ du joueur, l'écart à découvert est fondu (graines 2 et 3) ou nul (graine 1, −0,01). La valeur que le troupeau donne à ce qui est grand, qui était descendue de 0,10 (graine 1), 0,49 et 0,48 sous celle des témoins, perd la moitié de cet écart en 18 cycles dans les trois séries (il fallait moins de 50 ; la v1 oublie en 6 à 20 cycles). Au lot J, sans la règle, elle restait à −0,38 et −0,33 du cycle 700 au cycle 2 000.

**Les troupeaux suivis sont ceux du joueur écrit** (2 ou 3 par série). En graine 1, la proie qu'il a remplacée au cycle 500 (la sienne n'avait plus de bêtes dans sa zone) était justement la lignée qu'il devait nourrir ensuite (Tismusil, lignée 24, zone 80) : chassée du cycle 500 au cycle 700, puis nourrie du cycle 900 au cycle 1 100 : la lignée que l'attrait juge en graine 1 avait d'abord appris à craindre le joueur. Le défaut est corrigé après les séries (le joueur écrit ne remplace plus une cible par une autre de ses cibles, `3aabb80` ; le code figé des séries ne l'a pas). En graine 1, la peur, sa tradition et son oubli sont donc mesurés sur cette lignée.

## 6. Les ablations

| condition | graine | lignées au cycle 1 000 · Shannon | habitats jouables | la proie au cycle 700 : à découvert près du joueur : le troupeau · les témoins |
| --- | --- | --- | --- | --- |
| le lot N (la référence) | 1 | 238 · 4,71 | 0 sur 17 | 0,4 · 0,48 (écart 0,08 ± 0,03) |
| le lot N (la référence) | 2 | 223 · 4,79 | 0 sur 14 | 0,4 · 0,83 (écart 0,43 ± 0,01) |
| le lot N (la référence) | 3 | 231 · 4,7 | 0 sur 16 | 0,56 · 0,86 (écart 0,31 ± 0,01) |
| communaute-40 | 1 | 188 · 4,33 | 6 sur 17 | 0,45 · 0,66 (écart 0,2 ± 0) |
| communaute-40 | 2 | 177 · 4,42 | 0 sur 15 | 0,48 · 0,86 (écart 0,38 ± 0) |
| communaute-40 | 3 | 159 · 4,49 | 0 sur 16 | 0,41 · 0,69 (écart 0,28 ± 0,02) |
| fidelite-entiere | 1 | 238 · 4,71 | 0 sur 17 | 0,4 · 0,48 (écart 0,08 ± 0,03) |
| fidelite-entiere | 2 | 223 · 4,79 | 7 sur 16 | 0,4 · 0,83 (écart 0,43 ± 0,01) |
| fidelite-entiere | 3 | 231 · 4,7 | 9 sur 16 | 0,56 · 0,86 (écart 0,31 ± 0,01) |
| sans-chasse | 1 | 244 · 4,3 | 13 sur 17 | 0,37 · 0,8 (écart 0,43 ± 0,01) |
| sans-chasse | 2 | 236 · 4,67 | 0 sur 16 | 0,45 · 0,8 (écart 0,34 ± 0,02) |
| sans-chasse | 3 | 205 · 4,59 | 0 sur 16 | 0,86 · 0,86 (écart 0 ± 0) |
| sans-gestes | 1 | 238 · 4,66 | 0 sur 17 | 0,46 · 0,47 (écart 0,01 ± 0) |
| sans-gestes | 2 | 250 · 4,92 | 4 sur 15 | 0,86 · 0,88 (écart 0,02 ± 0,01) |
| sans-gestes | 3 | 206 · 4,81 | 2 sur 16 | 0,83 · 0,84 (écart 0,01 ± 0) |

Chaque ablation éteint une correction et tourne 1 000 cycles, sur les trois graines. Dans la table, les lignées de la référence sont celles de son cycle 1 000, mais ses habitats jouables ceux de son cycle 2 000 (la table de parité lit l'instantané final de chaque série). Une ablation donne pourtant la référence au cycle 1 000 : `fidelite-entiere` ne change que la mémoire, et son monde est celui de la référence, lignée par lignée et bête par bête, jusqu'au cycle 1 000 (vérifié à chaque cycle de l'historique, dans les trois graines). Au cycle 1 000, la référence avait donc 0 habitat jouable sur 17 (graine 1), 7 sur 16 (graine 2) et 9 sur 16 (graine 3) ; au cycle 2 000, 0 sur 17, 0 sur 14 et 0 sur 16.

**Les habitats jouables tiennent à une lignée.** Là où une ablation en a, c'est par une à trois lignées, comme dans les essais de N1 (§ 4) :
- la référence elle-même, graine 2, au cycle 1 000 : 7 sur 16, par Kafir (8 kg, 68 % de chair, 90 bêtes), Rograka (43 kg, 4 bêtes) et Dunlinro (11 kg, 4 bêtes) ; au cycle 2 000, plus rien ;
- la référence, graine 3, au cycle 1 000 : 9 sur 16, par Nesil (40 kg, 59 % de chair, 242 bêtes, de la savane aux sommets), et deux carnivores de la côte au seuil (Ouvaan, 50,3 %, et Silvamu, 60 %, 4 et 8 bêtes) ; au cycle 2 000, Nesil n'est plus qu'à 26 % de chair (§ 4), et plus rien ;
- `sans-chasse`, graine 1 : 13 sur 17, par un seul « chasseur » aux yeux de Lisière, Tiskata (35 kg, 44 % de chair, 1 349 bêtes : un omnivore de 15 kg au moins compte comme chasseur, pour Lisière comme pour `parite.js`) ;
- `communaute-40`, graine 1 : 6 sur 17, par Tiskata encore (83 % de chair, 144 bêtes), et deux carnivores de 1 et 4 bêtes ;
- `sans-gestes`, graine 2 : 4 sur 15, par Kafir (9 kg, 53 % de chair, 52 bêtes), Katorgra (22 kg, 5 bêtes), et Valinnou (30 kg, 6 bêtes), dont la fiche n'a aucune diète : la table de parité en fait un omnivore, donc un chasseur ;
- `sans-gestes`, graine 3 : 2 sur 16, par deux carnivores de 3 et 2 bêtes (Ouvaan, Katorgra).

Les gestes de la peur n'y sont pour rien : ils changent ce que fait une proie devant le joueur, pas ce que mangent les chasseurs. Et le « chasseur » de `sans-chasse`, en graine 1, mange moins de la moitié de chair : Lisière le compte, `chair-n` ne le compterait pas.

**L'arène de quarante** coûte des lignées au cycle 1 000 : 188, 177 et 159, contre 238, 223 et 231 (le lot I l'avait vu : avec six, de 231 à 251 ; avec quarante, de 147 à 218). La peur, elle, se voit aussi bien (écarts de 0,20 à 0,38).

**Sans N1** (`sans-chasse`), le monde a autant de lignées (244, 236, 205) et plus de chasseurs par le génome (§ 4), qui ne vivent pas plus de chair. En graine 3, la proie du joueur écrit (Arso, 4 g, à la savane) a appris à craindre ce qui est grand (sa valeur, −0,44), mais ne sait pas creuser : elle passe autant de temps à découvert que ses témoins (0,86 l'un et l'autre).

**Sans les gestes de la peur** (`sans-gestes`), la peur ne se voit plus : l'écart à découvert tombe de 0,08 à 0,01 (graine 1), de 0,43 à 0,02 (graine 2) et de 0,31 à 0,01 (graine 3). Le troupeau a pourtant appris la même peur : la valeur qu'il donne à ce qui est grand, −0,13 en graine 1 (la même proie que la référence, −0,10), −0,30 en graine 2 et −0,41 en graine 3 (d'autres proies ; la référence, −0,49 et −0,48). Il ne sait que s'éloigner, et une bête de 17 g ne distance pas un homme (le lot J). Il faut le dire nettement : la mesure (le temps passé à moins de 1,5 m du joueur, à découvert) compte comme abrité ce qui est enfoui ; ce que la peur change, c'est donc d'abord le geste de s'enfouir, et une proie qui ne creuse pas (Arso, plus haut) ne la montre pas. La v1 n'a pas de geste : sa méfiance est un nombre que les jeux lisent. Ici, la peur se voit dans ce que fait la bête, mais seulement chez celles qui savent s'enfouir.

**Sans l'oubli** (`fidelite-entiere` : la peur héritée passe entière, que les joueurs viennent ou non, comme au lot J), la peur ne s'efface plus (à peine, en graine 1). Au cycle 1 000, trois cents cycles après le départ du joueur :

| graine | l'écart à découvert, au cycle 700 · au cycle 1 000 | la valeur que le troupeau donne à ce qui est grand, au cycle 700 · au cycle 1 000 |
| --- | --- | --- |
| 1, le lot N | 0,083 · −0,006 | −0,10 · +0,03 (la demi-vie : 18 cycles) |
| 1, sans l'oubli | 0,083 · 0,033 ± 0,004 | −0,10 · −0,06 (pas de demi-vie) |
| 2, le lot N | 0,426 · fondu | −0,49 · fondue (18 cycles) |
| 2, sans l'oubli | 0,426 · 0,229 ± 0,013 | −0,49 · −0,49 (pas de demi-vie) |
| 3, le lot N | 0,306 · fondu | −0,48 · fondue (18 cycles) |
| 3, sans l'oubli | 0,306 · 0,298 ± 0,009 | −0,48 · −0,48 (pas de demi-vie) |

C'est la règle de N2 qui fait l'oubli : sans elle, la valeur du troupeau ne bouge pas (graine 2 : −0,49 au cycle 700 comme au cycle 1 000 ; graine 3 : −0,48), et la peur se voit encore à découvert, presque entière en graine 3 (0,30 au cycle 700, 0,30 au cycle 1 000). La v1 oublie en 6 à 20 cycles ; le lot N, en 18.

## 7. Lisière

**Ses nuits.** Lisière demande, dans chaque lieu, trois proies le jour et un chasseur la nuit ; pour lui, un chasseur est un carnivore, ou un omnivore d'au moins 15 kg (`parite.js` reprend son banc). Au cycle 2 000, aucun habitat de terre n'est jouable, dans aucune série (§ 4), et la vue au format v1 (`bancjeux.js`, le lot K) ne lui propose aucun lieu. Le monde de la graine 3, repris par le service, en a de nouveau : 26 cycles plus loin, un carnivore de 2,9 kg (Moquina) rend jouables quatre lieux (la forêt, le marais, la falaise, la prairie) ; au bout des trente jours de la répétition du lot K (cycle 2 403), huit, avec un chasseur la nuit dans chacun. Les chasseurs de terre passent le seuil, puis le repassent dans l'autre sens : Lisière a des nuits par moments, pas un monde qui les tient.

**La chasse au feu de dix nuits** (`lisierej.js`, `resultats/lot-n/lisiere.json`) : une partie de Lisière chasse au feu la même lignée dix nuits, avec les messages du contrat 1.5, lus par le tampon du monde de la graine 1 au cycle 2 000, un cycle par nuit. La lignée choisie (la proie la plus nombreuse qui apprend, d'une zone de terre) est Tesdra, 12 g, au marais (lignée 332, zone 89), 301 millions de bêtes. Les dix nuits touchent 13 % du troupeau (l'exposition, 0,13). À découvert près du joueur, le troupeau et ses témoins passent le même temps (0,455 l'un et l'autre ; écart 0), et échappent autant (16 et 17 fois) : méfiance 0,001. `lisiere-n` échoue (au lot J, 0,031, de peu). C'est le même mur que l'attrait (§ 5) : une bête de 12 g perçoit mal un joueur, et dix nuits n'en touchent qu'une petite part.

Le chemin, lui, marche entier : l'instantané publie la mémoire et reste valide, et Lisière la lit (son code, dans Godot 4.3 : `resultats/lot-n/lisiere-lecture.txt`) : au marais, une méfiance de 0,001, une agressivité de 0,034, une néophobie de 0,513 ; dans ses onze autres lieux, les valeurs neutres.

## 8. Ce que le lot N ne dit pas, et ce qu'il faudrait faire

- **Les insectes** : la guilde pèse environ le tiers de la biomasse des vertébrés (sur la Terre, les arthropodes en pèsent bien plus) ; les omnivores de la v1 (un génome végétal à 70 %), des centaines de millions, font 99 % de la demande d'insectes, et les insectivores n'en reçoivent presque rien. Une limite de ce qu'une proie renouvelle n'y a rien changé. Redimensionner la guilde (sa densité, sa production) est un réglage de fond, à faire avec des mesures, pas à l'aveugle.
- **Des chasseurs qui ne vivent pas de feuilles.** N1 a ôté aux brouteurs la chair qu'ils prenaient ; il n'a pas ôté aux chasseurs les plantes. Un chasseur de la V2 digère les feuilles au tiers d'un brouteur (`biologie.js` : 0,15 + 0,6 × sa part végétale) : c'est peu, mais assez pour vivre quand la chair manque, et la chair manque toujours (il en reçoit d'un cinquième à un quart). La voie : que ce que tire un chasseur des feuilles tombe avec sa part végétale bien plus vite (un chat ne vit pas d'herbe), derrière son interrupteur, et mesuré sur ce qu'il fait des chasseurs : s'ils chassent davantage, ou s'ils meurent. La seconde voie, si la première les fait mourir : ce qu'un chasseur attrape dans l'arène (une proie toutes les sept à dix secondes, la même avec six ou quarante lignées), à comparer avec ce que la v1 donne à ses carnivores.
- **Le coût** : sur un cœur, un cycle coûte de 22 à 25 s, comme au lot J, et le critère (10 s) n'est pas tenu. Sur quatre cœurs, le service fait un jour de 13 cycles en 3 à 4 minutes, ce qui suffit à un monde en ligne. Les trois réductions prévues par le lot K (ne recompiler que ce qui a changé, un état plus petit, moins d'épreuves pour les lignées rares) restent à faire si le monde grossit.
