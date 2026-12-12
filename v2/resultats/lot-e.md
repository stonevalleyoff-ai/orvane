# Le lot E : le compilateur

26 novembre 2026. Le compilateur ne crée rien : il révèle. Jusqu'ici :
- il nommait une capacité quand la bête montrait l'un de ses sept motifs ;
- il compilait une table de 160 situations, exacte mais illisible ;
- il éprouvait chaque prétention sur les huit scénarios mêmes qui l'avaient fait naître.

Le lot E change sa façon de regarder, pas le monde (le plan : `PLAN.md`, « Le lot E, en détail »). Ce rapport contient :

- les cinq mécanismes, leurs interrupteurs et leurs étalons ;
- les critères du protocole (version 8, `02ab83de1cef`), écrits avant les séries ;
- trois séries de 2 000 cycles (`resultats/lot-e/graine-*.json`) : le monde à quête partagée, avec le nouveau compilateur ;
- les ablations du compilateur, sur les états de fin (`resultats/lot-e/ablations.md`) ;
- l'explorateur (`resultats/lot-e/explorations.md`).

**En bref.**

- **Les six critères tiennent.** Le compilateur ne change rien au monde : la même biomasse à chaque cycle, au kilogramme près. 85 % des prétentions se répliquent hors échantillon. Les arbres de décision (5,6 feuilles en moyenne) rapportent 97 % de ce que rapporte la table entière. Des dépendances que le catalogue ne nomme pas, des stratégies nouvelles et des convergences apparaissent dans les trois graines.
- **Mais ce que la signature trouve hors du catalogue, c'est surtout la vue.** Toutes les dépendances nouvelles qui tiennent, et toutes les convergences, sont « dépend de voir », sauf une (entendre, le jour). C'est réel : dans les trois familles, des lignées tirent maintenant de la vue une nourriture que leurs ancêtres trouvaient sans elle. C'est aussi le seul sens que le catalogue ne nommait pas : la signature comble un oubli, elle ne découvre pas une conduite exotique.
- **Les stratégies sont surtout des enchaînements autour du bond** (« courir → bondir → courir ») : la façon dont les casseurs de noix s'y prennent, que le catalogue nommait déjà par son effet. Elles sont fragiles : refaites sur les états de fin, avec les voisins d'après la dernière compilation, aucune ne reparaît.
- **Les épreuves hors échantillon retirent du journal ce qui ne tient pas** : une capacité par graine, et de 3 à 8 comportements par graine, par rapport au compilateur d'avant.

## 1. Les mécanismes

