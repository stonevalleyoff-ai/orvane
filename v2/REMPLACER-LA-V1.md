# Remplacer la v1 : le plan

Décidé le 27 novembre 2026. **La V2 remplace la v1, couche par couche, et la v1 sert d'étalon** : la V2 doit l'égaler sur chaque axe (la flore, la mémoire, les biomes, les lieux, la diversité, le service en ligne) avant de prendre sa place. Les lots A à F (`PLAN.md`) ont fait le modèle ; ce plan en fait un monde.

La règle des lots ne change pas : chaque mécanisme nouveau a un interrupteur, des étalons dont les critères sont scellés avant de lancer (`protocole.json`), une ablation, trois séries de 2 000 cycles, un rapport dans `resultats/`. Rien n'est réglé pour obtenir un résultat. S'y ajoutent deux choses :
- chaque lot finit par **la table de parité**, mesurée de la même façon sur les deux mondes ;
- chaque lot finit par **une partie de Lisière** sur le monde qu'il a fait. Lisière le traduit déjà (sa branche `ccr-db88c291-cfred8`, `scripts/orvane_v2.gd`) ; son essai et son banc disent si chaque lieu se joue.

## D'où l'on part

Les chiffres v1 viennent du monde publié au cycle 67 : la branche `publication` du dépôt `orvane`, `mondes/orvane/`. La copie de `main` est figée au cycle 44. Les chiffres V2 viennent de la graine 1 du lot E, au cycle 2 000.

