# L'étalon Europe de la v1, sur le moteur des populations de la V2

`node orvane-v2/europe.js --ans 5 --graine N` et `node orvane-v2/europe.js --experience isle-royale --graine N` (25 novembre 2026, protocole version 3). Les données, les cibles, les tolérances et la nature des tests sont ceux de l'étalon Europe de la v1 (`stonevalleyoff-ai/orvane` : `mondes/europe`, `etalon/protocole.json`, `etalon/experiences/isle-royale.json`) ; le moteur est celui de la V2 (`populations.js`), sans cerveaux et sans joueurs. Le moteur a été **figé avant les graines de validation** (le commit « figé avant la validation ») : rien n'a été réglé après les avoir vues ; un bogue a été corrigé depuis, et les graines refaites (voir la fin). Les rapports de chaque monde sont dans `resultats/europe/` ; ceux d'avant les territoires, dans `resultats/europe/avant-territoires/`.

**Ce que le moteur a reçu de la v1** : les 575 lieux des terres et des eaux douces (leur climat de 1991 à 2020, leurs voisins), les 168 espèces qui y vivent (leurs traits, leur diète, leurs habitats, leur natalité quand la v1 la donne) et leur état de départ (le calage de la v1 : la densité de chaque espèce dans ses habitats de ses cellules de présence), la végétation de chaque type de lieu, et Isle Royale. **Ce qu'il n'a pas reçu** : les règles de la v1, son assemblage (la place de chaque brouteur, l'adresse de chaque chasseur, réglées pour que les effectifs comptés soient l'équilibre), la chasse des hommes. La V2 ne cale rien : ses constantes sont des entrées, dites dans `populations.js`.

## L'Europe, cinq ans (du 17 novembre)

| test | nature (version 3) | conception (1, 2, 3) | validation (11 à 20) | la mesure, sur les graines de validation |
| --- | --- | --- | --- | --- |
| stabilite | garde-fou | ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | 0.893 à 0.923 |
| hors | garde-fou | ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | 13 à 18 |
| naissances-chevreuil | guide | ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | 130 |
| naissances-cerf-elaphe | guide | ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | 123 |
| cigogne-depart | guide | ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | 239 |
| cigogne-retour | validation | ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | 78 |
| carnivores | guide | ≈≈≈ | ≈≈≈≈≈≈≈≈≈≈ | 3.74 à 4.05 |
| grands-carnivores | guide | ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ |  |
| rendement | reglage | ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | 0.0153 / 0.111 |
| diversite | garde-fou | ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | 1.580 à 1.589 |
| damuth | garde-fou | ≈≈✓ | ≈≈✓✓≈✓≈≈✓≈ | -0.647 à -0.489 |

Les grands carnivores (graine 11) : loup 39 %, ours-brun 11 %, lynx-boreal 29 %, lynx-pardelle 34 %, glouton 23 % par an. Le rendement : 1,5 % de ce que mangent les chasseurs à sang chaud devient de la chair, 11 % chez ceux à sang froid. Une année d'Europe prend environ 25 s (la v1 : 25 minutes).

## Isle Royale, de 1980 à 2018

| test | nature | conception (1, 2, 3) | validation (11 à 20) | la mesure |
| --- | --- | --- | --- | --- |
| ir-orignaux | guide | ≈≈≈ | ≈≈≈≈≈≈≈≈≈≈ | 1.67 |
| ir-loups | guide | ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | 4.36 |
| ir-predation | guide | ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | 0.071 |
| ir-kill | guide | ✗✗✗ | ✗✗✗✗✗✗✗✗✗✗ | 0.122 |
| ir-fluctuations | guide | ✓✓✓ | ✓✓✓✓✓✓✓✓✓✓ | 0.322 |

Sur l'île, les graines ne changent plus rien : les orignaux montent de 630 à 2 216 et les loups de 48 à 101, sans osciller, tenus par la place et les territoires, qui ne dépendent pas du temps qu'il fait.

## Ce qui se lit

