# Orvane V2 · un prototype léger

> **Où vit la V2.** Depuis le lot K (décembre 2026), le code de la V2 vit ici, dans le dépôt `orvane`, sous `v2/`, à côté du moteur de la v1 dont il partage l'hébergement (`hebergement/`, `.github/workflows/cycle.yml`) : le service en ligne (`service.js`), la vue au format de la v1 (`vuev1.js`) et les lots des jeux (`lotsv1.js`) s'en servent. Les lots A à N ont été écrits dans le dépôt `Fourretout` (branche `ccr-db88c291-cfred8`, dossier `orvane-v2/`), qui reste l'archive de leurs séries : 91 fichiers et 635 Mo, que `resultats/laisses.json` énumère. Ici, les rapports de chaque lot, et les résultats de moins de 200 Ko. Les commandes s'écrivent depuis la racine du dépôt (`node v2/etalons.js`).

Un petit monde qui a toutes les couches de la V2 (la synthèse du 25 novembre 2026), pour les faire tourner ensemble sur beaucoup de cycles et voir ce qui en sort. Ce n'est pas Orvane : c'est une maquette, sans dépendance, qui tourne dans Node et dans le navigateur. Ses lois, ses ancêtres et ses constantes sont des choix d'essai.

**La règle du jeu.** Rien n'est nommé d'avance dans le moteur : ni grimper, ni l'écholocation, ni le leurre, ni le terrier, ni l'outil. La physique sait ce que font une force, une accroche et une onde. La biologie sait faire des appendices, tous du même tissu (une longueur, du muscle, de l'accroche, de la membrane), des yeux, des oreilles. La cognition fait vivre de petits cerveaux qui agissent par des primitives. Les noms viennent après : c'est le compilateur qui les donne, s'il peut prouver la capacité. Un étalon le vérifie (aucun de ces noms dans le code des autres couches).

## Les couches

| fichier | la couche | ce qu'elle fait |
| --- | --- | --- |
| `physique.js` et `physique/` | **physique**, à deux échelles | Les lois, en unités réelles, fixées à la naissance du monde puis gelées, et les matières (roche, sol, sable, vase, écorce, eau, neige). **La carte** : un continent de 8 × 5 zones de 250 km, entre 35 et 55° nord, l'océan à l'ouest ; un bilan d'énergie à la Budyko-Sellers, le vent, le cycle de l'eau, l'érosion et le karst ; trois bilans qui se referment (voir plus bas). **L'arène** : la mécanique d'un corps et la lumière et le son, sous les conditions que la carte donne à chaque habitat. |
| `biologie.js` | **biologie** | Un génome ouvert par représentant, qui **construit** un corps (le lot C, voir « La biologie ») : un axe de segments et un petit réseau de gènes régulateurs, exprimés selon la place sur l'axe, l'âge et les autres gènes ; ils font des membres (leur longueur, leur épaisseur, leur muscle, leur accroche, leur membrane), des plaques, des yeux, des oreilles, des fourches. Le développement en fait un **graphe anatomique** (des segments et des membres, leurs volumes et leurs masses, leurs articulations, leurs capteurs et leurs actionneurs), à deux âges, et de ce graphe vient le corps que l'arène connaît (sa masse, sa force, son accroche, sa vitesse, sa puissance d'émission, ce qu'il coûte). S'y ajoutent l'isolation, le métabolisme, la fécondité, la digestion, **le sexe** (la part des petits nés de deux parents), les 359 poids du cerveau et **sa façon d'apprendre** (six gènes). L'ancien génome plat (une masse, une liste d'appendices) reste pour l'ablation. Depuis le lot D : quatre tissus nouveaux (une glande, un pigment, une cavité, une réserve), un corps qui peut dépendre du milieu où il se développe, un cerveau dont la taille mute. |
| `arene.js` | **la petite échelle** | Un bout d'habitat de 8 m sur 5, vu de côté, le jour ou la nuit. Le sol, parfois une paroi, parfois de l'eau. Des plantes, des insectes aux règles fixes (ceux de l'eau viennent aux ondes graves), des **objets** (des pierres, des noix sous les arbres : une noix ne se mange qu'une fois sa coque cassée par un choc), et des **mandataires** : les bêtes des autres lignées, jouées d'après ce que le compilateur a publié d'elles. |
| `cognition.js` | **cognition** | Un réseau de neurones (25 entrées, de 4 à 20 neurones cachés selon le génome, 10 chez les ancêtres, 9 sorties, dont 3 de mémoire) qui voit, entend, touche, et agit par des primitives : exercer une force, s'accrocher, émettre, creuser, saisir ou lâcher ; au contact, il mange ce qu'il peut. **Il apprend pendant sa vie** (voir « La cognition ») : une enfance, puis l'âge adulte, où il est éprouvé. Une **expérience** dure 20 s ; une **évaluation**, deux scénarios, de jour et de nuit. |
| `populations.js` | **le moteur des populations** | Un moteur commun, qui compte des bêtes et non des individus, lieu par lieu, en énergie : la production des plantes (le modèle de Miami), le métabolisme de terrain (Nagy 2005), les adultes, les jeunes et la graisse de chaque espèce, la diète et ses reports, les chasseurs (leur gamme de tailles, les refuges de leurs proies, la charogne), la saison favorable et les naissances, la dormance et la torpeur, la place, les déplacements vers ce qui nourrit mieux, la migration, les années qui varient. Il fait vivre l'Europe de la v1 et Isle Royale (`europe.js`), et le monde V2 (`ecologie.js`) : les mêmes lois pour l'étalon et pour le monde. Depuis le lot D : les maladies, et, pour le monde V2, des plantes qui évoluent et un sol dont les nutriments limitent la pousse. |
| `europe.js` et `europe/` | **l'étalon Europe de la v1** | L'Europe de la v1 (575 lieux des terres et des eaux douces, 168 espèces, leur climat et leur état de départ, tirés du dépôt orvane par `europe/construire.js`) sur le moteur des populations, sans cerveaux ni joueurs, jugée par les tests du protocole ; et Isle Royale. |
| `ecologie.js` | **écologie** | Le monde V2 sur le moteur des populations : chaque zone est un lieu (sa végétation vient de son habitat, d'après les plantes de la v1 ; sa production, de son année moyenne ; son climat de la semaine, de la physique), chaque **représentant** (une variante d'une lignée) est une espèce, comptée en adultes, jeunes et graisse. Son corps donne sa masse, son métabolisme, son coût du froid, sa digestion, sa portée ; ce que la cognition a mesuré dans l'arène donne sa **capacité de prise** (ses taux, ce que vaut chaque prise, deux minutes et demie de quête effective par jour, l'abondance du lieu) et son risque, sa vulnérabilité de proie. Une guilde d'insectes (3 g) nourrit les insectivores. Les variantes d'une lignée partagent une niche (la place, les territoires). Le **tampon** des jeux (2 % au plus d'une population par cycle). |
| `compilateur.js` | **le compilateur du vivant** | Il éprouve chaque représentant qui compte par des **contrefactuels**, sur 8 scénarios appariés : muet, sourd, aveugle, sans accroche, sans creuser, sans bondir, sans saisir ; il évalue l'ancêtre de sa famille au même endroit ; et la même bête **naïve** (sans rien apprendre) et **grandie sans la tradition** des siens. Il dit ainsi d'où vient chaque capacité : innée, apprise ou transmise. Une capacité n'est révélée que si l'effet dépasse deux erreurs types et 20 %. Il signale aussi des **comportements observés**, sans nom : un geste ou un sens dont la bête vivrait mieux sans lui (*à contre-emploi*), une bête qui se tient près d'un repère (la rive, le pied de la paroi) ou l'évite, bien plus que son ancêtre. Il compile une **table de règles** (situation → gestes) qu'un jeu peut exécuter sans réseau, et en mesure la **fidélité**. Depuis le lot E : la **signature** de chaque bête (ce que lui coûte chacun de ses gestes et de ses sens, le jour et la nuit, contre son ancêtre éprouvé de même), sans catalogue ; ses **stratégies** (les enchaînements d'actes qui précèdent ses prises) ; un **arbre de décision** de huit feuilles au plus, rejoué et jugé ; des **épreuves hors échantillon** (chaque prétention éprouvée de nouveau sur huit scénarios neufs ; le journal ne garde que ce qui se réplique) ; ce qui a changé depuis l'ancêtre, et une phrase. Il publie l'**instantané** (le contrat `orvane-v2/1.0`, voir `CONTRAT.md`) : des fiches, pas de cerveaux. |
| `contrat.js` | **le contrat** | Ce que le monde publie pour les jeux (l'instantané) et ce qu'ils lui renvoient (les pressions), en deux schémas versionnés (`orvane-v2/1.0`, dans `contrat/`), avec un validateur sans dépendance, la migration des instantanés 0.5, et la lecture des pressions (réunies par lignée et par zone, sous le tampon). Voir `CONTRAT.md`. |
| `tampon.js` | **le tampon des jeux** (le lot J) | Les messages de pressions de tous les jeux deviennent ce que le monde applique, sous les règles du tampon de la v1, dont le code est repris : les retraits (par compte, la part d'un compte, la part d'un jeu, puis les 2 % du monde), ce que chaque population a vécu des joueurs (les rencontres, les prises, les blessures, les effarouchements, les nourrissages…, plafonnés par compte et ramenés à une activité normale), les libérations, les messages renvoyés comptés une fois, ce qui ne se lit pas écarté et compté. Un message des contrats 1.0 à 1.4 garde les règles d'avant. |
| `memoire.js` | **la mémoire des joueurs, mesurée** (le lot J) | Pour chaque troupeau que des joueurs rencontrent, des jeunes grandis dans sa tradition et avec les joueurs, éprouvés contre des jeunes de la même lignée grandis sans eux (la même enfance) : la méfiance (ils échappent plus à un joueur qui approche), l'habituation, l'attrait (les appâts), l'agressivité (le contact), la néophobie (le feu), la traque ; l'attitude par la règle de la v1. Les dispositions de la v1, de 0 à 1, publiées dans l'instantané (le contrat 1.5). |
| `joueurecrit.js` | **le joueur écrit des séries du lot J** | Au cycle 400, il choisit une proie, une lignée à nourrir et un chasseur parmi les plus nombreuses ; il chasse la proie au feu (cycles 500 à 700), nourrit l'autre (900 à 1 100), frappe le chasseur qui l'attaque (1 300 à 1 400), puis plus rien. Ses messages passent par le tampon, comme ceux d'un jeu. |
| `explorer.js` | **chercher ce qui n'a pas de nom** | Sur chaque lignée vivante, contre son ancêtre, sur 12 scénarios neufs : la batterie du compilateur, la mémoire coupée puis figée à sa moyenne (un souvenir, ou un simple réglage du réseau ?), les trajectoires (demi-tours, rive, paroi, bonds, salves d'émission), quand elle émet, les situations où ses règles diffèrent de celles de l'ancêtre, et ce qu'elle vaut comparée à lui. Il en tire des motifs mesurés, chacun avec sa preuve. Rien ne change le monde. |
| `lotc.js`, `lotd.js` | **les juges des lots** | Ils appliquent aux séries (et, pour les maladies, à l'Europe avec et sans) les critères que le protocole a scellés avant qu'elles tournent. |
| `ablations.js` | **changer une chose à la fois** | Refaire un monde, à départ égal, en changeant une seule chose (le coût d'apprendre, l'exploration de l'adulte, les saisons dans l'arène, le rythme des scénarios), et regarder ce que deviennent les gènes ; ou disséquer ce qu'apprendre fait aux bêtes d'une série. |
| `traducteur.js` | **un jeu** | Deux profils de jeu (vu de côté, vu de dessus) qui incarnent une fiche : une capacité dont ils connaissent les primitives est jouée, sinon un repli, sinon elle est signalée incompatible. |
| `parallele.js` | **plusieurs cœurs** | Un bassin de travailleurs (worker_threads) prend les évaluations d'une étape du cycle et les fiches du compilateur, chacun la suivante dès qu'il a fini. Le monde qui en sort est le même, au bit près, que sur un seul cœur (un étalon le vérifie). Sur cette machine (4 cœurs logiques, 2 physiques), un cycle va 2,2 fois plus vite. |
| `protocole.js` et `protocole.json` | **le protocole** | Les cibles et les tolérances des étalons, écrites avant qu'on les lance et scellées par une empreinte ; un étalon qui juge refuse de tourner si elles ont changé sans nouvelle version. Il reprend le protocole de la v1 (ses données, ses cibles, la nature de chaque test, ses tests réservés), dit ce qui s'applique déjà à la V2, et sépare les graines de conception (1 à 3) de celles de validation (11 à 20). |
| `observateur.js` | **un regard extérieur** | Les anomalies d'une série (des nombres qui n'en sont plus, des bilans qui ne se referment plus, une biomasse qui saute, un monde qui se vide, un budget dépassé), et la comparaison de deux versions d'un même monde (ce qui a changé, et le premier cycle où ils diffèrent). |
| `monde.js` | **le cycle** | Il fait parler les moteurs (détail plus bas), et garde les **traditions** : ce que les adultes de chaque lignée ont appris dans chaque habitat. |

