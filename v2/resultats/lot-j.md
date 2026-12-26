# Le lot J : la mémoire des joueurs

30 novembre 2026. Le plan A (`REMPLACER-LA-V1.md`) : la V2 remplace la v1 couche par couche, et la v1 sert d'étalon. Le lot J donne au monde la mémoire des joueurs : là où des joueurs ont agi, une population l'apprend, la transmet à ses petits et l'oublie. Dans la v1, cette mémoire est calculée (une règle par disposition). Dans la V2, elle devait être apprise : un joueur entre dans l'arène de la population, ses bêtes en apprennent la douleur ou la nourriture, leur tradition la garde, et le compilateur mesure ce qu'elles en font.

Ce rapport contient :
- ce qui a changé, ses interrupteurs et ses étalons (§ 1) ;
- les critères du protocole (version 13, `e9dca1ddabb3`), scellés avant les séries, et ce qu'ont donné trois séries de 2 000 cycles avec un joueur écrit (`resultats/lot-j/graine-*.json`) (§ 2) ;
- pourquoi la mémoire ne se voit pas : les diagnostics (`resultats/lot-j/diagnostic/`) (§ 3) ;
- les ablations : sans la peur apprise, sans joueurs (`resultats/lot-j/ablations/`) (§ 4) ;
- la chasse au feu de Lisière (`resultats/lot-j/lisiere/`) (§ 5) ;
- ce que le lot J ne dit pas, et ce qu'il faudrait faire (§ 6).

**En bref.**

- **Trois critères tiennent (✓), cinq échouent (✗)** (§ 2). Tiennent : le lieu, le monde, et Lisière, de peu. Échouent : la peur, la tradition, l'attrait, l'oubli et le coût.
- **Le chemin entier marche.** Les actions des jeux entrent au contrat 1.5, passent le tampon de la v1, deviennent un joueur dans l'arène ; les bêtes l'apprennent en une fois, la tradition le transmet à des jeunes qui ne l'ont jamais vu, le compilateur le mesure et le publie aux noms de la v1, et Lisière le lit.
- **Mais la mémoire ne se voit presque pas.** Les jeunes du troupeau chassé craignent ce qui est grand (leur valeur est de 0,33 à 0,38 plus basse que celle de leur habitat), et n'échappent pas plus au joueur que les témoins (0 contre 0, 12 contre 12). La lignée nourrie ne prend pas plus d'appâts (attrait de 0 à 0,01, il fallait 0,05).
- **Pourquoi** (§ 3, chaque raison mesurée) :
  - une bête de 17 g à 0,38 m/s ne distance pas un homme qui marche à 1,4 m/s : même la peur la plus forte la fait échapper 2 fois sur 16, contre 0 ;
  - la peur ne fait que s'éloigner : elle ne fait ni s'enfouir ni se figer ;
  - la bête nourrie, au marais, voit trop mal pour percevoir le joueur à 5 m, et les appâts sont dans l'eau ;
  - une peur sans joueur ne s'éteint pas : rien ne la fait oublier si la bête ne revoit pas ce qu'elle craint (la v1 oublie en 6 à 20 cycles) ;
  - le joueur écrit a choisi, dans la série 3, une proie qui n'apprend pas, et dans les trois, un chasseur qui s'est éteint avant sa chasse.
- **Lisière (✓, de peu).** Dix nuits de chasse au feu, au contrat 1.5, sur le monde de la graine 1 : la lignée chassée échappe 3 fois sur 96, ses témoins jamais ; l'instantané publie une méfiance de 0,031, et Lisière la lit (§ 5).
- **Le monde tient (✓)** : de 171 à 265 lignées au cycle 2 000 (le lot I : de 156 à 238), une stabilité comme celle du lot I (de 58 à 68 % des lignées dans un facteur 2 sur les 19 derniers cycles, contre 61 à 63 %). Les joueurs n'y changent rien (§ 4) ; la peur apprise l'aide un peu.
- **Le coût (✗)** : de 17,9 à 29,7 s par cycle, seul, quand il fallait moins de 10 s. Les cinquante troupeaux n'en font que de 1 à 8 % ; le reste est le monde du lot I.
- **Ce qu'il faudrait faire** (§ 6) : mesurer la méfiance par la distance de fuite, donner à la peur les gestes des petites proies, faire s'éteindre la mémoire au fil des générations, et choisir des lignées qui apprennent.

