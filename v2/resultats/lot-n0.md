# Le lot N, N0 : pourquoi les chasseurs meurent

30 novembre 2026. Le lot N reprend les chasseurs et la mémoire avant le service en ligne (`REMPLACER-LA-V1.md`). N0 mesure, avant d'écrire la suite, pourquoi le monde de la V2 perd ses chasseurs. Au cycle 2 000 des mondes du lot J, une ou deux lignées vivent surtout de chair (par leur fiche), presque sans bêtes, et aucune n'est insectivore ; Lisière n'a aucun lieu jouable. La v1 a 86 lignées de chasseurs.

Les outils : `lotn0.js` (le recensement des chasseurs : ce qu'ils prennent dans l'arène, ce qu'ils reçoivent dans le monde, leurs naissances, ce que l'arène leur fait rencontrer), et deux mesures sans effet dans le moteur des populations (`populations.js`, `mesures.demande` et `mesures.naiss` : la chair et les insectes que chaque espèce demande et reçoit, les facteurs de ses naissances). Les mondes : celui du lot J, graines 1 et 3, à sa naissance, au cycle 50 et au cycle 1 000.

**En bref.**

- **Les chasseurs meurent en deux temps.** D'abord à la genèse : dans le monde du lot J (graine 1), les bêtes des 86 fondatrices carnivores de la v1 passent de 296 000 à 117 000 en cinq cycles, et 19 fondatrices s'éteignent avant le cycle 10. Puis lentement : il en reste 52 au cycle 50, 25 au cycle 300 (graine 3 : 37, puis 19).
- **Quatre défauts du moteur, mesurés** (§ 2) :
  - **tout ce qu'une bête touche dans l'arène, elle l'attrape**, qu'elle chasse ou non : les brouteurs (et leurs jeunes) demandent de la chair et des insectes, et, des centaines de millions, en prennent presque tout (au cycle 1 000, les herbivores reçoivent 75 % de la chair, les chasseurs 0,9 %) ;
  - **la diète est celle de tous ses habitats, la prise celle du lieu** : une bête demande de la chair là où elle n'en attrape aucune ;
  - **ce qui manque va d'abord aux plantes** : les chasseurs vivent de 40 à 85 % de feuilles, qu'ils digèrent mal ;
  - **les insectes sont surexploités** : les chasseurs peuvent prendre chaque semaine trois fois ce que l'âge enlève à leurs proies, plus que la guilde ne produit ; là où vivent les vertébrés, elle tombe à quelques pour cent de sa biomasse de départ, et les insectivores meurent de faim.
- **Ce qui n'est pas en cause** (§ 3) : les proies à leur mesure dans l'arène (il y en a), les naissances une fois nourris.
- **Deux corrections, essayées** (§ 4) : n'attraper qu'à la mesure de ce qu'on a de chasseur (`chasse_regime`), manger selon l'habitat du lieu (`diete_lieu`). Au cycle 50, il reste de 60 à 57 fondatrices carnivores (au lieu de 52 et 37) ; au cycle 300, de 30 à 23 (au lieu de 25 et 19). Elles aident ; elles ne suffisent pas : les insectes restent à corriger.

## 1. Ce qui se passe

Les fondatrices carnivores de la v1, dans le monde du lot J (la graine 1 ; `historique[].parLignee`) :

| cycle | 0 | 1 | 2 | 3 | 5 | 10 | 20 | 30 | 50 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| encore vivantes (sur 86) | 86 | 86 | 86 | 80 | 76 | 67 | 63 | 61 | 52 |
| leurs bêtes | 296 000 | 176 000 | 138 000 | 122 000 | 117 000 | 141 000 | 192 000 | 280 000 | 865 000 |

