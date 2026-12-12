# Les lots G0 et G : le socle de la route, la carte et les habitats

27 novembre 2026. Le plan A (`REMPLACER-LA-V1.md`) : la V2 remplace la v1 couche par couche, et la v1 sert d'étalon. Le lot G0 pose de quoi mesurer la route (la table de parité, reprendre un monde, le coût d'un cycle). Le lot G donne au monde une vraie carte : un continent d'environ 200 zones, ses mers, ses chaînes, ses îles et ses barrières, une vingtaine d'habitats lus sur le climat et le relief, et l'arène de chacun.

Ce rapport contient :
- le lot G0 : la table de parité, la reprise, le coût d'un cycle, et ce que les séries ont appris de la mémoire (§ 1) ;
- les mécanismes du lot G, leurs interrupteurs et leurs étalons (§ 2) ;
- les critères du protocole (version 9, `06d337292a35`), écrits avant les séries, et ce qu'ont donné trois séries de 2 000 cycles (`resultats/lot-g/graine-*.json`) (§ 3) ;
- les ablations : la petite carte, sans barrières, les cinq habitats d'avant (`resultats/lot-g/ablations/`) (§ 4) ;
- la table de parité, la v1 contre le continent (`resultats/parite.md`) (§ 5) ;
- le continent dans Lisière (§ 6) ;
- ce que les lots G0 et G ne disent pas (§ 7).

**En bref.**

- **Le socle est posé (G0).**
  - La table de parité retrouve les chiffres de la v1.
  - Un monde repris finit au bit près comme celui qui n'a pas été interrompu.
  - Un cycle du continent coûte de 1,6 à 2,4 s.
- **Les séries ont révélé une fuite de mémoire.** Les variantes mortes, gardées entières, faisaient 98 % de l'état et jusqu'à 6 Go de mémoire. Elles sont élaguées, sans rien changer au monde. Un monde de 1 000 à 2 000 cycles tient maintenant de 400 à 630 Mo (la v1 : 1 045), et son état gardé 10 Mo.
- **Le continent existe** :
  - de 190 à 198 zones, de 15 à 70° nord ;
  - la mer autour, des chaînes, au moins une île ;
  - de 13 à 15 habitats de terre, et l'arène de chacun ;
  - le contrat 1.1 ;
  - Lisière, qui s'y joue.
- **Deux critères de validation échouent.**
  - **Les habitats (✗).** 10, 12 et 11 habitats sur trois zones au moins, quand il en fallait 15. Même au départ, il n'y en a que 11 à 13. Puis la forêt gagne, de 26 à 39 % des zones, sur les steppes, les prairies, les maquis et les savanes : rien ne garde un paysage ouvert, ni le feu, ni le broutage.
  - **L'isolement (✗).** Seule la graine 2 a deux régions d'au moins trois zones. Les chaînes, longues de 4 à 10 zones, ne coupent jamais un continent de 10 à 11 zones de large : les bêtes en font le tour.
- **Le climat est à moitié juste (≈).** La température tient dans 8 bandes de 5° sur 11, la pluie dans 6.
  - Le nord est trop sec : au-delà de 50°, il reçoit de la moitié au cinquième de la pluie des terres.
  - L'Arctique est trop doux : 0 °C au lieu de −8, faute de banquise.
  - La bande de 22,5° est trop arrosée.
- **Les deux garde-fous et le guide tiennent.**
  - Les trois familles vivent dans les trois graines.
  - Un cycle coûte moins de 10 s.
  - Des spéciations ont lieu entre zones presque disjointes dans les trois graines. L'ablation sans barrières en fait autant : c'est la distance qui sépare, pas les barrières.
- **La carte ne fait pas la diversité.** Ni le continent, ni ses habitats, ni ses barrières ne font plus de 3 à 5 lignées vivantes, contre 300 dans la v1. Le plan s'y attendait : la diversité est le lot I.

## 1. Le lot G0