- **La validation confirme la conception.** Sur les dix graines de validation, les mêmes tests tiennent que sur les trois de conception : six ou sept sur onze dans la tolérance, deux ou trois presque, trois ou deux hors. Seule la loi de Damuth hésite d'une graine à l'autre (une pente de −0,49 à −0,65 : dans la tolérance pour quatre graines, presque pour six).
- **Ce qui tient partout** : le départ et le retour des cigognes (le 27 août, le 19 mars), les naissances du chevreuil (le 10 mai), la remontée des cinq grands carnivores sans les hommes, le rendement des chasseurs (sans réglage de conversion), la diversité des lieux. Le retour des cigognes est la seule validation qui reste : elle n'a rien guidé.
- **Le cerf met bas trop tôt** (le 3 mai ; la cible : du 20 mai au 4 juillet). La saison lue sur la pousse donne la même date à tous les brouteurs d'un lieu ; le cerf, plus gros, porte plus longtemps et met bas plus tard que le chevreuil — ce que le moteur ne sait pas (la gestation n'y est pas).
- **La stabilité échoue par des extinctions, pas par la part** : de 89 à 92 % des espèces restent à moins d'un facteur 2 (la cible : 90 %), mais quatre ou cinq s'éteignent dans chaque graine — le vison d'Amérique, deux ou trois chauves-souris (la noctule, l'oreillard, parfois la pipistrelle), les coquillages filtreurs. Les petits mammifères et les petits oiseaux montent toujours bien au-dessus des comptages (de 13 à 18 espèces hors du facteur 2) : la place les laisse monter jusqu'à ce que leur nourriture borne, et rien d'autre ne les tient (pas de maladies).
- **Les territoires ont aidé les carnivores et les extinctions** (comparé à la version d'avant, sur les graines de conception) : la loi des prédateurs passe de ×9 à ×11 à ×4, les extinctions de huit à quatre, les espèces hors du facteur de 18 à 23 à 15 à 17. **Ils ont dégradé la pente de Damuth** (−0,78 à −0,81 avant ; −0,48 à −0,65 après) : les gros chasseurs, tenus par leurs territoires, sont devenus plus rares par rapport aux petites bêtes.
- **Isle Royale** : la règle de Carbone a remis les loups sur les orignaux (une prédation de 7 % par an, dans la fourchette réelle, et des orignaux à un facteur 1,7 du vrai), mais il y a toujours quatre fois trop de loups, qui tuent chacun trop peu d'orignaux (0,12 par mois en hiver, 0,7 en vrai) : ils vivent aussi des castors, que le moteur laisse chasser l'hiver quand le vrai castor est sous la glace (la v1 l'avait vu aussi), et leurs territoires (un tiers de ce que leurs proies peuvent donner) restent larges.

## Ce que l'étalon dit de faire, dans l'ordre

1. **Les maladies** qui suivent la densité (le lot D) : ce qui manque pour tenir les petits mammifères et les petits oiseaux, et, par eux, les chauves-souris.
2. **La gestation** : une mise bas qui suit la saison et la durée de la portée (le cerf après le chevreuil).
3. **La glace** : ce qui vit dans l'eau sous la glace n'est pas chassé l'hiver (le castor, le rat musqué).
4. **Les eaux douces** : le vison, les coquillages filtreurs.
5. Ne pas régler la largeur des territoires sur Isle Royale (un guide) : chercher plutôt une loi de la taille des territoires (la surface vitale selon la masse et la proie).

## Comment le moteur a été mis au point (ce que le protocole demande de dire)

Le premier essai faisait exploser les poissons (le silure de 10¹¹ fois) et s'effondrer les cerfs (tués trois fois par tête et par an). En regardant les espèces qui s'effondraient ou s'emballaient — en se servant de la stabilité, un garde-fou, comme d'un guide —, six corrections ont été faites, chacune générique et tirée de la littérature, aucune réglée sur une espèce ou sur une cible : la masse des petits d'après l'effort de reproduction (et la natalité de la v1 pour les poissons, les amphibiens et les invertébrés) ; la mortalité de fond des jeunes d'après leur portée ; la taille des proies (un chasseur seul, deux fois sa masse ; une meute, douze : Carbone et al. 1999) et leurs refuges ; la dormance des bêtes à sang froid ; le coût de l'hibernation (2 %, Geiser 2004) ; la place (5 % de la production des plantes : Cyr et Pace 1993). Trois bogues ont été corrigés (une division par un zéro signé, le jour de l'année, une migration qui partait d'un seul coup). Le premier rapport (version 2 du protocole, `resultats/europe/avant-territoires/`) donnait six tests sur onze, les naissances le 5 juillet, la loi des prédateurs à ×9 à ×11, huit extinctions, Isle Royale avec 240 orignaux et 50 loups.

Puis, avec le propriétaire du projet, trois changements : la saison des naissances lue sur la pousse (après le ≈ des naissances : ce test passe de validation à guide), les territoires des chasseurs (après l'écart à la loi des prédateurs), la règle de Carbone (après des loups d'Isle Royale qui vivaient de lièvres). Le protocole (version 3) le dit dans l'historique de chaque test. Le moteur a ensuite été figé, et les graines de validation lancées.

**Après la validation, un bogue corrigé.** En branchant le monde V2 sur le moteur (le lot B2), un bilan d'énergie a montré que la charogne recevait toute la chair d'une proie tuée, sans en retirer la part que les chasseurs avaient mangée : un peu de chair naissait de rien. Ce n'est pas un réglage (aucune constante n'a bougé, et le bilan se referme maintenant) ; mais le bogue a été trouvé après les graines de validation, et le protocole demande de le dire. Les treize graines ont été refaites (les rapports de `resultats/europe/` sont les nouveaux) : aucun verdict ne change ; la loi des prédateurs passe de ×3,9–4,2 à ×3,7–4,1 ; les espèces hors du facteur, les extinctions, la pente de Damuth et la diversité bougent d'une espèce ou d'un millième au plus ; Isle Royale reste identique.

## Le lot D : avec les maladies (26 novembre 2026)

Les maladies sont entrées dans le moteur des populations (voir `LISEZ-MOI.md`, « L'écologie »). C'était la première chose que l'étalon disait de faire.

**La méthode.** Leurs critères ont été scellés dans le protocole (version 5) avant de juger l'Europe avec elles. L'Europe a ensuite tourné cinq ans sur les treize graines, avec et sans maladies, tout le reste égal. Sans maladies, le moteur redonne l'Europe d'avant au bit près (vérifié sur deux ans).

**Les fichiers.** Les résultats sont dans `resultats/europe-maladies/` ; le juge, `node orvane-v2/lotd.js --europe resultats/europe-maladies`, est dans `resultats/europe-maladies/juge.md`.

| | test | nature | ce qu'il a donné, sur les dix graines de validation |
| --- | --- | --- | --- |
| ✓ | maladies-hors | validation | moins d'espèces hors du facteur avec les maladies dans les dix graines : de 9 à 17, contre 13 à 18 sans |
| ✓ | maladies-extinctions | garde-fou | pas d'extinction de plus dans aucune : de 3 à 5 avec, de 3 à 5 sans |

**Ce que les maladies améliorent.** Elles tiennent les petites bêtes qui montaient trop. Le rapport ci-dessous est l'effectif au bout de cinq ans, avec maladies sur sans, en moyenne géométrique sur les graines de validation :

| espèce | avec / sans |
| --- | --- |
| souris grise | 0,46 |
| campagnol terrestre | 0,48 |
| campagnol des champs | 0,55 |
| campagnol roussâtre | 0,67 |
| mulot sylvestre | 0,54 |
| mulot à collier | 0,78 |
| perdrix rouge | 0,61 |
| perdrix grise | 0,77 |
| lapin | 0,71 |
| lièvre | 0,74 |
| moineau domestique | 0,74 |

Trois autres tests vont mieux :
- **la stabilité** : la part d'espèces dans le facteur 2 passe de 0,89–0,92 à 0,90–0,95 ;
- **Isle Royale, les orignaux** : 850 en moyenne contre 1 026 en vrai (un facteur 1,2, ✓ ; sans maladies, 1,7) ;
- **Isle Royale, les loups** : 38 contre 18 en vrai (un facteur 2,1, ≈ ; sans maladies, 4,4).

**Ce qui ne va pas mieux.**
- **La stabilité et « hors » échouent toujours.** Dans chaque graine, quatre ou cinq espèces s'éteignent : la noctule, l'oreillard, les coquillages filtreurs, le vison, parfois la pipistrelle. Il reste aussi de 9 à 17 espèces hors du facteur, et ce sont désormais surtout des espèces qui s'effondrent, plus des petites bêtes qui montent.
- **Les rapaces et les petits carnivores en pâtissent.** Ils ont moins de proies, et ils ont leur propre maladie :

| espèce | avec / sans |
| --- | --- |
| épervier | 0,03 |
| faucon crécerelle | 0,08 |
| effraie | 0,13 |
| belette | 0,19 |
| hermine | 0,32 |
| buse | 0,53 |

  L'épervier, la buse et la chouette hulotte s'effondraient déjà sans maladies.
- **La pente de Damuth** passe de −0,49 à −0,65 sans maladies (✓ dans quatre graines) à −0,45 à −0,60 avec (≈ dans les dix). Les maladies, plus fortes là où la densité est haute, aplatissent un peu la pente.
- **Les fluctuations des orignaux d'Isle Royale** tombent de 0,32 à 0,16 (le vrai : 0,44 ; ≈).
- **L'Europe est plus lente** : de 178 à 212 s pour cinq ans (la maladie se calcule jour par jour).

**Ce que l'étalon dit de faire maintenant**, dans l'ordre : la gestation (le cerf), la glace (le castor, le rat musqué), les eaux douces (le vison, les coquillages), les chauves-souris (elles s'éteignent avec ou sans maladies), et une loi de la taille des territoires.
