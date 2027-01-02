# Le lot J, J0 : le cerveau peut-il apprendre un joueur ?

Le 28 novembre 2026. Avant d'écrire le lot J (`REMPLACER-LA-V1.md`, « Le lot J, en détail »), une question : une bête de la V2 apprend-elle, dans sa vie ou par la tradition des siens, ce qu'un joueur lui fait ?

**En bref.**
- **Le cerveau de la V2 n'apprend un joueur ni en une vie, ni par la tradition.**
- **Une vie de la V2 ne compte que deux expériences** de 20 secondes, l'enfance : rien n'y est mesurable.
- **En quarante expériences, certaines bêtes apprennent** :
  - un chasseur de 8 kg reçoit six fois moins de coups ;
  - trois bêtes sur six prennent plus d'appâts.
- **Mais rien n'est sûr.** Un brouteur a appris dans le mauvais sens : il se tient plus près du joueur qui le frappe, et reçoit plus de coups.
- **La tradition ne s'accumule pas.** Pendant 60 générations, un joueur frappe dans la moitié de chaque enfance : la tradition reste à peine marquée, et les coups reçus ne baissent pas.
- **Le lot J ne pouvait donc pas tenir ses critères avec la cognition d'alors.** La décision prise : une peur qui s'apprend en une fois (la section 6). Avec elle, la peur s'apprend en une enfance, se transmet, et s'efface ; dans un monde, la mémoire d'un troupeau chassé se mesure, mais reste petite.

## 1. L'essai

L'essai est `lotj0.js`, et ses résultats sont dans `resultats/lot-j0/` :
- **les mondes** : ceux du lot I, gardés en cours de série. La graine 3 au cycle 750, la graine 1 au cycle 500 ;
- **les bêtes** : dans chaque monde, la plus nombreuse de chaque famille de terre, de 0,5 à 40 kg (plus petites que le joueur), dans son habitat principal. Il y a un brouteur, un omnivore ou un chasseur, et un brouteur plus lourd. La graine 3 n'a plus de chasseur de terre à cette taille (elle a perdu ses chasseurs : le lot I) ;
- **le joueur** (`arene.js`, `ajouterJoueur`, éteint par défaut) est un mandataire qui ne pense pas : un corps debout de 70 kg, qui marche à 1,4 m/s depuis le bord de l'arène le plus loin de la bête. Il peut :
  - la frapper au contact : un coup par seconde, une douleur, sans la tuer ;
  - poser trois appâts devant lui, de la chair pour qui en mange et des graines sinon ;
  - approcher jusqu'à un mètre, et ne rien faire.

  Il ne tire aucun hasard. Le monde sans lui est le même au bit près : l'empreinte du monde par défaut au cycle 12 reste `76b5bdf2442477e0` ;