## 1. Ce qui a changé

Le monde du lot J est un préréglage, `W.LOT_J` (`lancer.js --lot-j`) : le monde du lot I, plus trois interrupteurs. Le monde par défaut ne change pas : son empreinte au cycle 12 reste `76b5bdf2442477e0`.

| | ce qui a changé | l'interrupteur (l'ablation) |
| --- | --- | --- |
| J1, le contrat 1.5 | Une pression a un type parmi les dix actions des jeux de la v1 (la rencontre, le prélèvement, la capture, la libération, le nourrissage, la blessure, l'effarouchement, le pillage, l'attaque, le joueur tombé), une lignée, une zone, un compte `n`, et son moyen s'il est connu (la mêlée, la distance, le piège, le feu, la lumière, le bruit). Le message porte son jeu, un compte opaque et un identifiant. Les messages 1.0 à 1.4 restent lus. L'instantané publie la mémoire de chaque troupeau (`lignees[].memoire`). | — |
| J2a, la peur apprise en une fois | Chaque bête garde une valeur de ce qu'elle perçoit (un petit corps, un grand, un son, un objet), de −1 à 1. La douleur et ce qu'elle mange la déplacent d'un coup (Rescorla et Wagner) ; ce qu'elle perçoit sans qu'il arrive rien la perd lentement. Sa réponse est innée : elle s'éloigne de ce qui vaut moins que rien, va vers ce qui vaut plus, et cette réponse prend le pas sur son cerveau à la mesure de sa force. Un jeune qui apprend des siens hérite leurs valeurs entières. | `peur: false` |
| J2b, le joueur dans l'arène | Un joueur de 70 kg qui marche à 1,4 m/s, et fait ce que les joueurs ont fait à la population : il frappe, tire, allume un feu, nourrit, approche, se laisse abattre. L'arène est un morceau d'un paysage : une bête qui en sort par un bord ouvert, à plus de 2 m de lui, lui échappe. | `joueur: false` |
| J2c, les troupeaux | Une population (une lignée dans une zone) où des joueurs ont agi a sa tradition : celle de l'habitat, plus un écart. Chaque cycle, deux jeunes grandissent de la même enfance, l'un dans la tradition du troupeau et avec les joueurs (son exposition), l'autre dans celle de l'habitat, sans eux ; l'écart suit ce qui les sépare. Quand les joueurs ne viennent plus et que l'écart ne se distingue plus, le troupeau se fond dans sa population. | `joueur: false` |
| J3, les dispositions mesurées | Chaque troupeau est mesuré tous les 50 cycles (`memoire.js`) : six jeunes dans chaque condition (le troupeau, le témoin, la tradition seule), huit scénarios, le jour et la nuit (96 épreuves). La méfiance (les échappées devant un joueur qui approche et ne fait rien), l'habituation, l'attrait (les appâts pris), l'agressivité, la néophobie (devant un feu), la traque ; l'attitude par la règle de la v1. Les noms et les échelles de la v1. | — |
| J4, le tampon | Les règles de la v1 (par compte et par cycle, par jeu, par population) s'appliquent aux actions, à l'entrée (`tampon.js`, son code repris). Un lot renvoyé ne compte qu'une fois. | — |
| J5, le joueur écrit | La V2 n'a pas encore de joueurs : chaque série en a un, écrit d'avance (`joueurecrit.js`). Au cycle 400, il choisit la proie la plus nombreuse d'une zone de terre, une autre lignée nombreuse, et un chasseur. Il chasse la proie au feu du cycle 500 au cycle 700, nourrit l'autre du cycle 900 au cycle 1 100, frappe le chasseur du cycle 1 300 au cycle 1 400, puis ne vient plus. | `joueur_ecrit: false` |