| | Orvane v1 | Orvane V2 |
| --- | --- | --- |
| **Une espèce** | une vingtaine de paramètres (la masse, le régime, la vitesse, la niche…), des phénotypes et des allèles ; un dessin décrit, sans corps simulé ni cerveau | un corps construit par un génome de développement, un cerveau qui apprend, éprouvés dans une arène physique |
| **Le temps** | un cycle par jour, en ligne ; 14,4 s et 1 Go par cycle | un cycle est un mois du monde, hors ligne ; 2 000 cycles en 47 à 53 min, 120 épreuves par cycle |
| **La flore** | 631 lignées de plantes, 8 ports, des défenses qui évoluent, les saisons, la succession ; un herbier publié par biome, ses plantes dessinées | pas d'espèces de plantes : la production de chaque zone (le modèle de Miami, limité par le sol), en mets (feuilles, graines, fruits, nectar, détritus, filtrat) ; une défense par zone, qui reste faible ; rien de publié pour les jeux |
| **La mémoire** | six dispositions par population (méfiance, habituation, attrait, traque, néophobie, agressivité) et une attitude, nourries par les lots des jeux (20 types d'actions), qui s'effacent en 6 à 20 cycles ; le moteur ne s'en sert pas, seuls les jeux la rendent | les bêtes apprennent pendant leur vie, et leur lignée transmet une tradition ; mais les joueurs n'y entrent pas : leurs prises (le seul type de pression) ne changent que les effectifs |
| **Les biomes** | 47 (24 types écrits à la main, sur 5 axes, plus ceux des mondes fusionnés), dont des mers et des eaux douces ; ils dérivent un peu | 5 habitats (plaine, forêt, falaise, marais, grotte), lus sur l'état physique de chaque zone : ses cavités, son eau, sa pente et sa roche, son couvert. **La température n'y entre pas** : il n'y a ni toundra, ni désert. 11 zones en ont changé en 2 000 cycles |
| **Les lieux** | 201 parcelles, 4 par biome reliées en anneau, sans taille ni position ; de 5 à 85 lignées animales par parcelle (médiane 23) | 40 zones de 250 km (8 × 5) sur une vraie carte (relief, rivières, climat mois par mois) ; toutes les lignées vivent presque partout ; aucune barrière |
| **La diversité** | 300 lignées animales vivantes (et 7 machines) : 112 de la genèse (900 cycles, 19 ancêtres), 188 de trois fusions de mondes ; 2 spéciations animales en 67 cycles, 1 extinction ; pas de plafond | 4 lignées, toutes nées de l'évolution (3 fondateurs, une spéciation au cycle 1 070) ; 4 à 6 selon la graine ; un plafond de 40 ; au lot D, la graine 3 est montée à 18 lignées, puis 16 se sont éteintes, remplacées par leurs cousines |
| **Le service** | un cycle par jour à 03:05 UTC (GitHub Actions, `cycle.yml`), la branche `publication`, les lots des jeux dans Supabase, le kit Godot ; deux jeux branchés | aucun ; le monde ne sait pas se reprendre (`--etat` ne garde que le représentant principal de chaque lignée) |

Ce que la comparaison dit :
- **Les deux mondes sont l'inverse l'un de l'autre.** La v1 est large, mais peinte à la main ; la V2 est vraie, mais étroite.
- **La diversité ne se règle pas seule.** Plus d'habitats, des barrières, des espèces de plantes : ce sont autant de niches, et des niches, il en faut pour que des lignées cohabitent. L'ordre des lots en vient : la carte, puis la flore, puis la diversité.
- **La v1 ne crée presque pas d'espèces non plus.** Ses 300 lignées viennent de sa genèse et de ses fusions. Égaler la v1, c'est aussi une question de genèse.

## Le principe de la route

1. **La parité se mesure.** Un même outil lit les deux mondes et écrit la table (G0). Le seuil de bascule est fixé d'avance (plus bas).
2. **Les jeux ne cassent pas.** La V2 publiera aussi son monde **au format de la v1** : l'index, les morceaux par biome, l'herbier, les dispositions, chaque lignée avec son `plan.corps` tiré du graphe. C'est la part générale du traducteur de Lisière, remontée dans Orvane. Un jeu branché sur la v1 passe à la V2 sans changer une ligne. Puis il lit le contrat V2 à son rythme, pour ce que la v1 ne sait pas dire.
3. **Les deux mondes tournent ensemble** pendant la transition. Lisière propose déjà les deux à son écran-titre.
4. **Ce que la V2 apporte, la v1 ne l'avait pas** : des corps qui naissent de l'évolution, et une mémoire apprise, non plus tenue. Le plan ne copie pas la v1 : il la prend comme mesure.

## Les lots

| lot | contenu | dépend de | taille |
| --- | --- | --- | --- |
| G0 | **le socle de la route** : la table de parité, reprendre un monde au bit près, le coût d'un cycle | — | petite |
| G | **la carte et les habitats** : environ 200 zones, des mers, des chaînes, des îles, des barrières ; une vingtaine d'habitats lus sur le climat et le relief ; l'arène de chacun | G0 | grande |
| H | **la flore** : des lignées de plantes qui se partagent la production de la zone, évoluent, se séparent, suivent les saisons et les perturbations ; un herbier publié | G | moyenne à grande |
| I | **la diversité** : comprendre l'exclusion, des fondateurs nombreux, un ordonnanceur de l'arène, plus de plafond (fait : `resultats/lot-i.md`) | G, H | grande |
| J | **la mémoire des joueurs** : les actions des jeux deviennent des expériences des bêtes ; les dispositions mesurées sur ce qu'elles ont appris (fait : `resultats/lot-j.md`) | G0 (le contrat), I (le coût) | grande |
| K | **le service en ligne** : plusieurs cycles par jour, les lots des jeux, la publication, la vue au format v1 (le plan détaillé : plus bas) | G0, J | moyenne |
| L | **la bascule** : la V2 devient le monde d'Orvane, la v1 est archivée | tout | petite |
| M | **les eaux** : les lacs, les rivières, les mers, et leurs bêtes (fait : `resultats/lot-m.md`) | G | grande |
| N | **les chasseurs et la mémoire, repris** : des chasseurs qui vivent de chair, et des nuits pour Lisière ; une mémoire des joueurs qui se voit dans ce que font les bêtes, et qui s'oublie | I, J | grande |
| P | **un chasseur tire peu des plantes** : ce qu'un chasseur tire des feuilles tombe vite avec sa part végétale (fait : `resultats/lot-p.md` ; dans le monde en ligne depuis le 12 décembre 2026) | N | petite |

**Où en est la route (11 décembre 2026).** Les lots G0, G, H, M, I, J, N et P sont faits (`resultats/lot-g.md`, `resultats/lot-h.md`, `resultats/lot-m.md`, `resultats/lot-i.md`, `resultats/lot-j.md`, `resultats/lot-n.md`, `resultats/lot-p.md`). Le lot K est fait, d'après son plan détaillé (1er décembre 2026, plus bas) : avec l'accord demandé, la V2 est fusionnée dans `main` le 10 décembre 2026, et le monde `orvane-v2` (`mondes/orvane-v2/`, la graine 3 du lot N au cycle 2 000) tourne chaque jour à côté du monde d'Orvane. Les trente jours en ligne du lot L commencent à son premier jour publié.
- **N, les chasseurs et la mémoire, repris : la mémoire tient, les chasseurs non** (`resultats/lot-n.md`).
  - **N0 a trouvé pourquoi les chasseurs meurent** (`resultats/lot-n0.md`) : tout ce qu'une bête touche dans l'arène, elle l'attrapait (les brouteurs prenaient la chair et les insectes des chasseurs) ; sa diète était celle de tous ses habitats, sa prise celle du lieu ; ce qui manque allait d'abord aux plantes ; les insectes sont surexploités. N1 corrige les deux premiers (`W.LOT_N`) ; N2 donne à la peur le geste de s'enfouir, et la fait s'oublier quand les joueurs ne viennent plus.
  - **La peur se voit, et s'oublie** : au cycle 700, à la fin de la chasse du joueur écrit, la proie passe moins de temps que ses témoins à découvert près de lui, dans les trois séries (écarts de 0,08 à 0,43), et ses jeunes qui ne l'ont jamais vu aussi ; après son départ, la peur du troupeau perd la moitié de sa force en 18 cycles (la v1 : de 6 à 20). Les ablations disent pourquoi : sans le geste de s'enfouir, le troupeau apprend la même peur, mais ne la montre pas ; sans la règle de l'oubli, elle reste entière.
  - **L'attrait ne prend pas, ni la chasse au feu de Lisière** (méfiance 0,001) : une bête de 12 à 17 g, qui voit mal, ne perçoit pas un joueur à plus de 5 m. Le chemin, lui, marche : Lisière lit ce que le monde publie.
  - **Les chasseurs de terre vivent de plantes** : 22, 10 et 12 lignées de chasseurs par le génome au cycle 2 000, mais aucune lignée de terre ne vit de chair, et Lisière n'a aucun habitat jouable. Ils ne reçoivent qu'un cinquième à un quart de la chair qu'ils demandent, et digèrent assez les feuilles pour s'en passer. Sans N1, c'est pareil. **Une correction** : ce document annonçait, pour N1, 17 habitats jouables sur 17 et 8 sur 16 au cycle 1 000. C'étaient des essais où une seule lignée passait à peine le seuil de Lisière (50,5 % de chair) ; les séries ne les retrouvent pas, et les habitats jouables y vont et viennent avec une à trois lignées au bord du seuil.
  - **Le coût échoue, sans empêcher la mise en ligne** : sur un cœur, un cycle coûte de 22 à 25 s (le critère : moins de 10) ; sur les quatre cœurs de la machine des Actions, le service fait un jour de 13 cycles en 3 à 4 minutes (K1).
  - **Ce qu'il faudrait faire** : que ce qu'un chasseur tire des feuilles tombe bien plus vite avec sa part végétale (un chat ne vit pas d'herbe) ; que le joueur qui nourrit s'approche de la bête, à la portée de ses sens.
- **P, un chasseur tire peu des plantes : des nuits, presque, mais pas de chasseurs nombreux** (`resultats/lot-p.md`, et P0 : `resultats/lot-p0.md`). Fusionné dans `main` le 11 décembre 2026 ; avec l'accord demandé, la règle stricte est dans le monde en ligne depuis son jour du 12 décembre (le profil : `monde.lois`, que le service applique une fois, `changerlois.js`).
  - **La règle** (`biologie.js`, `lois.digestion_chasseur`, éteinte par défaut) : sous une part végétale de 0,5, ce qu'une bête tire des plantes est multiplié par ((part − 0,1) / 0,4)², et vaut zéro sous 0,1. Un chasseur pur ne tire plus rien des plantes ; un omnivore de la v1 ne change pas.
  - **Les nuits de Lisière, presque** (≈) : 16 habitats jouables sur 17, 13 sur 14 et 12 sur 16 au cycle 2 000 des séries nées avec la règle (le lot N : aucun). Mais elles tiennent à une ou deux lignées, souvent des chasseurs à nageoires que Lisière ne met pas dans ses lieux : sans eux, 12 sur 17, 6 sur 14 et 8 sur 16. Aucune graine n'a de nuits solides (un chasseur d'au moins 100 bêtes dans 60 % des habitats, trois lignées dans ce rôle).
  - **Les chasseurs vivent de chair, mais ils sont peu** (✗) : moins de lignées de chasseurs par le génome (14, 11 et 6 ; le lot N : 22, 10 et 12), et une ou deux lignées de terre qui vivent de chair (il en fallait 10). La règle ôte les plantes aux chasseurs ; elle ne leur fait pas prendre plus de proies. Les fondatrices de la v1 échouent aussi (159, 149 et 135 ; il en fallait 150).
  - **Ce qui tient** (✓) : la biomasse qui vit de proies (de 3 à 10 fois celle du lot N), le monde, la mémoire (la peur, sa tradition, son oubli, le lieu), le coût (de 23,0 à 26,7 s par cycle sur un cœur, comme au lot N).
  - **Le monde en ligne, deux guides** : la règle stricte, mise au cycle 2 000 du monde en ligne, fait de vrais chasseurs et trois lignées dans le rôle de la nuit, mais au prix d'un choc (Kafir perd 95 % de ses bêtes) ; une règle douce laisse plus de nuits sans les nageurs, mais les chasseurs y restent omnivores, et une seule lignée porte les nuits. La règle stricte a été choisie pour le monde en ligne (le 11 décembre 2026), pendant l'essai du lot L : ses trente jours verront surtout le choc.
  - **Ce qu'il faudrait faire** : des chasseurs qui prennent assez de proies pour être nombreux ; décider si un chasseur des côtes qui nage peut être celui des nuits de Lisière.
- **K, fait** (commencé pendant les séries du lot N ; le détail plus bas). Fusionné dans `main` le 10 décembre 2026, avec l'accord demandé.
  - **K0, le déménagement** : la V2 vit désormais dans le dépôt `orvane`, sous `v2/`, sur la branche du lot ; les grandes séries restent dans `Fourretout` (`resultats/laisses.json`).
  - **La vue au format v1** (`vuev1.js`) passe le schéma de la v1 (le contrat 1.1) et son banc générique des traducteurs (`bancvue.js`). Les lots des jeux, déposés pour la vue, vont jusqu'au tampon de la V2 (`lotsv1.js`), sauf ceux des eaux : le contrat 1.5 ne reçoit de pressions que sur la terre.
  - **Le service** (`service.js`) fait la journée d'un monde V2 dans l'hébergement de la v1 : `cycle.yml` lit `profil.monde.moteur`. Hors ligne, six jours de répétition tiennent (un service tué, Supabase injoignable, un état abîmé, un jour sauté) ; un jour rejoué donne la même empreinte.
  - **K1, le coût, mesuré sur la machine des Actions** (4 cœurs, 15 Go ; `essai-v2.yml`, sur le monde de la graine 3 du lot N repris au cycle 2 000) : un jour de 13 cycles prend de 176 à 222 s en tout, un cycle 8,5 s (la médiane, sur quatre cœurs), la compilation 58 s, et 1,4 Go de mémoire au plus ; chaque jour publie 52 Mo (la v1 : 61). Le seuil (20 minutes et 6 Go) est loin : les trois réductions prévues (la compilation de ce qui a changé, un état plus petit, moins d'épreuves pour les rares) ne sont pas nécessaires, et ne sont pas faites. `c` reste 13 : le coût en permettrait une centaine ; c'est le rythme du monde (un an et un mois par jour) qui le fixe, pas la machine. Un jour rejoué depuis le même état donne la même empreinte.
  - **Les jeux** (`bancjeux.js`), sur ce monde : Stone Valley lit la vue sans erreur et en tire 284 espèces ; Lisière y propose quatre lieux (la forêt, le marais, la falaise, la prairie), chacun jouable, mais avec un seul chasseur la nuit, et la copie qu'il emporte pour jouer hors ligne y pèserait 4,8 Mo (son budget : 4 ; les lieux de la V2 ont des centaines de plantes, ceux de la v1 trois).
  - **K5, la répétition de trente jours, sur la machine des Actions** (`repetition-v2.yml`, `resultats/lot-k/repetition-30-jours.json` ; le workflow réussit en 97 minutes) : du cycle 2 000 au cycle 2 403, 28 jours publiés, de 148 à 323 s chacun (la médiane 197 s ; les jours qui en rattrapent deux, un peu plus de 5 minutes), 1,7 Go au plus. Les pannes : le service tué au jour 5 laisse le dossier tel qu'il était, et le jour 6 rattrape les deux ; sans Supabase (jour 9), le monde tourne, publie, sort en 2, et le curseur des lots ne bouge pas ; l'état abîmé (jour 14) est refusé sans rien écrire, et le jour 15 rattrape depuis la sauvegarde ; le jour sauté (20) est rattrapé le 21. Le jour 2 rejoué donne la même empreinte ; le journal se suit, sans trou ni doublon ; chaque jour, la vue passe le schéma de la v1. Au jour 30, Lisière y propose huit lieux (un chasseur la nuit dans chacun), Stone Valley en tire 285 espèces, sans erreur.
  - **Ce qui manque encore** : le contrat 1.5 ne reçoit de pressions que sur la terre ; sur ce monde, 22 des 79 événements du banc tombent dans les eaux, et sont écartés. Les recevoir changerait le contrat (une 1.6) et ce que le monde applique : c'est une décision, pas un réglage.
- **J, la mémoire des joueurs : trois critères tiennent, cinq échouent** (`resultats/lot-j.md`).
  - **Le chemin entier marche** : les actions des jeux (le contrat 1.5) passent le tampon de la v1 et deviennent un joueur dans l'arène ; les bêtes l'apprennent en une fois, la tradition le transmet, le compilateur le mesure et le publie aux noms de la v1, et Lisière le lit. Dix nuits de chasse au feu de Lisière rendent une lignée un peu plus méfiante (méfiance 0,031 : ✓, de peu).
  - **Mais la mémoire ne se voit presque pas** : les jeunes du troupeau chassé craignent ce qui est grand, et n'échappent pas plus au joueur ; la lignée nourrie ne prend pas plus d'appâts ; la peur ne s'oublie jamais. Les raisons sont mesurées : une bête de 17 g ne distance pas un homme, la peur ne fait pas s'enfouir, la bête nourrie voit trop mal, l'extinction demande que la bête revoie ce qu'elle craint, et le joueur écrit a choisi une proie qui n'apprend pas et des chasseurs qui se sont éteints.
  - **Le monde tient** (de 171 à 265 lignées) et les joueurs n'y changent rien ; **le coût échoue** (de 17,9 à 29,7 s par cycle, dont 1 à 8 % pour cinquante troupeaux).
  - **Ce qu'il faudrait faire** (le lot N) : mesurer la méfiance par la distance de fuite, donner à la peur les gestes des petites proies, que la mémoire s'éteigne au fil des générations, que le joueur écrit choisisse des lignées qui apprennent.
- **I, la diversité : trois critères tiennent, cinq échouent.**
  - **La diversité est là** : de 156 à 238 lignées animales au cycle 2 000 (Shannon de 3,3 à 4,9), contre 11 à 20 au lot M. Une zone en porte de 36 à 110 : plus qu'une parcelle de la v1 (23).
  - **Elles cohabitent, et se séparent là où les barrières séparent.**
  - **Il manque les chasseurs** : de 4 à 13 lignées sur 86 survivent, et Lisière n'a pas ses nuits.
  - **Les fondateurs** (122 à 154 sur 300 ont une descendance), **la stabilité** (de 30 à 53 %, contre 80 % dans la v1) et **le coût** (de 13 à 23 s par cycle, seul) échouent aussi.
  - **Les ablations trouvent un coupable** : l'arène de quarante lignées, une correction d'I4. Avec six, chaque graine garde de 231 à 251 lignées au cycle 1 000 (contre 147 à 218), et plus de carnivores. L'ordonnanceur fait les séparations ; la diète mangée aide.
- **J0 est fait** (`resultats/lot-j0.md`) : le cerveau de la V2 n'apprend un joueur ni en une vie, ni par la tradition. Une vie compte deux expériences ; en quarante, certaines bêtes apprennent (un chasseur reçoit six fois moins de coups), d'autres non, une dans le mauvais sens. La tradition se fixe à 1,25 fois ce qu'une vie apprend de constant : presque rien. Une décision est à prendre (une peur qui s'apprend en une fois, ou plus de rencontres dans une vie). **J4, le tampon, est écrit** (`tampon.js`).
- **I0, comprendre l'exclusion, est fait** (`resultats/lot-i0.md`). Les lignées ne s'excluent pas l'une l'autre : deux défauts du moteur les font s'éteindre.
  - La guilde des insectes peut disparaître pour toujours : au lot D, elle s'éteint dans les trois graines.
  - La limite des chasseurs arrête les naissances de toute variante qui chasse un peu dans l'arène, même si elle vit de plantes dans le monde.
  - Les fondateurs de la v1 tiennent (287 sur 300 après six cycles), sauf les carnivores, trop nombreux pour leurs proies au départ.
  - I1 à I3 sont écrits, éteints par défaut ; I4 corrige ces défauts (le détail, plus bas).
- **M, les eaux, tient ses critères** : neuf ✓, trois ≈, aucun ✗.
  - **Les montagnes sont froides** : on perd de 5,8 à 8,7 °C par kilomètre de montée, contre 1,6 au lot H, et les arbres n'y montent plus.
  - **La mer a sa banquise**, au nord de 62°. Les plaines suivent la Terre dans 8 à 10 bandes de latitude sur 11 (≈).
  - **Les eaux sont habitées** : les trois familles d'eau vivent dans les trois graines, surtout en mer ; de 443 à 469 lignées de plantes d'eau ; des lignées d'eau se séparent entre des eaux presque disjointes.
  - **Ce qui reste** : les glaciers grossissent sans fin (rien ne les fait couler) ; le nord est trop sec ; les eaux douces sont presque toutes des lacs ; les habitats de terre restent à 13 ou 14 sur trois zones (≈).
  - **Les lignées animales ont doublé** avec les eaux : de 11 à 20, contre 3 à 9 au lot H. La v1 en a 300 : c'est le lot I.
- **H, la flore, tient l'essentiel.** 1 500 lignées de plantes, nées des 41 formes de terre de la v1, se partagent les zones. Le feu tient ouverts de 24 à 29 paysages (le lot G : de 2 à 6), et la chaîne qui traverse coupe le continent en deux régions. Mais :
  - **les habitats** restent à 13 ou 14 sur trois zones au moins (≈) ;
  - **des arbres poussent sur les sommets** (✗) : les montagnes étaient de 10 °C trop chaudes, un défaut de la physique, corrigé au début du lot M ;
  - **la succession après le feu** (✗) était mal posée : elle suivait les feux de la genèse, et le feu revient dans la plupart des zones ;
  - **la biomasse animale** sort du facteur 2 contre le monde sans lignées de plantes (✗, un garde-fou).
- **La diversité des bêtes ne bouge pas** : de 3 à 9 lignées, contre 300 dans la v1. C'est le lot I.

**Les lots G0 et G :**
- **G0 tient ses critères :**
  - la table de parité retrouve la v1 ;
  - un monde gardé au cycle 50 finit au cycle 100 au bit près ;
  - un cycle du continent coûte environ 2 s.
- **G0 a aussi révélé une fuite de mémoire.** Les variantes mortes, gardées entières, faisaient 98 % de l'état ; elles sont élaguées. Un monde tient maintenant de 400 à 630 Mo, contre 1 045 pour la v1.
- **Le continent est fait** : de 190 à 198 zones, de 13 à 15 habitats. Ses garde-fous tiennent (les fondateurs, le coût), et des lignées se séparent entre zones disjointes.
- **Deux validations échouent :**
  - **les habitats** : de 10 à 12 sur trois zones au moins, au lieu de 15 ; la forêt gagne les paysages ouverts ;
  - **l'isolement** : les chaînes sont trop courtes pour couper le continent.
- **Le climat est à moitié juste** : le nord est trop sec, l'Arctique trop doux.

Ce que G laisse aux lots suivants : les paysages ouverts (le feu, le broutage) au lot H, des chaînes d'une côte à l'autre et une vraie île à une reprise de G, la banquise au lot M.

### G0 — Le socle de la route

| étape | contenu |
| --- | --- |
| G0.1 | **La table de parité** (`parite.js`). Elle lit un monde v1 publié (`instantane.json`, `flore.json`, les herbiers) et un monde V2 (une série, ou un état), et calcule les mêmes mesures sur les deux : <br>- les lignées animales vivantes, dans le monde et par lieu (min, médiane, max) ; <br>- ce que Lisière demande à chaque lieu : des proies le jour, des chasseurs la nuit ; <br>- les plantes, dans le monde et par lieu, et leurs ports ; <br>- les biomes ou les habitats, et les lieux ; <br>- l'indice de Shannon ; <br>- la stabilité, la mesure de la v1 : la part des lignées qui restent dans un facteur 2 sur 19 cycles ; <br>- les populations qui portent une disposition ; <br>- le coût d'un cycle. <br>Elle écrit `resultats/parite.md`, et chaque lot la refait. |
| G0.2 | **Reprendre un monde.** L'état complet est gardé et relu : <br>- chaque variante, son génome et son cerveau ; <br>- les populations par zone, les plantes, le sol, les maladies, les traditions ; <br>- l'état du hasard. <br>Il en faut pour les longues genèses (des points de reprise) et pour le service (K). |
| G0.3 | **Le coût d'un cycle**, mesuré sur des mondes faits pour cela, selon le nombre de zones, de lignées et d'habitats. Il fixe les budgets de G et de I, et dit si un cycle quotidien tient dans le temps d'une tâche de GitHub Actions. |

Critères : la table retrouve les chiffres connus de la v1 au cycle 67 (300 lignées animales, 631 plantes, 47 biomes, 201 parcelles). Un monde gardé au cycle 50 puis repris finit au cycle 100 avec la même empreinte que celui qui n'a pas été interrompu.

### G — La carte et les habitats

| étape | contenu | interrupteur et ablation |
| --- | --- | --- |
| G1 | **Une carte plus grande.** Environ 200 zones, comme les 201 parcelles de la v1 ; une plage de latitudes assez large pour aller du chaud au froid. Le générateur de relief fait des côtes et des mers, des chaînes de montagnes, des îles. Le climat, l'eau et le sol restent ceux de la physique (`physique/carte.js`). | `carte: 'petite'` (les 40 zones d'avant) |
| G2 | **Des barrières.** Le moteur des populations fait passer les bêtes d'une zone à l'autre selon le terrain : la mer arrête une bête de terre ; une haute chaîne ne se passe qu'à ses cols ; une rivière se passe, à un coût. Des populations séparées dérivent chacune de leur côté. | `barrieres: false` |
| G3 | **Une vingtaine d'habitats.** L'habitat se lit sur la température, la pluie (comme les biomes de Whittaker), le relief, la roche, l'eau et le couvert, avec l'hystérésis d'aujourd'hui. La cible est la liste des types terrestres de la v1 : banquise, toundra, taïga, forêt, steppe, prairie, savane, désert, désert froid, maquis, lande, montagne, sommets, volcan, grotte, marais, côte… Les eaux libres sont des bords jusqu'au lot M. | `habitats: 5` (la règle d'aujourd'hui) |
| G4 | **L'arène de chaque habitat.** L'arène vit déjà les conditions moyennes de chaque habitat (`conditionsHabitat`). Il y faut les sols nouveaux (neige, glace, sable, éboulis) et ce que chacun fait à un corps qui court, s'accroche, creuse ou retombe. | |
| G5 | Les étalons, les critères scellés, trois séries de 2 000 cycles, les ablations, la table de parité, une partie de Lisière : son traducteur passe de 5 habitats à une vingtaine (ses 47 biomes y suffisent). | |

