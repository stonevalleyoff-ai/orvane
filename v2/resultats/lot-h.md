# Le lot H : la flore

27 novembre 2026. Le plan A (`REMPLACER-LA-V1.md`) : la V2 remplace la v1 couche par couche, et la v1 sert d'étalon. Le lot H donne au monde ses plantes. Il reprend aussi ce que le lot G avait laissé : des chaînes qui coupent le continent, et une vraie île.

Ce rapport contient :
- ce qui a changé, ses interrupteurs et ses étalons (§ 1) ;
- les critères du protocole (version 10, `d80f72173f3e`), scellés avant les séries, et ce qu'ont donné trois séries de 2 000 cycles (`resultats/lot-h/graine-*.json`) (§ 2) ;
- les ablations : sans lignées de plantes, sans feu, des plantes qui n'évoluent pas, les chaînes du lot G (`resultats/lot-h/ablations/`) (§ 3) ;
- la table de parité, la v1 contre le continent du lot H (`resultats/parite.md`) (§ 4) ;
- la flore dans Lisière (§ 5) ;
- ce que le lot H ne dit pas, et ce qu'il faudrait faire (§ 6).

**En bref.**

- **Le monde a ses plantes.**
  - Les 41 formes de terre de la v1 sont les fondatrices. Elles se séparent, gagnent des zones voisines et s'éteignent : de 2 744 à 2 835 séparations, de 1 285 à 1 377 extinctions par série.
  - Le monde atteint son plafond de 1 500 lignées vivantes, entre les cycles 1 491 et 1 912.
  - Une zone en porte de 16 à 20 (médiane) et un habitat de 90 à 128. La v1 en a 16 par biome, mais une lignée de la V2 est plus fine qu'une plante de la v1 (§ 4).
- **Les paysages ouverts reviennent, en partie.**
  - Au cycle 2 000, il y a de 24 à 29 zones de steppe, de prairie, de maquis ou de savane, contre 2 à 6 au lot G. Les forêts couvrent de 21 à 35 zones, contre 55 à 97.
  - Le feu y est pour beaucoup : de 20 à 25 feux par an sur le continent.
  - Ces paysages se ferment encore lentement : il y en avait de 56 à 76 au départ.
- **Les barrières séparent (✓).** Dans chaque graine, la chaîne qui traverse le continent laisse deux régions de plus de 20 zones (116 et 46 ; 100 et 66 ; 94 et 70). L'île garantie a quatre zones.
- **Les habitats (≈).** 13, 14 et 13 habitats sur au moins trois zones, quand il en fallait 15. Le lot G en avait 10 à 12.
- **Le couvert suit la pluie (✓)** : une corrélation de rang de 0,73 avec l'indice d'aridité, sur 570 zones.
- **Deux validations échouent.**
  - **Les ports (✗) : des arbres là où il fait froid.** Les déserts n'ont pas d'arbres, et les succulentes et les roseaux sont là où il faut. Mais des arbres poussent sur les sommets et dans une partie de la toundra.
    - **Les sommets** : la physique fait des montagnes trop chaudes, d'environ 10 °C. On y perd 1,7 °C par kilomètre de montée au lieu de 6,5. La cause est trouvée : la chaleur se diffuse entre voisines sur leur température, et non sur leur température potentielle.
    - **La toundra** : une partie est une lisière de taïga, lue « toundra » sur sa moyenne de l'année (sous 0 °C) quand son été permet des arbres.
  - **La succession après le feu (✗).** Les feux suivis sont les premiers du monde. Sur dix ans, la plupart des zones brûlent de nouveau : les arbres n'y retrouvent que de 13 à 34 % de leur place, et l'herbe n'y gagne pas. L'étalon, une zone seule qui ne brûle qu'une fois, fait la succession attendue (l'herbe, le buisson, puis l'arbre) ; le monde, où le feu revient, ne la fait pas.
- **La défense suit à peine le broutage (≈)** : une corrélation de 0,12. Les bêtes broutent peu (1,7 % de la pousse, en médiane).
- **Les garde-fous tiennent.**
  - Un cycle coûte de 1,9 à 2,6 s, et le processus tient de 740 à 903 Mo.
  - Les trois familles vivent dans les trois graines.
- **La flore ne fait pas la diversité des bêtes.** Il en vit 3, 5 et 9 lignées au cycle 2 000 ; en moyenne, de 3,0 à 6,5 sur les cycles 500 à 2 000, contre 3,4 à 4,1 au lot G. C'est le lot I.
- **Lisière** : la flore du continent vient de son herbier.