Les étalons : 201 sur 201 tiennent, sur le code des séries (`1b0723c`, le protocole 13 scellé). Vingt sont du lot J (`etalons.js`, § 5 quater et 5 quinquies) :
- **le joueur dans l'arène** : il frappe ce qui reste près de lui (104 coups en 6 expériences, 32 à une bête qui le fuit), nourrit ce qui vient (16 appâts, 0 à une bête qui fuit), approche sans frapper ; sans joueur, la même expérience au bit près ;
- **le tampon** : un compte ne fait compter que ce que la v1 lui laisse (50 blessures au feu → 3), un message renvoyé ne compte qu'une fois, un jeu ne fait pas seul la mémoire d'une population, un message 1.0 à 1.4 garde les règles d'avant ;
- **la peur** : frappée pendant une enfance, une bête craint ce qui est grand (−0,47) ; nourrie, elle recherche ce qui est petit (0,12) ; ce qu'elle voit sans qu'il arrive rien perd sa valeur (de −0,80 à −0,35 en huit expériences) ; au cerveau éteint, la peur la fait échapper 5 fois sur 16 (0 sans) ; la tradition transmet les valeurs entières ;
- **les troupeaux et la mesure** : sans un joueur, le même monde au bit près ; un troupeau chassé a son exposition (0,32) et son écart ; l'attitude suit la règle de la v1 ; la mesure compare 6 jeunes à 6 témoins de la même enfance, sur 96 épreuves.

Aucun étalon ne demandait qu'un troupeau du monde, chassé, se montre plus méfiant : c'était aux critères de le dire.

## 2. Les critères

Les critères du lot J sont dans le protocole (version 13, `e9dca1ddabb3`), scellés avant les séries. Les séries sont celles du monde du lot J (`lancer.js --lot-j`, le code du commit `1b0723c`), trois graines, 2 000 cycles chacune. Elles ont tourné d'une traite, quatre processus au plus sur la machine (le reste du temps, les ablations) ; chacune gardait un point de reprise tous les 50 cycles, qui n'a pas servi. Le juge est `lotj.js` (`resultats/lot-j/juge.md`) ; le critère de Lisière est jugé à part (`lisierej.js`, § 5).

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✗ | peur-j | validation | graine 1 : méfiance 0, échappées 0 contre 0 sur 96 (écart 0 ± 0) · graine 2 : méfiance 0, échappées 12 contre 12 sur 96 (écart 0 ± 0) · graine 3 : pas de proie mesurée |
| ✗ | tradition-j | validation | graine 1 : méfiance des jeunes 0 (écart 0 ± 0) · graine 2 : méfiance des jeunes 0 (écart 0 ± 0) · graine 3 : — |
| ✗ | attrait-j | validation | graine 1 : attrait 0 (appâts 0 contre 0) · graine 2 : attrait 0.01 (appâts 33 contre 31) · graine 3 : attrait 0 (appâts 17 contre 16) |
| ✗ | oubli-j | validation | graine 1 : écart des échappées 0 au cycle 700, 0 au cycle 1000 ; l'écart des valeurs (ce qui est grand) -0.38, demi-vie non atteinte (la v1 : de 6 à 20) · graine 2 : écart des échappées 0 au cycle 700, 0.01 au cycle 1000 ; l'écart des valeurs (ce qui est grand) -0.33, demi-vie non atteinte (la v1 : de 6 à 20) · graine 3 : écart des échappées — au cycle 700, fondu au cycle 1000 ; l'écart des valeurs (ce qui est grand) —, demi-vie non atteinte (la v1 : de 6 à 20) |
| ✓ | lieu-j | garde-fou | graine 1 : 2 troupeaux suivis, tous du joueur écrit · graine 2 : 2 troupeaux suivis, tous du joueur écrit · graine 3 : 2 troupeaux suivis, tous du joueur écrit |
| ✓ | monde-j | garde-fou | graine 1 : 197 lignées, Shannon 3.65 · graine 2 : 265 lignées, Shannon 4.88 · graine 3 : 171 lignées, Shannon 3.81 |
| ✗ | cout-j | garde-fou | graine 1 : 19.56 s par cycle avec 50 troupeaux, 915 Mo au plus haut · graine 2 : 29.73 s par cycle avec 51 troupeaux, 1061 Mo au plus haut · graine 3 : 17.89 s par cycle avec 50 troupeaux, 944 Mo au plus haut |
| ✓ | lisiere-j | validation | (lisierej.js, à part ; le critère juge la graine 1) graine 1 : la lignée 347 (zone 13, savane), échappées 3 contre 0 sur 96 (écart 0.03 ± 0.01), publiée et lue par Lisière (méfiance 0.031, néophobie 0.713) · en plus, graine 2 : 8 contre 6 (0.02 ± 0.01) · graine 3 : 24 contre 24 |