### La table de parité (`parite.js`)

Elle lit un monde v1 publié (la branche `publication` du dépôt `orvane` : `mondes/orvane/`, et la référence `etalon/reference/`), puis des séries de la V2. Elle calcule sur les deux les mêmes mesures et écrit `resultats/parite.md`.
- **Le critère tient.** Sur la v1 au cycle 67, elle retrouve les chiffres connus : 300 lignées animales (et 7 machines), 631 plantes, 47 biomes, 201 parcelles.
- **Ce que Lisière demande à un lieu** est compté avec les règles de son banc (`outils/banc.js` : trois proies le jour, un chasseur la nuit) et de son traducteur V2.
- **La mémoire du processus** y est maintenant, à côté du temps d'un cycle : 1 045 Mo pour la v1 (sa référence du 24 novembre). Les séries de la V2 la notent désormais dans leur `meta` (`memoire_max_mo`).

### Reprendre un monde (`reprise.js`)

L'état entier est gardé en JSON étendu (format `orvane-v2/etat-1`) :
- les tableaux typés, les Map et les Set ;
- NaN, ±Infinity, −0 et undefined ;
- un objet atteint par deux chemins, écrit une seule fois.

Ce qui est du code (les scénarios, les espèces du moteur des populations) est refait à la reprise, à l'identique. Le hasard n'a pas d'état : chaque tirage vient de la graine et du cycle.
- **Le critère tient.** Le continent de la graine 1, gardé au cycle 50 (un état de 5 Mo), est repris dans un autre processus. Au cycle 100, c'est le même monde, au bit près, que celui qui n'a pas été interrompu, et il a la même empreinte (`node orvane-v2/reprise.js --essai --graine 1 --cycles 100 --a 50`).
- **Un étalon** : gardé au cycle 6, repris, le monde est au cycle 14 le même, au bit près.
- **La reprise a servi pour de vrai.** La série de la graine 3 a été tuée faute de mémoire vers le cycle 1 750 (ci-dessous). Elle a été reprise de son point de reprise du cycle 1 500 et menée à 2 000. C'est une série reprise : sa durée ne compte que les 500 derniers cycles.

### Le coût d'un cycle (`cout.js`)

Mesuré sur la graine 1, 48 cycles, un seul cœur :

| | zones | habitats habités | lignées · variantes | un cycle | l'arène | les populations | la physique | la compilation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| le continent | 198 | 11 | 3 · 60 | 1,03 s | 0,49 s (90 évaluations, 5,4 ms chacune) | 0,51 s | 0,018 s | 0,018 s |
| la petite carte d'avant | 40 | 9 | 3 · 60 | 0,67 s | 0,51 s (88 évaluations, 5,8 ms) | 0,13 s | 0,004 s | 0,026 s |

Ce qui fait le coût :
- **L'arène** est bornée par son budget (120 évaluations au plus par cycle). Elle coûte à peu près la même chose sur les deux cartes.
- **Les populations** coûtent environ 43 µs par variante et par zone. Elles croissent avec la carte : cinq fois plus de zones, quatre fois plus de temps.
- **La physique** du continent ne coûte presque rien (18 ms).

Dans les séries, un cycle a coûté en moyenne :
- 2,4 s (graine 1) et 1,9 s (graine 2) sur 2 000 cycles, les trois séries tournant ensemble sur une machine de quatre cœurs, chacune sur les quatre ;
- 1,6 s sur les 250 derniers cycles de la graine 3, repris, avec trois ablations à côté.

Ce que cela dit pour la suite :
- **Un cycle par jour** tient très largement dans une tâche de GitHub Actions (six heures au plus).
- **La genèse d'un monde** de 2 000 cycles prend une à deux heures.
- **Le lot I** (une centaine de lignées, dix variantes chacune) coûterait environ 9 s par cycle pour les seules populations, au tarif d'aujourd'hui. Une genèse de 2 000 cycles prendrait alors cinq heures : elle tiendrait de justesse dans une tâche, et sûrement en plusieurs, grâce aux points de reprise.