- **Les ablations (§ 3) disent ce qui tient les paysages ouverts : le feu.**
  - Sans le feu, les forêts couvrent de 42 à 55 zones et les paysages ouverts de 3 à 4, comme au lot G.
  - Sans les lignées de plantes (la végétation écrite d'avance du lot G), c'est la même chose.
  - Des plantes qui n'évoluent pas tiennent les mêmes paysages ouverts que celles qui évoluent : ce n'est pas leur évolution qui compte.
  - Le feu garde la savane ouverte (✓) : un couvert de 0,03 à 0,24 avec lui, de 0,79 à 0,87 sans.
- **Un garde-fou échoue (✗) : la biomasse animale.** Contre le monde sans lignées de plantes, elle fait × 2,04, × 0,19 et × 1,4. Elle dépend surtout de quelques populations immenses de petits rampeurs, que la flore déplace d'une série à l'autre.

## 1. Ce qui a changé

| étape | ce qu'elle fait | interrupteur (l'ablation) |
| --- | --- | --- |
| H0, des barrières qui séparent | Une chaîne va d'une côte à l'autre, entre le quart et les trois quarts de la hauteur de la carte, à ±25° de l'horizontale, de 2 700 à 3 750 m de crête. Elle ne se passe qu'à un ou deux cols, où sa crête baisse d'un cinquième ; il y passe de 5 à 20 % des bêtes. Sur dix graines essayées, elle coupe le continent dans neuf. L'île garantie a au moins quatre zones. Une terre qui ne touche les autres que par un coin ne compte plus comme reliée. | `chaines: 'courtes'` (les chaînes du lot G) |
| H1, des lignées de plantes (`flore.js`) | Les fondatrices sont les 41 formes de terre de la v1 (`moteur/diversite.js`). Chacune a : <br>- un port ; <br>- une hauteur, une repousse ; <br>- un feuillage, caduc ou persistant ; <br>- ce qu'elle donne (feuilles, graines, fruits, nectar) ; <br>- ses caractères ; <br>- les fenêtres de sa niche (la chaleur, l'eau, l'altitude, le couvert). <br>Dans une zone, chaque port a sa place, que le climat lui donne : <br>- les arbres, la canopée que l'eau et l'été permettent (la règle du lot G) ; <br>- les buissons et les herbes, ce que l'eau laisse sous la canopée ; <br>- les roseaux, l'eau de surface ; <br>- les lichens, le froid ; <br>- les succulentes, le sec et le chaud ; <br>- les champignons, l'ombre humide (et la grotte). <br>Les lignées d'un même port se disputent leur place, d'autant plus qu'elles se ressemblent (Lotka et Volterra). Le couvert de la zone est la canopée de ses arbres ; ce qu'elle donne aux bêtes, ce que donnent ses plantes. | `flore: 'production'` (la végétation écrite par habitat du lot G) |
| H2, des plantes qui évoluent | Une population se sépare en lignée fille : une forme, une hauteur, une repousse, une niche, une défense un peu autres. Une plante gagne une zone voisine, pas par la mer. Elle se perd sous 0,002 de place, et une lignée sans population s'éteint. Le monde a un plafond de 1 500 lignées vivantes. La défense contre les brouteurs est celle de la lignée : elle coûte un quart de la repousse et évite 70 % du broutage. | `plantes: 'fixes'` |
| H3, le feu et les sinistres | Le feu est dans la physique (`physique/carte.js`, `risqueFeu`) : il lui faut de quoi brûler (les herbes et les buissons), un sol sec et de la chaleur ; jamais sous la neige. Il prend une part de chaque port : 60 % des arbres, 70 % des buissons, 40 % des herbes, 20 % des succulentes. L'eau d'une crue noie les herbes et les buissons, pas les roseaux. Ce qui meurt sans rien d'autre meurt moins quand la plante dort. | `feu: false` ; `sinistres: false` |
| H4, l'herbier (le contrat 1.2) | L'instantané publie ses plantes : chaque lignée (sa forme de la v1, son port, sa hauteur, son feuillage, ce qu'elle donne, ses caractères, sa défense, sa mère), et pour chaque zone ses plantes, leur place et leur stade ; les plus grandes de chaque habitat ; les extinctions, les feux, les zones brûlées. Le schéma est `contrat/instantane-1.2.schema.json`. | |

**Les ablations refont le monde du lot G.** Avec les chaînes courtes et la végétation par habitat, la graine 1 a au cycle 20 la même empreinte que le code du lot G (`0b581f5ea75ad47c`).

**Les étalons** (`etalons.js`, « 1 quater. La flore ») : 159 sur 159 tiennent, dont sept nouveaux, sur des zones faites à la main :
- **les ports que permet le climat** : pas d'arbre dans la toundra (des lichens, des coussins, de la mousse, de la sphaigne), ni au désert (des cactus, des agaves) ; une canopée tempérée ; des roseaux au marais ;
- **la place se partage** : deux herbes de niches différentes vivent côte à côte ; deux de même niche s'excluent, la plus lente recule ;
- **le feu garde la savane ouverte** : cinquante ans de feux de saison sèche laissent 0,07 de canopée, contre 0,93 sans feu ;
- **la succession** : après un feu, la canopée tombe de 0,92 à 0,37 ; l'herbe a son plus haut 2,3 ans après, le buisson 5,5 ans après ; l'arbre retrouve 90 % de sa place en 7 ans ;
- **la défense monte là où l'on broute** : sous un broutage fort, l'herbe défendue tient 99 % de la place ; sans broutage, 31 % (elle coûte) ;
- **le feu de la physique** : une zone chaude, sèche et pleine d'herbes brûle 15 % des mois ; sans combustible, au froid, sous la neige ou mouillée, jamais ;
- **les ablations refont le lot G** (ci-dessus).

**Le banc du climat**, refait sur la carte du lot H (trois graines, 30 ans, la physique seule) : la température tient dans 8 bandes de 5° sur 11, comme au lot G ; la pluie dans 4, contre 6. Le nord reste trop sec (de 109 à 340 mm de 47,5 à 67,5°, contre 350 à 550 sur Terre), et les bandes de 37,5 et 42,5° sont de 4 à 5 °C trop chaudes. Les montagnes trop chaudes (§ 2) y sont peut-être pour quelque chose : la chaîne qui traverse est à ces latitudes.

## 2. Les critères

`node orvane-v2/loth.js --series resultats/lot-h/graine-1.json,… --etats <états du cycle 2 000> --etats1000 <états du cycle 1 000> --ablations resultats/lot-h/ablations --etats-ablations <dossier> --notes resultats/lot-h/juge.md` (le détail : `resultats/lot-h/juge.md`). Les états entiers (de 12 à 18 Mo) ne sont pas dans le dépôt.

| | test | nature | ce qu'il a donné (le détail : `resultats/lot-h/juge.md`) |
| --- | --- | --- | --- |
| ✗ | plantes-ports | validation | des arbres à 0,14, 0,17 et 0,15 de place dans les zones froides ou de désert (il fallait moins de 0,05) ; les succulentes (de 62 à 86 % des déserts) et les roseaux (de 88 à 97 % des marais) tiennent |
| ✓ | couvert-pluie | validation | une corrélation de rang de 0,73 entre le couvert et l'indice d'aridité, sur 570 zones |
| ≈ | defense-broutage | validation | une corrélation de 0,12 entre le broutage et la défense, sur 514 zones (il fallait 0,3 ; 0,1 pour presque) |
| ✗ | succession-feu | validation | 6 mois après un feu, les arbres à 36-41 % de leur place ; mais 24 mois après, l'herbe n'a pas gagné (de −0,17 à −0,04), et 120 mois après, les arbres ne sont qu'à 13-34 % |
| ✓ | feu-savane | validation | dans les zones au climat de savane, au cycle 1 000 : un couvert de 0,03, 0,24 et 0,05 avec le feu, de 0,84, 0,79 et 0,87 sans (de 70 à 96 % de moins) |
| ✗ | biomasse-flore | garde-fou | la biomasse animale fait × 2,04, × 0,19 et × 1,4 celle du monde sans lignées de plantes (il fallait rester dans un facteur 2) |
| ✓ | plantes-parite | guide | 1 500, 1 500 et 1 498 lignées de plantes ; par habitat, une médiane de 128, 90 et 124 |
| ≈ | habitats-riches-h | validation | 13, 14 et 13 habitats sur au moins trois zones (il en fallait 15 ; 12 pour presque) |
| ✓ | isolement-h | validation | trois régions d'au moins trois zones dans chaque graine, dont deux de plus de 20 |
| ✓ | cout-flore | garde-fou | 1,9, 2,4 et 2,6 s par cycle ; de 740 à 903 Mo au plus haut |
| ✓ | fondateurs-h | garde-fou | les trois familles vivent dans les trois graines |

### Ce qui se lit

**Les paysages (≈ pour les habitats).**

| graine | habitats sur 3 zones au moins : au départ · cycle 300 · cycle 1 000 · cycle 2 000 | paysages ouverts (steppe, prairie, maquis, savane, lande) : au départ · cycle 2 000 | forêt, taïga, jungle au cycle 2 000 | le lot G au cycle 2 000 : habitats · ouverts · forêts |
| --- | --- | --- | --- | --- |
| 1 | 13 · 14 · 14 · 13 | 76 · 29 | 35 | 10 · 2 · 55 |
| 2 | 13 · 13 · 14 · 14 | 65 · 24 | 29 | 12 · 6 · 76 |
| 3 | 11 · 13 · 12 · 13 | 56 · 29 | 21 | 11 · 6 · 97 |

- **Le feu et les plantes tiennent des paysages ouverts.** Il en reste de 24 à 29 au cycle 2 000, dix fois plus qu'au lot G ; les forêts sont deux à quatre fois moins étendues.
- **Ils se ferment encore**, lentement : de 40 à 43 zones ouvertes au cycle 300, de 31 à 39 au cycle 1 000, de 24 à 29 au cycle 2 000.
- **Il manque un ou deux habitats.**
  - Les falaises tiennent de 30 à 38 zones (16 à 20 %) : leur règle n'a pas changé.
  - Le maquis, la steppe et la prairie restent rares (de 0 à 8 zones).

**Les ports (✗).**

| graine | arbres (place moyenne) : sommets · toundra · désert · glacier | zones de sommets ou de toundra où les arbres passent 0,05 | déserts qui ont une succulente | marais et mangroves qui ont un roseau |
| --- | --- | --- | --- | --- |
| 1 | 0,32 · 0,11 · 0,001 · — | 9 sur 27 | 86 % | 88 % |
| 2 | 0,59 · 0,12 · 0,001 · — | 10 sur 22 | 62 % | 97 % |
| 3 | 0,42 · 0,11 · 0 · 0 | 13 sur 37 | 67 % | 88 % |

- **Les sommets sont trop chauds.** Au-dessus de 2 000 m, une zone est en médiane de 9,8 à 10,2 °C plus chaude que ses voisines basses de même latitude, moins 6,5 °C par kilomètre. On n'y perd que 1,6 à 1,7 °C par kilomètre. Des sommets de 3 000 à 3 700 m ont de 9 à 16 °C de moyenne : une forêt y pousse, et elle a raison, avec ce climat.
  - **La cause** (`physique/carte.js`, le bilan d'énergie) : le rayonnement lit bien la température potentielle (la température ramenée au niveau de la mer). Mais la diffusion entre voisines, la chaleur que le vent porte et le transport de Budyko lisent la température elle-même. Ils tirent chaque montagne vers la température des plaines d'à côté.
  - **Le correctif** est à faire dans la physique : faire passer ces trois flux sur la température potentielle. Il change le climat de tout le continent : il faut le refaire passer au banc, avec une version nouvelle du protocole (§ 6).
- **La toundra boisée** : de 6 à 8 zones par graine, de 250 à 450 m d'altitude, dont la moyenne de l'année est entre −7 et 0 °C, portent de 0,2 à 0,5 de canopée. C'est une lisière de taïga, que la règle lit « toundra » parce qu'elle a moins de 0,55 de couvert et une année sous 0 °C. Sur Terre, la limite des arbres suit plutôt la chaleur de l'été (l'isotherme de 10 °C en juillet) : la taïga de Sibérie vit sous −10 °C de moyenne. Soit la règle de l'habitat, soit le critère, lit mal cette lisière.
- **Le reste tient.**
  - Le désert n'a pas d'arbres : 0,02 de place au plus.
  - De 62 à 86 % des déserts ont une succulente. Mais leurs plantes les plus grandes sont des herbes : les hautes herbes, les céréales. C'est un désert de graminées, plus qu'un désert de cactus.
  - Les marais et les mangroves ont leurs roseaux (de 88 à 97 %) : le papyrus, le jonc, le riz, le bambou, et le palétuvier pour arbre.

**La succession après le feu (✗).** Le critère suit les 400 premiers feux de chaque série (des cycles 1 à 200), quand la zone avait au moins 0,3 de canopée.

| graine | feux suivis | les arbres, 6 mois après (en part de leur place d'avant) | les herbes, 24 mois après (place gagnée) | les arbres, 120 mois après | feux qui reviennent dans les 10 ans (feux des cycles 24 à 80) |
| --- | --- | --- | --- | --- | --- |
| 1 | 81 | 36 % | −0,17 | 34 % | 21 sur 24 |
| 2 | 80 | 41 % | −0,04 | 23 % | 24 sur 28 |
| 3 | 63 | 40 % | −0,16 | 13 % | 15 sur 26 |

- **Le feu abat bien les arbres** : 6 mois après, ils ont de 36 à 41 % de leur place d'avant. Cette partie du critère tient.
- **Mais ni l'herbe ni l'arbre ne reprennent comme prévu.**
  - **Le feu revient.** Dans la plupart des zones suivies, il brûle de nouveau dans les dix ans. Le feu tient ces zones ouvertes, comme il le doit dans une savane. Mais le critère voulait que l'arbre revienne dans les dix ans, ce que le feu qui revient empêche.
  - **Le feu prend aussi les herbes** (40 %), qui ne sont pas encore revenues à leur place d'avant deux ans plus tard.
  - **Les premiers feux** sont, pour beaucoup, ceux des premiers mois du monde. Toutes les zones partent alors avec une part d'arbres, même là où le climat n'en veut pas. Ce départ fait une bonne part des feux suivis : en écartant les feux des 24 premiers cycles, les arbres reviennent à 37-41 % de leur place, au lieu de 13 à 34 %.
  - **Là où le feu ne revient pas**, l'arbre revient : en médiane, de 50 à 150 % de sa place, mais sur 3 à 11 feux par graine.
- **Le critère était mal posé.** Il fallait suivre des feux pris au hasard dans toute la série, et séparer les zones où le feu revient. L'étalon, une zone seule qui ne brûle qu'une fois, fait la succession attendue. Le monde, lui, a des feux qui reviennent, et les deux se disputent.

**La défense (≈).** Sur les 514 zones où l'on broute, la corrélation du broutage et de la défense est de 0,12. Les bêtes broutent 1,7 % de la pousse (médiane), et la défense moyenne des plantes est de 0,015 à 0,02 sur 1. Le protocole le craignait : là où l'on broute si peu, la défense ne coûte presque rien et ne rapporte presque rien.

**Les plantes (✓, un guide).**
- **Le plafond est atteint.** 1 500 lignées vivantes dans les graines 1 et 2, 1 498 dans la graine 3. Le monde y arrive aux cycles 1 724, 1 491 et 1 912 ; en moyenne, de 1 027 à 1 176 vivent sur les cycles 500 à 2 000. Le nombre des plantes est donc celui du plafond, pas celui de leur écologie.
- **Ce qui domine**, en place (graine 1) :
  - la savane, les hautes herbes, une céréale, la broméliacée ;
  - la forêt, la ronce, le palmier, le pionnier (un arbre de lumière) ;
  - la taïga, le pionnier, le jonc, les baies (le conifère n'y est que quatrième dans la graine 3) ;
  - le marais, le papyrus, le palétuvier, le jonc, le riz ;
  - la toundra, des légumineuses, une céréale, le pionnier.
- **Les ports** (graine 1) : 619 lignées d'herbes, 280 d'arbres, 173 de buissons, 150 de roseaux, 128 de champignons, 84 de succulentes, 66 de lichens.

**L'isolement (✓).** Dans chaque graine, trois régions d'au moins trois zones, dont deux de plus de 20 : la chaîne qui traverse coupe le continent en deux, et l'île garantie a ses quatre zones.

**Les fondateurs (✓).**
- **Graine 1** : Luqui (le brouteur), Rovelna (le chasseur), Testes (le rampeur, né de Sofamo au cycle 100).
- **Graine 2** : Quiel et Fakaom (les brouteurs), Luso (le chasseur), Omna et Omel (les rampeurs).
- **Graine 3** : Kaarel (le brouteur), Rothi et Tesso (les chasseurs), six rampeurs (Zuvel, Lurozu, Gadra, Rothilu, Criberqui, Fabercri).

**Le coût (✓).** 1,9, 2,4 et 2,6 s par cycle, les trois séries ensemble sur quatre cœurs ; de 740 à 903 Mo au plus haut. Le lot G coûtait de 1,6 à 2,4 s : les plantes coûtent peu, comme prévu.

## 3. Les ablations

Chaque ablation joue 1 000 cycles, sur un cœur, avec un point de reprise tous les 50 cycles. La référence, ce sont les séries, sur les mêmes cycles (`loth.js --ablations` ; le détail : `resultats/lot-h/juge.md`). Les conditions :
- **la production** : la végétation écrite d'avance pour chaque habitat, et un couvert qui suit le climat, comme au lot G (sans lignées de plantes, sans feu) ;
- **sans feu** : les lignées de plantes, sans le feu ;
- **des plantes fixes** : les lignées fondatrices, qui n'évoluent pas ;
- **les chaînes courtes** : les chaînes du lot G, qui ne traversent pas le continent.

| condition | graine | lignées animales (moyenne des cycles 500 à 1 000) | spéciations · extinctions | habitats au cycle 1 000 (sur 3 zones au moins) | forêt · taïga · paysages ouverts | biomasse animale (moyenne) | plantes vivantes · feux |
| --- | --- | --- | --- | --- | --- | --- | --- |
| les plantes (la référence) | 1 | 3.0 | 7 · 7 | 16 (14) | 12 · 15 · 39 | 1.85 Mt | 935 · 1663 |
| les plantes (la référence) | 2 | 4.0 | 2 · 1 | 16 (14) | 20 · 7 · 31 | 0.47 Mt | 1018 · 2001 |
| les plantes (la référence) | 3 | 5.0 | 9 · 7 | 15 (12) | 8 · 9 · 34 | 1.69 Mt | 881 · 1994 |
| chaines-courtes | 1 | 4.0 | 2 · 1 | 18 (13) | 14 · 5 · 36 | 1.96 Mt | 842 · 1863 |
| chaines-courtes | 2 | 4.3 | 6 · 4 | 17 (12) | 15 · 11 · 34 | 1.88 Mt | 969 · 1753 |
| chaines-courtes | 3 | 9.1 | 12 · 6 | 17 (14) | 24 · 7 · 52 | 1.71 Mt | 1028 · 2163 |
| plantes-fixes | 1 | 4.1 | 8 · 8 | 16 (14) | 13 · 13 · 37 | 2.02 Mt | 35 · 1589 |
| plantes-fixes | 2 | 3.9 | 5 · 3 | 16 (13) | 20 · 5 · 31 | 2.15 Mt | 35 · 1893 |
| plantes-fixes | 3 | 7.1 | 10 · 5 | 15 (12) | 8 · 9 · 33 | 1.42 Mt | 35 · 1951 |
| production | 1 | 5.9 | 10 · 8 | 13 (9) | 56 · 37 · 2 | 0.91 Mt | — · — |
| production | 2 | 2.4 | 2 · 3 | 13 (12) | 51 · 16 · 7 | 2.46 Mt | — · — |
| production | 3 | 6.9 | 7 · 4 | 15 (10) | 39 · 25 · 5 | 1.21 Mt | — · — |
| sans-feu | 1 | 2.9 | 5 · 6 | 14 (9) | 55 · 22 · 3 | 1.59 Mt | 1322 · 0 |
| sans-feu | 2 | 3.5 | 5 · 3 | 13 (11) | 53 · 6 · 4 | 1.88 Mt | 1430 · 0 |
| sans-feu | 3 | 6.8 | 9 · 9 | 13 (9) | 42 · 19 · 3 | 1.36 Mt | 1343 · 0 |

- **Le feu tient les paysages ouverts.** Sans lui, de 42 à 55 zones de forêt et de 3 à 4 zones ouvertes au cycle 1 000 ; avec lui, de 8 à 20 zones de forêt et de 31 à 39 zones ouvertes. Sans lignées de plantes (la production), c'est le paysage du lot G : de 39 à 56 forêts, de 2 à 7 zones ouvertes.
- **L'évolution des plantes n'y est pour rien.** Des plantes fixes (35 lignées, les fondatrices) tiennent les mêmes paysages : de 31 à 37 zones ouvertes, de 12 à 14 habitats sur trois zones au moins.
- **La chaîne qui traverse coupe le continent.** Avec les chaînes courtes, il reste d'un seul tenant : une grande région de 160 à 184 zones. Avec la chaîne qui traverse, deux grandes régions, de 90 à 109 et de 46 à 69 zones.
- **Rien ne change beaucoup la diversité des bêtes.** De 2,4 à 7,1 lignées en moyenne, dans presque toutes les conditions, comme dans les séries (de 3 à 5). Une exception : la graine 3 avec les chaînes courtes, 9,1 lignées et 12 spéciations, sur un continent d'un seul tenant. Une graine ne fait pas une règle.
- **La biomasse animale bouge beaucoup d'un monde à l'autre**, de 0,47 à 2,46 Mt, sans ordre net entre les conditions : elle tient surtout à quelques populations immenses de petits rampeurs. D'où le garde-fou qui échoue (§ 2).

## 4. La table de parité

`node orvane-v2/parite.js --v1-git ../orvane --v2 resultats/lot-h/graine-1.json,resultats/lot-h/graine-2.json,resultats/lot-h/graine-3.json --sortie resultats/parite.md`

| mesure | v1, cycle 67 | V2, graine-1, cycle 2000 | V2, graine-2, cycle 2000 | V2, graine-3, cycle 2000 |
| --- | --- | --- | --- | --- |
| lignées animales vivantes | 300 (et 7 machines) | 3 | 5 | 9 |
| lignées animales par lieu : médiane (de … à …) | 23 (de 0 à 85) par parcelle | 2 (de 0 à 3) par zone | 3 (de 0 à 5) par zone | 6,5 (de 0 à 9) par zone |
| lignées animales par biome ou habitat | 31 (de 1 à 123) | 3 (de 2 à 3) | 5 (de 1 à 5) | 8,5 (de 1 à 9) |
| lieux | 201 parcelles | 190 zones | 190 zones | 190 zones |
| biomes ou habitats (de terre) | 47 (28) | 15 (15) | 16 (16) | 16 (16) |
| ce que Lisière demande : lieux jouables (3 proies le jour, 1 chasseur la nuit) | 23 sur 28 | 0 sur 15 | 0 sur 16 | 11 sur 16 |
| … des proies le jour, par lieu | 10 (de 0 à 41) | 2 (de 1 à 2) | 5 (de 1 à 5) | 7 (de 1 à 7) |
| … des chasseurs la nuit, par lieu | 3 (de 0 à 9) | 1 (de 1 à 1) | 0 (de 0 à 0) | 1 (de 0 à 1) |
| lignées de plantes | 631 | 1 500 | 1 500 | 1 498 |
| plantes par lieu : médiane (de … à …) | 15,5 (de 8 à 27) par biome | 19 (de 1 à 48) par zone | 20 (de 2 à 44) par zone | 16 (de 0 à 52) par zone |
| plantes par habitat : médiane (de … à …) | 15,5 (de 8 à 27) | 128 (de 23 à 329) | 90 (de 22 à 474) | 123,5 (de 0 à 439) |
| ports des plantes | herbe 151, algue 118, buisson 108, arbre 105, roseau 100, succulente 29, lichen 11, champignon 9 | herbe 619, arbre 280, buisson 173, roseau 150, champignon 128, succulente 84, lichen 66 | herbe 576, arbre 266, roseau 231, buisson 203, champignon 151, lichen 56, succulente 17 | herbe 649, arbre 299, roseau 208, buisson 162, champignon 104, lichen 38, succulente 38 |
| diversité (Shannon, sur la biomasse) | 4,49 | 0,22 | 1,04 | 1,4 |
| stabilité : lignées dans un facteur 2 sur 19 cycles | 80 % (243 lignées, cycles 45 à 64) | 100 % (3 lignées, cycles 1981 à 2000) | 60 % (5 lignées, cycles 1981 à 2000) | 100 % (9 lignées, cycles 1981 à 2000) |
| populations qui portent une mémoire des joueurs | 162 | 0 | 0 | 0 |
| coût d'un cycle | 14,4 s (la référence du 2026-11-24) | 1,9 s (2000 cycles en 3800 s) | 2,4 s (2000 cycles en 4724 s) | 2,6 s (2000 cycles en 5292 s) |
| mémoire du processus | 1 045 Mo | 740 Mo | 771 Mo | 903 Mo |

- **Les plantes passent la v1, en nombre.** 1 500 lignées contre 631 plantes, de 90 à 128 par habitat contre 16 par biome. Ce n'est pas tout à fait la même chose :
  - une lignée de la V2 peut ne différer de sa mère que d'un peu de hauteur ou de niche, quand une plante de la v1 est une forme ;
  - la v1 compte 118 algues, que la V2 n'a pas (le lot M) ;
  - le nombre de la V2 est son plafond.
  Par zone, la V2 porte de 16 à 20 plantes, à peu près ce que la v1 porte par biome.
- **À parité, ou mieux** : les lieux (190 zones), le coût d'un cycle (de 1,9 à 2,6 s contre 14,4), la mémoire (de 740 à 903 Mo contre 1 045).
- **Loin** :
  - les lignées animales : de 3 à 9, contre 300 ;
  - la diversité : de 0,22 à 1,4, contre 4,49 ;
  - les habitats : 15 ou 16, contre 47 biomes, dont 28 de terre ;
  - la mémoire des joueurs (le lot J).
- **Ce que Lisière demande** (trois proies le jour, un chasseur la nuit) : 11 lieux jouables sur 16 dans la graine 3, aucun dans les graines 1 et 2. La graine 1 n'a que deux proies ; la graine 2 n'a pas de chasseur de nuit.

## 5. La flore dans Lisière

Le continent de la graine 1, au cycle 2 000, est copié dans Lisière (`donnees/orvane-v2/continent-1.json`, 651 Ko, contrat 1.2). Il remplace celui du lot G.

- **L'herbier de chaque biome** vient de l'herbier de la V2 (`scripts/orvane_v2.gd`, `herbiers`). Ce sont les plantes des zones qui deviennent ce biome. Leur place, pesée par leur port, fait leur part. Leur stade est celui de leur plus grande zone.
- **Les dessins** : chaque plante a la forme de la v1 dont elle descend, et Lisière sait dessiner presque toutes ces formes. Deux formes de la v1 lui manquaient, les hautes herbes de la savane et la sphaigne des tourbières : le traducteur leur donne la plus proche, la grande herbe et la mousse. La forme d'Orvane reste dans la fiche de la plante.
- **Au départ** (le maquis du centre), 73 plantes : la broméliacée, la grande herbe, la ronce, une légumineuse… 15 biomes ont leurs plantes ; la banquise, qui n'existe pas encore, n'a pas d'arbre.
- **Les essais** : l'essai V2 de Lisière (23 vérifications), son essai entier (447) et son banc passent ; le monde gardé dans le jeu pèse 2,3 Mo (moins de 4).

## 6. Ce que le lot H ne dit pas, et ce qu'il faudrait faire

- **Les montagnes trop chaudes.** C'est la découverte du lot. Elle vient de la physique, pas de la flore, et elle était déjà là au lot G. Le correctif (la diffusion, le vent et le transport de Budyko sur la température potentielle) est à faire au début du lot M, avant ses séries, puisque les eaux touchent aussi la physique. Il faudra :
  - refaire le banc du climat ;
  - rejouer le critère des ports, avec une version nouvelle du protocole.
- **La toundra et la taïga** : lire la limite des arbres sur la chaleur de l'été plutôt que sur la moyenne de l'année, dans la règle de l'habitat ou dans le critère. À décider avec le correctif des montagnes.
- **La succession** : la rejouer avec des feux pris dans toute la série, en séparant les zones où le feu revient. Le monde a deux paysages possibles sous un même climat, la forêt et la savane que le feu tient ouverte : c'est un résultat, que le critère doit lire comme tel.
- **La défense** suivra le broutage s'il y a de vrais brouteurs. Avec 3 à 9 lignées, le broutage reste faible : c'est le lot I.
- **Le plafond de 1 500 plantes** est atteint. Il faut soit le relever, en mesurant le coût, soit rendre les séparations plus rares, pour qu'une lignée de la V2 vaille mieux une forme de la v1.
- **La diversité animale** ne vient pas des plantes : 3 à 9 lignées. Le lot I a maintenant ce qui lui manquait : la place, les barrières qui séparent, des paysages ouverts, des plantes à manger. L'ordre décidé : le lot M (les eaux), puis le lot I.
- **Le nord est trop sec** (la pluie dans 4 bandes sur 11) : la cause n'est toujours pas cherchée. Le correctif des montagnes la changera peut-être.
- **Trois graines**, comme les lots précédents. Les séries ont tourné ensemble sur une machine de quatre cœurs ; les ablations, trois par trois, ensuite.