**Ce qui tient.**
- **Le lieu.** Les seuls troupeaux que le monde suit sont ceux du joueur écrit : deux par série (la proie, la lignée nourrie ; le chasseur s'est éteint avant). Rien ne change là où personne n'est venu.
- **Le monde.** La diversité du lot I tient : 197, 265 et 171 lignées animales au cycle 2 000 (le lot I : 188, 238 et 156), un indice de Shannon de 3,65, 4,88 et 3,81. La stabilité, mesurée comme dans la table de parité (les lignées dans un facteur 2 sur les 19 derniers cycles), est celle du lot I : 68, 68 et 58 %, contre 63, 62 et 61 % (la v1 : 80 %) (`resultats/parite.md`).
- **Lisière, de peu** (§ 5).

**Ce qui échoue.**
- **La peur.** Les jeunes du troupeau chassé n'échappent pas plus au joueur que les témoins, à la fin de la chasse : 0 contre 0 (série 1), 12 contre 12 (série 2) ; dans la série 3, la proie n'apprend pas, et rien n'est mesuré. Pourtant, ils ont appris : la valeur de ce qui est grand est de 0,38 et 0,33 plus basse chez eux que dans leur habitat (§ 3).
- **La tradition.** Les jeunes qui n'ont jamais vu le joueur héritent la même peur, et n'en échappent pas plus.
- **L'attrait.** 0, 0,01 et 0 : la lignée nourrie prend autant d'appâts que ses témoins (0 contre 0, 33 contre 31, 17 contre 16). Il fallait 0,05.
- **L'oubli.** L'écart des valeurs ne retombe jamais : −0,38 et −0,33 du cycle 700 au cycle 2 000. La v1 oublie en 6 à 20 cycles. (La série 1 passe le critère à vide : un écart des échappées nul au cycle 700 reste nul au cycle 1 000.)
- **Le coût.** Seul sur la machine, repris de l'état du cycle 2 000 de chaque série, avec cinquante troupeaux que des joueurs rencontrent chaque cycle (`couti.js --troupeaux 50`), un cycle coûte 19,6, 29,7 et 17,9 s en moyenne, la compilation comprise ; il fallait moins de 10 s. Le processus tient sous 1,1 Go (✓). **Ce ne sont pas les troupeaux qui coûtent** : sur les mêmes mondes, sans eux (les deux du joueur écrit restent), un cycle coûte 18,2, 29,4 et 16,7 s (`resultats/lot-j/cout-sans-troupeaux-*.json`). Quarante-huit troupeaux de plus ajoutent de 0,3 à 1,4 s par cycle (de 1 à 8 %). Le reste est le monde du lot I, qui coûtait déjà de 13 à 23 s (`resultats/lot-i.md`) et a encore grossi (de 665 à 983 représentants).


## 3. Pourquoi la mémoire ne se voit pas

Le moteur apprend la peur : dans les séries 1 et 2, les jeunes du troupeau chassé craignent ce qui est grand (l'écart de leur valeur à celle de l'habitat : −0,15 au cycle 600 dans les deux, −0,38 et −0,33 au cycle 700). Mais ni les échappées ni les appâts ne la montrent, ou à peine. Quatre raisons, chacune mesurée sur les mondes gardés au cycle 2 000 (`resultats/lot-j/diagnostic/`).

**1. Une petite bête ne distance pas un joueur.** La proie de la série 1, Soméne, pèse 17 g et court à 0,38 m/s. Le joueur part du bord opposé à 1,4 m/s. Pour lui échapper, elle doit sortir par un bord à plus de 2 m de lui : il y est en 3,7 s, quand elle a fait 1,4 m. Le troupeau et le témoin font presque le même chemin, vers le même bord (`fuite.js`). Avec ses valeurs imposées (`fuite-max.js`) :

| la valeur de ce qui est grand | échappées sur 16 | distance moyenne au joueur |
| --- | --- | --- |
| 0 | 0 | 1,37 m |
| −0,4 | 1 | 1,51 m |
| −1 | 2 | 1,58 m |

La peur la plus forte l'éloigne un peu, mais ne la fait presque jamais échapper. La réponse innée ne pousse qu'en avant ou en arrière : elle ne fait pas s'enfouir (Soméne creuse, et ne s'enfouit jamais devant le joueur), ni se figer.