Critères :
- les étalons physiques d'aujourd'hui tiennent ;
- au moins 15 habitats terrestres dans chacune des trois graines, chacun sur au moins 3 zones ;
- la température et la pluie de chaque habitat tombent dans son enveloppe de Whittaker ;
- au moins deux régions que les bêtes de terre ne relient que par un col ou pas du tout ;
- un cycle coûte ce que G0 a prévu ;
- les trois fondateurs vivent encore.

Ce que G ne fera pas : la vie dans l'eau (M), de nouvelles lignées (I).

### H — La flore

| étape | contenu | interrupteur et ablation |
| --- | --- | --- |
| H1 | **Des lignées de plantes.** Chacune a : <br>- un port, comme les 8 de la v1 (herbe, arbuste, arbre, roseau, lichen, succulente, champignon ; l'algue au lot M) ; <br>- une hauteur, une croissance, une niche de climat (le chaud, le froid, l'eau) ; <br>- ses saisons (caduque ou persistante, quand elle fait ses feuilles, ses fleurs, ses fruits, ses graines) ; <br>- ce qu'elle donne en mets. <br>La production de la zone (Miami et le sol) se partage entre elles, pour la place et la lumière : les arbres prennent la canopée, les autres le reste. Les mets d'une zone sont la somme de ce que donnent ses plantes, saison par saison : les bêtes mangent désormais des plantes. | `flore: 'production'` (la production de zone d'aujourd'hui) |
| H2 | **Des plantes qui évoluent.** Leurs traits mutent. Une plante se sépare, gagne une zone voisine, se perd là où elle n'a plus de place (au départ, les taux de la v1). La défense du lot D passe de la zone à la lignée : là où l'on broute, les plantes défendues gagnent. Les plantes n'ont pas d'arène ; elles coûtent peu. | `plantes: 'fixes'` |
| H3 | **La succession.** La sécheresse, la crue, le gel, le broutage (et le feu, si la physique le fait) tuent des plantes. Ce qui pousse vite prend la place libérée, et le couvert suit les arbres. | `succession: false` |
| H4 | **L'herbier.** Le contrat passe en 1.1. Pour chaque habitat et chaque zone, il publie : <br>- les plantes, avec leur port, leur hauteur, leur feuillage, leur stade, leur part, leur défense ; <br>- de quoi les dessiner. <br>Le dessin des plantes de la v1 (son herbier les dessine en SVG) est repris pour la vue au format v1. | |
| H5 | Les étalons, les critères scellés, les séries, les ablations, la table de parité, une partie de Lisière : sa flore vient de la V2, et non plus de la copie de la v1. | |