- **À la genèse, elles meurent de faim.** Au premier cycle, la plupart des petits carnivores de la v1 (de 0,03 à 1 kg, presque tous des insectivores de la prairie et du maquis) ne reçoivent que de 29 à 63 % de ce qu'il leur faut ; Vaumenou passe de 6 600 bêtes à 453, puis 11, puis plus rien au cycle 3. Ils n'attrapent aucune proie dans l'arène, et leur diète leur fait demander des plantes qu'ils digèrent mal (le § 2).
- **Puis elles s'éteignent une à une.** Celles qui restent au cycle 50 naissent bien (§ 3), mais sont réduites à quelques dizaines ou centaines de bêtes, et le monde se remplit de brouteurs : la biomasse des bêtes passe de 20 000 t à la genèse à 5 à 10 millions de t au cycle 300.
- **Les chasseurs qui vivent ne vivent pas de chair.** Au cycle 1 000 (graine 1, sans joueurs), sur 15 lignées au génome de chasseur, les cinq plus nombreuses vivent sur un récif de plancton et de feuilles ; les autres, sur terre, de 23 à 31 % de chair et le reste de feuilles. Au marais, elles ne naissent presque plus (Kafir : 22 naissances, 220 morts en un mois).

## 2. Quatre défauts

**1. Tout ce qu'une bête touche dans l'arène, elle l'attrape.** Dans l'arène, une bête qui touche une proie la prend avec une chance de 15 % par dixième de seconde, un insecte de 60 %, que la bête chasse ou non (`cognition.js`). Un brouteur pur (un génome entièrement végétal) prend donc des proies et des insectes ; sa diète en garde un peu (de 1 à 12 %), et sa digestion de la chair, même faible (0,2), lui en donne la valeur. Dans le monde, ce peu, multiplié par des centaines de millions de bêtes, fait presque toute la demande de chair et d'insectes, et le moteur des populations partage chaque proie entre ceux qui la demandent :

| | la chair | les insectes |
| --- | --- | --- |
| au cycle 50 (graine 1) | les omnivores en reçoivent 58 %, les herbivores 40 %, les chasseurs 1,4 % | les herbivores 97 %, les chasseurs 0,5 % |
| au cycle 1 000 (graine 1) | les herbivores 75 % (98 % de la demande), les omnivores 24 %, les chasseurs 0,9 % | |

Un seul brouteur de 60 kg au génome entièrement végétal, Losilmé, reçoit au cycle 1 000 le quart de la chair du monde. Les jeunes aussi : leurs expériences d'enfance attrapent de même, et un jeune de brouteur a jusqu'à un tiers d'insectes dans sa diète.

**2. La diète est celle de tous ses habitats ; la prise, celle du lieu.** La diète d'une bête (la part de sa demande qui va à chaque mets) se calcule sur ce qu'elle sait prendre dans tous ses habitats, pesés par ce qu'elle y a de bêtes. Sa capacité de prise, elle, est celle de l'habitat du lieu. Neandun (0,2 kg) vit aux trois quarts en prairie, où elle n'attrape aucune proie ; elle en attrape au marais et sur la côte. Sa diète demande 49 % de chair, partout : en prairie, cette moitié de sa demande ne lui rapporte rien.

**3. Ce qui manque va d'abord aux plantes.** Le moteur nourrit chaque lieu en deux passes : la diète, puis ce qui manque, reporté sur les mets de la diète qui restent, dans un ordre fixe (les plantes, la charogne, les insectes, la chair). Ce qui manque à un chasseur va donc d'abord aux plantes, qu'il digère mal. Et sa diète suit ce qu'il a mangé (la diète mangée, I4) : il glisse vers les plantes, qui le rassasient sans le faire naître. Au cycle 1 000, les chasseurs de terre ne reçoivent que de 5 à 43 % de la chair qu'ils demandent, et vivent à 70 à 85 % de feuilles ; au marais, ils ne naissent presque plus.

**4. Les insectes sont surexploités.** Le moteur laisse les chasseurs prendre à une proie, chaque semaine, jusqu'à trois fois ce que l'âge lui enlève (ses refuges ; `populations.js`, `K.chasse`). Pour les vertébrés, c'est ce que leur natalité renouvelle. Pour la guilde des insectes (une proie de 3 g qui vit 180 jours), c'est 12 % de sa biomasse par semaine, plus qu'elle ne produit. Là où vivent les vertébrés, elle tombe : dans une zone de forêt de la graine 1, au cycle 300, à 2,6 % de sa biomasse de départ, et ce qu'elle peut donner avec elle (une proie rare se trouve mal). Elle grossit ailleurs, là où personne ne la mange (sa biomasse totale double). Les lignées dont le génome est végétal à 70 % (des brouteurs qui chassent un peu : la part végétale que `v1.js` donne à bien des herbivores et omnivores de la v1), par centaines de millions de bêtes, font 99 % de la demande d'insectes : au cycle 300, avec les deux corrections du § 4, les insectes ne couvrent plus que 0,6 % de ce qu'on leur demande, et les insectivores de la prairie et du maquis disparaissent.