**2. L'attrait ne peut pas prendre là où le joueur nourrit.** La lignée nourrie de la série 1, Tismusil, vit dans un marais. Son arène a de l'eau sur 3 m ; le joueur part de ce bord et pose ses appâts devant lui, dans l'eau. La bête, 9 g et de petits yeux (0,38), reste à plus de 5 m, et le perçoit à peine : sa réponse est à la mesure de la netteté de ce qu'elle perçoit. Avec un attrait imposé de 0 à +1 (`appats.js`), elle prend 3 appâts sur 16 épreuves dans tous les cas.

**3. Une peur sans joueur ne s'éteint pas.** L'extinction ne joue que si la bête perçoit ce qu'elle craint sans qu'il arrive rien. Sans joueur, les jeunes du troupeau ne voient presque jamais de corps grand : l'écart de Soméne reste à −0,3802 du cycle 700 au cycle 2 000, au chiffre près. Le son, qu'ils entendent sans dommage, s'éteint bien : l'écart du son de Tismusil passe de +0,12 au cycle 1 100 à +0,01 au cycle 2 000. La v1 oublie en 6 à 20 cycles. Le troupeau ne se fond donc jamais dans sa population.

**4. Le joueur écrit choisit des lignées qui ne peuvent pas apprendre, ou qui vont mourir.**
- La proie de la série 3, Soméne encore, a perdu l'apprentissage : sa variante la plus nombreuse a un taux d'apprentissage nul. Ses jeunes n'apprennent ni ne transmettent rien, et le troupeau n'est jamais mesuré. La mémoire de la V2 passe par le cerveau ; une lignée qui n'apprend pas n'en a pas.
- Le chasseur choisi s'éteint avant sa chasse (du cycle 1 300 au cycle 1 400) dans les trois séries : Visoka aux cycles 750 (série 1) et 808 (série 2), Firtisor au cycle 507 (série 3). Les chasseurs du lot I sont fragiles (`resultats/lot-i.md`) ; l'agressivité et la traque n'ont donc rien eu à mesurer.

**Une méfiance tardive, dans la série 2.** La proie de la série 2, Tismusil (en savane), n'échappe pas plus que ses témoins à la fin de la chasse (12 contre 12, au cycle 700). Mais aux cycles 1 100 et 1 400, longtemps après, elle échappe 12 fois contre 9 (0,031 ± 0,014), et les jeunes qui n'ont jamais vu le joueur aussi : c'est la tradition qui le porte. Au cycle 2 000, plus rien de net (7 contre 6). La valeur, elle, n'a pas bougé (−0,33 du cycle 700 au cycle 2 000) : ce qui a fait naître cet écart, puis l'a effacé, n'est pas mesuré ici. La tradition des gestes, qui change avec l'habitat, en est un candidat.

**Et le critère de l'oubli compte une réussite vide.** Dans la série 1, l'écart des échappées est nul au cycle 700 ; il l'est encore au cycle 1 000, et « nul » est bien la moitié de « nul ». Le juge le compterait réussi ; il ne l'est pas : l'écart des valeurs, lui, ne bouge pas.

## 4. Les ablations

Six mondes de 1 000 cycles : deux conditions, trois graines (`resultats/lot-j/ablations/`), jugés au cycle 1 000 contre les séries au même cycle, et contre celles du lot I (`resultats/lot-i.md`).