Critères :
- dans chaque habitat, les ports que son climat permet (pas d'arbre sur la banquise) ;
- le couvert suit la pluie ;
- la défense monte là où l'on broute ;
- après une perturbation, la place se reprend dans l'ordre (l'herbe, puis l'arbuste, puis l'arbre) ;
- la biomasse animale reste dans un facteur 2 de celle du monde sans lignées de plantes (l'ablation) ;
- la table de parité dit combien de plantes vivent par habitat (la v1 : de 8 à 27 par biome, médiane 16).

Ce que H ne fera pas : des plantes qui apprennent ou qui ont une arène ; les algues et les plantes d'eau (M).

#### Le lot H, en détail (décidé le 27 novembre 2026)

Le lot G a montré ce qui manque. La forêt gagne les paysages ouverts, parce que rien ne les tient ouverts : ni le feu, ni les plantes, qui ne sont qu'une production par zone. Les chaînes de montagnes ne coupent pas le continent. Le lot H donne au monde ses plantes, et reprend ce que G a laissé.

| étape | contenu | interrupteur et ablation |
| --- | --- | --- |
| H0 | **La reprise de G : des barrières qui séparent.** Une chaîne au moins va d'une côte à l'autre et ne se passe qu'à ses cols. L'île garantie a au moins quatre zones, et un îlot qui ne touche la terre que par un coin ne compte plus. | `chaines: 'courtes'` (celles du lot G) |
| H1 | **Des lignées de plantes.** Les fondatrices sont les 40 formes de terre de la v1 (le conifère, le palmier, la bruyère, les hautes herbes, le lichen des rennes, le cactus…). Chacune a : <br>- un port ; <br>- une hauteur et une repousse ; <br>- un feuillage, caduc ou persistant ; <br>- une niche : la chaleur, l'eau, la lumière ; <br>- ce qu'elle donne (des feuilles, des graines, des fruits, du nectar) ; <br>- les caractères de la v1 (aime le feu, racines profondes, bulbe, échasses, coriace, pousse vite) ; <br>- les défenses du lot D (toxique, épineux), qui passent de la zone à la lignée. <br>La production de la zone (Miami et le sol) se partage entre ses plantes, pour la lumière. Les arbres prennent la canopée, par hauteur ; dessous, les autres prennent ce qui en passe. Le couvert d'arbres est la canopée des arbres. Les mets de la zone sont ce que ses plantes donnent, saison par saison. | `flore: 'production'` (la production de zone du lot G) |
| H2 | **Des plantes qui évoluent.** Leurs traits mutent, avec les taux de la v1 pour commencer. Une population qui s'écarte assez de sa lignée en fait une nouvelle. Une plante gagne une zone voisine qui lui convient : le vent, les bêtes, pas la mer. Elle se perd là où elle n'a plus de place, et une lignée sans population s'éteint. Là où l'on broute, les défenses gagnent. | `plantes: 'fixes'` |
| H3 | **La succession et le feu.** <br>- **Le feu entre dans la physique** : ce qui brûle (les herbes et les buissons secs), le sol sec, la chaleur, les orages de la saison chaude. Le feu prend des arbres et des buissons. <br>- **La sécheresse, la crue, le gel et le broutage** tuent aussi des pieds, avec les taux de la v1. <br>- **Ce qui pousse vite prend la place libérée** : l'herbe, puis le buisson, puis l'arbre. <br>Le feu doit tenir ouvertes les savanes et les steppes, que le lot G a perdues. | `feu: false` ; `sinistres: false` (l'eau qui noie) |
| H4 | **L'herbier, au contrat 1.2.** Pour chaque zone et chaque habitat, les plantes : leur port, leur hauteur, leur feuillage, leur stade, leur part, leurs défenses, et la forme de la v1 la plus proche, pour les dessiner. | |
| H5 | **La fin du lot.** <br>- les étalons ; <br>- les critères, scellés avant les séries (le protocole 10) ; <br>- trois séries de 2 000 cycles ; <br>- les ablations ; <br>- la table de parité ; <br>- une partie de Lisière : sa flore vient de la V2, dessinée avec les formes de son herbier. | |

Critères (à sceller avant les séries) :
- les critères de H, plus haut ;
- les deux validations que G n'a pas tenues, rejouées : au moins 15 habitats de terre sur au moins trois zones, et au moins deux régions séparées par les barrières ;
- un cycle qui coûte encore moins de 10 s : les plantes n'ont pas d'arène.

### I — La diversité

| étape | contenu | interrupteur et ablation |
| --- | --- | --- |
| I0 | **Comprendre l'exclusion, avant de rien changer** (fait : `resultats/lot-i0.md`). Les extinctions du lot M ; la graine 3 du lot D, rejouée avec son code et des compteurs dans le moteur des populations ; le code d'aujourd'hui, avec les mêmes compteurs, sur les mondes du lot M et sur un monde aux fondateurs de la v1. | |
| I1 | **Les fondateurs de la v1, incarnés** (la décision 1, prise). Les 300 lignées vivantes du monde publié de la v1 deviennent chacune un génome dont le corps a sa masse, ses membres, sa nage et son régime. La V2 partait de 3 ancêtres de terre et 3 d'eau. | `fondateurs: 'genome'` |
| I2 | **L'ordonnanceur de l'arène.** Le budget d'épreuves d'un cycle se partage entre les lignées : selon leur effectif, avec un plancher, et ce qu'il faut à une lignée nouvelle. Les représentants d'une lignée suivent son effectif. L'arène tourne sur autant de cœurs qu'en a la machine (le lot A). | `ordonnanceur: false` (une naissance par lignée et par cycle) |
| I3 | **Plus de plafond** : 40 lignées animales vivantes au plus aujourd'hui (`REGLES.lignees`) ; la v1 n'en a pas. Les plantes ont un plafond par milieu. | `lignees: 40` ; `plafond_plantes: 'commun'` |
| I4 | **Ce qui faisait exclure, corrigé ; ce qui fait cohabiter, mesuré.** I0 a trouvé deux défauts du moteur, et des chasseurs trop nombreux au départ (le détail plus bas). Puis on mesure les niches que G, H et M ont faites, la taille des proies, le jour et la nuit, et les maladies propres à chaque lignée (le lot D). | `insectes: 'population'`, `territoires: 'diete'`, `maladies: false` |
| I5 | Les étalons, les critères scellés (le protocole 12), trois séries de 2 000 cycles, les ablations, la table de parité, et Lisière. | |

#### Le lot I, en détail (décidé le 28 novembre 2026)

La décision prise : **les fondateurs sont les lignées de la v1, incarnées**.

Ce que fait la v1 (son monde publié, `mondes/orvane/` sur la branche `publication`) :
- **300 lignées vivantes** : 108 herbivores, 91 omnivores, 86 carnivores, 14 filtreurs, un détritivore ; de 9 g à 60 kg (la médiane : 0,5 kg) ;
- **leurs corps** : 125 quadrupèdes, 75 hexapodes, 92 serpents (dont les poissons), 5 oiseaux, 3 bipèdes. 181 nagent, 84 fouissent, 23 grimpent, 6 volent ;
- **leurs lieux** : 47 biomes, dont 11 d'eau ; une lignée vit en moyenne dans 6 biomes ;
- **71 lignées sans mère** : les 19 ancêtres de la terre, et ceux des mondes de la mer et des eaux douces, fondus dans le monde.

Ce que dit I0 (`resultats/lot-i0.md`) :
- **L'exclusion n'est pas une lutte entre lignées.** Dans la graine 3 du lot D, seize petits brouteurs s'éteignent sans être chassés : ils vivent ailleurs que les survivantes, ils ont de quoi manger, et ils ne naissent plus.
- **Deux défauts du moteur la font :**
  - **la guilde des insectes peut disparaître pour toujours.** Au lot D, elle s'éteint dans les trois graines. Son refuge se mesure sur sa biomasse des dernières années, qui baisse avec elle, et rien ne la ramène ;
  - **la limite des chasseurs frappe trop large.** Une variante dont la diète de l'arène a plus de 30 % de chair est traitée en chasseur : ses naissances s'arrêtent quand elle demande à ses proies le tiers de ce qu'elles donnent. Sans insectes, une variante qui en chassait dans l'arène ne naît plus, même si elle vit de plantes dans le monde.
- **Au lot M**, dix des 19 extinctions sont des insectivores, et la règle trie encore, dans chaque lignée, contre la chair.
- **Les séparations sont rares** : de 10 à 21 par série au lot M, et de moins en moins. Le nuage des représentants d'une lignée reste d'un seul tenant (ses abondants sont à 0,65 l'un de l'autre en moyenne, sous la compatibilité de 1,2). Le budget ne donne qu'environ 18 naissances éprouvées par cycle, pour tout le monde.
- **Les fondateurs de la v1** (I1 à I3, déjà écrits, éteints par défaut) : 287 des 300 lignées vivent après six cycles. Onze des treize éteintes sont des carnivores, qui meurent de faim : ils partent à 19 % de la biomasse des autres bêtes, quand la v1 en porte 11 % et la Terre environ 1 % (Carbone et Gittleman 2002). Sept des treize vivaient dans les abysses ou les torrents.

| étape | contenu | interrupteur et ablation |
| --- | --- | --- |
| I1 | **Les fondateurs de la v1, incarnés** (écrit : `v1.js`, `donnees/v1-lignees.json`). Un outil copie les 300 lignées vivantes du monde publié de la v1, d'un commit nommé : leur plan, et leurs populations par biome. Chaque plan devient un génome de développement (`corpsSimple`, comme les six ancêtres d'aujourd'hui) : <br>- **la masse** ; <br>- **les segments et les membres** d'après la forme (le serpent, aucun membre ; le poisson, des membres courts) ; <br>- **la membrane** d'après la nage ; <br>- **les branchies** pour qui nage sans marcher ; <br>- **la part végétale** d'après la diète. <br>Chaque fondatrice part des lieux de la V2 qui répondent à ses biomes de la v1 (une table de 47 biomes). Ceux sans pendant, comme les abysses, prennent le lieu du même climat. **Nouveau, d'après I0** : la densité de départ des chasseurs se tire de leurs proies, une part de leur biomasse partagée entre eux (`chasseurs_part`, entre le 1 % de la Terre et les 11 % de la v1, mesurée). La lignée garde son nom et le numéro de la v1 dont elle descend (le contrat 1.4 : `lignees[].v1`), pour que Lisière la dessine comme avant. Ce que la V2 n'a pas ne s'invente pas : ni ailes, ni cornes, ni antennes. | `fondateurs: 'genome'` |
| I2 | **L'ordonnanceur de l'arène** (écrit). Les naissances éprouvées d'un cycle se partagent en crédits : la moitié selon la racine de l'effectif de chaque lignée, la moitié à parts égales ; le double pour une lignée de moins de 50 cycles. Le nombre de représentants suit l'effectif, de 1 à 10. | `ordonnanceur: false` |
| I3 | **Plus de plafond** (écrit). Les bêtes n'en ont plus. Les plantes ont un plafond par milieu (1 500 pour la terre, 500 pour les eaux), pour que les plantes d'eau ne prennent plus la place de celles de la terre (le lot M). | `lignees: 40` ; `plafond_plantes: 'commun'` |
| I4 | **Ce qui faisait exclure, corrigé.** <br>- **Des guildes d'insectes qui ne disparaissent pas** : leur refuge se mesure sur leur biomasse de départ, et une zone vide reprend des insectes de ses voisines. <br>- **Des territoires qui ne pèsent que sur la chair** : une bête ne défend un territoire de chasse que pour la part de chair qu'elle mange vraiment dans le monde, et sa limite de naissance n'en prend que cette part. Le chasseur pur reste borné comme aujourd'hui. <br>**Ce qui fait cohabiter, mesuré** : les niches (les habitats, les plantes, les eaux, les saisons), la taille des proies, le jour et la nuit, et si les maladies avantagent les lignées rares. | `insectes: 'population'` ; `territoires: 'diete'` ; `maladies: false` |
| I5 | Les étalons, les critères scellés (le protocole 12), trois séries de 2 000 cycles, les ablations, la table de parité, et Lisière : le continent du lot I, dont les bêtes descendent de celles de la v1. | |

Les étalons :
- **d'I1** (écrits, 175 sur 175 avec les autres) : les 300 corps sont viables, chacun à sa masse de la v1 à 5 % près ; ils ont leurs membres ; les nageurs ont leurs membranes, et ceux qui ne vivent que dans l'eau, des branchies ; chacun a la part végétale de sa diète ;
- **d'I4** :
  - une guilde d'insectes mangée presque à zéro revient en quelques années ;
  - un omnivore qui vit de plantes se reproduit sans proies ;
  - un chasseur pur, sans proies, ne se reproduit pas.

Critères (à sceller avant les séries) :
- **la diversité** : au cycle 2 000, au moins 100 lignées animales vivantes dans chaque série, et un indice de Shannon d'au moins 3 (la v1 : 300 et 4,49) ;
- **les fondateurs** : au moins la moitié des 300 ont une descendance vivante au cycle 2 000 ;
- **les chasseurs** : au moins 30 lignées de carnivores vivent au cycle 2 000, et leur biomasse fait de 1 à 12 % de celle des autres bêtes (la Terre : environ 1 % ; la v1 : 11 %) ;
- **des séparations là où les barrières séparent** : au moins 5 par série entre des lieux presque disjoints ;
- **la cohabitation** : au moins 20 paires de lignées de même régime qui vivent au moins 500 cycles dans une même zone ;
- **la stabilité de la v1** : au moins 70 % des lignées restent dans un facteur 2 sur 19 cycles (la v1 : 80 %) ;
- **Lisière** : trois proies le jour et un chasseur la nuit dans au moins 80 % des habitats de terre ;
- **les garde-fous** : un cycle sous 10 s, le processus sous 2 Go.

Le risque est le coût. 300 lignées, à un représentant au moins, en font plus qu'aujourd'hui. Il se mesure (`cout.js`) avant les séries. S'il dépasse, l'ordonnanceur réduit les représentants des petites lignées avant de toucher au reste.

Ce que I ne fera pas : régler le seuil de spéciation (la compatibilité) pour gonfler le compte ; donner des ailes ; créer des abysses.

### J — La mémoire des joueurs

C'est ce que la V2 apporte et que la v1 n'a pas. Dans la v1, la mémoire est tenue, et le moteur ne s'en sert pas. Dans la V2, elle sera apprise.

| étape | contenu | interrupteur et ablation |
| --- | --- | --- |
| J1 | **Toutes les actions des jeux.** Le contrat (1.5) reçoit les types d'actions que les jeux envoient déjà à la v1, et non plus le seul prélèvement : la rencontre, la blessure, l'effarouchement (par le feu, la lumière, le bruit), la capture, la libération, le nourrissage, l'attaque… Chacune vaut pour une lignée dans une zone. | |
| J2 | **Le joueur dans l'arène.** Là où des joueurs ont agi, l'arène de la lignée y ajoute un joueur, aussi souvent qu'ils y sont venus. Une grande silhouette debout, qui fait ce qu'ils ont fait : elle frappe, elle effraie par le feu ou la lumière, elle nourrit, elle prend. Les bêtes l'apprennent dans leur vie, ce que les adultes ont appris entre dans la tradition, et les jeunes l'imitent. La mémoire naît, passe aux petits et s'efface d'elle-même, au fil des générations. Les traditions se tiennent par lignée et par zone là où des joueurs ont agi, et par habitat ailleurs. | `joueur: false` (les pressions ne changent que les effectifs, comme aujourd'hui) |
| J3 | **Les dispositions mesurées.** Le compilateur éprouve chaque population qui a rencontré des joueurs devant ce joueur : <br>- la distance à laquelle elle fuit (la méfiance) ; <br>- si elle approche (l'attrait, l'habituation) ; <br>- si elle attaque (l'agressivité) ; <br>- si elle suit (la traque) ; <br>- devant l'inconnu (la néophobie). <br>Elles sont publiées avec les noms et les échelles de la v1, chacune avec sa réplication : le code des jeux qui les lit ne change pas. | |
| J4 | **Le tampon.** Les règles de la v1 (par compte, par jeu, par population) s'appliquent à l'entrée. Leur code est repris. | |
| J5 | Les étalons, les critères scellés, les séries, les ablations, une partie de Lisière qui chasse au feu la même lignée plusieurs nuits, et la retrouve plus méfiante. | |

Critères :
- une population effrayée par le feu fuit de plus loin que la même sans joueurs (graines appariées) ;
- ses jeunes, qui n'ont jamais vu de joueur, fuient aussi : la tradition ;
- la mémoire s'efface quand les joueurs ne viennent plus (sa demi-vie est mesurée, et comparée à celles de la v1, de 6 à 20 cycles, sans les copier) ;
- rien ne change dans une zone où personne n'est venu ;
- sans pression, le monde est le même au bit près.

Ce que J ne fera pas : des individus que le monde suit d'une partie à l'autre (un jeu peut toujours tirer son individu d'une population, comme dans la v1).

#### Le lot J, en détail (proposé le 28 novembre 2026)

Ce que fait la v1 (`moteur/memoire.js`, `tampon/tampon.js`, docs/12 et docs/50) :
- **six dispositions par population** (une lignée dans un biome) : la méfiance et l'habituation, puis l'attrait, la traque, la néophobie et l'agressivité. Une attitude les résume, en un des huit mots de la v1 : traqueuse, rôdeuse, quémandeuse, agressive, défensive, exigeante, fuyante, familière ;
- **elles sont nourries par dix types d'actions**, ce que les bêtes vivent des joueurs (`schemas/pression.schema.json`) : la rencontre, le prélèvement, la capture, la blessure, l'effarouchement, le nourrissage, le pillage, l'attaque, le joueur qui tombe, la libération. Le `moyen` dit comment : de près, de loin, un piège, le feu, la lumière, le bruit ;
- **chacune est une formule.** Elle a :
  - une cible : la part des contacts qui finissent mal, de ceux qui nourrissent ;
  - un pas : au plus 0,35 par cycle ;
  - une demi-vie : 6 cycles pour la méfiance ; 10 pour l'attrait, la traque et l'agressivité ; 15 pour l'habituation ; 20 pour la néophobie ;
  - le caractère de la lignée : sa hardiesse, sa combativité, son opportunisme, lus sur son plan ;
- **le moteur ne s'en sert pas** : les effectifs sont les mêmes avec ou sans elle. Ce sont les jeux qui la rendent : Lisière fait fuir de plus loin une bête méfiante (`Orvane.dispositions`, dans son kit) ;
- **le tampon** a quatre plafonds et un lissage :
  - 30 événements par compte et par cycle ;
  - un compte fait au plus 15 % de ce que vit une population, un jeu au plus 50 % ;
  - une population perd au plus 20 % par cycle, 5 % par un seul jeu ;
  - le tout est lissé sur 5 cycles, et un lot renvoyé avec le même identifiant ne compte qu'une fois ;
- **ce qu'elle a appris** (au cycle 67, sur 1 775 populations) :
  - 37 ont une mémoire publiée : 36 une agressivité (de 0,05 à 0,36) ;
  - 39 ont une méfiance de plus de 1 % (au plus 0,32), et 102 une habituation (au plus 0,13) ;
  - aucune n'a d'attitude.

Ce que fait la V2 aujourd'hui :
- **les jeux ne renvoient qu'un prélèvement** : une part d'une lignée dans une zone, sous un tampon de 2 % par cycle (les contrats 1.0 à 1.4). Lisière y traduit ses prises et ses captures (`orvane_v2.gd`) ;
- **une bête apprend pendant sa vie** (`cognition.js`) : ses gestes varient, et sa récompense vient de ses valeurs innées (le goût de ce qu'elle mange, l'aversion de la douleur et de l'effort) ;
- **ses adultes font la tradition** de sa lignée dans un habitat (un dixième par cycle), et les jeunes l'imitent, à la mesure de leur gène d'imitation ;
- **elle voit les autres corps en deux classes** : plus grands qu'elle (de 1,4 fois sa masse au moins), plus petits (0,7 fois au plus). Elle entend les pas et les ondes ;
- **rien de ce que font les joueurs n'entre dans l'arène.**

Le principe : **la V2 ne calcule pas les dispositions, elle les fait apprendre.**
1. Ce que les joueurs ont fait entre dans l'arène de la population, sous la forme d'un joueur qui le refait.
2. Les bêtes l'apprennent, le transmettent et l'oublient, ou non.
3. Le compilateur mesure ce qu'elles font devant un joueur, et le publie avec les noms et les échelles de la v1.

| étape | contenu | interrupteur et ablation |
| --- | --- | --- |
| J0 | **Le cerveau peut-il apprendre un joueur ?** On le mesure avant d'écrire le reste. Une bête de chaque famille du monde du lot I (un brouteur, un chasseur, une bête d'eau) est mise dans son arène, avec un corps de 70 kg, debout, qui la frappe au contact. <br>- Sa distance de fuite au début et à la fin de sa vie, sur des graines appariées. <br>- La même chose avec un corps qui la nourrit. <br>- Combien de lignées du lot I apprennent (leur plasticité), et combien transmettent (leur imitation). <br>Si elles n'apprennent pas assez vite, J le dit avant de rien construire. | |
| J1 | **Les actions des jeux** (le contrat 1.5). Une pression a un type, une lignée, une zone et un compte `n` (de 0 à 10 000, comme dans la v1). Si le jeu le sait, elle a aussi son `moyen`. <br>- Les types : les dix que les bêtes de la v1 vivent des joueurs. <br>- Le prélèvement garde sa part : les messages 1.0 à 1.4 restent lus. <br>- Le message gagne sa source (le jeu, un compte opaque) et un identifiant : un lot renvoyé ne compte qu'une fois. <br>- Lisière renvoie toutes ses actions. <br>Le reste de ce que la v1 reçoit (déplacer des bêtes, changer le milieu) attend un autre lot. | |
| J2 | **Le joueur dans l'arène.** <br>**Où il entre.** Là où des joueurs ont agi sur une population (une lignée dans une zone), ses épreuves y ajoutent un joueur, dans une part de ses scénarios : celle de ses bêtes qui les ont rencontrés, lissée sur quelques cycles. <br>**Ce qu'il est.** Un mandataire comme les autres, qui ne pense pas : un corps debout de 70 kg et 1,7 m. Il marche à 1,4 m/s, court à 5, voit le jour, et porte sa lumière la nuit. <br>**Ce qu'il fait.** Il le tire des parts de chaque action que les joueurs ont faite à cette population : <br>- il approche et frappe au contact : la blessure, ou la prise, qui finit l'épreuve comme celle d'un chasseur ; <br>- il frappe de loin, ou pose un piège (un objet qui blesse au contact) ; <br>- il allume un feu (de la lumière, et une chaleur qui brûle au contact), braque une lumière ou fait du bruit : l'effarouchement, sans mal ; <br>- il pose de la nourriture (le nourrissage), ou a un camp où la bête peut se servir (le pillage) ; <br>- il passe et ne fait rien : la rencontre ; <br>- il se laisse approcher, et peut tomber : il est alors une proie (le joueur tombé, rapporté aux attaques). <br>**Ce que la bête en apprend.** Le moteur ne lui dit pas de le craindre : elle apprend de ses valeurs innées (la douleur, le goût), comme devant un chasseur ou une proie. Ses adultes font **la tradition de la population**, partie de celle de l'habitat, et ses jeunes y grandissent. <br>**Quand les joueurs ne viennent plus**, le joueur n'apparaît plus. La tradition revient vers celle de l'habitat, à la vitesse de la transmission et des générations ; elle n'est plus tenue à part quand elle ne s'en distingue plus. <br>**Ce que le joueur coûte à la population.** Ses épreuves comptent comme les autres : une population qui fuit au lieu de brouter mange moins (le paysage de la peur). | `joueur: false` (les pressions ne changent que les effectifs, comme aujourd'hui) ; `tradition_locale: false` (la tradition reste celle de l'habitat) |
| J3 | **Les dispositions mesurées** (le compilateur). Chaque population qui a rencontré des joueurs est éprouvée devant un joueur qui arrive du bord de l'arène et ne fait rien. Elle l'est avec sa tradition, puis, sur les mêmes graines, avec celle de son habitat : c'est la même lignée sans joueurs. <br>- **La méfiance** : de combien plus loin elle fuit. **L'habituation** : de combien plus près elle le laisse venir. <br>- **L'attrait** : si elle approche. <br>- **La traque** : si elle le suit à distance (chez qui mange de la chair). <br>- **L'agressivité** : si elle va au contact au lieu de fuir. <br>- **La néophobie** : devant un feu qui ne brûle pas ou un objet posé, si elle l'évite plus (au-dessus de 0,5) ou moins. <br>- **L'attitude** : le mot de la v1, par la règle de la v1 (son code repris). <br>Chaque mesure est publiée de 0 à 1, sous le nom de la v1, avec sa réplication (les graines, l'écart). Le contrat 1.5 les met dans `lignees[].memoire`, une entrée par zone. Lisière les lit comme celles de la v1 : le code qui en tire la fuite ne change pas. | |
| J4 | **Le tampon.** Les règles de la v1 s'appliquent aux actions, à l'entrée : par compte et par cycle, par jeu, par population. <br>- Leur code est repris (`tampon/tampon.js`, `agreger`). <br>- Un lot est une donnée, jamais une instruction : ce qui ne se lit pas est écarté et compté. <br>- Les prélèvements restent sous les 2 % par cycle de la V2 (un cycle y est un mois). | |
| J5 | Les étalons, les critères scellés (le protocole 13), trois séries de 2 000 cycles avec un joueur écrit (plus bas), les ablations, la table de parité. Et Lisière : une partie qui chasse au feu la même lignée plusieurs nuits, et la retrouve plus méfiante. | |

**Ce que J0 et J2 ont changé au plan** (`resultats/lot-j0.md`, avant de sceller les critères) :
- **la cognition d'avant n'apprenait pas un joueur** : une vie compte deux expériences, et la tradition se fixe à 1,25 fois ce qu'une vie apprend de constant. La décision prise : **une peur qui s'apprend en une fois** (`cognition.js`, `peur`). Chaque bête garde une valeur de ce qu'elle perçoit (un petit corps, un grand, un son, un objet), que la douleur et la nourriture changent d'un coup ; sa réponse est innée ; les jeunes qui apprennent des leurs en héritent la peur entière ;
- **l'arène est un morceau d'un paysage** : une bête qui en sort par un bord ouvert, loin du joueur, lui échappe. C'est l'échappée, et non les coups reçus, qui mesure la méfiance ;
- **la tradition du troupeau est celle de l'habitat, plus un écart** : deux jeunes de la même enfance, l'un avec les joueurs, l'autre sans, chaque cycle. Une tradition à part, nourrie d'un seul jeune, dérivait de celle de l'habitat ;
- **les dispositions se mesurent sur six jeunes par condition** (96 épreuves) : sur un seul, le bruit l'emportait ;
- **le joueur écrit ne compte pas de rencontres sans suite** : chasser, nourrir, se défendre sont ses rencontres.

**Le joueur écrit des séries.** Pour juger la mémoire, il faut des joueurs, et la V2 n'en a pas encore. Chaque série en a donc un, écrit d'avance, le même dans les trois graines. Il agit sur des lignées tirées au cycle 400 parmi les plus nombreuses :
- **du cycle 500 au cycle 700**, il chasse une proie au feu dans une zone, chaque mois : des blessures, des prises, des effarouchements ;
- **du cycle 900 au cycle 1 100**, il nourrit une autre lignée, dans une autre zone ;
- **du cycle 1 300 au cycle 1 400**, il frappe un chasseur qui l'attaque ;
- **puis plus rien** : l'oubli se mesure sur les 600 derniers cycles.

Le témoin est le même monde sans lui, sur la même graine.

Les étalons :
- **une bête naïve apprend en une vie** : frappée par un joueur, elle fuit de plus loin (graines appariées) ; nourrie, elle approche ; un joueur qui ne fait rien ne change presque rien ;
- **le feu** : un feu qui brûle se fait éviter ; un feu qui ne fait que briller, montré souvent, finit par moins effrayer, si la bête s'y accoutume ;
- **le tampon** :
  - un compte ne dépasse pas son plafond ;
  - un lot renvoyé ne compte qu'une fois ;
  - une action inconnue, une lignée morte, une zone qui n'existe pas sont écartées et comptées ;
- **sans pression, le monde est le même au bit près** : l'empreinte du monde par défaut, et celle du monde du lot I.

Critères (à sceller avant les séries) :
- **la peur** : la proie chassée au feu fuit de plus loin que la même lignée dans le monde témoin (graines appariées), dans les trois séries ;
- **la tradition** : ses jeunes, qui n'ont jamais vu de joueur, fuient aussi, et de plus loin que des jeunes de la même lignée sans sa tradition ;
- **l'attrait** : la lignée nourrie approche ;
- **l'oubli** : la méfiance retombe quand le joueur ne vient plus. Sa demi-vie doit être finie. Elle est mesurée, et comparée à celles de la v1 (de 6 à 20 cycles), sans les copier ;
- **le lieu** : rien ne change dans une zone où personne n'est venu. La même lignée y a les dispositions du monde témoin ;
- **le monde** : sans pression, il est le même au bit près. Avec le joueur écrit, la diversité du lot I tient ;
- **les garde-fous** : un cycle sous 10 s et le processus sous 2 Go, avec cinquante populations qui rencontrent des joueurs.

**Le risque est l'apprentissage lui-même.** Les cerveaux de la V2 apprennent lentement, et les fondateurs de la v1 ont la plasticité par défaut. J0 le mesure d'abord. Si les bêtes n'apprennent pas en une vie, la mémoire passera par la tradition, sur des générations, ou ne passera pas. J le dira, sans régler l'apprentissage pour obtenir le résultat.

**La mémoire de la v1 ne se copie pas en nombres** : une disposition de la V2 est ce qu'une bête fait, pas un chiffre qu'on pose. Elle est petite (37 populations), presque toute faite d'agressivités faibles. Si les lots des jeux de la v1 sont encore dans Supabase à la bascule, le lot K les rejoue sur la V2. Sinon, la mémoire repart de zéro, et la v1 archivée garde la sienne.

Ce que J ne fera pas non plus :
- changer le milieu (défricher, irriguer, construire) ;
- faire apprendre les plantes.

### N — Les chasseurs et la mémoire, repris

#### Le lot N, en détail (proposé le 30 novembre 2026)

**D'où l'on part** (`resultats/lot-i.md`, `resultats/lot-j.md`) :
- **les chasseurs.** La v1 en a 86 lignées. Au cycle 2 000 des mondes du lot J, une ou deux lignées vivent surtout de chair (par leur fiche), et aucune n'a assez de bêtes pour compter ; il n'y a pas d'insectivore. Lisière n'a aucun lieu jouable (il lui faut trois proies le jour et un chasseur la nuit). Au lot I, ce sont d'abord les petits carnivores de la v1 qui meurent (0,4 kg en médiane) : ils prennent peu de proies dans l'arène, mangent des plantes qu'ils digèrent mal, et meurent de faim. Les ablations disent deux causes : l'arène de quarante lignées (avec six, il reste plus de carnivores) et l'ordonnanceur (sans lui aussi) ;
- **la mémoire.** Les bêtes apprennent le joueur en une fois et le transmettent, mais n'en font presque rien : une petite proie ne distance pas un homme, la peur ne fait que s'éloigner, une bête qui voit mal ne perçoit pas le joueur à 5 m, la mémoire ne s'éteint pas sans lui, et le joueur écrit a choisi une proie qui n'apprend pas et des chasseurs qui se sont éteints.

| étape | contenu | interrupteur (l'ablation) |
| --- | --- | --- |
| N0 | **Comprendre pourquoi les chasseurs meurent** (comme I0 et J0, avant d'écrire la suite). Sur un monde du lot J repris tôt (le cycle 50) et tard (le cycle 1 000), pour chaque lignée carnivore de la v1 : ce qu'elle prend dans l'arène (proies, insectes) et ce qu'il lui faudrait ; ce qu'elle mange dans le monde (la prédation du moteur des populations) ; ses naissances et ses morts ; les proies que l'arène lui fait rencontrer, et leur taille. Les questions : est-ce l'arène (les rencontres, la capture), le moteur des populations (les proies du lieu, la digestion) ou l'ordonnanceur (les naissances éprouvées) qui la tue ? Que changent une arène de six lignées, et des rencontres à la mesure de chaque bête ? Le rapport : `resultats/lot-n0.md`. | |
| N1 | **Des chasseurs qui vivent de chair** (écrit d'après N0). Les voies, à choisir sur ses mesures : <br>- **les rencontres à la mesure de chaque bête** : un chasseur rencontre des proies de sa taille, tirées parmi toutes les lignées de l'habitat ; une proie, des chasseurs qui la mangent, sans que les autres en rencontrent plus ; <br>- **l'ordonnanceur** : un plancher de naissances éprouvées pour les lignées rares, et d'abord les chasseurs ; <br>- **les insectivores** : ce qu'il faut à une bête de 0,4 kg pour vivre d'insectes ; <br>- **la reptation à terre**, pour les serpents de la v1. <br>Rien n'est réglé pour obtenir un résultat : chaque voie corrige un défaut que N0 aura mesuré. | une par voie |
| N2 | **Une mémoire qui se voit, et qui s'oublie** (les six points de `resultats/lot-j.md`, § 6) : <br>- **la méfiance se mesure à la distance** : la distance de fuite (où la bête se met à s'éloigner d'un joueur qui approche), et celle qu'elle garde, contre le témoin ; <br>- **la peur a les gestes des petites proies** : s'enfouir pour qui creuse, se figer, gagner le couvert, et pas seulement s'éloigner ; <br>- **la perception à la mesure de ce qu'elle perçoit** : un corps de 70 kg debout se voit de plus loin qu'un insecte ; les appâts sont posés là où la bête peut les prendre ; <br>- **la mémoire s'éteint sans le joueur** : l'écart du troupeau décroît chaque cycle où personne ne vient, à une demi-vie qui se mesure (celles de la v1 vont de 6 à 20 cycles), et le troupeau se fond dans sa population ; <br>- **le joueur écrit** choisit des lignées qui apprennent, et un chasseur vivant au début de sa chasse ; <br>- **le juge de l'oubli** ne compte que ce qu'il y avait à oublier. | `peur_gestes: false`, `oubli_troupeau: false` |
| N3 | Les étalons ; les critères scellés (le protocole 14 : ceux du lot I sur les chasseurs et Lisière, ceux du lot J sur la mémoire, revus d'après N0 et N2 avant les séries) ; trois séries de 2 000 cycles ; les ablations ; la table de parité ; Lisière : un lieu jouable, et la chasse au feu de dix nuits. | |

Ce que N ne fera pas : changer la diversité gagnée au lot I (elle doit tenir : un garde-fou), ni le coût (le lot K en a besoin, mais c'est un autre travail : moins de représentants, l'arène sur plusieurs cœurs, une compilation moins fréquente).

### K — Le service en ligne

| étape | contenu |
| --- | --- |
| K1 | **Le cycle quotidien.** Un cycle de la V2 par jour (une décision, plus bas), sur l'infrastructure de la v1 : <br>- GitHub Actions (`cycle.yml`) ; <br>- la branche `publication`, avec la reprise et la restauration de `hebergement/publication.js`. <br>Chaque jour, le monde est repris de son état de la veille (G0.2), dans le temps d'une tâche. |
| K2 | **Les lots des jeux.** Ils sont lus dans le même Supabase (`orvane_lire_lots`), traduits en actions du contrat V2 (J1), sous le tampon (J4). |
| K3 | **Publier.** <br>- L'instantané au contrat 1.x. <br>- Des morceaux par habitat et par zone, pour les jeux qui lisent par morceaux, comme les `morceaux/` de la v1. <br>- L'herbier et les dispositions. |
| K4 | **La vue au format v1.** Le même monde, publié comme la v1 le publie : <br>- l'index, les taxons avec leur plan et leur `plan.corps` tiré du graphe ; <br>- les morceaux par biome ; <br>- l'herbier, avec ses SVG ; <br>- les dispositions ; <br>- la saison. <br>Elle est validée par les schémas de la v1 (`schemas/`), son kit et ses bancs. |
| K5 | **Où vit le code** (une décision, plus bas) : la V2 entre dans le dépôt `orvane`, à côté du moteur v1, pour partager son infrastructure. |

Critères :
- 30 jours de cycles sans échec, sur un monde d'essai, à côté du monde v1 ;
- un jour qui échoue se rattrape le lendemain ;
- la vue v1 passe les schémas de la v1 ;
- Lisière (son essai) et Stone Valley jouent sur la vue v1 sans changer leur code.

#### Le lot K, en détail (proposé le 1er décembre 2026)

**D'où l'on part : le service de la v1** (le dépôt `orvane`, relevé le 1er décembre) :
- **le rythme.** `cycle.yml` tourne toutes les heures (cron à :17, et un `pg_cron` de Supabase à :05, `hebergement/declencheur.sql`). Chaque monde rattrape les cycles dus depuis sa dernière date (`hebergement/rythme.js`, ancré à 03:00 UTC), trois au plus (`monde.rattrapage`). La plupart des heures, il n'y a rien à faire ;
- **l'état.** Il n'est gardé que par la branche `publication` : un seul commit sans parent, poussé de force à chaque publication. `hebergement/publication.js` reprend chaque monde de cette branche, à condition que son `etat.json` porte `cycle.n`, `cycle.date` et `monde.ne`. Sinon, rien n'est repris, sans un mot. Un monde qui échoue est remis tel qu'il était avant le cycle ; chaque jour, une copie va dans un artefact (30 jours), et chaque mois dans une archive (une pré-publication, gardée) ;
- **les lots des jeux.** Ils sont lus par la fonction `orvane_lire_lots` de Supabase, monde par monde (`lot.monde`), avec un curseur (`tampon.json`, `dernier_id`). Ils sont effacés après 14 jours. L'URL et la clé publique sont dans le `profil.json` du monde, et le secret de lecture dans une variable d'environnement ;
- **ce qui est publié.**
  - `mondes/orvane/` pèse 61 Mo, et la branche entière 205 Mo (1 371 fichiers) : l'instantané, l'historique, `morceaux/` (les biomes, les lignées, les silhouettes, l'herbier), la chronique, les bilans.
  - GitHub Pages le sert aux jeux, qui choisissent un monde par son URL.
  - Le cycle ne valide pas ce qu'il publie : `outils/verifier.js` et les schémas ne tournent que sur `main`.
- **le coût.** Un cycle de la v1 : 14 s et 1 Go pour `orvane`, 51 s et 3,8 Go pour `aube`. Une publication pousse environ 20 Mo de neuf.

**Ce que la V2 change :**
- **un état de 67 Mo** (graine 1 du lot N, au cycle 900). Il se répartit ainsi :
  - les variantes, 34 Mo, dont 12 Mo d'évaluations et 7,5 Mo de génomes ;
  - les populations, 15 Mo ;
  - les lignées, 7 Mo.

  Compressé, il fait 21 Mo. GitHub avertit au-delà de 50 Mo par fichier et refuse au-delà de 100 Mo ;
- **un cycle de 18 à 30 s** (lot J, un cœur), et jusqu'à 190 s pour celui qui compile (tous les 50 cycles).

**Les choix proposés :**
- **un lot par jour.** La V2 joue chaque jour `c` cycles d'un coup, à l'heure de la v1, et publie une fois. Un état publié chaque heure pousserait 21 Mo par heure dans la branche. `c` se règle sur le coût mesuré (K1), et ne doit pas être un multiple de 12. Sinon, la saison publiée serait chaque jour la même : avec 24 cycles, c'est toujours le même mois. Avec 13, l'année avance d'un an par jour, et la saison d'un mois.
- **un monde à part, `mondes/orvane-v2/`**, à côté de `orvane`, avec son propre identifiant de lots. Les lots déposés pour `orvane` désignent des populations de la v1, que la V2 ne sait pas toujours retrouver. Les jeux qui jouent la V2 (l'essai de Lisière, puis la vue v1) déposent leurs lots pour `orvane-v2`. Supabase n'a rien à changer : `orvane_deposer` accepte tout identifiant de monde.
- **le profil du monde V2 ne recopie ni l'URL ni la clé** : il renvoie au profil de `orvane` (`"pressions": { "comme": "orvane" }`).

| étape | contenu |
| --- | --- |
| K0 | **Le déménagement (K5).** Le code de la V2 entre dans le dépôt `orvane`, sous `v2/`, sur la branche du lot. Il comprend environ 2,5 Mo :<br>- les modules ;<br>- le contrat ;<br>- les données ;<br>- les étalons ;<br>- les documents.<br>Les résultats des lots (430 Mo de séries) restent dans `Fourretout`, et `v2/` y renvoie. Les étalons passent dans `v2/` comme dans `Fourretout` (208 sur 208). Le dossier de `Fourretout` est figé, avec un mot qui renvoie au nouveau. Rien n'est fusionné dans `main` sans accord. |
| K1 | **Le coût.** Mesuré sur la machine des Actions et sur un monde du lot N repris au cycle 2 000 : un cycle sur un cœur et sur les quatre (`parallele.js`, au bit près), la compilation, la mémoire. Puis trois réductions, chacune derrière son interrupteur, et chacune mesurée :<br>- une compilation qui ne refait que les lignées dont le représentant a changé ;<br>- un état plus petit : ce qui se recalcule ne se garde pas ;<br>- moins d'épreuves pour les lignées rares (l'ordonnanceur, I2).<br>On en tire `c`, les cycles par jour. Le seuil : un lot de `c` cycles, la compilation et la publication en moins de 20 minutes, sous 6 Go. |
| K2 | **Le service.** `v2/service.js <monde> --auto` fait la journée complète :<br>- **la reprise** : `etat.v2.gz` ;<br>- **le rattrapage** : les jours dus, `monde.rattrapage` au plus ;<br>- **les lots** ;<br>- **les cycles** ;<br>- **la compilation** ;<br>- **la validation** : la vue v1 contre les schémas, avant toute écriture ;<br>- **les écritures atomiques**.<br>Il écrit aussi :<br>- un `etat.json` au format que la reprise de la v1 attend (`cycle.n`, `cycle.date`, `monde.ne`) ;<br>- un journal des empreintes, avant et après, pour rejouer un jour au bit près (comme `outils/rejouer.js`).<br>Dans `cycle.yml`, la boucle des mondes lit `profil.monde.moteur` et lance `v2/service.js` pour un monde V2, avec `--max-old-space-size`, dans le même job et le même groupe (`concurrency: cycle`). Un second workflow écraserait la branche `publication`. Le service n'est pas compté dans `outils/reference.js` et `archives.yml`. |
| K3 | **Les lots.** Les lots de `orvane-v2` sont lus par la même fonction, avec le curseur du monde V2, et passent par le tampon de la V2 (J4), qui reprend les règles de la v1, puis par les dix actions du contrat (J1). Un lot illisible ne bloque pas le jour, comme pour la v1 : le monde tourne, et le curseur n'avance pas. Ce qui est éprouvé : un lot de Lisière, déposé, lu, traduit, et retrouvé dans la mémoire du troupeau. |
| K4 | **Publier.** Le monde V2 publie :<br>- l'instantané au contrat 1.x ;<br>- des morceaux par habitat et par zone ;<br>- l'herbier ;<br>- les dispositions.<br>Et, à côté, **la vue au format v1** :<br>- l'index ;<br>- `morceaux/` (les biomes, c'est-à-dire les habitats, les lignées avec leur `plan.corps` tiré du graphe, les silhouettes, l'herbier) ;<br>- l'instantané v1 ;<br>- la saison.<br>C'est la part générale du traducteur de Lisière (`orvane_v2.gd`), remontée en Node. Elle passe `outils/verifier.js` et les schémas de la v1 (`schemas/instantane.schema.json`), et les bancs de la v1 qui la lisent. La taille du monde publié se mesure : celle de la v1, 61 Mo, est la borne. |
| K5 | **La répétition.**<br>- **Hors ligne** : trente jours de suite du service, chacun repris de ce que le précédent a publié, avec des pannes provoquées : un processus tué au milieu, Supabase injoignable, un état abîmé, un jour sauté. Chaque jour doit soit publier, soit laisser le monde tel qu'il était, et le lendemain rattraper.<br>- **Sur la machine des Actions** : un workflow d'essai, sur la branche du lot seulement, qui ne touche jamais `publication` et ne garde qu'un artefact, joue un jour réel.<br>- **Les jeux** : Lisière (son essai) et Stone Valley jouent sur la vue v1 du monde V2, sans changer leur code.<br>Puis **la demande** : fusionner dans `main` et mettre `orvane-v2` en ligne, à côté de `orvane`, pour les trente jours du critère. Cela ne se fait qu'avec l'accord. |

Ce que K ne fera pas : changer le monde. Les règles sont celles du lot N, et la mémoire et l'attrait restent ce que le lot N en dira. K met en ligne ce monde-là, à côté de la v1, et c'est l'essai en ligne qui dira ce que les joueurs en voient.

### L — La bascule

**Le seuil**, vérifié par la table de parité, avec les critères de K. **Une période d'essai** : les deux mondes en ligne côte à côte, quatre semaines. Puis **le passage** :
- à une date annoncée, `mondes/orvane` devient le monde V2 ;
- le monde v1 est figé et archivé : il reste lisible, et sa chronique se ferme ;
- les kits suivent.

**Le retour arrière** : si le seuil se rompt dans les premières semaines, la v1 est restaurée depuis son archive (`archives.yml`, `outils/rejouer.js`).

### M — Les eaux

Les lacs, les rivières, les côtes, la mer. L'arène sait déjà nager : patauger, nager, le courant (`physique/mecanique.js`). Il y faudra :
- des habitats d'eau, que G a laissés en bords ;
- des fondateurs qui y vivent ;
- les algues et le filtrat (un met qui existe déjà) ;
- les plantes d'eau.

Dans la v1, 89 lignées viennent des fusions de la mer et des eaux douces, et 118 plantes sont des algues. Lisière n'en a pas besoin : la mer y est un bord. D'où une décision : avant ou après la bascule.

#### Le lot M, en détail (décidé le 27 novembre 2026)

Ce que fait la v1 :
- **la mer** (`mondes/marin/`, docs/14) : neuf lieux, le marais, la mangrove, la côte, le lac, la rivière, le récif, le large, la mer froide, les abysses ; vingt ancêtres, des poissons de bancs aux phoques ;
- **les eaux douces** (`mondes/eaux-douces/`, docs/42) : dix lieux, le torrent, la rivière, le lac, le lac profond, l'étang, le marais, la roselière, le delta, les sources chaudes, la grotte inondée ; dix-sept ancêtres. Une moule, essayée comme ancêtre, a fait 52 des 70 lignées : les filtreurs prennent tout ;
- **la règle de l'eau** : en pleine eau, une lignée qui se sépare ne gagne ni la course, ni le saut, ni la grimpe : un poisson ne court pas.

Ce que la V2 a déjà :
- l'arène sait patauger et nager, et le courant y porte (`physique/mecanique.js`) ;
- le moteur des populations connaît des lieux d'eau (le lac, la rivière, le marais), leur plancton (le « filtrat ») et ses mangeurs (l'étalon Europe, le lot B) ;
- la physique fait des rivières (le débit, le courant, l'aval de chaque zone), des lacs et des marais (l'eau de surface).

Ce qui manque :
- **la mer** n'est qu'un bord : les cases de mer n'ont pas d'état ;
- **le corps** ne sait pas l'eau : rien n'y pousse un corps en avant, et rien n'y manque d'air ;
- **la vie** : aucune bête ne vit dans l'eau, aucune plante n'y pousse.

| étape | contenu | interrupteur et ablation |
| --- | --- | --- |
| M0 | **La reprise de H.** <br>- **Les montagnes** : la chaleur qui passe entre zones (la diffusion, le vent, le transport de Budyko, la mer) compare la température potentielle, ramenée au niveau de la mer. <br>- **La toundra** se lit sur l'été : le mois le plus chaud sous 10 °C, la limite des arbres de la Terre. <br>- **L'air des côtes** : les tempêtes brassent la vapeur avec la mer par chaque côte, comme la chaleur, et plus seulement sous le vent. <br>- **Les critères de H** rejoués : les ports, et la succession sur des feux pris dans toute la série, en séparant les zones où le feu revient. | `chaleur: 'brute'` ; `toundra: 'annee'` ; `brassage_cotes: false` |
| M1 | **La mer dans la carte.** Les cases de mer deviennent des zones de mer : <br>- une profondeur (le plateau près des côtes, le large plus loin) ; <br>- une température qui suit la latitude et la saison, et qui échange sa chaleur avec l'air et avec les côtes ; <br>- **la banquise** : sous −1,8 °C, la mer gèle. La glace renvoie le soleil, isole la mer de l'air, et refroidit les côtes du nord. <br>Les habitats de mer : la côte rocheuse et le récif (peu profonds, au chaud), le large, la mer froide, la banquise. | `mer: 'bord'` (la mer d'avant, sans état) |
| M2 | **Les eaux douces dans les zones.** Une zone de terre peut porter une eau, que la physique lui donne : <br>- un lac, là où l'eau de surface reste ; <br>- une rivière, là où le débit passe un seuil ; un torrent, si elle descend vite et froide ; <br>- un delta, là où une grande rivière se jette dans la mer. <br>Ces eaux sont des lieux à part du moteur des populations, avec leur surface. Elles se tiennent par le réseau des rivières : vers l'aval, vers l'amont, jusqu'à la mer. Deux bassins qui ne se touchent pas sont deux mondes d'eau. | `eaux: false` (les eaux douces et la mer, comme lieux du moteur des populations) |
| M3 | **Le corps dans l'eau.** <br>- **L'eau porte et freine** : un corps y pèse ce que pèse son volume de plus que l'eau ; elle freine tout ce qui avance. <br>- **Ce qui pousse dans l'eau** : une membrane qui bat pousse le corps d'autant plus qu'elle est large. Rien n'est nommé : une palme est une membrane au bout d'un membre, une nageoire une membrane sur l'axe. <br>- **L'air** : un corps tient sous l'eau un temps qui croît avec sa taille. Un gène de la physiologie (comme l'isolation) dit la part que l'eau prend de sa respiration : ce qui respire l'eau n'a plus besoin de remonter, mais suffoque à l'air. (Une membrane sur l'axe, essayée d'abord, faisait respirer l'eau aux bêtes qui émettent des sons, et suffoquer à terre : un gène à part ne mêle pas les deux.) <br>- **L'arène de chaque eau** : la colonne d'eau, le fond, la surface, le courant ; le plancton, les algues, les proies qui nagent. | `corps_eau: false` (l'eau d'avant, qui ne fait que freiner) |
| M4 | **Les plantes d'eau.** La flore du lot H gagne son port d'eau : les algues (de mer et d'eau douce), les herbiers (le nénuphar, la lentille d'eau). Les formes fondatrices sont les formes d'eau de la v1 (118 algues). Le plancton est la pousse de la colonne d'eau : la lumière, la chaleur, et les nutriments que les rivières apportent à la mer. | `plantes_eau: false` |
| M5 | **Les bêtes des eaux.** Trois ancêtres de plus, nés du génome comme les trois de la terre : un brouteur des algues, un chasseur de pleine eau, un fouilleur du fond. Pas de filtreur au départ (la leçon de la v1). Le moteur des populations fait passer les bêtes selon le milieu : une bête de terre ne vit pas au large, une bête d'eau ne traverse pas la terre ; une bête qui vit des deux (un amphibie) se mesure dans les deux arènes. Les lignées de la v1, eau comprise, viendront au lot I (la décision 1). | `fondateurs_eau: false` |
| M6 | **Le contrat 1.3.** Les zones de mer (`carte.mers`), l'eau douce de chaque zone (`carte.eaux`), les bêtes de chaque lignée dans les eaux (`lignees[].eaux`), les plantes des eaux et le port de l'algue (`herbier.eaux`). **Lisière** : la mer reste un bord, mais la banquise devient un lieu où marcher (`scripts/orvane_v2.gd`). | |
| M7 | **La fin du lot.** <br>- les étalons ; <br>- les critères, scellés avant les séries (le protocole 11) ; <br>- trois séries de 2 000 cycles ; <br>- les ablations ; <br>- la table de parité, eaux comprises. | |

Critères (à sceller avant les séries) :
- **les montagnes** : de 5 à 8 °C perdus par kilomètre de montée ; pas d'arbre au-dessus de la limite que fait le climat ;
- **le climat** : les plaines dans au moins 9 bandes sur 11 ; l'Arctique sous −5 °C, avec sa banquise ;
- **les habitats** : au moins 15 habitats de terre sur au moins trois zones (le critère que G et H n'ont pas tenu), et au moins quatre habitats d'eau habités ;
- **la vie des eaux** : dans chaque série, des lignées vivent dans l'eau au cycle 2 000, au moins deux des trois familles d'eau ; leur biomasse ; leur part des lignées ;
- **les bassins séparent** : des lignées d'eau se séparent entre deux bassins qui ne se touchent pas ;
- **les ports et la succession** : les critères de H, rejoués (M0) ;
- **les garde-fous** : un cycle sous 10 s, les fondateurs de terre et d'eau.

Ce que M ne fera pas : les abysses, les sources chaudes et les grottes inondées (la carte n'a pas la place d'abysses ; les deux autres attendent leur physique) ; les lignées de la v1, qui viennent au lot I.

## Le seuil de bascule (une proposition)

| axe | v1, au cycle 67 | seuil pour basculer | cible |
| --- | --- | --- | --- |
| lignées animales par lieu (médiane) | 23 par parcelle | 10 par zone | 23 |
| lignées animales dans le monde | 300 (dont 89 venues des fusions de la mer et des eaux douces) | 100 de terre | 300 |
| ce que chaque lieu donne à Lisière (son banc) | de 6 à 40 proies le jour, de 1 à 9 chasseurs la nuit, selon le lieu | au moins 3 proies le jour et 1 chasseur la nuit, partout | ceux de la v1 |
| plantes par lieu (médiane) | 16 par biome | 10 par habitat | 16 |
| plantes dans le monde | 631 | 200 | 631 |
| habitats | 47 biomes, dont les eaux | 15 habitats de terre | les 24 types de la v1, et les eaux (M) |
| lieux | 201 parcelles | environ 200 zones | — |
| mémoire | 6 dispositions et une attitude, nourries par 20 types d'actions | les 6, mesurées, nourries par toutes les actions que les jeux envoient | — |
| stabilité (dans un facteur 2 sur 19 cycles) | 80 % des lignées | 70 % | 80 % |
| service | un cycle par jour, 14 s | un cycle par jour, 30 jours sans échec | — |

Le seuil regarde surtout **ce qu'un joueur voit dans un lieu**, pas le total du monde : une lignée V2 coûte un corps et un cerveau, une lignée v1 une vingtaine de nombres.

## Les décisions

**Prises le 27 novembre 2026.**

1. **Les fondateurs (I1) : les lignées de la v1, incarnées.** Le choix a été laissé au prototype. Chacune reçoit un génome dont le corps a sa masse, ses membres, sa locomotion et son régime ; puis l'évolution reprend. Trois raisons :
   - les joueurs retrouvent les bêtes qu'ils connaissent (Losilmé, Soméne…), avec un vrai corps ;
   - la mémoire que leurs parties ont laissée aux populations de la v1 (162 aujourd'hui) peut suivre (le lot J) ;
   - la diversité est là dès la genèse : 300 lignées, alors que trois ancêtres n'en ont fait que 3 à 6 en 2 000 cycles (le lot G).

   Le monde né du seul génome reste l'ablation (`fondateurs: 'genome'`). Pour la flore (le lot H), le choix est le même : les formes de la v1 sont les plantes fondatrices.
2. **La cadence en ligne (K1) : accélérée.** Plusieurs cycles par jour plutôt qu'un. La proposition : un cycle par heure, soit deux années du monde par jour, pour 1 à 10 s de calcul chacun (G0). Le nombre exact se règle au lot K, sur le coût mesuré.
3. **Les eaux (M) : avant la bascule.** La V2 ne remplace la v1 qu'avec ses lacs, ses rivières, ses mers et leurs bêtes (les 89 lignées de la v1 qui en viennent). Comme ces lignées sont des fondatrices (la décision 1), les eaux viennent avant la diversité. **L'ordre des lots devient : H, M, I, J, K, L.**

**Prises le 30 novembre 2026.**

4. **Reprendre I et J avant K (le lot N).** Le lot I laisse un monde sans chasseurs qui vivent de chair (de 1 à 2 lignées dans chaque monde du lot J), sans nuits pour Lisière ; le lot J, une mémoire que les bêtes apprennent et transmettent, mais qui ne change presque rien à ce qu'elles font. Le service en ligne publierait ce monde-là : on le reprend d'abord. **L'ordre des lots devient : H, M, I, J, N, K, L.**
5. **Où vit le code (K5) : dans le dépôt `orvane`**, à côté du moteur v1, pour partager son infrastructure (les Actions, la branche `publication`, Supabase, les schémas). Le déménagement se fait au début du lot K, sur une branche ; rien n'est fusionné dans `main` sans accord.

**Encore ouverte.**

6. **Le seuil de bascule** : les chiffres ci-dessus.

## Les risques

- **Le coût.** Chaque lignée de la V2 coûte des épreuves dans chaque habitat où elle vit. 100 lignées sur une vingtaine d'habitats peuvent dépasser ce qu'un cycle quotidien permet. G0 le mesure ; l'ordonnanceur (I2) le borne ; en dernier recours, les lignées rares sont éprouvées moins souvent.
- **La diversité peut ne pas venir.** Si les niches et les barrières ne suffisent pas, le lot I le dira (rien n'est réglé pour obtenir un résultat). Des fondateurs nombreux donnent alors le nombre dès la genèse, mais pas la cohabitation.
- **La vue au format v1 perd de l'information.** Elle ne porte ni le graphe ni les règles de comportement. C'est voulu : c'est une passerelle, et le contrat V2 reste la source.
- **La mémoire coûte.** Une arène par lignée et par zone où des joueurs viennent. Le nombre de ces zones est borné par les joueurs, mais il faut le mesurer.
- **Deux mondes à tenir** pendant la transition (K et L).