## 3. Ce qui n'est pas en cause

- **Les proies à leur mesure** : dans la communauté de l'arène (les 40 plus lourdes de l'habitat), un chasseur de terre trouve presque toujours des lignées de sa taille (de 24 à 32 sur 40 au marais et en forêt) ; parmi toutes celles de l'habitat, la part de leur biomasse est la même.
- **Les naissances, une fois nourris** : sur une année entière, les chasseurs qui restent au cycle 50 naissent (la saison favorable de 40 à 60 % des semaines, la condition et la place près de 1) ; plusieurs croissent. Ce qui les tue est d'avoir été réduits, dans les premiers mois, à quelques dizaines de bêtes.

## 4. Deux corrections, essayées

Chacune derrière son interrupteur, éteint par défaut (le monde reste le même au bit près : 201 étalons sur 201) :
- **`chasse_regime`** (`monde.js`, `cognition.js`) : une bête n'attrape une proie ou un insecte qu'elle touche qu'à la mesure de ce qu'elle a de chasseur, sa chair digérée (de 0 pour un brouteur pur à 1 pour un chasseur pur), pour l'adulte comme pour le jeune ;
- **`diete_lieu`** (`ecologie.js`, `populations.js`) : dans chaque lieu, une bête mange selon ce qu'elle sait prendre dans l'arène de son habitat.

| au cycle 50 | graine 1 : fondatrices carnivores avec descendance (sur 86) · chasseurs de terre d'au moins 100 bêtes | graine 3 |
| --- | --- | --- |
| le lot J | 52 · 17 | 37 · 4 |
| `chasse_regime` | 60 · 30 | 45 · 11 |
| et `diete_lieu` | 60 · 32 | 57 · 15 |

| au cycle 300 | graine 1 | graine 3 |
| --- | --- | --- |
| le lot J | 25 · 12 | 19 · 1 |
| `chasse_regime` et `diete_lieu` | 30 · 19 | 23 · 6 |

(Les mondes de 50 cycles sont repris jusqu'au cycle 300, une série par graine et par condition.)

- **`chasse_regime` agit surtout après la genèse** : les brouteurs ne prennent plus la chair et les insectes des chasseurs ; au cycle 50, les chasseurs reçoivent 77 % de la chair qu'ils demandent et 92 % des insectes. Mais les omnivores, qui chassent à moitié, gardent leur part.
- **`diete_lieu` aide surtout la graine 3** (57 fondatrices au cycle 50 au lieu de 45).
- **Ni l'une ni l'autre ne change la faim de la genèse** : les bêtes des fondatrices carnivores tombent toujours de 296 000 à 120 000 en cinq cycles.
- **Le déclin continue** : de 60 au cycle 50 à 30 au cycle 300 (graine 1). Les insectivores meurent avec les insectes (le défaut 4) ; les chasseurs de chair du marais vivent (Belnou, Visoka, Kafir : de 300 000 à 580 000 bêtes au cycle 300), mais de feuilles pour plus de la moitié.

## 5. Ce que N0 dit à N1

Les corrections de N1, chacune derrière son interrupteur, à mesurer comme ici avant d'être gardées :
1. **garder `chasse_regime` et `diete_lieu`** ;
2. **la guilde des insectes** : que les chasseurs ne puissent pas prendre plus que ce qu'elle renouvelle (sa natalité, et non trois fois sa mortalité), et regarder sa densité de départ (500 kg par km² au mieux, l'ordre de grandeur des seules sauterelles de la v1) ;
3. **ce qui manque**, reporté d'abord sur ce que la bête digère le mieux, et non toujours d'abord sur les plantes ;
4. **la genèse** : des chasseurs qui partent là où sont leurs proies, et assez nombreux pour ne pas mourir d'un accident de quelques mois.

Ce que N0 n'a pas regardé : les chasseurs des eaux (les cinq plus nombreux chasseurs du cycle 1 000 vivent sur un récif), l'ordonnanceur (ses naissances éprouvées), la reptation des serpents.
