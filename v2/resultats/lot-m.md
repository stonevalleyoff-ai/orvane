# Le lot M : les eaux

28 novembre 2026. Le plan A (`REMPLACER-LA-V1.md`) : la V2 remplace la v1 couche par couche, et la v1 sert d'étalon. Le lot M donne au monde ses eaux : la mer et sa banquise, l'eau douce de chaque zone, un corps qui sait l'eau, des bêtes et des plantes qui y vivent. Il commence par corriger ce que le lot H avait trouvé : des montagnes trop chaudes.

Ce rapport contient :
- ce qui a changé, ses interrupteurs et ses étalons (§ 1) ;
- les critères du protocole (version 11, `6958be7e793f`), scellés avant les séries, et ce qu'ont donné trois séries de 2 000 cycles (`resultats/lot-m/graine-*.json`) (§ 2) ;
- les ablations : la physique d'avant M0, la mer d'avant, sans fondateurs d'eau, un corps qui ne sait pas l'eau (`resultats/lot-m/ablations/`) (§ 3) ;
- la table de parité, la v1 contre le continent du lot M, eaux comprises (`resultats/parite.md`) (§ 4) ;
- les eaux dans Lisière (§ 5) ;
- ce que le lot M ne dit pas, et ce qu'il faudrait faire (§ 6).

**En bref.**

- **Neuf critères tiennent (✓), trois presque (≈), aucun n'échoue.**
- **Les montagnes sont froides (✓).** On perd de 5,8 à 8,7 °C par kilomètre de montée, contre 1,6 à 1,7 au lot H. Il n'y a presque plus d'arbres dans les zones de glacier, de sommets, de toundra et de désert (de 0 à 0,02 de place, contre 0,14 à 0,17 au lot H).
- **La mer a sa banquise (✓).** De 9 à 11 zones de mer gèlent une part de l'année au nord de 62°, aucune au sud de 50°. Les plaines de 67,5° sont à −10,5, −7,3 et −5,2 °C (la Terre : −8).
- **Le climat des plaines (≈).** Il est juste dans 10, 8 et 10 bandes de latitude sur 11 ; il en fallait 9 dans chaque graine. La graine 2 a un marais tropical à 35 °C, et le nord de chaque graine reste trop sec.
- **Les eaux sont habitées (✓).**
  - Huit habitats d'eau sur neuf ont plus de 1 000 bêtes dans chaque graine ; le neuvième, le delta, n'existe pas.
  - Les trois familles d'eau vivent dans les trois graines : de 0,47 à 1,06 Mt de bêtes dans l'eau, contre 1,24 à 1,87 à terre.
  - La moitié des lignées animales vivent surtout dans l'eau (6 sur 11, 10 sur 20, 6 sur 13).
  - Des lignées d'eau se séparent entre des eaux presque disjointes (✓) : 2, 1 et 1 fois.