| condition | graine 1 | graine 2 | graine 3 |
| --- | --- | --- | --- |
| le lot I | 189 ; 40 · 151 ; 5,63 Mt ; 3,66 | 218 ; 57 · 139 ; 10,85 Mt ; 4,55 | 147 ; 21 · 174 ; 5,91 Mt ; 3,71 |
| le lot J | 197 ; 43 · 146 ; 6,15 Mt ; 3,73 | 221 ; 60 · 139 ; 10,60 Mt ; 4,68 | 153 ; 23 · 170 ; 7,58 Mt ; 3,71 |
| sans la peur (`peur: false`) | 179 ; 32 · 153 ; 5,85 Mt ; 3,54 | 221 ; 56 · 135 ; 9,89 Mt ; 4,54 | 151 ; 22 · 171 ; 6,50 Mt ; 4,03 |
| sans joueurs (`joueur: false`) | 195 ; 38 · 143 ; 6,40 Mt ; 3,80 | 234 ; 69 · 135 ; 10,68 Mt ; 4,68 | 155 ; 21 · 166 ; 7,80 Mt ; 3,78 |

(Pour chaque monde : les lignées vivantes au cycle 1 000 ; les séparations et les extinctions jusque-là ; la biomasse animale moyenne des cycles 500 à 1 000 ; l'indice de Shannon.)

- **Les joueurs ne changent rien au monde** : avec ou sans eux, le monde du lot J garde le même nombre de lignées (de 153 à 221, contre 155 à 234), la même biomasse et la même diversité. C'est ce qu'il fallait (le critère du lieu) : le joueur écrit ne touche que deux troupeaux, et ce qu'il prend ne pèse rien dans des populations de cent millions de bêtes.
- **La peur apprise aide un peu le monde** : avec elle, chaque graine garde autant ou plus de lignées (197 contre 179, 221 contre 221, 153 contre 151), et le monde pèse un peu plus. Le lot J garde aussi un peu plus de lignées que le lot I dans les trois graines (de 3 à 8 de plus). Les bêtes apprennent aussi à craindre leurs chasseurs et à rechercher ce qui les nourrit (J0, § 6) : c'est le monde entier qui change. L'effet est petit, et une seule graine le montre net.
- **Sans la peur, le troupeau chassé échappe autant que ses témoins** (6 contre 6, 12 contre 12, 12 contre 12 ; la proie y est une autre lignée, ou la même dans une autre zone : le joueur écrit choisit dans le monde qu'il trouve). C'est ce qu'on attend sans peur ; avec elle, ce n'était pas mieux.

Une seule série par graine et par condition : seuls comptent les effets lus dans les trois graines. Celui des joueurs (aucun) l'est ; celui de la peur ne l'est qu'à moitié.

## 5. La chasse au feu de Lisière

Le critère `lisiere-j` : une partie de Lisière qui chasse au feu la même lignée dix nuits, avec des messages au contrat 1.5 comme `orvane_v2.gd` les écrit (6 effarouchements au feu, 2 blessures et une prise par nuit, un compte), lus par le tampon du monde de la graine 1 au cycle 2 000, un cycle par nuit (`lisierej.js`).

- **La graine 1 (le critère) : ✓, de peu.** La lignée chassée, la proie la plus nombreuse d'une zone de savane (la lignée 347, zone 13), échappe 3 fois sur 96 épreuves, ses témoins jamais : l'écart, 0,031 ± 0,014, dépasse deux fois son erreur. L'instantané le publie (méfiance 0,031, néophobie 0,713) et reste valide. Lisière le lit (`Orvane.dispositions`, dans Godot : `diagnostic/lit-dispositions.gd`) : en savane, une méfiance de 0,031 et une néophobie de 0,713 ; ailleurs, les valeurs neutres (`lisiere/lecture-graine-1.txt`).
- **La graine 3 (en plus)** : la lignée chassée, Tismusil (zone 2, savane), échappe 24 fois, comme ses témoins ; méfiance 0. Lisière lit une néophobie de 0,503, neutre.
- **La graine 2 (en plus)** : la lignée chassée est la proie que le joueur écrit avait déjà chassée (Tismusil, zone 9, savane). Elle échappe 8 fois, ses témoins 6 : l'écart, 0,021 ± 0,013, ne dépasse pas deux fois son erreur. L'instantané publie une méfiance de 0,022, que Lisière lit.

Le chemin entier marche : Lisière écrit, le tampon lit, le monde apprend, l'instantané publie, Lisière lit. Mais ce qu'il porte est presque rien.

## 6. Ce que le lot J ne dit pas, et ce qu'il faudrait faire

**Ce qui marche.** Le chemin entier est là, et il est vérifié de bout en bout :
- les actions des jeux entrent au contrat 1.5, passent le tampon de la v1, et deviennent un joueur dans l'arène ;
- la bête apprend du joueur en une fois, et la tradition du troupeau le transmet aux jeunes qui ne l'ont pas vu (l'écart de −0,33 à −0,38 de ce qui est grand) ;
- le compilateur mesure les dispositions contre la même lignée sans joueurs, et les publie aux noms et aux échelles de la v1 ;
- Lisière les lit ;
- rien ne change là où personne n'est venu, et le monde garde sa diversité.

**Ce qui ne marche pas : la mémoire ne change presque rien à ce que font les bêtes.** Une valeur apprise de −0,38 ne fait pas fuir une bête de 17 g plus souvent ; un attrait de +1 ne fait pas venir aux appâts une bête qui voit mal. La mémoire de la v1, elle, est un nombre que les jeux lisent : la V2 publie le sien, mais il est presque toujours nul. Elle ne remplace donc pas la v1 sur ce point.

**Ce qu'il faudrait faire** (le lot N, décidé le 30 novembre 2026 : `REMPLACER-LA-V1.md` ; chaque point est un défaut mesuré au § 3) :
1. **Mesurer la méfiance par la distance**, et non par les échappées : la distance de fuite (là où la bête se met à s'éloigner d'un joueur qui approche) et la distance moyenne au joueur bougent quand les échappées ne bougent pas (de 1,37 à 1,58 m). C'est ce qu'on mesure sur le terrain, et ce que la v1 appelle méfiance.
2. **Donner à la peur les gestes des petites proies** : s'enfouir, se figer, se cacher dans le couvert, et pas seulement s'éloigner. Une bête de 17 g n'échappe pas à un homme en courant.
3. **Que la perception porte à la mesure de ce qu'elle perçoit** : un corps de 70 kg debout se voit de plus loin qu'un insecte ; et poser les appâts là où la bête peut les prendre (pas dans l'eau d'un marais pour une bête de terre).
4. **Que la mémoire s'éteigne sans le joueur**, à la vitesse des générations : un écart qui décroît chaque cycle (une demi-vie comparable à celle de la v1, de 6 à 20 cycles), et pas seulement par l'extinction, qui demande que la bête voie ce qu'elle craint.
5. **Le joueur écrit** : choisir des lignées qui apprennent (un taux d'apprentissage au-dessus de zéro) et un chasseur qui vit encore quand il vient (le choisir au début de sa chasse, pas au cycle 400).
6. **Le juge de l'oubli** : ne compter l'oubli que là où il y avait quelque chose à oublier.

**Ce que le lot J ne dit pas.**
- **Les vrais joueurs.** Le joueur écrit touche deux troupeaux ; un jeu en ligne en toucherait des centaines (la v1 en garde 162). Le coût avec cinquante troupeaux est mesuré (§ 2), pas ce que deviendrait un monde où ils sont partout.
- **L'agressivité et la traque** : le chasseur choisi s'est éteint avant sa chasse dans les trois séries ; ces deux dispositions n'ont rien eu à mesurer.
- **Les autres jeux** : seul Lisière écrit au contrat 1.5. Les lots des autres jeux, lus dans Supabase, sont pour le lot K.

**Pour la route.** Le lot J ne bloque pas le lot K (le service en ligne) : le contrat 1.5, le tampon et la publication de la mémoire sont prêts, et un jeu qui lit les dispositions de la V2 lit, pour l'instant, des valeurs presque neutres. La bascule (le lot L) attendra que la mémoire de la V2 se voie.