### Un cycle (un mois du monde)

1. La physique avance la carte (le soleil, l'énergie, le vent, la pluie et la neige, les rivières, la matière), avec ce que la vie lui a fait au cycle d'avant : le couvert des plantes, les galeries, la chaleur des bêtes. Les conditions de l'arène de chaque habitat suivent ; quand elles changent vraiment, ses expériences sont à refaire.
2. Chaque zone reçoit le climat que la physique a calculé ce mois-ci ; ses normales (sa température et sa pluie, mois par mois) glissent avec lui, et sa production avec (le modèle de Miami ; presque rien dans une grotte, sans lumière). Si l'habitat d'une zone a changé, sa végétation change.
3. **L'expérimentation.** Pour chaque lignée, une ou deux variantes nouvelles. Chacune naît de six candidats : selon le gène du sexe de la mère, un candidat naît d'elle seule ou d'elle et d'une variante de sa lignée qui vit au même endroit et peut encore se croiser avec elle (il tient alors de l'un et de l'autre) ; puis il mute (corps, cerveau et façon d'apprendre ensemble). Un candidat dont le développement échoue (un corps hors des masses possibles) est une naissance qui n'aboutit pas. Les autres **grandissent** dans l'arène, avec leur corps de jeune, en partant de la tradition des leurs, puis sont éprouvés adultes sur les mêmes scénarios que leur parent. Le meilleur entre dans la population, à 2 % de la population d'origine, s'il vaut au moins 97 % de son parent ; les autres sont des naissances qui ont échoué. Tout cela se fait sous un **budget** de 120 évaluations par cycle : les nouvelles d'abord, puis celles qui arrivent dans un habitat inconnu, puis celles dont l'habitat a changé, puis, s'il en reste, une génération nouvelle des représentants qui n'ont pas grandi depuis deux ans (dans la tradition d'aujourd'hui).
4. L'écologie fait vivre les populations avec ce que l'arène a mesuré : quatre semaines du moteur des populations (les plantes qui poussent et se fanent, les insectes, ce que chacun mange et ce que les chasseurs prennent, la graisse, la saison des naissances, la faim, la torpeur, les déplacements). La sélection n'est écrite nulle part : une variante qui prend plus ou meurt moins croît plus vite que ses sœurs. La vie rend à la carte son couvert d'arbres, qui suit lentement ce que le climat permet et que le broutage retient.
5. **Les traditions.** Ce que les adultes d'une lignée ont appris dans un habitat (l'écart de leurs poids à leurs gènes, pesé par leur nombre) entre, à 10 % par cycle, dans la tradition de cette lignée là ; une tradition sans porteurs se perd. Une lignée fille part avec les traditions de sa mère.
6. Les lignées. Une lignée garde au plus 10 représentants établis (et 10 nouveaux venus, protégés 12 cycles) ; au-delà, le plus petit se fond dans le plus proche. Une part qui a dérivé loin du type de sa lignée (distance 1,2), et qui vit ailleurs que celle qui lui ressemble encore (chevauchement des zones sous 0,5), devient une lignée à part : une spéciation géographique. Une lignée sexuée (la plupart de ses bêtes naissent de deux parents) se sépare autrement : quand ses variantes abondantes forment des groupes qui ne se croisent plus (aucune paire à moins de 1,2), où qu'ils vivent. Une lignée sans bêtes s'éteint.
7. Tous les 25 cycles, le compilateur passe.

Quatre modes, pour comparer à départ égal : `complet` (corps et cerveaux évoluent, les bêtes apprennent et transmettent), `sans_apprentissage` (corps et cerveaux évoluent, aucune bête n'apprend de sa vie), `cerveaux_figes` (le corps évolue, le cerveau reste l'instinct de l'ancêtre et n'apprend rien : c'est le monde « sans cognition »), `sans_evolution` (rien ne mute, mais les ancêtres apprennent et transmettent : ce que la culture fait seule).

**Les ancêtres** : un rampeur (40 g, deux segments portant chacun une paire de membres, un peu d'accroche, une membrane qui vibre à peine), un brouteur (6 kg), un chasseur (9 kg), du même plan. Chacun est écrit avec deux gènes régulateurs, l'un exprimé partout (le corps), l'autre à la tête (les yeux, les oreilles) ; aucun gène ne lit l'âge (le jeune est l'adulte en petit) ; tous ont des petits de deux parents. Leur cerveau n'a qu'un instinct, câblé : approcher ce qui est petit, fuir ce qui est grand, à l'horizontale. Tout le reste part éteint (monter, s'accrocher, émettre, écouter, creuser, saisir), avec des poids faibles tirés au hasard. Tous apprennent un peu (apprentissage 0,1, exploration 0,5, imitation 0,2), aiment manger (0,6) et craignent la douleur (0,5).

## La cognition

**Apprendre.** Un cerveau ne fait pas que ce que ses gènes ont câblé. La règle (une perturbation des neurones de sortie, Fiete et Seung, 2006) : la bête explore, un bruit sur ses gestes qui dure quelques secondes, à la mesure de son gène d'exploration ; chaque connexion de sortie garde une trace (une seconde environ) de ce qu'elle a fait varier ; quand vient une récompense meilleure qu'attendu, les variations récentes se renforcent, pire qu'attendu, elles s'affaiblissent. Le moteur ne dit pas ce qui récompense : ce sont les **valeurs innées** de la bête, trois gènes (le goût de ce qu'elle mange, l'aversion d'une chute qui blesse ou d'une morsure, celle de l'effort). L'évolution choisit ce qui récompense ; la vie, ce qu'on en fait. Apprendre coûte (un cerveau plastique s'entretient).

**Grandir.** Avant d'être éprouvée, une bête vit une enfance dans son habitat (deux expériences, de jour puis de nuit), en apprenant ; adulte, elle explore trois fois moins et apprend encore, chaque expérience repartant de ses poids d'adulte. Ce qu'elle apprend ne passe jamais dans ses gènes.

**Transmettre.** Elle part des poids de son génome, plus une part (son gène d'imitation) de la **tradition** des siens dans cet habitat : ce que leurs adultes ont appris. Une tradition peut ainsi s'accumuler de génération en génération sans rien changer aux gènes, et se perdre quand ses porteurs disparaissent. C'est une abstraction de population : les jeunes ne regardent pas un adulte dans l'arène, ils héritent de ce que les adultes de leur lignée savent, là où ils naissent.

**Porter.** Une bête peut saisir un objet à sa portée, s'il n'est pas trop lourd pour sa prise (son accroche et un peu de sa force), le porter (il pèse avec elle) et le lâcher (il part avec sa vitesse). Une noix tombée d'assez haut, une pierre lâchée dessus, un corps lourd qui retombe sur elle cassent sa coque ; un sol mou absorbe le choc. Rien n'est écrit de ce qu'on peut en faire : se servir d'une pierre, lâcher une noix du haut d'un arbre, sauter dessus sont trois chemins possibles, aucun n'est programmé.

**Ce qu'en disent les étalons** (`etalons.js`, 3 quater) : une noix casse tombée de 2 m sur un sol de forêt, pas de 50 cm ; une pierre de 100 g lâchée de 18 cm la casse, pas sur la vase ; un pilote écrit à la main qui porte une pierre au-dessus d'une noix mange 73 amandes en 16 expériences, aucune sans saisir ; les trois ancêtres, dans trois habitats, prennent en moyenne 22 % de plus adultes que naïfs (de −6 à +164 %) ; sans plasticité, l'adulte fait exactement ce que font ses gènes ; sans valeurs, rien ne s'apprend ; six générations qui imitent passent de +18 % à +26 % sur une bête naïve, sans imiter elles retombent à +9 % ; le compilateur dit « innée » d'un leurre câblé et « transmise » du même leurre porté par une tradition.

**Une correction.** Jusqu'à cette version, trois entrées du cerveau (la vitesse verticale, la réserve, être enfoui) restaient à zéro : un commentaire mal placé avait avalé leur ligne de code. Les séries d'avant ont tourné sans elles.

## La biologie

**Un génome qui construit.** Depuis le lot C, le génome ne décrit plus un corps : il dit comment le faire. Un **axe** de segments (de un à huit), et un petit **réseau de gènes régulateurs** (huit au plus). Chaque gène s'exprime selon la place sur l'axe (de la tête à la queue), l'âge (jeune ou adulte) et les autres gènes (un réseau qu'on laisse se stabiliser en trois tours). Là où il s'exprime, ce qu'il fait s'additionne à ce que font les autres : une excroissance (au-delà d'un seuil, une paire de membres, ou un membre seul au milieu), sa longueur, son épaisseur, du muscle, de l'accroche, de la membrane, une plaque, un œil, une oreille, une fourche au bout, le volume du segment. Un même gène agit donc sur plusieurs parties ; un gène qui se **duplique** fait d'abord la même chose (les deux copies se partagent son effet), puis les copies dérivent et peuvent faire autre chose ; un gène peut se **perdre** ; un **segment** peut s'ajouter ou se perdre, et il porte ce que les gènes y expriment. Rien n'est nommé : une paire d'excroissances accrocheuses n'est pas « des pattes adhésives », une fourche n'est pas « une main ».

**Le graphe anatomique.** Le développement lit le génome à un âge et en fait un graphe : des segments (leur longueur, leur rayon), des membres attachés aux segments et des fourches attachées aux membres (leur longueur, leur rayon), leurs volumes et leurs masses (la chair à 1 050 kg/m³ ; une plaque pèse), leurs articulations (souples ou soudées entre segments ; en charnière ou en rotule pour les membres, selon leur muscle ; leurs degrés de liberté), leurs capteurs (la lumière, le son) et leurs actionneurs (le muscle, l'accroche, la membrane). **La masse n'est plus un gène** : elle vient des volumes. Du graphe vient le corps que l'arène et l'écologie connaissent : la force (comme une section de muscle), l'accroche et la membrane (comme une surface), la vitesse (la longueur des membres, le nombre de ceux qui portent), la carapace (la part de la surface couverte de plaques), ce que le corps coûte (comme un volume). Pour un membre moyen, ce sont les lois du génome plat d'avant : les ancêtres construits par le nouveau génome sont les mêmes corps qu'avant, à 0,05 % près, si bien que l'ablation compare deux génomes et non deux corps.

**Deux âges.** Le même programme, lu à l'âge jeune, fait le corps du jeune, huit fois plus léger que l'adulte (un choix, pas une mesure) : l'adulte en petit, ou tout autre chose si un gène lit l'âge (un jeune sans membres, une larve). L'enfance se vit dans l'arène avec ce corps, et ce que le jeune y prend fait sa capacité de prise et sa diète dans le moteur des populations : le jeune rampeur, 5 g, tire 91 % de sa diète des insectes, l'adulte de 40 g, 53 %. Les jeunes et les adultes d'une espèce mettent toujours leur énergie en commun ; ils ne mangent simplement pas la même chose. Ce que la bête apprend enfant, elle l'apprend avec son corps d'enfant : il passe moins bien à l'adulte (avec l'enfance vécue dans le corps adulte, les ancêtres adultes prennent 22 % de plus que naïfs ; dans leur corps de jeune, 10 %).

**Deux parents.** Un gène dit la part des petits nés de deux parents. Le sexe a son coût, que le moteur compte (une bête sexuée sur deux est un mâle, qui ne porte pas de petits : une lignée qui s'en passe a jusqu'à deux fois plus de mères) et son effet : un candidat nouveau peut être la **recombinaison** de sa mère et d'une variante de sa lignée qui vit au même endroit (chaque gène vient de l'un ou de l'autre ; les gènes régulateurs se croisent par rang ; le cerveau par neurone entier), puis il mute. Deux variantes à plus de 1,2 l'une de l'autre ne se croisent plus, et une lignée sexuée dont les groupes ne se croisent plus se sépare, même au même endroit.

**Ce que le compilateur en dit.** Quand le plan du corps n'est plus celui de l'ancêtre, il éprouve la même bête adulte sans chacune de ses structures (une paire de membres, un membre seul, les fourches) et dit si elle sert ; une structure nouvelle qui sert entre au journal. La fiche publie le graphe, adulte et jeune, la métamorphose, ce que mange le jeune, le sexe (le contrat passe à `orvane-v2/0.2`).

**Ce qu'en disent les étalons** (`etalons.js`, sections 2, 4 et 5) : l'hérédité ; une mutation écarte peu ; les gènes et les segments se dupliquent et se perdent ; une duplication seule ne change presque rien au corps ; les lois d'échelle ; un segment de plus porte une paire de membres de plus, qui pèse et coûte ; la masse est celle des volumes ; les ancêtres sont ceux du génome plat ; un gène qui lit l'âge fait une larve sans membres ; la recombinaison tient des deux parents ; le coût du sexe (à corps égal, la jumelle sans mâles finit l'année plus nombreuse : 919 contre 696) ; les jeunes ne mangent pas comme les adultes ; une lignée sexuée dont deux groupes ne se croisent plus se sépare au même endroit, une lignée asexuée non ; sans aucun membre, un brouteur prend 54 % de moins, et le compilateur dit quelle structure est nouvelle.

**Les tissus nouveaux (le lot D).** Le génome de développement a quatre tissus de plus, que les ancêtres n'expriment pas. Ils s'expriment par segment, comme les autres :
- une **glande** fait une toxine, qui coûte à fabriquer (jusqu'à 30 % de l'entretien de base) ;
- un **pigment** change le contraste de la bête contre son milieu : de 0,4 (un camouflage) à 1,6 (une couleur vive), contre 1 sans lui ;
- une **cavité** interne est une panse : les fibres y fermentent, la bête digère mieux les plantes, et la panse pèse ;
- une **réserve** de graisse pèse, et triple, au plus, ce que la bête met de côté pour l'hiver.

**Les couleurs et les toxines.** Dans l'arène, un prédateur voit une bête selon son contraste. Une proie toxique et voyante, les chasseurs ont appris à l'éviter, en population (Ruxton et al. 2004) : chacun qui arrive l'évite avec une probabilité égale à sa toxine, multipliée par son contraste rapporté au plus vif. Une proie toxique et camouflée, ils la reconnaissent mal. Dans le moteur, les chasseurs se détournent de même des proies toxiques qu'ils voient bien, et une proie toxique nourrit mal qui la mange. Le compilateur éprouve chaque tissu : la même bête adulte sans lui, dans l'arène, et ce que vaut son bilan d'énergie.

**La plasticité du corps.** Un gène régulateur peut lire le milieu où le corps se développe : la température de son habitat, de 0 à −5 °C à 1 à 25 °C, comme il lit déjà la place et l'âge. La même variante a alors un corps par habitat :
- l'arène éprouve chaque corps dans le sien ;
- le moteur des populations prend celui du milieu où la variante est née (une limite : une seule masse par espèce) ;
- le compilateur compare la bête au corps qu'elle ferait dans le milieu opposé.

**Un cerveau qui grandit.** Le nombre de neurones cachés mute, de 4 à 20 (les ancêtres en ont 10). Un neurone qui naît reçoit des entrées faibles au hasard et rien vers les sorties : il ne change d'abord rien, puis il dérive. Un neurone qui se perd s'efface. Le cerveau est un tissu cher (Aiello et Wheeler 1995) : chaque neurone de plus ou de moins coûte ou épargne 0,6 % de l'entretien de base. Les ancêtres restent ceux d'avant, au bit près, dans l'arène comme dans leurs coûts (un étalon le vérifie).

**Le corps dans l'eau (le lot M, M3).** Une arène d'eau est pleine jusqu'à sa surface (un lac : 3 m ; une rivière : 1,5 m, et son courant ; le large : 5 m ; sous la banquise, la glace ferme la surface, sauf à ses trous). Ce qui s'y passe :
- **ce qui pousse** : la force du corps, par ses membranes qui battent (une palme, une nageoire : rien ne les nomme), et par un axe souple de plusieurs segments qui ondule. Sans membrane, un corps pagaie avec 15 % de sa force ;
- **ce qui porte et freine** : l'eau porte un corps selon sa densité contre la sienne (la chair est un peu plus lourde, une plaque beaucoup, l'air des poumons fait flotter) et le freine comme le carré de sa vitesse (résolu de façon implicite : un pas de 0,1 s est long pour une traînée) ; le courant l'entraîne. Au fond, un corps à pattes que l'eau porte peu y marche aussi ;
- **respirer** : un gène de la physiologie, comme l'isolation, dit la part que l'eau prend de sa respiration. Ce qui respire l'air tient sous l'eau un temps qui croît avec sa taille (6 s × m^0,25 dans l'arène, qui va vite), puis doit remonter ; ce qui respire l'eau suffoque à l'air. À bout de souffle, la bête souffre ; quatre secondes de plus, elle meurt. Les ancêtres de la terre ont ce gène à 0, et il peut muter ;
- **ce qu'on y trouve** : des algues au fond, du plancton qui dérive dans la colonne d'eau (le végétal compte comme des plantes, les petites bêtes comme des insectes), et des proies et des prédateurs qui nagent : un prédateur, dans l'eau, prend à toute hauteur ;
- **entendre** : le son va dans l'eau (la physique des ondes le savait déjà).

Un corps de poisson (des membranes, un axe de quatre segments) file à 3,7 m/s, et à 1,8 sans ses membranes ; au plateau, il prend 0,88 bouchée par seconde, le brouteur de terre 0,02. Hors de l'eau, le poisson suffoque ; le petit rampeur de terre se noie, le brouteur flotte. L'ablation : `corps_eau: false` (l'eau d'avant, qui ne fait que freiner).

**Ce que cette biologie ne fait pas.** L'arène garde un corps ponctuel : la place d'un membre sur l'axe ne compte pas (une paire à la tête vaut une paire à la queue), et une articulation n'y bouge pas ; ses degrés de liberté sont publiés, pas simulés. Pas d'organes de types nouveaux (le lot D) : les tissus sont ceux qu'on a dits. Les tissus du lot D sont écrits d'avance : une glande, un pigment, une cavité, une réserve, pas un organe d'un type vraiment nouveau. Le cerveau change de taille, pas d'architecture. La recombinaison se fait entre représentants, pas entre individus : pas de flux de gènes continu entre les variantes qui vivent ensemble, seulement les candidats nés de deux parents. La compatibilité est un seuil : une seule mutation à grand effet (un segment perdu) fait une espèce, là où une compatibilité graduelle (moins de petits viables avec la distance) serait plus juste. Un candidat entre sur ce que l'arène mesure, qui ne voit pas le coût du sexe. Pas de dessin du graphe (le lot F).

## L'écologie

**Un seul moteur.** Le monde V2 vit sur le moteur des populations que l'étalon Europe de la v1 juge (`populations.js`) : les mêmes lois pour les vraies espèces de l'Europe et pour les bêtes inventées du monde V2. Chaque zone de la carte y est un lieu, chaque représentant une espèce ; un cycle du monde (un mois) fait quatre semaines du moteur.

**Ce qu'une zone apporte.** Sa végétation vient de son habitat, d'après les plantes de la v1 (la plaine prend celle de la prairie, la falaise et la grotte celle de la montagne, le marais et la forêt la leur) : des feuilles, des graines, des fruits, du nectar, caducs ou persistants. Sa production vient de son année moyenne (le modèle de Miami, d'après ses normales de température et de pluie, qui glissent avec le climat que calcule la physique ; il en reste 5 % dans une grotte, sans lumière). Les plantes poussent et se fanent selon la semaine.

**Les plantes (le lot H, `flore.js`).** Depuis le lot H, ce ne sont plus une végétation écrite d'avance pour chaque habitat, mais des **lignées de plantes** :
- **Les fondatrices** sont les 41 formes de terre de la v1 : le conifère, le palmier, la bruyère, les hautes herbes, le lichen des rennes, le cactus… Chacune a son port, sa hauteur, sa repousse, son feuillage, ce qu'elle donne, ses caractères, et les fenêtres de sa niche sur les axes d'un lieu (la chaleur, l'eau, l'altitude, le couvert), lues sur le climat de chaque zone.
- **La place.** Dans une zone, chaque port a la place que le climat lui donne : les arbres, la canopée que l'eau et l'été permettent (la règle du lot G) ; les buissons et les herbes, ce que l'eau laisse sous la canopée ; les roseaux, l'eau de surface ; les lichens, le froid ; les succulentes, le sec et le chaud ; les champignons, l'ombre humide.
- **Le partage.** Les lignées d'un port se disputent sa place d'autant plus que leurs niches et leurs hauteurs se ressemblent (une concurrence de Lotka et Volterra) : deux formes différentes vivent côte à côte, deux formes pareilles s'excluent.
- **Ce que donne la zone** (des feuilles, des graines, des fruits, du nectar, caducs ou persistants) est ce que donnent ses plantes, pesées par leur place. **Son couvert d'arbres** est la canopée de ses arbres.
- **Elles évoluent.** Une population donne parfois une lignée fille, d'une autre forme du même port, ou de la même forme avec une niche rapprochée de la zone où elle naît, un caractère de plus, une défense qui dérive. Elles gagnent les zones voisines (pas par la mer), et une lignée sans population s'éteint.
- **La défense des feuilles** que lit le moteur (le lot D) est désormais celle des lignées : là où l'on broute, les plantes défendues gagnent la place.
- **Le feu** (`physique/carte.js`, `risqueFeu`) prend une zone quand il y a de quoi brûler (ses herbes et ses buissons), un sol sec, de la chaleur. Il tue des arbres et des buissons ; l'herbe reprend la place, puis le buisson, puis l'arbre. Il garde les savanes ouvertes. L'eau qui couvre une zone (un marais) noie ses herbes et ses buissons, pas ses roseaux.
- **Les ablations** : `flore: 'production'` (la végétation de chaque habitat, et un couvert qui suit le climat, comme au lot G), `plantes: 'fixes'`, `feu: false`, `sinistres: false`. L'herbier est publié au contrat 1.2.

**Les eaux (le lot M, `ecologie.js`).** Les eaux sont des lieux du moteur des populations, à côté des zones de terre :
- **une eau douce par zone de terre**, que sa physique fait lac (l'eau de surface qui reste), rivière (le courant), torrent (une rivière froide qui descend vite) ou delta (une grande rivière qui se jette dans la mer). Sa surface est celle de son lac ou de son lit ;
- **chaque zone de mer**, avec l'habitat que lit la carte (la banquise, la mer froide, le récif, le plateau, le large).

Comment elles se tiennent :
- une eau douce est dans la cellule de sa zone : une bête passe de l'une à l'autre sans voyager, si son corps le lui permet ;
- elle touche les eaux des zones voisines. Le passage est libre là où la rivière coule de l'une à l'autre (sa sortie principale, la plus forte pente), et il ne passe que 3 % des bêtes d'un bassin à l'autre ;
- elle touche la mer de ses côtes : l'estuaire, où l'eau salée en arrête 80 %.

Leur production est celle des algues et du plancton : la chaleur, la lumière, et presque rien sous la glace. Une bête d'eau y mange des algues (des feuilles) et du plancton (« filtrat »), pas de graines ni de fruits ; ses petits naissent à la saison de la pousse.

Où un corps peut vivre se lit sur l'arène : une eau, là où il a été éprouvé sans s'y noyer ; une terre, sauf là où il suffoque. Une bête explore les milieux voisins de ceux où elle vit : l'eau de ses zones, la mer de ses côtes, et, pour une bête d'eau, la terre de ses eaux. Les ablations : `eaux: false`, `fondateurs_eau: false`.

**Les plantes d'eau (le lot M, M4, `flore.js`).** La flore du lot H a un port de plus, l'algue, et six fondatrices de plus : les formes d'eau de la v1, le varech, l'herbier marin, l'algue des glaces (la mer), le nénuphar et la lentille d'eau (l'eau douce), le plancton (partout). Dans chaque eau, elles se partagent la place que lui donnent sa lumière (moins au large et dans un torrent) et sa glace ; elles poussent avec la chaleur, se séparent, gagnent les eaux qu'elles touchent (une plante de mer ne monte pas en eau douce, ni l'inverse), et ce qu'elles donnent fait ce que les bêtes de l'eau y mangent. Une plante de terre ne vit pas dans l'eau, ni une algue sur la terre. L'ablation : `plantes_eau: false` (des algues écrites d'avance).

**Les ancêtres des eaux (le lot M, M5).** Trois bêtes nées pour l'eau, comme les trois de la terre :
- **le brouteur des algues** (500 g) ;
- **le chasseur de pleine eau** (3 kg) ;
- **le fouilleur du fond** (400 g, une carapace, des pattes qui marchent au fond).

Elles respirent l'eau ; leurs membranes battent, au bout de membres courts ; leur instinct sait monter et descendre vers ce qu'elles voient. Il n'y a pas de filtreur : dans la v1, une moule ancêtre a fait 52 lignées sur 70. Elles partent dans les eaux où la production est, et leur hasard est à part : les ancêtres de la terre ne changent pas.

**Le lot I, la diversité (fait, éteint par défaut).** Ce que le lot I ajoute au moteur, chaque pièce derrière son interrupteur :
- **les fondateurs de la v1** (`fondateurs: 'v1'`, `v1.js`) : les 300 lignées vivantes de la v1, incarnées, chacune dans les lieux qui répondent à ses biomes ; leurs chasseurs partent ensemble à une part de la biomasse des autres (`chasseurs_part` : 0,11, celle de la v1) ;
- **l'ordonnanceur** (`ordonnanceur: true`) : les naissances éprouvées d'un cycle se partagent entre les lignées, selon leur effectif et avec un plancher ; les représentants d'une lignée suivent son effectif ;
- **plus de plafond** (`lignees: null`) pour les bêtes, et un plafond par milieu pour les plantes ;
- **ce qui faisait exclure** (I0, `resultats/lot-i0.md`), corrigé :
  - `diete: 'mangee'` : la part de chaque catégorie de mets suit ce que la bête a vraiment mangé dans le monde, et non plus seulement ce qu'elle sait prendre dans l'arène (un brouteur qui y attrape de petites bêtes n'y devient plus à moitié chasseur) ;
  - `territoires: 'chair'` : la limite des territoires d'un chasseur ne pèse que sur la part de chair qu'il a mangée ;
  - `insectes: 'guilde'` : la guilde des insectes ne disparaît plus sans retour (son refuge se mesure sur sa biomasse de départ, et chaque zone reçoit des insectes de la région).

**Ce qu'une bête apporte.** Son corps (`biologie.js`) donne sa masse, son métabolisme (la loi de Nagy, multipliée par ce que coûtent son métabolisme et ses organes), le coût du froid (selon son isolation), sa digestion (une bête qui digère mal les plantes en tire moins), sa portée (sa fécondité) ; sa masse donne sa longévité et sa maturité. **Ce que la cognition a mesuré dans l'arène** fait sa capacité de prise : ses taux de prise par seconde (des plantes, des insectes, des proies), ce que vaut chaque prise, deux minutes et demie de quête effective par jour (un temps que les feuilles, les graines et les fruits se partagent, puisque l'arène ne mesure qu'un taux pour les plantes), et l'abondance du lieu rapportée à sa moyenne, par une réponse qui sature (une bête rassasiée ne prend pas plus). Son risque mesuré (ses morts dans l'arène) fait sa vulnérabilité de proie. Sa diète suit ce qu'elle sait prendre, dans les habitats où elle vit.

**Ce que le moteur fait.** Les adultes, les jeunes et la graisse ; la saison favorable, lue sur la pousse, et les naissances ; la faim ; les chasseurs, leur gamme de tailles (seuls, deux fois leur masse ; en meute, douze), les refuges de leurs proies, la charogne ; la torpeur ; la place (5 % de la production des plantes) et les territoires (un tiers de ce que les proies peuvent donner), partagés entre les variantes d'une même lignée ; les déplacements vers ce qui nourrit mieux. Une guilde d'insectes (3 g, les insectes de l'arène) vit des feuilles, du nectar et des débris, et nourrit les insectivores. **Le couvert d'arbres** (ce qui fait d'une zone une forêt ou une plaine) tend, en une quarantaine d'années (le temps qu'il faut à une prairie laissée à elle-même pour redevenir forêt en Europe tempérée), vers ce que le climat permet : la pluie (de 100 à 650 mm par an, le couvert maximal croît avec elle, au-delà elle ne le borne plus : Sankaran et al. 2005) et un été assez chaud (le mois le plus chaud au-dessus de 10 °C, la limite des arbres de Köppen) ; le broutage le retient (à l'équilibre, ce couvert divisé par 1 + 2 × la part des feuilles broutée ; ce 2 est choisi). Les bêtes qui vivent enfouies creusent des galeries, comptées par km² : elles aident l'eau à s'infiltrer, et n'ouvrent pas de grottes.

**Les maladies (le lot D).** Chaque vertébré a sa maladie, et chaque lignée du monde V2 la sienne, que ses variantes partagent. Dans chaque lieu, une part des bêtes est malade et une part immunisée (un modèle SIRS) :
- la maladie se transmet selon la densité des malades par km² ;
- elle guérit, ou tue une part de ceux qu'elle prend (un quart de la guérison), et ses morts vont à la charogne ;
- l'immunité s'efface en dix durées d'infection ;
- ses temps suivent ceux de l'hôte, en masse^-1/4 (De Leo et Dobson 1996) : onze jours pour un campagnol, cent sept pour un cerf ;
- la transmission est telle que la maladie s'installe dès que la densité de l'hôte dépasse la moitié de celle que la loi de Damuth donne à sa masse (un choix : R0 = 2 à cette densité) ;
- les bêtes qui se déplacent portent leur maladie ; un oiseau qui revient de migration revient sain ;
- un malade sur un million reste là où vit l'hôte (la maladie survit chez des porteurs que le moteur ne compte pas).

L'étalon Europe a été rejugé avec elles (voir « Ce que ça donne »).

**Les plantes qui évoluent (le lot D, le monde V2).** Dans chaque zone, la végétation est un mélange de six défenses, de 0 à 1 (des toxines, des fibres). Une plante défendue :
- pousse moins (une défense entière coûte un quart de la pousse) ;
- est moins prise : on mange d'abord les plantes tendres ;
- nourrit moins (60 % de moins pour une défense entière) qui ne la détoxifie pas. Les bêtes ont un gène de détoxication, qui coûte un dixième de leur entretien de base.

Les parts de chaque défense se déplacent selon ce qu'elle rapporte, compte tenu de ce qui est brouté là, avec un peu de mutation entre défenses voisines. Avec ces choix, une défense ne paie que si plus d'un tiers environ de la pousse est brouté. L'Europe garde sa végétation d'aujourd'hui.

**La matière (le lot D, le monde V2).** Chaque zone a un sol et ses nutriments, comptés comme de l'azote :
- **ce qui entre** : l'air apporte 500 kg par km² et par an ; la roche, altérée par la pluie, jusqu'à 1 000 de plus ;
- **ce qui sort** : l'eau qui ruisselle en emporte une part vers l'aval (la carte dit où va l'eau), ou hors du continent ;
- **la pousse** : celle du climat (Miami), limitée par une saturation rapportée au sol moyen des dix premières années (quand le monde est encore presque vide). Les sols pauvres poussent moins, les riches plus (jusqu'à deux fois) ;
- **ce qui revient au sol** : la litière, le plancton et la charogne rendent leurs nutriments en se décomposant ; les bêtes rendent tout de suite ce qu'elles mangent et ne gardent pas (la chair en porte 3 %), là où elles sont.

Le bilan se referme, à un millionième de milliardième près à chaque cycle.

**Ce qu'en disent les étalons** (`etalons.js`, 4 et 4 ter) : le moteur est déterministe ; ce que les chasseurs prennent, les proies le perdent, au kilo près ; le tampon des jeux ; les variantes et la guilde d'insectes sont des espèces du moteur ; et deux jumelles, au même corps et au même endroit, dont l'une prend trois fois moins dans l'arène : quand la quête limite, la meilleure finit l'année plus nombreuse.

**Ce que cette écologie ne fait pas.** La sélection de l'adresse est faible quand les bêtes sont rassasiées : la réponse sature, et une variante qui prend mieux ne vit mieux que quand la nourriture manque (l'hiver, une zone pleine). Une variante nouvelle entre dans la population si elle vaut, dans l'arène, au moins 97 % de son parent : ce tri-là reste celui de l'arène, pas du moteur. Les insectes ont une masse fixe et n'évoluent pas ; les plantes n'évoluent que par leur défense (le lot D). Pas de gestation, pas de glace (ce que l'étalon Europe dit encore de faire). Jusqu'au lot D, la capacité de prise était comptée mets par mets, si bien qu'un mangeur de plantes avait trois fois sa quête : c'est corrigé (`resultats/quete.md`), et l'ancien comptage reste une ablation (`quete_mets: 'par_mets'`).

## La physique

Le module `physique.js` réunit quatre fichiers (`physique/lois.js`, `carte.js`, `mecanique.js`, `ondes.js`). Ce qu'ils font, et d'où viennent leurs lois :

**L'énergie.** Chaque zone a une enthalpie (d'où sa température) ; un cycle la fait évoluer en quatre sous-pas par le bilan de Budyko et Sellers : le soleil reçu (l'insolation d'un jour selon la latitude et la déclinaison, d'où aussi la durée du jour), moins ce que renvoient les nuages et le sol (l'albédo des matières, du couvert, de l'eau, de la neige) ; le rayonnement infrarouge A + B·T, la température ramenée au niveau de la mer (la montagne y perd 6,5 °C par kilomètre) ; l'échange avec le reste de la planète γ·(T̄ − T), qui refroidit le sud du continent et réchauffe le nord ; la diffusion entre voisines ; la chaleur que le vent porte vers l'aval ; l'air marin, à l'ouest ; la chaleur latente (l'eau qui s'évapore refroidit, la pluie qui tombe réchauffe, la neige qui fond consomme) ; la chaleur des bêtes (réelle, minuscule à cette échelle).

**Le vent.** Un vent dominant (sur le continent du lot G, celui de la latitude : les alizés, l'ouest, l'est polaire ; plus bas), et l'air qui va du froid (haute pression) vers le chaud (basse pression).

**Les montagnes (le lot M, M0).** Ce que la chaleur, la pression et le vent comparent d'une zone à l'autre est la température potentielle, ramenée au niveau de la mer, comme le rayonnement le faisait déjà. Avant, la diffusion, le vent et le transport de Budyko tiraient chaque montagne vers la plaine d'à côté : on n'y perdait que 1,4 à 1,6 °C par kilomètre de montée, et des forêts poussaient sur des sommets de 3 500 m. On y perd maintenant de 5 à 9 °C (l'étalon : entre l'air humide qui monte et l'air sec). Trois règles vont avec :
- **la neige ne blanchit que ce que les arbres ne couvrent pas** : une taïga enneigée reste sombre ;
- **la toundra se lit sur l'été** : le mois le plus chaud sous 10 °C, la limite des arbres de la Terre, et non plus une année sous 0 °C ;
- **les tempêtes brassent l'air des côtes avec la mer**, par chaque côté qui y donne, comme la chaleur, et plus seulement sous le vent.

**La mer (le lot M, M1).** Chaque case de mer de la grille est une zone de mer (`carte.mers`) :
- **sa profondeur** vient de sa distance à la terre : le plateau (120 m) le long des côtes, la pente, puis le large ;
- **sa température** est celle d'une couche de mélange de 50 m. Les courants et la mer profonde la ramènent vers la température de sa latitude (15 W/m²/K, en quatre mois environ). Elle échange sa chaleur avec chaque côte qui la borde : une mer près d'une terre froide se refroidit ;
- **la banquise** : sous −1,8 °C, la chaleur qui manque fait de la glace, qui fond d'abord quand la mer se réchauffe. La glace isole : la chaleur de la mer ne passe plus qu'à travers elle (un mètre n'en laisse passer que 1,5 W/m²/K, contre 6), et l'air qui en vient porte moins de vapeur ;
- **ses habitats** se lisent sur son année : la banquise, la mer froide (sous 8 °C), le récif (le plateau chaud), le plateau, le large.

Une côte échange désormais sa chaleur et sa vapeur avec la mer qui la borde, et non plus avec la mer de sa latitude. La mer reste hors des trois bilans de la carte : elle en est le dehors, comme avant. Au banc du climat, avec elle, l'Arctique tombe à −8 °C (la Terre : −8) au lieu de −4,4, et les plaines suivent la Terre dans les 11 bandes.

Les ablations : `chaleur: 'brute'`, `neige: 'partout'`, `toundra: 'annee'`, `brassage_cotes: false` ; `mer: 'bord'` (la mer d'avant, sans état). Au banc du climat, les plaines suivent les terres de la Terre dans 9 bandes de 5° sur 11, la pluie dans 7 (contre 4). Les bandes de 32,5 et 47,5° sont à moitié faites de montagne : la chaîne qui traverse le continent y passe.

**L'eau.** L'évaporation (selon la chaleur, l'eau de surface, l'eau du sol et les racines du couvert) ; l'air porte son humidité d'une zone à la suivante sous le vent, en dix sous-pas (il traverse le continent plusieurs fois par mois), l'air marin entre à l'ouest ; au-delà de la saturation (Clausius-Clapeyron : 6,4 % de plus par degré), l'excès tombe, et des averses quand il fait chaud ; en neige sous zéro, qui fond au-dessus ; l'eau s'infiltre, draine, ruisselle vers la voisine la plus basse (le niveau de l'eau compte), fait des rivières qui quittent le continent par ses bords ; un barrage (une retenue) la garde. Ce qui en sort sans l'avoir programmé : l'ombre pluviométrique derrière les montagnes, les marais dans les bas-fonds.

**La matière.** L'eau qui coule emporte un peu de sol (selon sa pente, son érodabilité, et moins sous un couvert) et le dépose plus bas, en sable ; un sol noyé devient vase ; la pluie creuse la roche (le karst) et les cavités s'effondrent en siècles ; les bêtes qui creusent ouvrent des cavités et des galeries, qui aident l'eau à s'infiltrer.

**Les trois bilans.** À chaque cycle, ce qui est là, moins ce qui était là, moins ce qui est entré, plus ce qui est sorti, vaut zéro : pour l'énergie (la chaleur latente de la vapeur et de la neige comprise), pour l'eau (le sol, la surface, la neige, l'air), pour la matière. Le pire écart, sur dix ans et trois cartes sans vie : 2·10⁻¹² ; sur les trois séries de 2 000 cycles, avec la vie : 2·10⁻¹¹ (l'arrondi des nombres).

**L'arène d'un habitat** vit les conditions moyennes, sur l'année, des zones de cet habitat : leur température, leur vent (moins sous un couvert, nul dans une grotte), leur lumière, leur sol (le mélange de ses matières, et s'il est mouillé), la paroi (une roche, une écorce, et son humidité), la profondeur et le courant de l'eau. La saison, elle, passe par l'écologie : le coût du froid, la durée du jour, la pousse des plantes. Dans l'arène :
- un sol mouillé tient moins ; une roche sèche porte une accroche, une roche de grotte mouillée beaucoup moins, une écorce entre les deux ;
- un sol mou amortit les chutes, une roche renvoie (un rebond), l'eau accueille ; on ne creuse pas la roche, et creuser un sol dur coûte ;
- dans l'eau plus profonde que sa taille, une bête nage, lentement, et le courant l'emporte ;
- le feuillage cache ce qui est loin et étouffe les sons ; le vent porte le son sous le vent, le freine contre lui, et son bruit couvre les sons faibles ; les insectes, qui ne font pas leur chaleur, bougent moins au froid, et le vent emporte ceux qui volent ;
- l'écho revient des corps (selon leur section) et des surfaces (la paroi, le sol, l'eau) ; celui qui revient avant la fin du cri est couvert (à moins de 13,6 cm à 15 °C, plus loin quand il fait chaud : le son va plus vite).

**Le corps et la chaleur.** Sous 20 °C, un corps paie pour rester chaud, d'autant plus qu'il est petit (la déperdition va comme la surface, le métabolisme comme la masse à la puissance ¾) et d'autant moins qu'il est isolé (un gène : un pelage, de la graisse, qui coûte à entretenir) ; au-dessus de 32 °C, la chaleur coûte aussi.

**Ce qu'en disent les étalons** (`etalons.js`, sections 1 et 1 bis) : la chute (sa durée, son énergie), les sols qui blessent ou amortissent, la paroi sèche ou mouillée, la gravité commune aux deux échelles, creuser, nager, le courant ; le son, le vent, le feuillage, l'écho et son masquage ; le froid ; une carte fermée qui garde son énergie, son eau et sa matière ; les bilans d'une carte ouverte ; un climat plausible sans vie ; l'équilibre radiatif retrouvé au vingtième de degré quand on coupe les transports ; les saisons et la durée du jour ; le vent vers une dépression ; l'ombre d'une crête ; un barrage ; la vie qui modifie la carte ; l'arène qui vit les conditions de ses zones.

**Le continent (le lot G, `REMPLACER-LA-V1.md`).** La carte n'est plus la petite grille de 8 × 5 zones entre 35 et 55° nord. C'est un continent d'environ 200 zones de 250 km, de 15 à 70° nord, sur une grille de 12 × 22 cases, la mer autour.
- **La terre** : un bruit à trois échelles, moins une marge au bord ; les trois quarts de la grille sont de la terre. Si toute la terre se tient, un détroit détache une île de quatre zones.
- **Le relief** : deux ou trois chaînes de montagnes (de 1 800 à 3 900 m), que des cols entaillent, et un relief de fond.
- **La mer** entoure le continent. Elle échange sa chaleur avec chaque zone qui la borde, côté par côté, et son air humide y entre. Sa température suit la latitude comme celle des mers de la Terre : environ 26 °C par 15°, 14 °C par 45°, 2 °C par 70°.
- **Les vents des latitudes** : les alizés de l'est sous 30°, l'ouest de 30 à 66°, l'est polaire au-delà.
- **Trois lois de pluie** :
  - la subsidence de Hadley, vers 27° : l'air qui redescend garde sa pluie, d'où les déserts des tropiques ;
  - la pluie des fronts, de 35 à 65° : les dépressions font tomber une part de la vapeur sans attendre la saturation ;
  - le brassage des tempêtes : la vapeur va d'une zone à sa voisine plus sèche.
- **Le calage** : le transport de Budyko est à 2,0 W/m²/K (3,81 sur la petite carte). Il est calé, avec la subsidence et les fronts, sur la température et la pluie des terres de l'hémisphère nord par bandes de 5° (`climat.js`).
- **La petite carte d'avant reste une ablation** (`lois: { carte: 'petite' }`) : avec les cinq habitats et sans barrières, elle refait le monde d'avant au bit près (un étalon le vérifie).

**Les habitats (le lot G).** L'habitat d'une zone se lit sur son état de l'année, dans cet ordre :
1. la roche ou l'eau : une grotte (le karst), un glacier (sous −8 °C, la neige qui reste), un marais (100 mm d'eau en surface ; une mangrove sur une côte tropicale) ;
2. le relief : les sommets (au-dessus de 2 600 m), la montagne (de 1 500 m), une falaise (un front de 900 m de dénivelé, rocheux) ;
3. une côte basse et sableuse ;
4. le couvert d'arbres : la taïga (sous 3 °C), la jungle (au-dessus de 20 °C et de 1 500 mm), sinon la forêt ;
5. à découvert, le climat (Whittaker 1975) : la toundra (sous 0 °C), le désert ou le désert froid (sous 250 mm), la savane (au-dessus de 20 °C), la steppe (sous 450 mm), le maquis (chaud et sec), la lande (fraîche et très arrosée), sinon la prairie.

Chaque seuil a sa marge (une hystérésis). Le couvert d'arbres que le climat permet se lit sur un indice d'aridité : la pluie rapportée à ce que l'air peut évaporer. Sous les tropiques, il redonne la règle des savanes (650 mm pour une forêt pleine) ; au froid, 300 mm font une taïga.

Chaque habitat a son arène : sa disposition (`arene.js`, ses plantes, ses insectes, ses pierres et ses noix, sa paroi, son eau), et un sol où la neige qui reste fait sa part (la glace aussi, sur un glacier). Les cinq habitats d'avant restent une ablation (`lois: { habitats: 'cinq' }`).

**Les barrières (le lot G).** Une bête de terre ne passe pas la mer : une zone n'a pas de voisine de l'autre côté. Une haute chaîne ne se passe qu'à ses cols : au-dessus de 1 200 m, la part des bêtes qui passe d'une zone à l'autre se perd (à 2 400 m, il en passe 18 %). Un grand fleuve en arrête jusqu'à la moitié. C'est l'ablation `barrieres: false` (`ecologie.js`).

**Ce que la physique ne fait pas.** Pas de vrai écoulement de l'atmosphère (un vent par zone et par mois, pas de dynamique des fluides) ; un seul niveau de température par zone (le sol et l'air ensemble) ; pas de nuages calculés (un albédo de nuages fixe) ; des rivières d'une zone à l'autre, pas de lit ; l'arène est en deux dimensions, vue de côté, et son décor (la place de la paroi, de l'eau) dépend de l'habitat, pas de la zone ; le son arrive sans délai (à 8 m, son retard est sous le pas de temps), si bien qu'une bête ne peut pas distinguer un écho proche d'un écho lointain — dans une grotte, l'écho de la paroi égare un écholocateur ; les constantes du climat (la capacité thermique, l'évaporation, la convection) sont réglées pour un climat tempéré plausible, pas mesurées.

## Lancer

```
node v2/lancer.js --cycles 2000 --graine 3 --sortie r.json --notes r.md --etat r.etat.json   # 2 000 cycles : de 59 à 93 minutes avec --coeurs 1, quatre séries à la fois ; moins sur plusieurs cœurs
node v2/protocole.js                                                      # le protocole : intact ? que contient-il ?
node v2/europe.js --ans 5 --graine 1 --notes r.md                         # l'étalon Europe de la v1 : deux minutes
node v2/europe.js --experience isle-royale --graine 1                     # Isle Royale, de 1980 à 2018 : une seconde
node v2/observateur.js --rapport r.json                                     # les anomalies d'une série
node v2/explorer.js --etat resultats/graine-1.etat.json --notes x.md        # ce que le compilateur ne nomme pas : quelques secondes
node v2/ablations.js --condition sans_maladies --graine 1 --cycles 1000 --sortie a.json   # une ablation : de 20 à 40 minutes
node v2/ablations.js --dissection resultats/graine-1.etat.json                # ce qu'apprendre fait aux bêtes d'une série : quelques secondes
node v2/etalons.js                                                       # les 170 étalons de chaque couche : quelques minutes (le continent en a onze)
node v2/lotc.js                                                          # les critères du lot C sur les trois séries
node v2/lotd.js --series resultats/graine-1.json,resultats/graine-2.json,resultats/graine-3.json   # ceux du lot D
node v2/lotd.js --europe resultats/europe-maladies                         # les maladies, sur l'Europe avec et sans
node v2/contrat.js --valider resultats/lot-e/graine-1.json               # le contrat : un instantané (ou une série) suit-il le schéma ? (--ecrire réécrit contrat/)
node v2/lote.js --series resultats/lot-e/graine-1.json,resultats/lot-e/graine-2.json,resultats/lot-e/graine-3.json --avant resultats/quete/graine-1.json,resultats/quete/graine-2.json,resultats/quete/graine-3.json   # les critères du lot E
node v2/lote.js --ablations resultats/lot-e/graine-1.etat.json            # le compilateur avec et sans chacun de ses mécanismes : une minute
node v2/quete.js --calibrer                                                # la quête partagée : la règle scellée du choix de la quête
node v2/quete.js --jumelles                                                # deux jumelles, l'une trois fois meilleure : prendre mieux fait-il vivre ?
node v2/quete.js --juger --series resultats/quete/graine-1.json,resultats/quete/graine-2.json,resultats/quete/graine-3.json --ablations resultats/quete/ablations --jumelles resultats/quete/jumelles.json   # ses critères
node v2/europe.js --ans 5 --graine 11 --sans-maladies                      # l'Europe sans maladies
node v2/etalons.js --integre --cycles 1000 --graines 1,2,3                # avec et sans cognition, à départ égal
node v2/lancer.js --graine 1 --cycles 2000 --garder g1.v2 --tous-garder 250 --sortie g1.json   # le lot G : une série, avec un point de reprise tous les 250 cycles
node v2/lancer.js --reprendre g1.v2 --cycles 2000 --sortie g1.json          # … reprise là où elle s'était arrêtée (reprise.js : au bit près)
node v2/lancer.js --graine 1 --cycles 1000 --lois '{"carte":"petite"}' --eco '{"barrieres":false}'   # les ablations du lot G (--lois : les lois ; --eco : les règles de l'écologie)
node v2/reprise.js --essai --graine 1 --cycles 100 --a 50                 # la preuve de la reprise : interrompu au cycle 50, repris dans un autre processus
node v2/climat.js --graines 1,2,3 --ans 30 --carte                        # le climat du continent contre celui des terres de la Terre, bande par bande
node v2/cout.js --graine 1 --cycles 40                                    # ce que coûte un cycle : la physique, l'arène, les populations, la compilation
node v2/parite.js --v1-git . --v2 resultats/lot-g/graine-1.json --sortie resultats/parite.md   # la table de parité, v1 contre V2
node v2/lotj0.js <état gardé du lot I> resultats/lot-j0/j0-g3.json [--peur] # J0 : une bête du lot I apprend-elle un joueur (qui frappe, qui nourrit) ? Et sa tradition ?
node v2/lancer.js --graine 1 --cycles 2000 --lot-j --garder g1.v2 --sortie resultats/lot-j/graine-1.json   # le lot J : la peur apprise, les troupeaux des joueurs, le joueur écrit
node v2/lotj.js --series resultats/lot-j/graine-1.json,… --couts c1.json,… --ablations resultats/lot-j/ablations --notes resultats/lot-j/juge.md   # les critères du lot J
node v2/lotn0.js --etat g3-2000.v2 --essais 20 --sortie n0.json   # N0 : ce que mangent les chasseurs de terre, ce qu'ils reçoivent de ce qu'ils demandent, et pourquoi
node v2/lancer.js --graine 1 --cycles 2000 --lot-n --garder g1.v2 --sortie resultats/lot-n/graine-1.json   # le lot N : les chasseurs (N1), la peur qui se voit et s'oublie (N2)
node v2/couti.js --etat g1-2000.v2 --cycles 50 --troupeaux 50 --sortie cout-1.json   # le coût d'un cycle, sur un cœur, avec cinquante troupeaux de joueurs
node v2/lisierej.js --etat g1-2000.v2 --nuits 10 --resultat resultats/lot-n/lisiere.json   # la chasse au feu de dix nuits de Lisière, lue par le tampon
node v2/lotn.js --series resultats/lot-n/graine-1.json,… --etats g1-2000.v2,… --couts cout-1.json,… --lisiere resultats/lot-n/lisiere.json --ablations resultats/lot-n/ablations --notes resultats/lot-n/juge.md   # les critères du lot N
node v2/p0preparer.js --etat g3-2000.v2 --sortie g3-regle.v2   # P0 : ajoute la règle des chasseurs (lois.digestion_chasseur) aux lois d'un monde gardé ; --lois '{…}' pour un autre réglage
node v2/lancer.js --graine 1 --cycles 2000 --lot-p --garder g1.v2 --sortie resultats/lot-p/graine-1.json   # le lot P : le monde du lot N, plus la règle des chasseurs
node v2/lotp.js --series resultats/lot-p/graine-1.json,… --etats g1-2000.v2,… --couts cout-1.json,… --en-ligne suite.json --douce douce.json --temoins resultats/lot-n/graine-1.json,… --notes resultats/lot-p/juge.md   # les critères du lot P
node v2/lotm.js --series resultats/lot-m/graine-1.json,… --etats g1.v2,… --ablations resultats/lot-m/ablations --etats-ablations <dossier> --notes resultats/lot-m/juge.md   # les critères du lot M (les eaux)
node v2/lotg.js --series resultats/lot-g/graine-1.json,… --etats g1.v2,… --ablations resultats/lot-g/ablations --references resultats/lot-g/graine-1.json,…   # les critères du lot G
node v2/loth.js --series resultats/lot-h/graine-1.json,… --etats g1.v2,… --etats1000 g1.c1000.v2,… --ablations resultats/lot-h/ablations --etats-ablations <dossier>   # les critères du lot H (la flore)
```

Pour la page (`index.html`), il faut la servir par un serveur web (GitHub Pages, ou `python3 -m http.server` à la racine du dépôt) : elle lit les séries de `resultats/` et fait tourner un monde en direct dans un Web Worker. Ouverte comme un simple fichier, le navigateur lui refuse les deux.

Déterministe : la même graine, les mêmes lois et le même code rendent le même monde, au bit près (l'empreinte est dans chaque rapport).

## Ce que ça donne

**Le lot M, les eaux** (`resultats/lot-m.md`). Les trois séries de 2 000 cycles jouent le continent avec sa mer, sa banquise, ses eaux douces et leurs habitants (`resultats/lot-m/graine-*.json`, que la page rejoue en premier). Neuf critères tiennent, trois presque, aucun n'échoue.

| | graine 1 | graine 2 | graine 3 |
| --- | --- | --- | --- |
| perdu par km de montée · les plaines de 67,5° | 8,7 °C · −10,5 °C | 8,7 °C · −7,3 °C | 5,8 °C · −5,2 °C |
| zones de mer gelées au nord de 62° · habitats d'eau habités | 9 · 8 | 11 · 8 | 10 · 8 |
| lignées animales à la fin (dont surtout dans l'eau) · bêtes dans l'eau | 11 (6) · 0,47 Mt | 20 (10) · 0,50 Mt | 13 (6) · 1,06 Mt |
| lignées de plantes : la terre · les eaux | 1 055 · 443 | 1 042 · 458 | 1 031 · 469 |
| habitats de terre sur 3 zones au moins · glaciers | 14 · 22 | 14 · 34 | 13 · 20 |
| un cycle · la mémoire au plus haut | 3,3 s · 779 Mo | 3,8 s · 876 Mo | 3,2 s · 792 Mo |

- **Les montagnes sont froides** (✓) et les arbres n'y montent plus ; **la mer gèle au nord** (✓) ; **les plaines** suivent la Terre dans 8 à 10 bandes de latitude sur 11 (≈).
- **Les eaux sont habitées** (✓) : les trois familles d'eau vivent dans les trois graines, surtout en mer, et des lignées d'eau se séparent entre des eaux presque disjointes.
- **Ce qui reste** : les glaciers grossissent sans fin ; le nord est trop sec ; les eaux douces sont presque toutes des lacs ; les plantes d'eau prennent un tiers du plafond des plantes.
- **Les ablations** : sans le corps dans l'eau, les bêtes d'eau montent à terre et le monde pèse de 63 à 75 % de moins ; sans fondateurs d'eau, aucune bête de terre ne passe à l'eau ; sans les zones de mer, l'Arctique est de 3 à 5 °C plus chaud.
- **La diversité des bêtes** a doublé avec les eaux, de 11 à 20 lignées, loin des 300 de la v1. C'est le lot I.

**Le lot P : un chasseur tire peu des plantes** (`resultats/lot-p.md`, et P0 : `resultats/lot-p0.md` ; sur la branche du lot, le monde en ligne n'est pas touché). Le monde du lot P (`lancer.js --lot-p`) est celui du lot N, plus une règle : sous une part végétale de 0,5, ce qu'une bête tire des plantes tombe vite, et vaut zéro sous 0,1 (`lois.digestion_chasseur`, éteinte par défaut). **Les nuits de Lisière, presque** (≈) : de 12 à 16 habitats jouables au cycle 2 000 (le lot N : aucun), mais tenus par une ou deux lignées, souvent des chasseurs à nageoires que Lisière ne met pas dans ses lieux. **Les chasseurs vivent de chair, mais ils sont peu** (✗) : de 6 à 14 lignées de chasseurs, une ou deux de terre qui vivent de chair. La mémoire, le monde, la biomasse qui vit de proies et le coût tiennent (✓) ; les fondatrices de la v1 échouent (✗).

**Le lot N : les chasseurs et la mémoire, repris** (`resultats/lot-n.md`, et N0 : `resultats/lot-n0.md`). Le monde du lot N (`W.LOT_N`, `lancer.js --lot-n`) : une bête n'attrape qu'à la mesure de ce qu'elle a de chasseur, mange selon l'habitat du lieu, et l'arène fait rencontrer les six lignées les plus lourdes (N1) ; une bête qui sait creuser s'enfouit devant ce qu'elle craint, la peur du troupeau ne passe qu'à moitié aux jeunes quand les joueurs ne viennent plus, et la méfiance se lit sur le temps passé à découvert près du joueur (N2). **La mémoire tient** (✓) : au cycle 700, la proie chassée par le joueur écrit passe moins de temps que ses témoins à découvert près de lui, dans les trois séries (écarts de 0,08 à 0,43), ses jeunes aussi, et la peur perd la moitié de sa force en 18 cycles après son départ (la v1 : de 6 à 20). C'est le geste de s'enfouir qui la fait voir, et la règle de N2 qui la fait oublier (les ablations). **Les chasseurs non** (✗) : 22, 10 et 12 lignées de chasseurs par le génome au cycle 2 000, mais aucune lignée de terre ne vit de chair, et Lisière n'a aucune nuit ; ils reçoivent un cinquième à un quart de la chair qu'ils demandent, et vivent bien des plantes. L'attrait et la chasse au feu de Lisière échouent aussi : une bête de 12 à 17 g ne perçoit pas un joueur à plus de 5 m. Le coût échoue (de 22 à 25 s par cycle sur un cœur ; il en fallait 10), mais le service, sur quatre cœurs, fait un jour de 13 cycles en 3 à 4 minutes.

**Le lot J : la mémoire des joueurs** (`resultats/lot-j.md`). Les actions des jeux (le contrat 1.5) passent le tampon de la v1 et deviennent un joueur dans l'arène ; les bêtes l'apprennent en une fois (la peur et l'attrait, `cognition.js`), la tradition du troupeau le transmet, et le compilateur mesure les dispositions de la v1 (`memoire.js`). Le chemin marche de bout en bout : dix nuits de chasse au feu de Lisière rendent une lignée un peu plus méfiante (0,031), et Lisière le lit (✓). Mais la mémoire ne se voit presque pas : les jeunes du troupeau chassé craignent ce qui est grand et n'échappent pas plus au joueur, la lignée nourrie ne prend pas plus d'appâts, la peur ne s'oublie jamais (✗). Le monde tient (de 171 à 265 lignées) ; le coût échoue (de 17,9 à 29,7 s par cycle, dont 1 à 8 % pour cinquante troupeaux).

**Le lot I : la diversité** (`resultats/lot-i.md`). Les 300 lignées de la v1, incarnées, fondent le monde ; l'arène partage ses épreuves ; plus de plafond. Au cycle 2 000, de 156 à 238 lignées animales vivent (Shannon de 3,3 à 4,9), et une zone en porte de 36 à 110 : plus qu'une parcelle de la v1. Elles cohabitent et se séparent (✓). Mais de 4 à 13 lignées de chasseurs survivent sur 86 : Lisière n'a pas ses nuits (✗) ; les fondateurs, la stabilité et le coût (de 13 à 23 s par cycle) échouent aussi (✗).

**Le lot I, I0 : comprendre l'exclusion** (`resultats/lot-i0.md`). Ce n'est pas une lutte entre lignées. Deux défauts du moteur des populations font s'éteindre les petites :
- la guilde des insectes peut disparaître pour toujours (au lot D, elle s'éteint dans les trois graines) ;
- la limite des chasseurs (leurs territoires) arrête les naissances de toute variante qui chasse un peu dans l'arène, même si elle vit de plantes dans le monde.

Dans un monde dont les fondateurs sont les 300 lignées de la v1 (I1 à I3, écrits, éteints par défaut), 287 vivent après six cycles. Les carnivores, trop nombreux pour leurs proies au départ, meurent de faim. I4 corrigera ces trois défauts, avant les séries du lot I.

**Le lot H, la flore** (`resultats/lot-h.md`). Les trois séries de 2 000 cycles jouent le continent avec ses plantes (`resultats/lot-h/graine-*.json`).

| | graine 1 | graine 2 | graine 3 |
| --- | --- | --- | --- |
| lignées de plantes · par habitat (médiane) | 1 500 · 128 | 1 500 · 90 | 1 498 · 124 |
| habitats sur 3 zones au moins · paysages ouverts · forêts | 13 · 29 · 35 | 14 · 24 · 29 | 13 · 29 · 21 |
| lignées animales à la fin | 3 | 5 | 9 |
| un cycle · la mémoire au plus haut | 1,9 s · 740 Mo | 2,4 s · 771 Mo | 2,6 s · 903 Mo |

- **Le feu tient les paysages ouverts** (✓) : sans lui, la forêt reprend tout, comme au lot G. L'évolution des plantes n'y est pour rien (l'ablation des plantes fixes).
- **La chaîne qui traverse coupe le continent** (✓), et le couvert suit la pluie (✓).
- **Ce qui échoue** : des arbres sur les sommets, que la physique faisait de 10 °C trop chauds (corrigé au lot M) ; la succession, un critère mal posé ; la biomasse animale, hors du facteur 2 (un garde-fou).
- **La diversité des bêtes ne vient pas des plantes** : de 3 à 9 lignées. C'est le lot I.

**Les lots G0 et G, le continent** (`resultats/lot-g.md`). Ce sont les premiers lots du plan A : la V2 remplace la v1 couche par couche (`REMPLACER-LA-V1.md`). Les trois séries de 2 000 cycles jouent le continent (`resultats/lot-g/graine-*.json`).

| | graine 1 | graine 2 | graine 3 |
| --- | --- | --- | --- |
| zones · habitats (sur 3 zones au moins) | 198 · 13 (10) | 190 · 14 (12) | 198 · 15 (11) |
| la forêt · les falaises | 26 % · 14 % | 28 % · 11 % | 39 % · 17 % |
| lignées à la fin · spéciations (entre zones disjointes) | 4 · 2 (1) | 4 · 6 (3) | 3 · 6 (2) |
| un cycle | 2,4 s | 1,9 s | 1,6 s |

- **La table de parité** (`resultats/parite.md`) met la v1 et la V2 côte à côte :
  - à parité : les lieux (200 environ), le coût (2 s contre 14), la mémoire (de 400 à 630 Mo contre 1 045) ;
  - loin : les lignées (3 ou 4 contre 300), les habitats (13 à 15 contre 47 biomes), les plantes (aucune lignée contre 631), la mémoire des joueurs.
- **Les mortes élaguées.** Un monde gardait chacune de ses variantes mortes, entière : 98 % de l'état, jusqu'à 6 Go. Elles ne gardent plus que leur généalogie, et le monde n'en change pas, cycle après cycle.
- **Les habitats ne sont pas assez nombreux** (✗). La forêt gagne les steppes, les prairies et les maquis : rien ne garde un paysage ouvert. **Les chaînes ne coupent pas le continent** (✗) : trop courtes, les bêtes en font le tour. **Le climat est à moitié juste** (≈) : le nord est trop sec, l'Arctique trop doux.
- **La carte ne fait pas la diversité** : ni le continent, ni ses habitats, ni ses barrières (les ablations). C'est le lot I.

**Depuis le correctif de la quête** (`resultats/quete.md`). Le lot D a trouvé que la quête était comptée mets par mets : un mangeur de plantes avait trois fois sa quête. Elle est maintenant un temps que les feuilles, les graines et les fruits se partagent ; la règle scellée l'a gardée à 150 s. Trois séries de 2 000 cycles refont le monde du lot D avec ce seul changement (`resultats/quete/graine-*.json`, que la page rejoue en premier) :

| | graine 1 | graine 2 | graine 3 |
| --- | --- | --- | --- |
| lignées à la fin · au lot D | 4 · 6 | 5 · 3 | 6 · 5 |
| spéciations · extinctions (au lot D) | 1 · 0 (3 · 0) | 2 · 0 (1 · 1) | 4 · 1 (19 · 17) |
| biomasse animale à la fin · au lot D | 474 000 · 946 000 t | 542 000 · 1 376 000 t | 522 000 · 1 339 000 t |
| la lignée du chasseur | chasse (88 % de proies) | chasse (82 % de proies) | broute |
| la famille du rampeur | vit (2 lignées) | vit (3 lignées ; éteinte au lot D) | vit (4 lignées) |
| le gène d'apprentissage | 0,061 | 0,099 | 0,008 |

- **Prendre mieux fait vivre.** Deux jumelles au même corps, l'une trois fois meilleure dans l'arène : après un an, 1 009 bêtes contre 3. Avec l'ancien comptage, 1 050 contre 1 029.
- **Le chasseur chasse de nouveau** dans deux graines, et **une structure nouvelle sert pour la première fois** : la troisième paire de membres de Testes, dans la graine 1 (sans elle, de 42 à 57 % de moins). Les trois critères du lot C tiennent ; ceux du lot D donnent ce qu'ils donnaient, sauf la plasticité, qui ne se montre plus.
- **Le monde maigre** (75 s) pèse moins dans deux graines, et le gène d'apprentissage y tombe (0,031 et 0,041, contre 0,119 et 0,084) ; la troisième graine dit l'inverse. Un garde-fou scellé échoue : les bêtes du monde maigre ne reçoivent pas une part plus petite de leur demande, parce que leur densité s'ajuste à la nourriture.

**Le lot E, le compilateur** (`resultats/lot-e.md`). Les trois séries refont le monde à quête partagée avec le nouveau compilateur (`resultats/lot-e/graine-*.json`) : la même biomasse à chaque cycle, au kilogramme près, puisque le compilateur ne revient pas dans la dynamique. Les six critères tiennent.
- **85 % des prétentions se répliquent** sur des scénarios que la compilation ne voit pas. Le journal perd ce qui ne tient pas : trois ouïes nocturnes et de 3 à 8 comportements par graine.
- **Les arbres de décision** (de 4 à 8 feuilles) rapportent 97 % de ce que rapporte la table de 160 situations.
- **La signature trouve, hors du catalogue, la vue.** Dans les trois familles, des lignées tirent maintenant de la vue une nourriture que leurs ancêtres trouvaient sans elle, au même endroit, et deux familles y convergent dans chaque graine. C'est réel, mais c'est le seul sens que le catalogue ne nommait pas : rien d'exotique.
- **Les stratégies** sont des enchaînements autour du bond (« courir → bondir → courir »), la façon dont les casseurs de noix s'y prennent ; elles sont fragiles.

Ce qui suit décrit le lot D, avant le correctif de la quête.

Trois séries de 2 000 cycles (167 ans du monde) font **le lot D** : des maladies, des plantes dont la défense évolue, un sol et son azote, quatre tissus nouveaux, un corps qui dépend du milieu où il grandit, un cerveau dont la taille mute. Elles tournent sur les graines 1, 2 et 3, en mode complet, sur le moteur des populations commun, avec la physique et la cognition complètes. Leurs fichiers :

- `resultats/graine-*.json`, que la page rejoue ;
- `resultats/graine-*.md`, leurs notes ;
- `resultats/graine-*.etat.json`, les génomes et les traditions, pour l'explorateur.

Chacune a pris de 59 à 93 minutes (quatre calculs à la fois, un cœur chacun) et de 232 000 à 236 000 évaluations dans l'arène. Le rapport du lot D (`resultats/lot-d.md`) les juge sur les critères scellés avant les séries. Il ajoute l'Europe rejugée avec les maladies, neuf ablations (`resultats/ablations-d/`), l'étalon intégré (`resultats/etalon-integre.md`) et l'explorateur (`resultats/explorations.md`).

| | graine 1 | graine 2 | graine 3 |
| --- | --- | --- | --- |
| lignées vivantes à la fin (3 au départ) | 6 | 3 | 5 |
| spéciations · extinctions | 3 · 0 | 1 · 1 | 19 · 17 |
| habitats à la fin (40 zones) | plaine 16, forêt 10, falaise 11, marais 2, grotte 1 | plaine 22, forêt 5, falaise 7, marais 4, grotte 2 | plaine 22, forêt 9, falaise 6, marais 2, grotte 1 |
| bêtes à la fin · biomasse animale | 2,9 milliards · 946 000 t | 202 millions · 1 376 000 t | 4,5 milliards · 1 339 000 t |
| plans de corps à la fin | 4 (de 1 à 3 segments, et 2 segments sans membres) | 2 (2 segments, et 1 segment) | 2 (2 et 3 segments) |
| la lignée du rampeur | vit : Sofamo et sa fille Gael (51 et 38 g) | éteinte (cycle 1 309) | vit : Gadra et Quites (40 et 42 g), après 18 spéciations et 16 extinctions dans sa famille |
| la lignée du chasseur | broute (9 et 1,7 kg, de 2 à 3 % de proies) | broute (8,4 et 6,3 kg) | broute (8 kg) |
| malades à la fin | 4,0 % | 6,4 % | 6,3 % |
| la panse (0 au départ) | 0,21 ; celle de Sofamo sert | 0 | 0,29 |
| le gène d'apprentissage (0,1 au départ) | 0,015 | 0,098 | 0,083 |

**Les critères du lot D**, scellés avant les séries (`node v2/lotd.js`) :

- **les maladies, sur l'Europe de la v1 (✓, ✓)** : moins d'espèces hors du facteur 2 dans les dix graines de validation (de 9 à 17, contre 13 à 18 sans), et pas d'extinction de plus ;
- **le bilan de la matière se referme (✓)** : 2,5e-14 au pire cycle ;
- **la défense des plantes ne monte pas (✗)** : elle suit le broutage (une corrélation de rang de 0,90 à 0,98 sur les 40 zones), mais reste sous 0,04 ;
- **un tissu nouveau sert (✓)** : la panse de Sofamo ;
- **pas d'aposématisme (✗)** : aucune lignée toxique ;
- **la plasticité ne se montre pas utile à la fin (≈)** ;
- **le cerveau ne change pas de taille (✗, un guide)**.

**Un tissu nouveau sert, mais sa fonction était écrite d'avance.** Sofamo, la lignée du rampeur dans la graine 1 (1,6 milliard de bêtes de 51 g), a une panse : sans elle, la même bête adulte prend 28 % de moins. La panse fait mieux digérer les feuilles ; ce qui est nouveau, c'est que la sélection l'a mise chez de petits brouteurs, dans deux graines. Les pigments de la fin sont de petits camouflages sans effet mesurable.

**Plus de chasseurs, donc pas de toxine.** Les bêtes qui mangent des proies pèsent moins de 0,3 % de la biomasse animale, et la lignée du chasseur broute dans les trois graines. Une toxine ne sert que contre un prédateur : elle reste sous 0,03. Le mécanisme marche pourtant quand il y a des chasseurs (dans l'arène, une proie toxique et voyante court un risque de 0,0004, contre 0,235 sans toxine).

**Le rampeur survit dans deux graines**, contre aucune au lot C. Dans la graine 3, sa famille se divise 18 fois, puis seize de ses lignées s'éteignent l'une après l'autre, du cycle 1 023 au cycle 1 519, sans que la biomasse, les malades ou le climat ne changent de tendance. Il reste deux petits brouteurs à panse.

**Les ablations ne montrent aucun effet qui dépasse le bruit** (neuf conditions, trois graines, 1 000 cycles, `resultats/lot-d.md`, § 3). Retirer la toxine, qui ne monte presque jamais, change déjà la biomasse d'un facteur 3 et le nombre de lignées d'une douzaine : à 1 000 cycles, une seule série varie d'un facteur 4. Le départ lent des séries (le monde se peuple plus tard qu'au lot C) n'a pas de cause unique : dans les graines 1 et 3, la plupart des mondes ablatés s'envolent 200 cycles plus tôt que la référence. La radiation de la graine 3 se produit dans 4 des 10 mondes de cette graine, et ne s'attribue à aucun mécanisme. La famille du rampeur fait toutes les extinctions. La panse revient et sert dans deux autres mondes ; une toxine monte une seule fois, dans un monde sans plasticité.

**Le monde plus maigre n'est pas maigre.** Avec une quête moitié moindre (75 s par jour au lieu de 150), le monde ne pèse pas moins, et rien n'y est plus sélectionné. Une mesure faite après coup en donne la raison : avec 150 s comme avec 75 s, les bêtes reçoivent de 84 à 100 % de ce qu'elles demandent. La capacité de prise s'applique à chaque mets à part : ce que la quête refuse en feuilles se reporte sur les graines et les fruits, chacun avec sa propre capacité. Une bête qui mange trois mets végétaux a donc trois fois sa quête. C'est un défaut du branchement de B2, ou une hypothèse qui n'était dite nulle part. Il est corrigé depuis (ci-dessus, « Depuis le correctif de la quête »).

**Un défaut du compilateur, corrigé.** Le corps contrefactuel qui dit si un tissu sert se développait dans un milieu neutre, et non dans celui de la bête : chez une lignée plastique, l'effet du milieu passait pour celui du tissu. Les fiches ne reviennent pas dans la dynamique, et les verdicts du dernier cycle ne changent pas ; quatre entrées du journal de la graine 3 sont douteuses. Le compilateur est corrigé (contrat `orvane-v2/0.4`), avec un étalon qui l'aurait vu.

**Avant le lot D** (le lot C : un génome de développement, deux âges, deux parents ; `resultats/lot-c.md`) :

| | graine 1 | graine 2 | graine 3 |
| --- | --- | --- | --- |
| lignées vivantes à la fin (3 au départ) | 2 | 2 | 3 |
| spéciations · extinctions | 0 · 1 | 0 · 1 | 2 · 2 |
| habitats à la fin (40 zones) | plaine 15, forêt 11, falaise 11, marais 2, grotte 1 | plaine 20, forêt 7, falaise 7, marais 4, grotte 2 | plaine 25, forêt 6, falaise 6, marais 2, grotte 1 |
| bêtes à la fin · biomasse animale | 97 millions · 620 000 t | 101 millions · 768 000 t | 295 millions · 2 017 000 t |
| plans de corps à la fin | 1 (2 segments, 4 membres) | 1 (le même) | 2 (le même, et 1 segment, 2 membres) |
| le sexe à la fin (1 au départ) | 0,993 | 0,987 | 0,999 |
| la lignée du rampeur | éteinte (cycle 1 185) | éteinte (cycle 959) | éteinte (cycle 924), et sa fille (cycle 1 196) |
| la lignée du chasseur | chasse (10,6 kg, 71 % de proies) | broute (9 kg) | broute (7,4 kg), et se sépare en deux |
| casser des noix en sautant dessus | de naissance (6,2 kg, dès le cycle 850) | non | non |
| le gène d'apprentissage (0,1 au départ) | 0,091 | 0,097 | 0,095 |

Au lot C, les critères disaient : un développement viable (✓, aucun des 183 120 génomes nouveaux ne fait un corps impossible), aucune structure nouvelle qui sert (✗), un seul plan de corps nouveau, et c'était une perte (≈). Le jeune du chasseur ne chassait pas : il mangeait ce que son corps de jeune arrivait à prendre. Le sexe ne quittait pas sa valeur de départ (0,99), sans doute parce qu'un candidat entre d'après ce que mesure l'arène, qui ne voit pas son coût : une hypothèse, à éprouver. Le rampeur s'éteignait dans les trois graines, sans cause établie. Deux mondes presque identiques différaient à 1 000 cycles jusqu'à 1,8 fois en biomasse.

**Avant le lot C** (le génome plat sur le moteur commun, dans l'historique du dépôt) : 3, 4 et 2 lignées à la fin ; des densités de 0,2 à 2,2 fois ce que prédit la loi de Damuth, pour les huit lignées de brouteurs (une cohérence, pas une validation : le moteur porte la loi de Nagy et le modèle de Miami) ; une sélection devenue faible (0, 1 et 0 spéciations, contre 4, 12 et 8 avant le moteur commun, et un gène d'apprentissage qui ne tombait plus). Les ablations d'alors (`resultats/ablations.md`) disaient pourquoi il tombait avant : apprendre coûtait un peu et ne rapportait presque rien.

**L'étalon intégré** (quatre modes à départ égal, 1 000 cycles, `resultats/etalon-integre.md`) :

- Sans évolution, la biomasse va de 120 000 à 451 000 t, et une lignée s'éteint dans chaque graine. Les modes qui évoluent font de 117 000 à 1 373 000 t : dans la graine 1, le monde complet ne pèse pas plus, au cycle 1 000, que le monde sans évolution.
- Les modes qui évoluent ont 40 spéciations en tout (11 au lot C), et de 3 à 18 lignées, sans ordre. Les cerveaux figés en ont le moins (4), alors qu'au lot C ils en avaient le plus. Rien ne s'attribue à la cognition.
- Le gène d'apprentissage est à 0,089, 0,099 et 0,106 au cycle 1 000.

**L'étalon Europe de la v1** (`resultats/etalon-europe.md`), sur le moteur des populations, figé puis jugé sur dix graines de validation : de 6 à 7 tests sur 11 dans la tolérance dans chaque graine, comme sur les graines de conception (sans maladies : le lot C n'y change rien, vérifié au bit près sur deux ans). Tiennent partout : le départ et le retour des cigognes, les naissances du chevreuil (le 10 mai), la remontée des grands carnivores, le rendement des chasseurs, la diversité. Presque : la loi des prédateurs (à un facteur 4), la pente de Damuth (selon la graine). Échouent : la stabilité (de 89 à 92 % des espèces, mais quatre ou cinq extinctions, dont des chauves-souris), les espèces hors du facteur (les petits mammifères et les petits oiseaux montent bien au-dessus des comptages, faute de maladies), les naissances du cerf (trop tôt : le moteur n'a pas de gestation). Isle Royale : une prédation juste (7 % des orignaux par an), des orignaux à un facteur 1,7, mais quatre fois trop de loups. Une année d'Europe prend 25 s (la v1 : 25 minutes). **Avec les maladies (le lot D)**, les campagnols, les mulots, les souris, les perdrix et les lapins finissent à 0,46–0,78 fois leur effectif sans maladies ; les espèces hors du facteur 2 passent de 13–18 à 9–17, sans extinction de plus ; Isle Royale va mieux (les orignaux à un facteur 1,2, les loups à 2,1). Mais les rapaces et les petits carnivores en pâtissent (l'épervier finit à 0,03 fois son effectif sans maladies), la pente de Damuth se dégrade un peu, et la stabilité échoue toujours : quatre ou cinq espèces s'éteignent dans chaque graine.

**Le coût.** De 1,8 à 2,8 s par cycle (quatre séries à la fois sur cette machine, un cœur chacune), presque tout dans l'arène. Au lot C, c'était de 1,0 à 1,2 s, et avant lui de 0,72 à 0,85 s (trois à la fois). La carte prend moins d'une milliseconde.

## Ce que le prototype ne fait pas (et qu'il faudrait dire avant d'en tirer quoi que ce soit)

- **Les constantes sont choisies, pas mesurées.** La conversion entre l'arène et l'écologie (deux minutes et demie de quête effective par jour), les coûts des organes ont été réglés pour que les ancêtres vivent, pas d'après des données. Le moteur des populations, lui, a ses lois écrites d'après des mesures (Miami, Nagy) et son étalon (l'Europe de la v1), mais le monde V2 n'est pas l'Europe : ses bêtes inventées n'ont pas de comptages. Rien ici ne valide quoi que ce soit sur le vivant réel.
- **Une partie des tendances vient des hypothèses.** Les insectes ont une masse fixe (3 g) et n'évoluent pas. Avant le moteur commun, les petits insectivores y gagnaient, et toutes les séries les voyaient rapetisser (de 40 g vers 8 à 33 g) ; sur le moteur commun, les petites bêtes mangent des plantes et gardent leur masse. Ce changement vient du modèle, pas d'une découverte. Distinguer l'un de l'autre est le travail des étalons et des ablations, comme dans Orvane.
- **La sélection est faible.** Une bête rassasiée qui prend mieux ne vit pas mieux ; seule la disette départage. Les séries le montrent (des masses qui ne bougent presque pas, un gène d'apprentissage qui dérive), le lot C aussi (aucune structure nouvelle qui sert, un sexe qui ne quitte pas sa valeur de départ, des génomes qui bougent peu), et le lot D encore (un seul tissu qui sert, et dont la fonction était écrite d'avance). C'est ce qui pèse le plus sur tout le reste. Le lot D en a trouvé une raison : la quête était comptée mets par mets, si bien qu'un mangeur de plantes avait trois fois sa quête. Depuis le correctif (`resultats/quete.md`), prendre mieux fait vivre (deux jumelles, l'une trois fois meilleure dans l'arène : 1 009 bêtes contre 3 après un an), une structure nouvelle sert, et le gène d'apprentissage tombe dans le monde maigre de deux graines sur trois. Mais le bruit reste énorme, et aucune mesure de la sélection elle-même ne suit encore les séries.
- **Trois graines, pas dix.** Le plan demande dix graines par lot ; les séries et les ablations n'en ont que trois. Une seule série est très bruitée : au lot D, deux mondes qui ne diffèrent que par un mécanisme presque inactif diffèrent à 1 000 cycles jusqu'à 4 fois en biomasse, et de quinze lignées (`resultats/lot-d.md`, § 3 ; au lot C, 1,8 fois). Trois graines ne départagent que les effets plus grands que cela. Les ablations du lot D s'arrêtent aussi à 1 000 cycles, avant que la panse et la plasticité n'agissent.
- **Le bruit des mesures pèse sur la sélection.** Deux scénarios par évaluation laissent un écart de 10 à 100 % d'une mesure à l'autre (de 3 à 30 % avec huit). Les scénarios changent tous les 200 cycles pour que la sélection ne s'ajuste pas à quelques-uns, mais une part de ce qui est sélectionné reste du hasard.
- **La physique est un modèle simple** (voir « La physique » : ce qu'elle ne fait pas). Les deux échelles partagent les mêmes lois et l'arène vit les conditions de ses zones, mais le passage des taux de l'arène aux prises d'une semaine reste une conversion (deux minutes et demie de quête effective par jour, que les mets végétaux se partagent, et une réponse qui sature avec l'abondance), pas une agrégation démontrée.
- **L'apprentissage est simple.** Seule la couche de sortie apprend, par une règle lente et bruitée : sur une bête déjà bien réglée, il fait souvent plus de mal que de bien (le crapaud qui émet d'instinct « désapprend » son leurre). La tradition est une abstraction de population, pas une imitation qu'on verrait dans l'arène : il n'y a pas de congénères dans l'arène, et les mandataires ne pensent pas. Une seule architecture de cerveau : depuis le lot D, sa taille mute, pas son organisation.
- **Peu d'objets.** Des pierres et des noix, qu'on saisit, porte et lâche ; rien ne s'empile, ne se pousse ni ne se construit. Sans Doppler, l'écho d'une pierre ressemble à celui d'un insecte : là où il y a des objets (la forêt), un écholocateur naïf s'égare.
- **Le compilateur nomme d'après une liste de motifs** (paroi, écho, leurre, terrier, ouïe, trois façons de casser une noix). Depuis le lot E, il publie aussi ce qu'il ne nomme pas : la signature (ce que retire chacun des sept contrefactuels), les stratégies, l'arbre. Mais une signature ne voit que ce que retirent sept privations : une conduite qui repose sur autre chose (la mémoire du réseau, un enchaînement) n'y laisse pas de trace, et les noms viennent toujours du catalogue. L'explorateur en cherche davantage, avec des motifs écrits d'avance.
- **Les états des séries (`resultats/*.etat.json`) contiennent des cerveaux.** Ils restent du côté d'Orvane, pour l'explorateur ; l'instantané, lui, n'en contient aucun.
- **Le calcul reste lourd.** L'arène tourne sur plusieurs cœurs (`parallele.js`), mais 2 000 cycles prennent de 59 à 93 minutes sur un cœur (le lot D, quatre séries à la fois) ; la page, elle, fait tourner le monde dans un seul Web Worker.