| | ce qu'il fait | interrupteur | ce qu'il coûte (en évaluations, sur les états de fin) |
| --- | --- | --- | --- |
| E1, la signature | Ce que lui coûte chacun de ses gestes et de ses sens (les sept contrefactuels), le jour et la nuit, en prise et en morts. Chaque dépendance est lue contre l'ancêtre de sa famille, éprouvé de même au même endroit (nouvelle ou non), et contre le catalogue (nommée ou non). La même dépendance nouvelle dans deux familles : une convergence. | `signatures` | de 26 à 34 % de plus |
| E2, les stratégies | L'arène note l'acte de chaque pas (bondir, courir, s'accrocher, émettre, creuser, saisir, attendre). Les enchaînements de deux ou trois actes qui finissent là où la bête prend, au moins deux fois plus souvent que le hasard et cinq fois, et que l'ancêtre n'enchaîne pas ainsi. | `sequences` | rien |
| E3, l'arbre | La table en huit feuilles au plus, coupée là où les gestes diffèrent le plus (chaque geste compte autant), puis rejouée à la place du cerveau. | `arbres` | une évaluation par fiche |
| E4, hors échantillon | Chaque prétention éprouvée de nouveau sur huit scénarios que la compilation ne voit pas, avec le même critère. Le journal ne garde que ce qui se réplique. | `horsEchantillon` | de 5 à 15 % de plus |
| E5, la fiche | Le contrat `orvane-v2/0.5` : la signature, les stratégies, l'arbre, les réplications, ce qui a changé depuis l'ancêtre, une phrase. | | |

Les séries ont pris de 2 852 à 3 155 s, de 7 à 9 % de plus qu'avec le compilateur d'avant.

**Les étalons** (`etalons.js`, « 5 bis ») : 132 sur 132 tiennent, dont neuf nouveaux.
- Sur des expériences écrites à la main, la signature trouve une dépendance (sourde, la nuit, 50 % de moins) que l'ancêtre n'a pas ; elle est nommée si le catalogue y voit une ouïe nocturne.
- Sur des films écrits à la main, les séquences trouvent « bondir → saisir », 20 fois sur 20 avant une prise, que l'ancêtre n'enchaîne pas. Noter les actes ne change rien à ce que vit la bête.
- Un pilote qui émet dans le noir et va à droite à la lumière donne un arbre de deux feuilles, qui le rejoue au bit près.
- Hors échantillon, un leurre prêté à une bête qui ne leurre pas ne se réplique pas ; l'écho qui dessert une bête qui fuit son propre cri se réplique.
- Le compilateur ne change rien au monde : avec ou sans ses mécanismes, la même biomasse à chaque cycle.
- Sur une bête du lot D (Sofamo), la signature retrouve « sans bondir, le jour », que le catalogue nomme « casse des noix en sautant dessus », et qui se réplique.

**Un réglage, choisi avant les séries, sur d'autres mondes.** La première version de l'arbre pesait chaque geste par son ampleur. Rejouée, elle perdait les gestes rares mais décisifs (bondir sur une noix) : sur les 14 lignées des états de fin du lot D, elle rapportait en moyenne 0,81 de ce que rapporte le cerveau, contre 0,85 pour la table. En donnant à chaque geste le même poids, l'arbre rapporte 0,85, autant que la table (Sofamo : de 0,37 à 0,88). Ce réglage a été choisi sur les états du lot D, pas sur les séries jugées. Un défaut de l'arbre a aussi été corrigé avant les séries : il ne valait d'abord que pour les situations que la bête avait vécues ; il vaut maintenant pour toutes.

## 2. Les critères

`node orvane-v2/lote.js --series resultats/lot-e/graine-1.json,… --avant resultats/quete/graine-1.json,…` (le détail : `resultats/lot-e/juge.md`).

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✓ | compilateur-neutre | garde-fou | la même biomasse à chaque cycle que les séries à quête partagée, au kilogramme près, dans les trois graines |
| ✓ | hors-echantillon | validation | 45 prétentions sur 53 se répliquent (85 %) : 21 sur 21, 6 sur 10, 18 sur 22 |
| ✓ | signatures-inedites | validation | des dépendances nouvelles, hors catalogue, répliquées, dans les trois graines : toutes « voir », sauf une |
| ✓ | arbres-fideles | validation | sur 21 fiches, l'arbre (5,6 feuilles) rapporte 0,79 de ce que rapporte le cerveau, la table 0,82 : 97 % |
| ✓ | strategies-nouvelles | validation | dans les trois graines (Testes, Movel, Kaarel), toutes autour du bond |
| ✓ | convergences | validation | deux par graine, toutes « dépend de voir », entre le rampeur, le brouteur et le chasseur |

### Ce qui se lit

**Le compilateur ne change pas le monde (✓).** C'était la condition du lot : les séries du lot E retombent, à chaque cycle et au kilogramme près, sur celles de la quête partagée. Tout ce qui change est dans les fiches et le journal. L'explorateur, qui ne dépend que des états, donne exactement ce qu'il donnait (`resultats/lot-e/explorations.md`).

**Les prétentions tiennent, à 85 % (✓).** Celles qui ne se répliquent pas sont des effets fragiles :
- un sens « à contre-emploi » (entendre la nuit, chez Luso) et la dépendance qui va avec ;
- une dépendance à la vue, la nuit, chez Velthimo ;
- un repère (le pied de la paroi, chez Movel) ;
- un « apprend » chez Kaarel ;
- trois stratégies.

Par rapport au compilateur d'avant, sur les mêmes mondes, le journal perd une capacité par graine et de 3 à 8 comportements. Ce sont des prétentions que les scénarios de la compilation avaient fait naître, et que d'autres scénarios ne confirment pas. Les trois capacités perdues sont des ouïes nocturnes (Luqui, Omel, Quilu). Celles qui restent sont l'ouïe nocturne de quatre lignées, dont le chasseur Rovelna, et la casse des noix en sautant dessus (Luqui, Testes, Movel, Kaarel).

**La signature trouve la vue (✓, mais à lire de près).**
- **Ce qui est réel.** Dans les trois graines, des lignées des trois familles ont fini par tirer de la vue une nourriture que leurs ancêtres trouvaient autrement, au même endroit.
  - Kaarel (brouteur, forêt) prend 0,278 le jour ; aveugle, 0,036. Son ancêtre, au même endroit, ne prenait presque rien (0,049).
  - Dans la graine 3, en plaine, les descendantes du rampeur perdent de 54 à 83 % aveugles, alors que leur ancêtre n'en perd que 20 %, même quand leurs yeux ont rapetissé (Velthimo : 0,34 au lieu de 0,5). Dans la graine 2, l'ancêtre du rampeur dépendait déjà de la vue (70 %) : ses descendantes n'ont, là, rien de nouveau.
  - Les convergences en viennent : deux familles qui en sont venues, chacune de son côté, à dépendre de la vue.
- **Ce qui l'est moins.** C'est le seul sens que le catalogue ne nommait pas, et la seule dépendance nouvelle qu'on trouve, sauf une (entendre, le jour, dans la graine 2). La signature comble un oubli du catalogue ; elle ne fait pas apparaître de conduite exotique. Une signature n'a que sept contrefactuels : ce qu'aucun d'eux ne retire, elle ne peut pas le voir.

**Les arbres sont presque aussi fidèles que la table (✓).**
- Avec 4 à 8 feuilles, l'arbre rapporte 97 % de ce que rapporte la table de 160 situations. Il se lit : « au sol, à la lumière, ce qui l'attire à gauche → va à gauche ».
- La fidélité des deux reste très variable d'une bête à l'autre (de 0,25 à 1,08 de ce que prend le cerveau). Quand le cerveau tient beaucoup à sa mémoire, aucune règle de situation ne le remplace : Testes, à 0,32 avec l'arbre et 0,35 avec la table.

**Les stratégies sont des enchaînements autour du bond (✓, fragile).**
- Ce sont « courir → bondir → courir », « bondir → attendre », « courir → bondir → attendre ». Les casseurs de noix (Testes, Kaarel) bondissent avant de prendre : c'est la même conduite que la capacité nommée, vue comme une suite d'actes.
- Elles sont fragiles. Trois des stratégies nouvelles du dernier cycle ne se répliquent pas. Refaites sur les états de fin (§ 3), aucune ne reparaît. Il suffit que les voisins changent un peu (l'état garde ceux d'après la dernière compilation) pour qu'un enchaînement passe sous le seuil.

**Le journal du lot E**, par graine : de 5 à 11 dépendances, 2 convergences, de 11 à 15 stratégies, de 1 à 4 capacités, de 0 à 2 structures, de 8 à 12 comportements.

## 3. Les ablations du compilateur

`node orvane-v2/lote.js --ablations resultats/lot-e/graine-1.etat.json,…` (`resultats/lot-e/ablations.md`). Le compilateur ne revient pas dans la dynamique : ses ablations refont seulement les fiches, sur les bêtes des états de fin, avec et sans chaque mécanisme. L'état garde les voisins d'après la dernière compilation : ces fiches ne sont donc pas exactement celles des séries, mais toutes les conditions partent des mêmes.

| graine | prétentions publiées, complet (non répliquées) | sans signatures | sans épreuves hors échantillon (toutes publiées) |
| --- | --- | --- | --- |
| 1 | 12 (0) | 7 | 12 |
| 2 | 2 (1) | 1 | 3 |
| 3 | 10 (2) | 2 | 12 |

- **Sans signatures**, les fiches perdent leurs dépendances nouvelles (3, 0 et 7 selon la graine), soit la plus grande part de ce qu'elles prétendent de neuf.
- **Sans les épreuves hors échantillon**, 3 prétentions de plus sur 27 seraient publiées (11 %) : elles ne se répliquent pas.
- **Sans arbres**, les fiches n'ont que la table. **Sans séquences**, rien d'autre ne change.
- **Les épithètes sont les mêmes dans toutes les conditions.** Les noms viennent toujours du catalogue.

## 4. Ce que le lot E ne dit pas, et ce qu'il faudrait faire

- **Sept contrefactuels.** La signature ne voit que ce que retirent les sept privations. Une conduite qui repose sur autre chose (un usage nouveau de la mémoire, un enchaînement de gestes) n'y laisse pas de trace. L'explorateur en cherche davantage, avec ses motifs écrits d'avance.
- **Les noms viennent toujours du catalogue.** Le lot E décrit ce qu'il ne nomme pas (« dépend de voir le jour »), sans le baptiser. Une épithète ne change que si le catalogue nomme quelque chose.
- **Les stratégies sont fragiles**, et elles ne disent que ce qui précède les prises. Elles ne sont pas éprouvées par un contrefactuel (rompre l'enchaînement) : seulement répliquées.
- **Les arbres ne lisent que la situation**, pas la mémoire du réseau. Quand la bête en dépend, ni l'arbre ni la table ne la remplacent.
- **Trois graines, pas dix**, comme les lots précédents. Les critères du lot E portent sur le compilateur, pas sur le hasard du monde : trois graines suffisent mieux ici qu'ailleurs, mais les taux (85 %, 97 %) restent ceux de 21 fiches.
- **La phrase des fiches a été corrigée après les séries.** Certains noms du catalogue (l'ouïe nocturne) n'y étaient pas dits comme des verbes (« Elle ouïe nocturne »). La phrase ne dépend que de la fiche : elle a été recalculée dans les fichiers des séries. Les conditions des arbres, justes mais longues, ont été regroupées par trait pour les compilations à venir ; les fiches des séries gardent l'ancienne formulation.