### La mémoire : ce que les séries ont appris

C'est le résultat inattendu de ces lots. **Le monde gardait chacune de ses variantes mortes, entière** :
- son génome et son cerveau ;
- son corps ;
- ses évaluations dans l'arène ;
- son état dans le moteur des populations.

Plus rien ne les lisait : l'empreinte du monde, la dynamique et le compilateur ne lisent que les vivantes. Ce qui s'en est suivi :
- **Les tailles.** Au cycle 1 500 de la graine 3, l'état gardé pesait 244 Mo, dont 98 % de variantes mortes : 9 765 sur 9 824. Au cycle 2 000, celui de la graine 1 pesait 336 Mo.
- **Les morts.** Un processus montait à 3 Go au cycle 900, et à 6 Go en gardant son état. Sur la machine des séries (16 Go, neuf ablations lancées ensemble), la série de la graine 3 et trois ablations ont été tuées faute de mémoire.

**Le correctif : les mortes élaguées** (`monde.js`, `elaguer` ; l'interrupteur `regles.elaguer: false` garde tout, pour comparer).
- **Ce qui reste.** Une variante morte depuis au moins un cycle ne garde que sa généalogie : qui elle était, sa lignée, son parent, sa naissance, sa mort, et en qui elle s'est fondue. Depuis un cycle, elle n'est plus dans le moteur des populations.
- **Le monde n'en change pas.** C'est vérifié trois fois :
  - **un étalon** : 30 cycles, cycle après cycle, la même empreinte, le même historique, le même journal ;
  - **un monde neuf** (la graine 2, le continent) : sur 150 cycles, le même monde à chaque cycle. L'état passe de 20,2 à 5,4 Mo, le processus de 790 à 272 Mo au plus haut ;
  - **l'état de la graine 3 au cycle 1 500** : 15 cycles, le même monde à chaque cycle. Au cycle 1 515, l'état fait 9,4 Mo au lieu de 245,8.
- **Ce qui a tourné avec.** La fin de la série de la graine 3 (cycles 1 501 à 2 000) et les trois ablations refaites. Les séries des graines 1 et 2, et les six autres ablations, ont tourné avant le correctif : le même monde, avec plus de mémoire.

**Après le correctif** :
- un monde de 1 000 cycles (les trois ablations refaites) tient de 400 à 480 Mo au plus haut ;
- la fin de la graine 3 en tient 629, dans son processus principal, qui garde l'état tous les 50 cycles ;
- la v1 tient 1 045 Mo ;
- l'état gardé de la graine 3 au cycle 2 000 fait 10 Mo.

C'est de quoi garder un état chaque jour (le lot K), plutôt comme artefact ou publication que dans le dépôt à chaque cycle.

## 2. Le lot G : ce qui a changé

| étape | ce qu'elle fait | interrupteur (l'ablation) |
| --- | --- | --- |
| G1, le continent | Une grille de 12 × 22 cases, de 15 à 70° nord, dont 75 % de terre (de 190 à 198 zones selon la graine) ; la mer tout autour. Deux ou trois chaînes de montagnes (de 2 200 à 3 900 m de crête), que des cols entaillent ; un relief de fond. Au moins une île : si toute la terre se tient, un bloc de 2 × 2 zones au bord en est détaché par un détroit. | `carte: 'petite'` (les 8 × 5 zones d'avant, de 35 à 55° nord) |
| G1, le climat des latitudes | La mer a la température de sa latitude (−2 + 30 cos(lat)^1,8 °C). Les vents suivent les latitudes : les alizés, les vents d'ouest jusqu'à 66°, les vents polaires. L'air marin entre par les côtes au vent. La subsidence de Hadley sèche les tropiques, la pluie des fronts arrose les latitudes moyennes, la vapeur se brasse entre voisines. Le transport de Budyko vaut 2,0 (il valait 3,81). Le couvert d'arbres suit l'indice d'aridité (la pluie sur l'évaporation possible) et l'été. | ces lois, à leur valeur d'avant, avec la petite carte |
| G2, les barrières | Le moteur des populations fait passer les bêtes d'une zone à sa voisine selon le terrain. Au-delà d'une crête de 1 200 m, le passage décroît (e^−(crête − 1 200)/700). Un grand fleuve en arrête jusqu'à la moitié. La mer arrête tout : une zone n'a pour voisines que des terres. | `barrieres: false` |
| G3, une vingtaine d'habitats | 19 habitats de terre, lus sur le climat, le relief, la roche, l'eau et le couvert, avec l'hystérésis d'avant : grotte, glacier, marais, mangrove, sommets, montagne, falaise, côte, taïga, jungle, forêt, toundra, désert, désert froid, savane, steppe, maquis, lande, prairie. | `habitats: 'cinq'` (la règle d'avant : plaine, forêt, falaise, marais, grotte) |
| G4, l'arène de chaque habitat | Le profil de chaque habitat nouveau dans l'arène. La neige et la glace entrent dans le sol de l'arène, avec ce qu'elles font à un corps qui court, s'accroche ou creuse. | |
| le contrat 1.1 | L'énumération des habitats (20 avec la plaine), la mer de la carte (`carte.mer`). Les schémas portent leur version dans leur nom ; ceux de la 1.0 sont gardés. | |

**Les ablations refont le monde d'avant.** La petite carte, les cinq habitats et sans barrières, avec les lois d'avant : au cycle 30, la graine 1 a la même empreinte que le code d'avant le lot G (`ea99648455c11b6c`).

**Les étalons** (`etalons.js`, « 1 ter. Le continent ») : 151 sur 151 tiennent. Ceux de la physique d'avant tiennent, sur la petite carte, et les nouveaux disent que :
- la carte a sa mer, ses chaînes, ses îles ;
- les vents tournent avec la latitude ;
- les tropiques sont secs et les latitudes moyennes arrosées ;
- les cas d'habitats écrits à la main se lisent bien ;
- l'aridité retient la forêt ;
- un col se passe et une crête non ;
- la reprise rend le même monde ;
- les mortes élaguées laissent le monde inchangé.

**Le banc du climat** (`climat.js`) fait tourner la physique seule, sans bêtes, 30 ans, avec un couvert qui suit le climat. Il compare chaque bande de 5° aux terres de l'hémisphère nord (un ordre de grandeur des normales 1961-1990 de la CRU). Sur les trois graines, il trouvait 8 bandes sur 11 en température et 6 en pluie. Trois lois ont été calées sur lui, avant les séries : le transport, les fronts, la subsidence.

## 3. Les critères

`node orvane-v2/lotg.js --series resultats/lot-g/graine-1.json,… --etats <les états entiers du cycle 2 000> --ablations resultats/lot-g/ablations --references resultats/lot-g/graine-1.json,… --cycle 1000` (le détail : `resultats/lot-g/juge.md`). Les états entiers ne sont pas dans le dépôt : ceux des graines 1 et 2, gardés avant le correctif, pèsent 336 et 332 Mo.

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✗ | habitats-riches | validation | 10, 12 et 11 habitats sur au moins 3 zones (13, 14 et 15 en tout) ; il en fallait 15 (12 : presque) |
| ≈ | climat-latitudes | réglage | 8 bandes de 5° sur 11 en température, 6 en pluie ; il en fallait 8 et 8 |
| ✗ | isolement | validation | deux régions d'au moins 3 zones dans la seule graine 2 (174 zones et 3) ; une seule dans les graines 1 et 3 (190 et 188 zones, plus des zones isolées) |
| ✓ | fondateurs-vivent | garde-fou | les trois familles vivent dans les trois graines |
| ✓ | cout-continent | garde-fou | 2,4, 1,9 et 1,6 s par cycle (moins de 10) |
| ✓ | derive-separee | guide | des spéciations entre zones presque disjointes dans les trois graines : 1, 3 et 2 (sur 2, 6 et 6) |

### Ce qui se lit

**Les habitats (✗) : la forêt prend la place des paysages ouverts.**

| graine | habitats sur 3 zones au moins : au départ · cycle 300 · cycle 2 000 | la forêt au cycle 2 000 | les paysages ouverts (steppe, prairie, maquis, savane, lande) : au départ · au cycle 2 000 | les falaises |
| --- | --- | --- | --- | --- |
| 1 | 11 · 11 · 10 | 51 zones (26 %) | 71 · 2 | 28 (14 %) |
| 2 | 13 · 12 · 12 | 54 (28 %) | 61 · 6 | 20 (11 %) |
| 3 | 12 · 12 · 11 | 77 (39 %) | 82 · 6 | 33 (17 %) |

- **Le mécanisme.** Le couvert d'arbres tend vers ce que permettent la pluie, l'évaporation et l'été (l'indice d'aridité). Au départ, il est celui de la création. Entre les cycles 100 et 300, il monte. Là où il passe 0,55, la zone devient forêt, ou taïga, ou jungle : la règle lit la forêt avant la steppe, la prairie, le maquis et la savane.
- **Rien ne le fait redescendre.** Le broutage est faible (de 1 à 2 % de la pousse), et il n'y a pas de feu. Sur Terre, ce sont le feu, les grands brouteurs et la saison sèche qui tiennent ouvertes les steppes, les savanes et les prairies.
- **On s'y attendait.** Le banc du climat, sans bêtes, en trouvait de 7 à 11, et le protocole le disait.
- **Même au départ, il n'y en a que 11 à 13.**
  - **Trop de falaises** : de 11 à 17 % des zones. Ce sont les piémonts des chaînes, où la pente brute dépasse 0,6 sur une roche dure.
  - **La jungle et la mangrove sont rares** (de 1 à 2 zones), le continent ne descendant qu'à 15° nord.
  - **Le désert froid, la toundra, la taïga, le glacier** sont bien au nord.

**Le climat (≈).**
- **Le sud est juste**, de 17,5 à 32,5° : le désert des tropiques est là (de 242 à 292 mm par an à 27,5 et 32,5°). Une exception : la bande de 22,5° est trop arrosée (1 044 mm au lieu de 450). Ce sont les alizés, qui viennent de la mer sur un continent étroit. La moyenne des terres, à cette latitude, c'est surtout le Sahara et l'Arabie.
- **Le milieu est de 3 à 4 °C trop chaud**, à 37,5 et 42,5°.
- **Le nord est trop sec** : 262 mm à 52,5° (la Terre : 550), 99 mm à 62,5° (450). La cause n'a pas encore été cherchée.
- **L'Arctique est trop doux** : 0,2 °C à 67,5° au lieu de −8. La mer, libre de glace tout autour, a la température de sa latitude : la banquise n'existe pas encore (le lot M).

**L'isolement (✗) : les chaînes sont trop courtes.**
- **Les chaînes.** Chacune est un segment de 4 à 10 zones, large d'une zone. Le continent a de 10 à 11 zones de large. Aucune chaîne ne va d'une côte à l'autre, et les bêtes en font le tour. Dans la graine 3, 29 passages sur 358 laissent passer moins de 20 % des bêtes : assez pour un mur, jamais pour une frontière.
- **L'île garantie ne l'a pas été.** Elle n'est taillée que si toute la terre se tient. Dans les graines 1 et 3, une zone seule, qui ne touchait la terre que par un coin, suffisait à compter pour une île. Aucun bloc de quatre zones n'a donc été détaché.

**Les fondateurs (✓).**
- **Graine 1** : Sofamo et Omvel (le rampeur), Luqui (le brouteur), Rovelna (le chasseur, « écouteur des forêts »).
- **Graine 2** : Omna et Criro (le rampeur), Quiel (le brouteur), Luso (le chasseur, « chasseur des marais »).
- **Graine 3** : Quilu (le rampeur), Kaarel (le brouteur), Rothi (le chasseur).

**La dérive séparée (✓, un guide).** Des lignées se séparent entre des parts qui vivent dans des zones presque disjointes :
- Testes de Sofamo (graine 1, cycle 380) ;
- Fakaom, Luarka et Criro (graine 2) ;
- Kaso et Tesso de Quilu (graine 3).

Mais l'ablation sans barrières en fait autant (§ 4). Sur un continent de 200 zones, c'est la distance qui sépare, plus que les barrières.

## 4. Les ablations

Chaque ablation joue 1 000 cycles, sur un cœur. Les moyennes sont prises sur les cycles 500 à 1 000, plutôt qu'au seul cycle 1 000 (`lotg.js --ablations` le donne au cycle 1 000 : `resultats/lot-g/juge.md`). La référence, ce sont les séries du continent, sur les mêmes cycles.

Deux précisions :
- **La petite carte** reprend aussi les lois du climat d'avant. Elle garde les habitats riches et les barrières.
- **Les cinq habitats** gardent le continent et son climat.

| condition | graine | lignées (moyenne) | spéciations (entre zones presque disjointes) · extinctions | habitats au cycle 1 000 (sur 3 zones au moins) | biomasse animale (moyenne) | Shannon (moyenne) |
| --- | --- | --- | --- | --- | --- | --- |
| le continent | 1 | 4,2 | 2 (1) · 1 | 14 (10) | 1,73 Mt | 0,13 |
| le continent | 2 | 3,2 | 4 (1) · 2 | 15 (11) | 2,07 Mt | 0,007 |
| le continent | 3 | 4,2 | 6 (2) · 6 | 11 (9) | 2,65 Mt | 0,008 |
| la petite carte | 1 | 3,7 | 4 (0) · 4 | 9 (4) | 0,48 Mt | 0,076 |
| la petite carte | 2 | 4,8 | 9 (2) · 10 | 7 (4) | 0,59 Mt | 0,005 |
| la petite carte | 3 | 3,1 | 2 (0) · 2 | 7 (3) | 0,52 Mt | 0,25 |
| les cinq habitats | 1 | 2,2 | 2 (1) · 3 | 5 (5) | 2,02 Mt | 0,010 |
| les cinq habitats | 2 | 3,0 | 2 (1) · 2 | 5 (5) | 1,97 Mt | 0,004 |
| les cinq habitats | 3 | 5,8 | 7 (2) · 7 | 5 (5) | 2,27 Mt | 0,062 |
| sans barrières | 1 | 3,0 | 0 · 0 | 14 (10) | 0,84 Mt | 0,17 |
| sans barrières | 2 | 4,9 | 6 (3) · 4 | 15 (11) | 1,51 Mt | 0,003 |
| sans barrières | 3 | 3,6 | 5 (2) · 6 | 11 (9) | 2,66 Mt | 0,004 |

- **La petite carte** porte quatre fois moins de bêtes (de 0,5 à 0,6 Mt contre 1,7 à 2,7 Mt), pour cinq fois moins de zones. Elle n'a que 3 ou 4 habitats sur trois zones au moins, et autant de lignées que le continent. Sur la petite carte, les spéciations entre zones disjointes sont plus rares (2 en trois graines, contre 4) : la place compte un peu.
- **Les cinq habitats** ne changent ni la biomasse, ni le nombre de lignées. Ils laissent en moyenne de 2,2 à 5,8 lignées : autant que les habitats riches.
- **Sans barrières**, rien ne change de façon sûre. Dans la graine 1, la biomasse est moitié moindre et il n'y a aucune spéciation ; dans les graines 2 et 3, c'est comme le continent. Les spéciations entre zones disjointes y ont lieu autant qu'avec les barrières (5 contre 4) : les barrières d'aujourd'hui ne séparent rien que la distance ne sépare déjà (§ 3).
- **Nulle part plus de 6 lignées.** Ce n'est ni la place, ni le nombre d'habitats, ni les barrières qui manquent pour la diversité.

## 5. La table de parité

`node orvane-v2/parite.js --v1-git ../orvane --v2 resultats/lot-g/graine-1.json,resultats/lot-g/graine-2.json,resultats/lot-g/graine-3.json --sortie resultats/parite.md`

| mesure | v1, cycle 67 | V2, graine-1, cycle 2000 | V2, graine-2, cycle 2000 | V2, graine-3, cycle 2000 |
| --- | --- | --- | --- | --- |
| lignées animales vivantes | 300 (et 7 machines) | 4 | 4 | 3 |
| lignées animales par lieu : médiane (de … à …) | 23 (de 0 à 85) par parcelle | 4 (de 0 à 4) par zone | 3 (de 1 à 4) par zone | 3 (de 0 à 3) par zone |
| lignées animales par biome ou habitat | 31 (de 1 à 123) | 4 (de 1 à 4) | 3 (de 3 à 4) | 3 (de 1 à 3) |
| lieux | 201 parcelles | 198 zones | 190 zones | 198 zones |
| biomes ou habitats (de terre) | 47 (28) | 13 (13) | 14 (14) | 15 (15) |
| ce que Lisière demande : lieux jouables (3 proies le jour, 1 chasseur la nuit) | 23 sur 28 | 10 sur 13 | 0 sur 14 | 0 sur 15 |
| … des proies le jour, par lieu | 10 (de 0 à 41) | 3 (de 1 à 3) | 1 (de 1 à 1) | 1 (de 1 à 1) |
| … des chasseurs la nuit, par lieu | 3 (de 0 à 9) | 1 (de 0 à 1) | 1 (de 1 à 1) | 1 (de 0 à 1) |
| lignées de plantes | 631 | aucune (une production par zone) | aucune (une production par zone) | aucune (une production par zone) |
| plantes par lieu : médiane (de … à …) | 15,5 (de 8 à 27) | — | — | — |
| ports des plantes | herbe 151, algue 118, buisson 108, arbre 105, roseau 100, succulente 29, lichen 11, champignon 9 | — | — | — |
| diversité (Shannon, sur la biomasse) | 4,49 | 0,72 | 0,11 | 0,15 |
| stabilité : lignées dans un facteur 2 sur 19 cycles | 80 % (243 lignées, cycles 45 à 64) | 100 % (4 lignées, cycles 1981 à 2000) | 75 % (4 lignées, cycles 1981 à 2000) | 100 % (3 lignées, cycles 1981 à 2000) |
| populations qui portent une mémoire des joueurs | 162 | 0 | 0 | 0 |
| coût d'un cycle | 14,4 s (la référence du 2026-11-24) | 2,4 s (2000 cycles en 4849 s) | 1,9 s (2000 cycles en 3834 s) | 1,6 s (250 cycles en 403 s, repris au cycle 1750) |
| mémoire du processus | 1 045 Mo | — (pas mesurée) | — (pas mesurée) | 629 Mo |

- **À parité, ou mieux :**
  - les lieux : de 190 à 198 zones, contre 201 parcelles ;
  - le coût d'un cycle : de 1,6 à 2,4 s, contre 14,4 ;
  - la mémoire : de 400 à 630 Mo après le correctif, contre 1 045 ;
  - la stabilité : de 75 à 100 %, contre 80 %, mais sur 3 ou 4 lignées.
- **Loin :**
  - les lignées animales : 3 ou 4, contre 300 ; par lieu, 3, contre 23 ;
  - les habitats : de 13 à 15, contre 47 biomes, dont 28 de terre. La V2 n'a pas encore d'eaux, de volcans, de banquise ;
  - les plantes : aucune lignée, contre 631 (le lot H) ;
  - la diversité : de 0,11 à 0,72, contre 4,49 ;
  - la mémoire des joueurs : 0, contre 162 populations (le lot J).
- **Ce que Lisière demande** (trois proies le jour, un chasseur la nuit) : 10 lieux jouables sur 13 dans la graine 1, aucun dans les graines 2 et 3, contre 23 sur 28 dans la v1. Avec 3 ou 4 lignées, un habitat a rarement trois proies de jour.

## 6. Le continent dans Lisière

Le continent de la graine 1, au cycle 2 000, est copié dans Lisière (`donnees/orvane-v2/continent-1.json`, 185 Ko, contrat 1.1). L'écran-titre le propose à côté du monde de la graine 1 du lot E.

Le traducteur (`scripts/orvane_v2.gd`) :
- **la carte** : il lit les 19 habitats en 13 biomes de Lisière ; il en tire 336 parcelles, dont 138 de mer (le bord, et les mers du continent) ;
- **le départ** : la partie commence dans la forêt la plus proche du centre, avec trois proies le jour et un chasseur la nuit ;
- **les côtes en diagonale** : deux terres qui ne se touchent que par un coin, la mer des deux côtés, ne se relient plus. Lisière relie ses parcelles aussi en diagonale, la V2 seulement à ses quatre voisines. Sans cela, l'île d'une zone au coin sud-est de la graine 1 se rattachait au continent, et l'essai ne trouvait qu'une terre.

- **Les essais** : l'essai V2 de Lisière (22 vérifications) et son essai entier (446) passent, ainsi que son banc (le monde gardé pèse moins de 4 Mo).

## 7. Ce que les lots G0 et G ne disent pas, et ce qu'il faudrait faire

- **Les paysages ouverts.** Pour 15 habitats, il faut que quelque chose les garde ouverts : le feu (la saison sèche, la foudre ; Lisière a déjà ses incendies), le broutage des grandes bêtes, des sols pauvres. C'est le lot H, la flore. La règle de la falaise est à revoir avec lui : une pente relative au relief d'alentour, plutôt que la pente brute des piémonts.
- **Des barrières qui séparent.** Il faudrait :
  - des chaînes d'une côte à l'autre, qui ne se passent qu'à leurs cols ;
  - une île garantie d'au moins quatre zones (pas une zone seule, que la mer ne sépare que par un coin) ;
  - peut-être une mer intérieure.

  Le critère d'isolement est scellé : on le rejouera sur une carte refaite, avec une version nouvelle du protocole.
- **Le climat du nord** est trop sec, et l'Arctique trop doux. La banquise (le lot M, les eaux) refroidira ses côtes ; la pluie du nord est à chercher.
- **La diversité** : rien dans la carte ne la change (3 à 5 lignées). C'est le lot I. Il a maintenant la place (200 zones, de 13 à 15 habitats) et le budget (un cycle de 2 s, moins de mémoire que la v1).
- **Le critère de Whittaker du plan** (chaque habitat dans son enveloppe de température et de pluie) a été remplacé, au scellement, par le climat des latitudes. Les habitats étant lus sur ce climat, le second dit la même chose, plus simplement, contre une référence de la Terre.
- **Trois graines**, comme les lots précédents.
- **Ce qui a été interrompu.**
  - **La série de la graine 3 a été reprise deux fois** : au cycle 1 500, après avoir été tuée faute de mémoire, et au cycle 1 750, après un redémarrage de la machine. La reprise est prouvée au bit près, et la série vaut celle qui n'aurait pas été interrompue.
  - **Une partie des calculs date d'avant l'élagage des mortes** : les séries des graines 1 et 2, et six des neuf ablations. C'est le même monde, prouvé, avec plus de mémoire.
  - **Le coût d'un cycle dépend de ce qui tournait à côté.**