- **Les plantes d'eau (✓).** De 443 à 469 lignées : le plancton, le nénuphar et la lentille d'eau dans les eaux douces ; l'herbier marin, le plancton et le varech dans la mer. L'algue des glaces ne prend nulle part.
- **La succession après le feu (✓), le critère du lot H rejoué.** Six mois après un feu, les arbres ont perdu plus de la moitié de leur place. Deux ans après, l'herbe en a plus qu'avant. Dix ans après, les arbres sont revenus à 85 et 95 % de leur place dans deux graines.
- **Les ports (≈).** Les arbres ne montent plus. Les roseaux sont dans plus de 90 % des marais. Les succulentes manquent dans les déserts doux de la graine 2 (36 % d'entre eux), où l'herbe tient.
- **Les habitats de terre (≈).** 14, 14 et 13 sur au moins trois zones, quand il en fallait 15 ; le lot H en avait 13 ou 14. Les glaciers ont gagné et la prairie a presque disparu.
- **Les garde-fous tiennent.** Un cycle coûte de 3,2 à 3,8 s, quand cinq séries tournent ensemble (environ 1,8 s seul). Le processus tient de 779 à 876 Mo. Les trois familles de la terre vivent dans les trois graines.
- **Plus de lignées animales**, grâce aux eaux : 11, 20 et 13 au cycle 2 000, contre 3, 5 et 9 au lot H. Sur les cycles 500 à 2 000, il en vit en moyenne de 5,7 à 8,2 à terre, et autant dans l'eau. La v1 en a 300 : c'est le lot I.
- **Trois défauts nouveaux** (§ 6) :
  - les glaciers grossissent sans fin, de 11 à 22 zones dans la graine 1 ;
  - les eaux douces sont presque toutes des lacs ;
  - les plantes d'eau prennent 30 % du plafond de 1 500 lignées de plantes.
- **Lisière** : le continent du lot M y est copié ; sa banquise devient une parcelle où l'on marche.

- **Les ablations** (§ 3) :
  - avec la physique d'avant M0, les montagnes redeviennent chaudes : on n'y perd que 1,7 à 2,1 °C par kilomètre, et les arbres y remontent ;
  - sans les zones de mer, il n'y a plus d'eau du tout, et l'Arctique est de 3 à 5 °C plus chaud : la banquise le refroidit ;
  - sans fondateurs d'eau, aucune bête de terre ne passe à l'eau en 1 000 cycles, et la terre n'a pas plus de lignées : les eaux ajoutent les leurs ;
  - sans le corps dans l'eau, personne ne se noie ni ne sèche : les bêtes d'eau montent à terre, le brouteur de terre grandit des centaines de cycles plus tard, et le monde pèse de 63 à 75 % de moins.

## 1. Ce qui a changé

| étape | ce qu'elle fait | interrupteur (l'ablation) |
| --- | --- | --- |
| M0, les montagnes | La chaleur qui passe d'une zone à l'autre compare la température potentielle, ramenée au niveau de la mer (θ = T + 6,5 °C par km). C'est vrai de la diffusion, du vent, du transport de Budyko, de l'échange avec la mer, et de la pression qui fait le vent. Une montagne n'est plus réchauffée par la plaine d'à côté. La toundra se lit sur l'été : le mois le plus chaud sous 10 °C, la limite des arbres de la Terre. La neige ne blanchit plus une forêt : la canopée la cache. Les tempêtes brassent la vapeur avec la mer par chaque côte, plus seulement sous le vent. | `chaleur: 'brute'`, `toundra: 'annee'`, `neige: 'partout'`, `brassage_cotes: false` |
| M1, la mer dans la carte | Chaque case de mer devient une zone de mer, qui a une profondeur (le plateau près des côtes, le large plus loin). Sa couche de surface fait 50 m. Sa température suit l'océan de sa latitude (un rappel de 15 W/m² par degré) et échange sa chaleur avec l'air et avec les côtes. **La banquise** : sous −1,8 °C, la mer gèle. La glace renvoie le soleil, isole la mer de l'air (la conduction de Stefan) et coupe la vapeur. Les habitats de mer : la banquise, la mer froide, le récif, le plateau, le large. Une côte prend sa vapeur à sa propre mer. | `mer: 'bord'` |
| M2, les eaux douces | Chaque zone de terre porte une eau douce, que la physique lui donne : un lac (l'eau de surface qui reste), une rivière (le courant), un torrent (une rivière qui descend vite et froide), un delta (une grande rivière à la mer). Ces eaux, et les zones de mer, sont des lieux à part du moteur des populations, avec leur surface et leur production. Une bête passe d'une eau à l'autre par l'aval principal de sa zone (3 % par cycle), et à la mer par l'estuaire (20 %). Deux bassins qui ne se touchent pas sont deux mondes d'eau. | `eaux: false` |
| M3, le corps dans l'eau | Dans l'arène d'eau, une membrane qui bat pousse le corps, d'autant plus qu'elle est large ; une ondulation de l'axe aide. L'eau porte le corps selon sa densité (des poumons à 10 % de son volume) et freine ce qui avance. Un gène de la physiologie, `branchies`, dit la part de sa respiration que l'eau prend : ce qui respire l'eau ne remonte plus, mais sèche à l'air. Ce qui respire l'air tient sous l'eau un temps qui croît avec sa masse (6 s × m^0,25), puis se noie. Le son porte dans l'eau, et un chasseur prend à toute profondeur. | `corps_eau: false` |
| M4, les plantes d'eau | Le port de l'algue. Les fondatrices sont six formes d'eau de la v1 : le varech, l'herbier marin, le plancton, le nénuphar, la lentille d'eau, l'algue des glaces. Chacune a son milieu (l'eau douce, la mer, ou les deux) et sa niche. Elles se partagent la production de chaque eau, évoluent et se séparent comme les plantes de terre. | `plantes_eau: false` |
| M5, les bêtes des eaux | Trois ancêtres de plus, nés du génome comme ceux de la terre : un brouteur d'algues (0,5 kg), un chasseur de pleine eau (3 kg), un fouilleur du fond (0,4 kg, à carapace). Ils respirent l'eau. Leur instinct sait monter et descendre vers ce qui se mange. Une bête ne vit que là où son corps tient : une bête d'eau ne vit pas à terre, une bête de terre se noie au large. Le régime de l'eau : les algues (des feuilles) et le filtrat. | `fondateurs_eau: false` |
| M6, le contrat 1.3 | L'instantané publie les zones de mer (`carte.mers` : habitat, température, glace, profondeur), l'eau douce de chaque zone (`carte.eaux`), les bêtes de chaque lignée dans les eaux (`lignees[].eaux`), les plantes des eaux (`herbier.eaux`) et le port de l'algue. Les schémas sont `contrat/instantane-1.3.schema.json` et `contrat/pressions-1.3.schema.json`. | |

**Les ablations refont les mondes d'avant.** Avec les lois d'avant le lot M (`LOIS_AVANT_M`, dans `etalons.js`), les chaînes courtes et la végétation écrite d'avance, la graine 1 refait au cycle 20 le monde du lot G : la même empreinte que son code (`0b581f5ea75ad47c`).

**Les étalons** (`etalons.js`, « 1 bis » et « 1 quinquies ») : 170 sur 170 tiennent, dont onze nouveaux :
- **les montagnes** : sur la carte du continent, sans bêtes, on perd entre 5 et 9,8 °C par kilomètre de montée ; la règle d'avant n'en perdait pas 3 ;
- **la mer** : chaque case de mer est une zone de mer, avec son habitat ; chaque côte sait quelle mer la borde ; la mer passe 20 °C sous les tropiques et reste sous 8 °C au nord de 62° ;
- **la banquise** : une mer de 70° qui perd sa chaleur l'hiver gèle ; un mètre de glace ne laisse passer qu'un tiers de ce que passe la mer libre ; jamais de glace au sud de 50° ;
- **l'Arctique** : avec la mer et sa banquise, la bande de 67,5° est plus froide qu'avec la mer d'avant, et plus près des −8 °C de la Terre ;
- **le corps dans l'eau**, trois étalons :
  - des membranes qui battent poussent plus fort qu'un corps sans membranes, et l'air des poumons allège le corps ;
  - un poisson nage plus vite avec ses membranes que sans ;
  - au plateau, le poisson mange plus que le brouteur de terre, et il suffoque hors de l'eau ;
- **les lieux des eaux** : une eau douce par zone ; chaque eau d'une côte touche sa mer (l'estuaire) ; d'un bassin à l'autre, il ne passe que 3 % des bêtes ;
- **les bêtes des eaux** : après six mois, le brouteur d'algues et le fouilleur vivent dans l'eau, aucun à terre ; le brouteur de terre vit sur la terre ;
- **les plantes d'eau** : les formes d'eau douce dans les eaux douces, celles de la mer en mer ; aucune plante de terre dans l'eau, aucune algue sur la terre ;
- **les ablations des eaux** : sans les fondateurs des eaux, les trois ancêtres de la terre ; sans les eaux, les seules zones de terre.

**Le banc du climat** (trois graines, 30 ans, la physique seule) : les plaines tiennent dans les 11 bandes de 5°, et l'Arctique est à −8,0 °C. La pluie ne tient que dans 6 bandes : le nord reste trop sec.

## 2. Les critères

`node orvane-v2/lotm.js --series resultats/lot-m/graine-1.json,… --etats <états du cycle 2 000> --ablations resultats/lot-m/ablations --etats-ablations <dossier> --notes resultats/lot-m/juge.md` (le détail : `resultats/lot-m/juge.md`). Les états entiers (de 20 à 26 Mo) ne sont pas dans le dépôt.

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✓ | montagnes-m | validation | 8,7, 8,72 et 5,83 °C perdus par kilomètre de montée (de 7 à 23 zones au-dessus de 2 000 m) ; il fallait de 5 à 9,8 |
| ≈ | climat-plaines-m | validation | les plaines dans 10, 8 et 10 bandes sur 11 (il en fallait 9 dans chaque graine) ; −10,45, −7,34 et −5,17 °C à 67,5° (sous −5 : ✓) |
| ✓ | banquise-m | validation | 9, 11 et 10 zones de mer gelées une part de l'année au nord de 62° (la plus gelée : 0,35 à 0,46 de glace sur l'année) ; aucune au sud de 50° |
| ≈ | habitats-riches-m | validation | 14, 14 et 13 habitats de terre sur au moins trois zones (il en fallait 15 ; 12 pour presque) |
| ✓ | habitats-eau-m | validation | 8 habitats d'eau habités dans chaque graine (il en fallait 4) : le récif, le plateau, le large, la mer froide, la banquise, le lac, la rivière, le torrent |
| ✓ | vie-des-eaux-m | validation | les trois familles d'eau dans les trois graines ; 0,47, 0,50 et 1,06 Mt dans l'eau, contre 1,34, 1,87 et 1,24 à terre ; 6 lignées sur 11, 10 sur 20 et 6 sur 13 vivent surtout dans l'eau |
| ✓ | bassins-m | guide | 2, 1 et 1 séparations entre des eaux presque disjointes (sur 3, 7 et 3 dans les familles d'eau) |
| ≈ | plantes-ports-m | validation | des arbres à 0,01, 0 et 0,02 de place dans les zones froides ou de désert (✓) ; des succulentes dans 100, 36 et 95 % des déserts ; des roseaux dans 93, 94 et 95 % des marais et des mangroves |
| ✓ | succession-feu-m | validation | 400 feux suivis après le cycle 500 dans chaque graine, dont 119, 59 et 47 d'une zone boisée ; en médiane, les arbres à 39-43 % de leur place 6 mois après, l'herbe à +0,04 à +0,12 24 mois après, les arbres à 85, 95 et 69 % 120 mois après |
| ✓ | plantes-eau-m | guide | 443, 458 et 469 lignées de plantes d'eau, d'eau douce et de mer |
| ✓ | cout-m | garde-fou | 3,34, 3,79 et 3,17 s par cycle (cinq séries ensemble sur la machine) ; 779, 876 et 792 Mo au plus haut |
| ✓ | fondateurs-m | garde-fou | les trois familles de la terre vivent dans les trois graines |

### Ce qui se lit

**Les montagnes (✓).** C'était le défaut du lot H : la chaleur passait d'une zone à sa voisine sur leur température, si bien que la plaine réchauffait la montagne. Comparée sur la température potentielle, elle ne la réchauffe plus. On perd maintenant de 5,8 à 8,7 °C par kilomètre de montée, entre l'air humide qui monte (5 °C) et l'air sec (9,8 °C). Les arbres ont quitté les sommets et la toundra : de 0 à 0,02 de place dans les zones froides ou de désert, contre 0,14 à 0,17 au lot H.

**Le climat des plaines (≈).**

| graine | bandes justes (à 4 °C près) | trop chaudes | trop froides | la pluie juste | le nord (de 52,5 à 67,5°) |
| --- | --- | --- | --- | --- | --- |
| 1 | 10 sur 11 | 42,5° (13,9 °C contre 9,5) | — | 4 bandes sur 11 | de 40 à 281 mm par an, contre 350 à 550 |
| 2 | 8 sur 11 | 22,5° (28,0 contre 24) et 37,5° (17,8 contre 13,5) | 62,5° (−8,7 contre −4,5) | 3 | de 46 à 270 mm |
| 3 | 10 sur 11 | — | — (47,5° n'a pas de plaine) | 4 | de 78 à 291 mm |

- **Le banc du climat faisait mieux** : les 11 bandes, et la pluie dans 6. Il tourne 30 ans ; les séries en tournent 167, et deux choses y dérivent :
  - **les glaciers grossissent** (§ 6) ;
  - **un marais tropical s'échauffe** : dans la graine 2, un marais de 20° de latitude est à 35,1 °C sur l'année, sous 2 000 mm de pluie. La chaleur que la vapeur rend en se condensant reste là où il pleut. Elle fait la bande de 22,5° trop chaude.
- **Le nord est trop sec**, dans les trois graines : de 40 à 290 mm par an au nord de 50°, quand les terres de la Terre en reçoivent de 350 à 550. L'air froid porte peu de vapeur, et la banquise coupe celle de la mer.

**Les habitats de terre (≈).**

| graine | habitats sur 3 zones au moins | glacier | désert froid | toundra | taïga | forêt | prairie | paysages ouverts (steppe, prairie, maquis, savane, lande) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 14 | 22 | 13 | 13 | 4 | 43 | 1 | 26 |
| 2 | 14 | 34 | 6 | 13 | 0 | 24 | 0 | 17 |
| 3 | 13 | 20 | 19 | 16 | 9 | 13 | 1 | 29 |

- Le lot H en avait 13 ou 14 ; le compte n'a pas bougé, mais les habitats ont changé.
- **Les glaciers** couvrent de 20 à 34 zones (de 10 à 18 % des terres), et ils grossissent pendant toute la série (§ 6).
- **Le nord sec** fait du désert froid et de la toundra là où la Terre a de la taïga : de 0 à 9 zones de taïga.
- **La prairie a presque disparu** : 1, 0 et 1 zone. La forêt et la savane l'ont prise.
- **Les paysages ouverts tiennent** : de 17 à 29 zones, contre 24 à 29 au lot H. Le feu les tient toujours (le lot H).

**Les eaux (✓).**

| graine | eaux douces : lacs · rivières · torrents | zones de mer : récif · plateau · large · mer froide · banquise | bêtes des familles d'eau (en millions) : brouteur-eau · chasseur-eau · fouilleur | dont dans l'eau douce |
| --- | --- | --- | --- | --- |
| 1 | 177 · 8 · 5 | 18 · 25 · 5 · 20 · 6 | 937 · 0,16 · 1 657 | 26 |
| 2 | 160 · 23 · 7 | 14 · 24 · 3 · 24 · 9 | 251 · 34 · 2 163 | 0,1 |
| 3 | 171 · 15 · 4 | 23 · 16 · 11 · 19 · 5 | 1 895 · 0,24 · 827 | 52 |

- **La mer porte presque tout** : le récif et le plateau, peu profonds et éclairés, ont de 2,4 à 2,5 milliards de bêtes, surtout de petits fouilleurs (de 50 à 450 g).
- **Le chasseur d'eau vit à peine**, sauf dans la graine 2 (six lignées, 34 millions de bêtes). Dans les deux autres, il compte de 160 000 à 240 000 bêtes, contre des centaines de millions pour le brouteur d'algues.
- **L'eau douce porte peu** : 26, 0,1 et 52 millions de bêtes, contre des milliards en mer. Par kilomètre carré, un lac produit presque autant qu'un plateau de mer, mais il est petit : de 0,2 à 20 % de sa zone, quand une zone de mer est une case entière.
- **Les bêtes de terre restent à terre** : seul le brouteur de terre a des bêtes dans l'eau, de 6 600 à 25 000 sur 180 à 195 millions. Aucune bête d'eau n'a d'effectif à terre.
- **Les bassins séparent (✓)** : des lignées d'eau se séparent entre des eaux presque disjointes, 2, 1 et 1 fois. Les autres séparations des familles d'eau (1, 6 et 2) se font dans les mêmes eaux.

**Les plantes d'eau (✓).**

| graine | lignées de plantes : la terre · les eaux | les eaux : plancton · nénuphar · lentille · herbier marin · varech | plantes par lieu d'eau (moyenne) |
| --- | --- | --- | --- |
| 1 | 1 055 · 443 | 200 · 123 · 50 · 57 · 13 | 6,6 |
| 2 | 1 042 · 458 | 201 · 105 · 78 · 60 · 14 | 6,2 |
| 3 | 1 031 · 469 | 207 · 125 · 63 · 49 · 25 | 6,8 |

- **Le plafond de 1 500 lignées** est atteint, comme au lot H. Les plantes d'eau en prennent près d'un tiers : la terre n'a plus que 1 031 à 1 055 lignées, contre 1 500 au lot H.
- **L'algue des glaces ne prend nulle part.** La banquise a ses bêtes, de 144 000 à 802 000, mais pas sa plante.

**Les ports (≈).** Les arbres ne montent plus (✓). Les roseaux sont là où il faut (✓). Les succulentes manquent dans les déserts de la graine 2 : ce sont des déserts doux (de 18 à 22 °C sur l'année, de 90 à 235 mm de pluie), où les herbes tiennent de 0,15 à 1,2 de place, et les succulentes presque rien.

**La succession après le feu (✓).** Le critère du lot H, mal posé, suivait les feux de la genèse. Il suit maintenant ceux d'après le cycle 500, et met à part les zones que le feu reprend dans les dix ans (de 18 à 52 par graine : des savanes que le feu tient ouvertes). Sur les autres, la succession est celle de l'étalon : l'arbre recule de plus de moitié, l'herbe gagne, puis l'arbre revient (85 et 95 % de sa place en dix ans, 69 % dans la graine 3).

## 3. Les ablations

Douze mondes de 1 000 cycles : quatre conditions, trois graines (`resultats/lot-m/ablations/`). Les nombres viennent de `lotm.js --ablations … --etats-ablations …` (le détail : `resultats/lot-m/juge.md`).

Les séries ne gardent leur état entier qu'au cycle 2 000. Pour la physique, la référence au même cycle est donc l'ablation « sans fondateurs d'eau » : elle a les lois du lot M, seules ses bêtes changent.

**La vie** (moyennes des cycles 500 à 1 000, contre les séries sur les mêmes cycles) :

| condition | graine | lignées (moyenne des cycles 500 à 1 000) | dont des familles d'eau, au cycle 1 000 | spéciations · extinctions | habitats de terre au cycle 1 000 (sur 3 zones au moins) | biomasse (moyenne) | température du monde (moyenne) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| le lot M (la référence) | 1 | 13.2 | 6 | 14 · 8 | 15 | 2.30 Mt | 5.8 °C |
| le lot M (la référence) | 2 | 10.7 | 6 | 8 · 2 | 14 | 1.93 Mt | 7.7 °C |
| le lot M (la référence) | 3 | 10.5 | 6 | 7 · 2 | 13 | 2.43 Mt | 5.6 °C |
| avant-m0 | 1 | 21.7 | 21 | 23 · 3 | 12 | 2.20 Mt | 9.1 °C |
| avant-m0 | 2 | 11.7 | 9 | 8 · 2 | 14 | 2.30 Mt | 10.7 °C |
| avant-m0 | 3 | 16.6 | 10 | 17 · 8 | 12 | 1.81 Mt | 8.8 °C |
| corps-sans-eau | 1 | 15.2 | 10 | 14 · 6 | 15 | 0.85 Mt | 5.8 °C |
| corps-sans-eau | 2 | 14.7 | 9 | 10 · 1 | 14 | 0.60 Mt | 7.7 °C |
| corps-sans-eau | 3 | 20.3 | 6 | 29 · 8 | 13 | 0.60 Mt | 5.6 °C |
| mer-bord | 1 | 5.5 | 0 | 6 · 5 | 14 | 1.95 Mt | 6.7 °C |
| mer-bord | 2 | 3.5 | 0 | 4 · 4 | 15 | 2.20 Mt | 9.1 °C |
| mer-bord | 3 | 21.1 | 0 | 24 · 4 | 12 | 0.35 Mt | 6.2 °C |
| sans-fondateurs-eau | 1 | 3.6 | 0 | 7 · 7 | 15 | 1.52 Mt | 5.8 °C |
| sans-fondateurs-eau | 2 | 4.8 | 0 | 3 · 0 | 13 | 1.06 Mt | 7.7 °C |
| sans-fondateurs-eau | 3 | 6.6 | 0 | 5 · 1 | 13 | 1.40 Mt | 5.5 °C |

**La physique et les eaux** (au cycle 1 000 ; les séries, au cycle 2 000) :

| condition | graine | perdu par km de montée | les plaines de 67,5° | zones de mer gelées au nord de 62° | arbres dans les zones froides ou de désert | lignées des familles d'eau · leurs bêtes · noyées ou sèches |
| --- | --- | --- | --- | --- | --- | --- |
| le lot M (cycle 2 000) | 1 | 8.7 °C (9 zones) | -10.45 °C | 9 | 0.01 | 6 · 2594 millions · 0.08 |
| le lot M (cycle 2 000) | 2 | 8.72 °C (23 zones) | -7.34 °C | 11 | 0 | 10 · 2447 millions · 0.04 |
| le lot M (cycle 2 000) | 3 | 5.83 °C (7 zones) | -5.17 °C | 10 | 0.02 | 6 · 2722 millions · 0.02 |
| avant-m0 | 1 | 1.84 °C (9 zones) | -6.87 °C | 11 | 0.06 | 21 · 4730 millions · 0.01 |
| avant-m0 | 2 | 1.74 °C (23 zones) | -6.5 °C | 12 | 0.12 | 9 · 1267 millions · 0.05 |
| avant-m0 | 3 | 2.07 °C (7 zones) | -4.55 °C | 11 | 0.09 | 10 · 1669 millions · 0.03 |
| corps-sans-eau | 1 | 7.38 °C (9 zones) | -11.69 °C | 10 | 0.02 | 10 · 3860 millions · 0 |
| corps-sans-eau | 2 | 8.06 °C (23 zones) | -9.42 °C | 12 | 0 | 9 · 2195 millions · 0 |
| corps-sans-eau | 3 | 5.38 °C (7 zones) | -7.1 °C | 11 | 0.02 | 6 · 526 millions · 0 |
| mer-bord | 1 | 7.77 °C (9 zones) | -6.31 °C | — (la mer d'avant) | 0.03 | 0 · 0 millions · 0.03 |
| mer-bord | 2 | 7.92 °C (23 zones) | -5.91 °C | — (la mer d'avant) | 0 | 0 · 0 millions · 0.02 |
| mer-bord | 3 | 4.97 °C (7 zones) | -4.05 °C | — (la mer d'avant) | 0.03 | 0 · 0 millions · 0.01 |
| sans-fondateurs-eau | 1 | 7.42 °C (9 zones) | -11.71 °C | 10 | 0.01 | 0 · 0 millions · 0.01 |
| sans-fondateurs-eau | 2 | 8.06 °C (23 zones) | -9.43 °C | 12 | 0 | 0 · 0 millions · 0.06 |
| sans-fondateurs-eau | 3 | 5.37 °C (7 zones) | -7.1 °C | 11 | 0.02 | 0 · 0 millions · 0.09 |

**La physique d'avant M0 refait des montagnes chaudes.**
- On ne perd plus que 1,7 à 2,1 °C par kilomètre de montée, contre 5,4 à 8,1 avec les lois du lot M au même cycle.
- Il y a de nouveau des arbres dans les zones froides et de désert : de 0,06 à 0,12 de place, contre 0 à 0,02.
- Les plaines de 67,5° sont plus chaudes de 2,5 à 4,8 °C, et le monde de 3 °C en moyenne (de 8,8 à 10,7 °C, contre 5,6 à 7,7).
- La banquise ne change presque pas : de 11 à 12 zones de mer gelées au nord de 62°, contre 10 à 12.
- La vie : il y a plus de lignées d'eau, 21, 9 et 10 au cycle 1 000, contre 6 dans chaque série. Dans la graine 1, le fouilleur fait une radiation de 18 lignées. Il y a autant de lignées de terre (5, 3 et 5, contre 6, 6 et 5).

**Sans zones de mer, le monde n'a plus d'eau.** La mer d'avant (`mer: 'bord'`) n'a pas de zones, et les eaux douces se créent avec elles : il n'y a ni mer ni eau douce, ni fondateurs d'eau. C'est le monde du lot H, avec le climat de M0.
- Sans banquise, les plaines de 67,5° sont plus chaudes de 3,0 à 5,4 °C qu'avec la mer du lot M (sans fondateurs d'eau, au même cycle). C'est ce que dit l'étalon de l'Arctique.
- Il reste les trois familles de la terre : 4, 3 et 23 lignées au cycle 1 000.
- Dans la graine 3, la famille du rampeur fait une radiation de 19 lignées, avec très peu de bêtes : 0,35 Mt au lieu de 2,4 en moyenne. C'est la forme de la radiation de la graine 3 du lot D, mais pas son histoire (`resultats/lot-i0.md`) : ici, les insectes restent, de 4,4 à 5,4 millions de t.

**Sans fondateurs d'eau, personne ne va à l'eau.**
- En 1 000 cycles, aucune lignée de terre n'a de descendante qui vive dans l'eau : aucune n'y a plus de 0,6 % de ses bêtes.
- Les lignées de terre ne gagnent rien : 3, 6 et 7 au cycle 1 000, contre 6, 6 et 5 dans les séries. Les eaux ne prennent pas la place de la terre, elles s'y ajoutent.
- Le monde pèse de 34 à 45 % de moins (de 1,06 à 1,52 Mt, contre 1,93 à 2,43) : à peu près les bêtes des eaux.
- Sa physique est celle du lot M. Au cycle 1 000, ses plaines de 67,5° sont pourtant de 1,3 à 2,1 °C plus froides que celles des séries au cycle 2 000 : le climat change encore entre les deux cycles. D'où la référence au même cycle.

**Sans la physique de l'eau, les bêtes d'eau montent à terre.** Le corps ne nage plus, et personne ne se noie ni ne sèche (0 dans les trois graines, contre 0,01 à 0,09 des épreuves dans les autres mondes).
- Les familles d'eau vivent aussi à terre : de 0,10 à 0,50 Mt de leurs bêtes y sont au cycle 1 000, contre rien dans les autres mondes. Le brouteur d'algues y met de 31 à 67 % de sa biomasse.
- Le brouteur de terre grandit beaucoup plus tard. Dans la graine 1, il a 2 millions de bêtes au cycle 500, contre 145 millions dans la série. Au cycle 1 000, il pèse de 0,07 à 0,11 Mt, contre 1 à 2,4 Mt dans les autres mondes. Les plantes, elles, restent au même niveau : ce qui le retient n'est pas mesuré ici.
- Le monde pèse de 63 à 75 % de moins sur les cycles 500 à 1 000 (de 0,60 à 0,85 Mt).
- Il y a plus de lignées : 15, 15 et 20 en moyenne, contre 11 à 13. Le brouteur d'algues s'y divise davantage (5 et 6 lignées dans les graines 1 et 2), et la graine 3 fait une radiation du rampeur (17 lignées).
- La physique est celle du lot M : ses chiffres sont ceux de « sans fondateurs d'eau », à 0,05 °C près. Ce que font les bêtes ne change presque rien au climat.

C'est donc le corps dans l'eau (M3) qui garde chaque famille dans son milieu. La règle qui écarte une bête d'un lieu lit ses noyades et ses sécheresses dans l'arène : sans lui, il n'y en a pas.

**Ce que les ablations ne disent pas.** Une seule série par graine et par condition, et le bruit d'une série est grand : une radiation tient au hasard (le lot D l'a montré), et trois des douze mondes en font une (le fouilleur dans la graine 1 d'avant M0 ; le rampeur dans la graine 3, sans la mer et sans le corps dans l'eau). Seuls les effets lus dans les trois graines comptent : les montagnes froides, la banquise qui refroidit l'Arctique, les eaux qui ajoutent leurs lignées sans en prendre à la terre, et le corps dans l'eau qui garde chacun dans son milieu.

## 4. La table de parité

`node orvane-v2/parite.js --v1-git ../orvane --v2 resultats/lot-m/graine-1.json,resultats/lot-m/graine-2.json,resultats/lot-m/graine-3.json --sortie resultats/parite.md`

La table compte maintenant les eaux : les biomes aquatiques et marins de la v1 (les amphibies, le marais, la côte, restent à terre), les eaux douces et les zones de mer de la V2.

| mesure | v1, cycle 67 | V2, graine-1, cycle 2000 | V2, graine-2, cycle 2000 | V2, graine-3, cycle 2000 |
| --- | --- | --- | --- | --- |
| lignées animales vivantes | 300 (et 7 machines) | 11 | 20 | 13 |
| lignées animales par lieu : médiane (de … à …) | 23 (de 0 à 85) par parcelle | 2 (de 0 à 4) par zone | 10 (de 0 à 10) par zone | 2 (de 0 à 7) par zone |
| lignées animales par biome ou habitat | 31 (de 1 à 123) | 3 (de 2 à 4) | 10 (de 1 à 10) | 3 (de 1 à 7) |
| lieux | 201 parcelles | 190 zones | 190 zones | 190 zones |
| biomes ou habitats (de terre) | 47 (28) | 17 (17) | 14 (14) | 16 (16) |
| ce que Lisière demande : lieux jouables (3 proies le jour, 1 chasseur la nuit) | 23 sur 28 | 0 sur 17 | 12 sur 14 | 0 sur 16 |
| … des proies le jour, par lieu | 10 (de 0 à 41) | 1 (de 1 à 2) | 3 (de 1 à 3) | 1 (de 1 à 1) |
| … des chasseurs la nuit, par lieu | 3 (de 0 à 9) | 1 (de 1 à 1) | 1 (de 0 à 1) | 1 (de 0 à 1) |
| les eaux : lieux | 11 biomes | 264 lieux (190 eaux douces, 74 zones de mer) | 264 lieux (190 eaux douces, 74 zones de mer) | 264 lieux (190 eaux douces, 74 zones de mer) |
| … lignées animales qui y vivent (dont surtout là) | 94 (76) | 8 (6) | 11 (10) | 7 (6) |
| lignées de plantes | 631 | 1 498 | 1 500 | 1 500 |
| plantes par lieu : médiane (de … à …) | 15,5 (de 8 à 27) par biome | 16 (de 0 à 41) par zone | 11 (de 0 à 41) par zone | 14 (de 0 à 39) par zone |
| plantes par habitat : médiane (de … à …) | 15,5 (de 8 à 27) | 56 (de 9 à 530) | 55,5 (de 10 à 410) | 78 (de 19 à 296) |
| ports des plantes | herbe 151, algue 118, buisson 108, arbre 105, roseau 100, succulente 29, lichen 11, champignon 9 | algue 443, herbe 384, arbre 227, roseau 152, buisson 96, champignon 89, lichen 79, succulente 28 | algue 458, herbe 329, arbre 277, roseau 173, champignon 89, buisson 88, lichen 80, succulente 6 | algue 469, herbe 419, arbre 214, buisson 101, roseau 96, champignon 91, lichen 83, succulente 27 |
| diversité (Shannon, sur la biomasse) | 4,49 | 1,03 | 2,05 | 1,27 |
| stabilité : lignées dans un facteur 2 sur 19 cycles | 80 % (243 lignées, cycles 45 à 64) | 100 % (11 lignées, cycles 1981 à 2000) | 85 % (20 lignées, cycles 1981 à 2000) | 85 % (13 lignées, cycles 1981 à 2000) |
| populations qui portent une mémoire des joueurs | 162 | 0 | 0 | 0 |
| coût d'un cycle | 14,4 s (la référence du 2026-11-24) | 3,3 s (2000 cycles en 6676 s) | 3,8 s (2000 cycles en 7575 s) | 3,2 s (2000 cycles en 6337 s) |
| mémoire du processus | 1 045 Mo | 779 Mo | 876 Mo | 792 Mo |

- **Les eaux à parité, en lieux** : 264 lieux d'eau (190 eaux douces, 74 zones de mer), contre 11 biomes d'eau dans la v1.
- **Les lignées d'eau, loin** : de 7 à 11 lignées animales y vivent, contre 94 dans la v1 ; de 6 à 10 y vivent surtout, contre 76.
- **Les plantes** : 1 500 lignées contre 631 plantes, dont de 443 à 469 plantes d'eau contre 118 algues.
- **Mieux qu'au lot H** :
  - les lignées animales : 11, 20 et 13, contre 3, 5 et 9 ;
  - la diversité : de 1,03 à 2,05, contre 0,22 à 1,4 (la v1 : 4,49).
- **À parité, ou mieux** :
  - le coût d'un cycle, de 3,2 à 3,8 s contre 14,4 (cinq séries tournaient ensemble ; seule, une série coûte environ 1,8 s) ;
  - la mémoire, de 779 à 876 Mo contre 1 045.
- **Loin** :
  - les lignées animales : de 11 à 20, contre 300 ;
  - la mémoire des joueurs (le lot J).
- **Ce que Lisière demande** (trois proies le jour, un chasseur la nuit) : 12 lieux jouables sur 14 dans la graine 2, aucun dans les graines 1 et 3. Les bêtes d'eau n'y comptent pas : Lisière ne joue pas dans l'eau. À terre, la graine 1 n'a qu'une ou deux proies par habitat, la graine 3 une seule.

## 5. Les eaux dans Lisière

Le continent de la graine 1, au cycle 2 000, est copié dans Lisière (`donnees/orvane-v2/continent-1.json`, 788 Ko, contrat 1.3). Il remplace celui du lot H.

- **La banquise** : les 6 zones de mer gelées de la graine 1 deviennent des parcelles de banquise, où l'on marche (`scripts/orvane_v2.gd`). Les autres zones de mer restent la mer qu'on ne traverse pas.
- **Les bêtes d'eau** n'ont pas d'effectif à terre : elles n'entrent pas dans la faune d'un biome de terre. Lisière ne joue pas encore dans l'eau.
- **Au départ** (la prairie du centre), 21 plantes de l'herbier V2, une proie le jour, un chasseur la nuit. 17 biomes ont leurs plantes, et la banquise n'a pas d'arbre.
- **Les essais** : l'essai V2 de Lisière (23 vérifications), son essai entier (447) et son banc passent ; le monde gardé dans le jeu pèse 2,3 Mo (moins de 4).

## 6. Ce que le lot M ne dit pas, et ce qu'il faudrait faire

- **Les glaciers grossissent sans fin.** La neige qui ne fond pas l'été reste. Rien ne l'emporte : la glace ne coule pas vers l'aval, et elle ne vêle pas dans la mer. Les zones de glacier passent de 11 à 22 dans la graine 1, de 15 à 33 dans la 2, de 10 à 20 dans la 3. Le climat n'est donc pas à l'équilibre au cycle 2 000. Il faudrait une glace qui coule : au-delà d'une épaisseur, elle passe à sa voisine la plus basse, et elle fond ou vêle là où elle arrive.
- **Le nord trop sec**, depuis le lot G. Il fait du désert froid là où la Terre a de la taïga. Deux pistes : la vapeur que l'air froid porte, et la tempête qui la porte vers le nord ; la vapeur que la banquise laisse passer.
- **La chaleur de la pluie reste où il pleut.** Sur Terre, la condensation chauffe la haute atmosphère, qui l'emporte. Ici, elle chauffe la zone : un marais tropical de la graine 2 est à 35 °C.
- **Les eaux douces sont presque toutes des lacs** : de 160 à 177 zones sur 190. Une eau qui n'a pas de courant est un lac, même là où l'eau de surface est faible. La v1 a dix lieux d'eau douce, dont l'étang, le lac profond, la roselière et le delta. La V2 n'a aucun delta : la règle demande un courant que les rivières côtières n'atteignent jamais. À revoir : un lac là où l'eau de surface reste vraiment, un étang ou une mare ailleurs, un delta pour le plus grand fleuve de chaque côte.
- **Les plantes d'eau prennent le plafond des plantes de terre.** Le plafond de 1 500 lignées vivantes est commun : les plantes d'eau en ont pris un tiers. Un plafond par milieu, ou plus de plafond (comme les bêtes au lot I).
- **L'algue des glaces ne prend nulle part**, et la banquise n'a pas de plante.
- **Le chasseur d'eau vit à peine** dans deux graines sur trois.
- **Une bête de terre peut entrer dans l'eau.** La règle qui l'en écarte demande que plus de la moitié de ses épreuves l'y noient ; une bête qui s'y noie une fois sur deux y entre encore. Au cycle 2 000, c'est le brouteur de terre : de 6 600 à 25 000 bêtes dans l'eau, sur 180 à 195 millions.
- **Ce que M ne fait pas**, comme prévu : les abysses, les sources chaudes, les grottes inondées ; les lignées de la v1, qui viennent au lot I ; Lisière dans l'eau.
- **La suite : le lot I, la diversité.** Les eaux ont doublé les lignées animales, mais de 11 à 20 restent loin des 300 de la v1. Le lot I commence par comprendre l'exclusion (fait : `resultats/lot-i0.md`), avant d'ouvrir les fondateurs (les lignées de la v1, incarnées, la décision prise), l'ordonnanceur de l'arène et le plafond.