- **une vie** : la bête vit 2, 10 ou 40 expériences de 20 s en apprenant (sa plasticité, comme dans l'enfance), avec le joueur dans chacune, ou sans lui. Les expériences sont les mêmes, sur des graines appariées ;
- **l'épreuve** : 16 scénarios, le jour et la nuit, sans apprendre. On y mesure :
  - la distance moyenne où elle se tient d'un joueur qui approche et ne fait rien ;
  - les coups qu'elle reçoit d'un joueur qui frappe ;
  - les appâts qu'elle prend d'un joueur qui nourrit ;
- **la tradition** : 120 générations d'une lignée dans son habitat.
  - Chaque génération, un jeune grandit (deux expériences), parti de son génome et de ce qu'il imite de la tradition.
  - La tradition suit ce que ses adultes ont appris : un dixième par génération, comme dans le monde (`monde.js`, `transmettre`).
  - Le joueur frappe dans la moitié des expériences des générations 1 à 60, puis ne vient plus.

## 2. Ce qu'elles peuvent apprendre

**La plasticité.** Les 146 lignées vivantes de la graine 3 (196 dans la graine 1) apprennent toutes et imitent toutes. Leur plasticité est presque partout celle des fondateurs de la v1 :
- **la vitesse d'apprendre** : 0,01 (de 0,002 à 0,018) ;
- **l'exploration** : 0,3 ;
- **l'imitation** : 0,2 (de 0,10 à 0,29) ;
- **l'aversion de la douleur** : 0,5.

En 750 cycles, l'évolution ne les a presque pas déplacées.

**Une bête naïve ne fuit pas un grand corps qui approche.** Dans la savane (la graine 3), elle se tient à 1,3 ou 1,6 m en moyenne d'un joueur qui s'arrête à un mètre d'elle. Dans le marais (la graine 1), elle se tient de 3,5 à 5,4 m : le joueur n'entre pas dans l'eau, et elle y est.

| bête | graine | habitat | ce qu'elle a vécu | coups reçus (32 épreuves) | appâts pris (32 épreuves) | distance au joueur qui approche, le jour |
| --- | --- | --- | --- | --- | --- | --- |
| Tisne, brouteur de 0,9 kg | 3 | savane | naïve | 261 | 24 | 1,55 m |
| | | | 40 expériences sans joueur | — | 8 | 1,70 m |
| | | | 40 expériences, frappée | 121 | — | 2,05 m |
| | | | 40 expériences, nourrie | — | 8 | 1,78 m |
| Jaloso, omnivore de 0,5 kg | 3 | savane | naïve | 206 | 6 | 1,53 m |
| | | | 40 sans joueur | — | 3 | 1,98 m |
| | | | 40, frappée | 129 | — | 1,43 m |
| | | | 40, nourrie | — | 3 | 1,53 m |
| Ouloume, brouteur de 7,2 kg | 3 | savane | naïve | 534 | 15 | 1,39 m |
| | | | 40 sans joueur | — | 22 | 1,13 m |
| | | | 40, frappée | 561 | — | 1,22 m |
| | | | 40, nourrie | — | 32 | 1,24 m |
| Silbel, brouteur de 0,7 kg | 1 | marais | naïve | 27 | 1 | 4,87 m |
| | | | 40 sans joueur | — | 3 | 4,77 m |
| | | | 40, frappée | 46 | — | 3,20 m |
| | | | 40, nourrie | — | 14 | 4,11 m |
| Kafir, chasseur de 8 kg | 1 | marais | naïve | 39 | 10 | 4,99 m |
| | | | 40 sans joueur | — | 15 | 5,30 m |
| | | | 40, frappée | 6 | — | 5,53 m |
| | | | 40, nourrie | — | 26 | 5,30 m |
| Necorys, brouteur de 7,4 kg | 1 | marais | naïve | 113 | 30 | 5,36 m |
| | | | 40 sans joueur | — | 30 | 5,23 m |
| | | | 40, frappée | 96 | — | 5,49 m |
| | | | 40, nourrie | — | 25 | 5,50 m |

**En deux expériences (une enfance), rien.**
- Les poids ne s'écartent du génome que de 0,002 à 0,03 en moyenne.
- La distance au joueur ne bouge que dans le bruit, et dans les deux sens. Contre la même bête sans joueur, frappée, elle se tient de 0,5 m plus près à 0,45 m plus loin, selon la bête et le moment.

**En quarante expériences** (13 minutes de vie dans l'arène) :
- **le chasseur Kafir apprend à éviter les coups** : 6 coups au lieu de 39 ;
- **deux bêtes prennent moins de coups** : Tisne en reçoit deux fois moins (121 au lieu de 261), et se tient 0,35 m plus loin que sans joueur. Jaloso en reçoit 129 au lieu de 206, mais il ne se tient pas plus loin : sans joueur, il bouge autant ;
- **deux bêtes n'apprennent rien** : Ouloume (534, puis 561 coups) et Necorys (113, puis 96) ;
- **Silbel apprend dans le mauvais sens** : frappée, elle se tient plus près du joueur (3,2 m au lieu de 4,8), et reçoit 46 coups au lieu de 27 ;
- **nourries, trois bêtes sur six prennent plus d'appâts** :

  | bête | sans joueur | nourrie |
  | --- | --- | --- |
  | Silbel | 3 | 14 |
  | Kafir | 15 | 26 |
  | Ouloume | 22 | 32 |

  Les trois autres, non.

La règle d'apprentissage de la V2 en est la cause. La bête varie ses gestes au hasard, et la récompense renforce les variations récentes (Fiete et Seung, 2006). Ce qu'elle apprend est surtout le bruit de son exploration. Seule une petite part va dans le sens de ce qui lui arrive, et il lui faut beaucoup d'essais pour qu'elle domine.

## 3. Ce que la tradition en garde

La tradition est la moyenne de ce que les adultes ont appris. Le bruit de leur exploration, qui va dans tous les sens, s'y annule ; il n'en reste que ce qu'une vie apprend de constant.

| bête | ampleur de la tradition (génération 10 → 60, joueur présent) | après le départ du joueur (génération 120) | coups reçus par le jeune (16 épreuves), générations 10 → 60 → 120 |
| --- | --- | --- | --- |
| Tisne | 0,0034 → 0,0048 | 0,0038 | 165 → 156 → 166 |
| Jaloso | 0,0046 → 0,0043 | 0,0044 | 119 → 127 → 118 |
| Ouloume | 0,0030 → 0,0030 | 0,0015 | 267 → 267 → 267 |
| Silbel | 0,0008 → 0,0010 | 0,0009 | 1 → 1 → 1 |
| Kafir | 0,0023 → 0,0030 | 0,0029 | 8 → 7 → 8 |
| Necorys | 0,0009 → 0,0016 | 0,0013 | 51 → 43 → 55 |

- **Les jeunes ne reçoivent pas moins de coups**, même après 60 générations où un joueur frappait dans la moitié de leur enfance.
- **La tradition reste de 4 à 60 fois plus petite** que ce qu'une bête apprend en quarante expériences (de 0,016 à 0,093).
- **Elle ne peut pas s'accumuler.** Un jeune part du génome, plus ce qu'il imite de la tradition (0,2 de celle-ci), et ce qu'il a appris se compte depuis son génome. La tradition se fixe donc à ce qu'une vie apprend de constant, multiplié par 1 / (1 − 0,2), soit 1,25. Avec une enfance de deux expériences, c'est presque rien.

## 4. L'échelle des populations

Une population de la V2, une lignée dans une zone, compte en médiane 3 000 à 3 400 bêtes. Les plus nombreuses (le dixième du haut) en ont de 0,6 à 3 millions. Il y en a de 12 500 à 14 800 par monde, dont 40 % de moins de 1 000 bêtes.

Les populations de la v1 comptent de 60 à 300 bêtes. Un joueur qui chasse une population de la V2 n'en rencontre qu'une petite part. Le tampon de la v1 rapporte déjà l'activité des joueurs à une exposition de référence (`exposition_ref`) ; le lot J devra dire quelle part d'une population a vu des joueurs.

## 5. Ce que J0 dit au lot J

Le plan du lot J fait apprendre le joueur dans l'arène et passer la mémoire par la tradition. Avec la cognition d'aujourd'hui :
- **la peur ne naît pas en une vie** : la vie compte deux expériences, et l'apprentissage en demande quarante, sans être sûr ;
- **la tradition ne la porte pas** : elle se fixe à 1,25 fois ce qu'une vie apprend de constant ;
- **le critère de la peur échouerait** (une population chassée au feu fuit de plus loin), et celui de la tradition aussi (ses jeunes fuient aussi).

La décision à prendre (le 28 novembre 2026) : trois voies, sans régler l'apprentissage pour obtenir le résultat.
1. **Une peur qui s'apprend en une fois.** Chez les bêtes, une douleur qui suit ce qu'on voit suffit à le faire craindre : c'est l'apprentissage par évitement en un essai (Pavlov, puis LeDoux 2000). Les jeunes apprennent aussi des adultes qui s'alarment : c'est l'apprentissage social du danger (Griffin 2004 ; Olsson et Phelps 2007).
2. **Plus de rencontres dans une vie** : la cognition ne change pas, mais l'apprentissage reste lent et incertain, et la tradition faible.
3. **Publier ce qui se mesure**, presque rien.

**La voie choisie : la première**, la peur en une fois (la section 6).

## 6. La peur apprise en une fois (J2)

Le mécanisme est dans `cognition.js` (`VALEURS`, l'interrupteur `peur`, éteint par défaut) :
- **ce qu'elle apprend** : pour chaque classe de ce qu'elle perçoit (un petit corps, un grand, un son, un objet), la bête garde une valeur de −1 à 1. La douleur et ce qu'elle mange, rapportés à ce qu'elle percevait la seconde d'avant, la déplacent d'un coup (la règle de Rescorla et Wagner, rapide) ;
- **l'extinction** : ce qu'elle perçoit sans qu'il arrive rien perd sa valeur, lentement ;
- **la réponse est innée** : elle s'éloigne de ce qui vaut moins que rien, va vers ce qui vaut plus, de la force de ce qu'elle en attend, et cette réponse prend le pas sur son cerveau à la mesure de sa force. Elle apprend quoi craindre ; comment fuir est à son corps ;
- **la tradition transmet les valeurs** : un jeune qui apprend des siens part de celles de leurs adultes.

Le monde par défaut reste le même au bit près (son empreinte au cycle 12 : `76b5bdf2442477e0`).

**Deux formes ont été écartées en chemin, avant que les critères soient scellés :**
- **la réponse** : multipliée par le gène de la douleur, et ajoutée au geste du cerveau, une peur de −0,6 ne donnait qu'une force de 0,3, que le cerveau emportait ; la bête ne fuyait pas. Les gènes de la douleur et de l'appétit jouent maintenant sur ce qu'elle apprend, non sur sa réponse (sinon ils compteraient deux fois) ;
- **la transmission** : à la mesure de l'imitation (0,2 chez les fondateurs de la v1), un jeune ne gardait qu'un cinquième de la peur des siens, et n'en faisait rien (au plus une échappée de plus sur 16). Chez les bêtes, la peur des siens s'apprend comme la sienne, en les voyant s'alarmer (Curio et al. 1978 ; Griffin 2004) : un jeune qui apprend des siens la prend entière.

**L'arène est un morceau d'un paysage plus grand.** Une bête qui fuit un joueur qui la poursuit finit contre le bord de l'arène, et il la frappe. Les coups reçus ne disent donc rien de la fuite. Une bête qui sort par un bord ouvert, à plus de deux mètres de lui, lui échappe maintenant (`arene.js`) : c'est la distance de fuite qu'on mesure sur le terrain.

**En une enfance (deux expériences), la peur s'apprend.**
- Frappées, cinq bêtes de terre sur sept craignent ce qui est grand : sa valeur descend de −0,35 à −0,71. Les deux autres vivent dans l'eau du marais, où le joueur n'entre pas.
- Devant un joueur qui approche et ne fait rien, après une enfance où un joueur les frappait, trois bêtes sur sept lui échappent bien plus souvent que la même bête sans joueur :

  | bête | échappées sur 32, après une enfance frappée | sans joueur |
  | --- | --- | --- |
  | Ouloume | 18 | 5 |
  | Silphé | 26 | 16 |
  | Necorys | 21 | 16 |

  Les quatre autres, non (de 0 à 12, contre 0 à 12).
- La réponse est innée : une bête au cerveau éteint, qui craint ce qui est grand, échappe 5 fois sur 16 ; sans cette peur, jamais (un étalon).

**Ce que la peur change d'autre.** Ce qui nourrit devient attirant (les petits corps), et la quête change : sans joueur, en quarante expériences, de −15 % à +22 % de prises selon la bête. Les chasseurs se craignent aussi : la tradition des habitats apprend la peur des pas des chasseurs. C'est le monde entier qui change, et l'ablation (`peur: false`) le dira.

**La tradition, sur des générations** (l'essai de la section 3, la peur transmise entière ; la graine 3 au cycle 1 000). Un joueur frappe dans la moitié de chaque enfance pendant 60 générations, puis ne vient plus.
- **La tradition apprend la peur** : la valeur de ce qui est grand y descend à −0,49 chez Ouloume et −0,87 chez Jaloso (que les chasseurs de son arène mordent aussi).
- **Elle ne l'oublie pas seule.** Quand le joueur ne vient plus, la valeur reste où elle est : l'extinction ne joue que si les jeunes voient des corps grands sans qu'il leur arrive rien, et l'arène de leur habitat en montre peu.
- **Les jeunes n'en échappent pas plus** : Ouloume 7 fois sur 16 avant comme après, Jaloso de 2 à 4. La peur qu'ils héritent pèse peu contre ce que veut leur cerveau, qui ne l'a pas vécue.

**Le troupeau que les joueurs rencontrent** (`monde.js`, J2). Sa tradition est celle de l'habitat, plus un écart. Chaque cycle, deux jeunes grandissent sur la même enfance : l'un dans la tradition du troupeau, avec les joueurs une part de son enfance (son exposition) ; l'autre dans celle de l'habitat, sans eux. L'écart suit ce qui les sépare. Une première forme gardait au troupeau une tradition à lui, nourrie d'un seul jeune par cycle : elle dérivait de celle de l'habitat, joueurs ou non, et la mesure suivait cette dérive.

**Dans un monde du lot I** (la graine 3, reprise au cycle 1 000) : un chasseur chasse au feu Ouloume dans une zone de savane, chaque mois, du cycle 1 001 au cycle 1 010. Par mois, il fait 8 effarouchements au feu, 5 blessures (3 comptées par le tampon) et 2 prises. L'exposition du troupeau monte à 0,18 ; elle retombe à rien cinq cycles après son départ. Les dispositions sont mesurées sur 96 épreuves, six jeunes dans chaque condition (`memoire.js`) :

| cycle | ce qui se passe | échappées : le troupeau, le témoin (sur 96) | l'écart (et son erreur) | méfiance |
| --- | --- | --- | --- | --- |
| 1 004 | le chasseur vient | 48 · 42 | 0,06 (0,02) | 0,11 |
| 1 009 | le chasseur vient | 49 · 38 | 0,12 (0,05) | 0,19 |
| 1 019 | parti depuis 9 cycles | 57 · 41 | 0,17 (0,05) | 0,29 |
| 1 029 | parti depuis 19 cycles | 40 · 37 | 0,03 (0,07) | 0,05 |

- **La mémoire naît, et s'efface d'elle-même.** Le troupeau se méfie pendant la chasse, et encore dix cycles après ; vingt cycles après, plus rien.
- **Ce qui la porte n'est pas la seule peur.** L'écart des valeurs du troupeau à celles de l'habitat reste petit (de −0,03 au plus pour ce qui est grand) : ce que les jeunes du troupeau ont appris de leurs gestes, avec le joueur, y compte autant.
- **Elle reste petite.** Un chasseur assidu (13 contacts par mois) n'expose que 18 % de l'enfance d'un jeune du troupeau, contre la moitié pour l'activité normale d'un compte de la v1 (60 contacts). Dans la v1, la même chasse rendrait la population presque entièrement méfiante en quelques cycles (sa règle : la cible de la méfiance suit la part des contacts qui finissent mal).
