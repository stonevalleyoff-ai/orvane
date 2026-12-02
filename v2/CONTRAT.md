# Le contrat d'Orvane V2 (`orvane-v2/1.5`)

Ce que le monde publie pour les jeux (**l'instantané**), et ce que les jeux peuvent lui renvoyer (**les pressions**). Un traducteur de jeu n'a besoin que de ceci : il lit l'instantané, il incarne les fiches avec ce que son moteur sait faire, et il renvoie ce que ses joueurs ont pris au monde. Rien de ce qui passe ne contient de réseau de neurones : les cerveaux restent dans Orvane.

- Les schémas (JSON Schema, 2020-12) : `contrat/instantane-1.5.schema.json` et `contrat/pressions-1.5.schema.json` (ceux de la 1.0 à la 1.4 restent à côté). Chaque champ y a sa description et son unité.
- Deux exemples : `contrat/exemple-instantane.json` (le continent du lot M : deux lignées, une de la terre et une des eaux ; deux zones de terre, deux zones de mer, et leurs plantes) et `contrat/exemple-pressions.json`.
- Le code : `contrat.js` (sans dépendance, dans Node comme dans un navigateur) : `valider`, `migrer`, `compatible`, `lirePressions`.
- `node v2/contrat.js --valider fichier.json` valide un instantané, ou une série (`resultats/…/graine-N.json`) ; `--ecrire` réécrit les schémas d'après le code.

## Les versions

`orvane-v2/MAJEURE.MINEURE`.

- **Une version mineure ne fait qu'ajouter** : un champ, une valeur permise. Un traducteur écrit pour 1.0 lit 1.5 sans changer ; il ignore ce qu'il ne connaît pas.
- **Une version majeure retire ou change le sens** d'un champ.
- `compatible(v)` dit si un traducteur écrit pour cette version peut lire `v`. `migrer(instantane)` met un instantané à la version de ce contrat.

**L'histoire.**
- **La 1.4** (le lot I, le 28 novembre 2026) ajoute, pour chaque lignée, **la lignée de la v1 dont elle descend** (`lignees[].v1`), quand le monde part des lignées de la v1 (le monde du lot I) : son identifiant dans la v1, son nom, et son plan de corps dans la v1 (`corps` : la forme, les pattes, les longueurs, ce que dessine le bestiaire de Lisière). Ses filles l'héritent. Dans un monde parti des ancêtres du génome, ce champ vaut `null`. Un traducteur écrit pour une version d'avant l'ignore.
- **La 1.5** (le lot J, le 28 novembre 2026) ajoute **la mémoire des joueurs** et **les actions des jeux** :
  - **l'instantané** : pour chaque lignée, ses troupeaux que des joueurs rencontrent (`lignees[].memoire`), chacun avec les dispositions de la v1, mesurées (plus bas) ; `null` là où personne n'est venu ;
  - **les pressions** : les dix actions que les jeux envoient déjà à la v1 (la rencontre, le prélèvement, la capture, la libération, le nourrissage, la blessure, l'effarouchement, le pillage, l'attaque, le joueur tombé), comptées (`n`), avec leur moyen (`moyen` : de près, de loin, un piège, le feu, la lumière, le bruit), le compte du joueur (`compte`, opaque) et l'identifiant du message (`id`). Le monde les lit par **le tampon de la v1** (`tampon.js`). Un message 1.0 à 1.4 (des prélèvements en part, sans compte) se lit comme avant.
- **La 1.3** (le lot M, le 27 novembre 2026) ajoute les **eaux**. Un traducteur écrit pour une version d'avant les ignore :
  - la carte publie ses zones de mer (`carte.mers` : l'habitat, la température, la glace, la profondeur) et l'eau douce de chaque zone de terre (`carte.eaux` : lac, rivière, torrent ou delta, et sa surface) ;
  - chaque lignée dit ses bêtes dans les eaux (`eaux.douces`, zone par zone ; `eaux.mers`, zone de mer par zone de mer) ; ses `habitats` comptent aussi les eaux ; trois familles de plus, nées pour l'eau (brouteur-eau, chasseur-eau, fouilleur) ;
  - l'herbier a le port de l'algue, et les plantes des eaux (`herbier.eaux`).
- **La 1.2** (le lot H, le 27 novembre 2026) ajoute l'**herbier** (`herbier`) : les plantes du monde, désormais des lignées qui évoluent (`flore.js`). Un traducteur écrit pour la 1.0 ou la 1.1 l'ignore.
- **La 1.1** (le lot G, le 27 novembre 2026) ajoute :
  - des habitats : ceux que lit le climat du continent (`prairie`, `taiga`, `jungle`, `savane`, `steppe`, `toundra`, `desert`, `desert-froid`, `maquis`, `lande`, `montagne`, `sommets`, `glacier`, `mangrove`, `cote`), à côté des cinq de la 1.0 ;
  - la mer de la carte (`carte.mer`, les cases de la grille qui sont de la mer ; une case sans zone est de la mer).

  Un traducteur écrit pour la 1.0 la lit, s'il sait que faire d'un habitat qu'il ne connaît pas (celui de Lisière en fait une prairie) et s'il place les zones par leurs `x` et `y`, pas par leur numéro.
- **La 1.0** fixe ce que publiait la 0.5 (le lot E, `resultats/lot-e.md`). Elle corrige un défaut que le validateur a trouvé : les noix cassées (`comportement.casses`) étaient publiées comme un nombre manqué (`NaN`, `null` une fois écrit), et non comme un compte. La migration de la 0.5 retire ce champ perdu plutôt que d'inventer un compte. Les instantanés d'avant (0.1 à 0.4) n'ont pas la signature, les stratégies, l'arbre ni les réplications : ils ne se migrent pas.

## L'instantané

| champ | ce que c'est |
| --- | --- |
| `contrat`, `cycle`, `graine`, `mode` | la version ; le cycle (un mois du monde) ; la graine ; complet, sans apprentissage, cerveaux figés ou sans évolution |
| `lois` | les lois du monde : la gravité, le son, la lumière de la nuit… |
| `carte` | une grille (`larg` × `haut`) de zones de 250 km, le mois ; pour chaque zone, sa case (`x`, `y`), son habitat et ses mesures physiques : altitude, température, pluie, vent, couvert, lumière, plantes, défense des plantes, azote du sol… |
| `conditions` | les conditions de chaque habitat ce mois (ce que vit l'arène) |
| `lignees` | les lignées vivantes : leur nom (inventé, sans sens), leur épithète, leur famille (rampeur, brouteur ou chasseur), leurs effectifs zone par zone, leurs habitats, leur journal (`capacites`, `comportements`, `structures`, `dependances`, `strategies` : le cycle où chacune a été vue), et **leurs fiches** |
| `eteintes`, `revelees` | les lignées éteintes ; chaque capacité, et le cycle où le monde l'a vue la première fois |
| `carte.mers`, `carte.eaux` (la 1.3) | les zones de mer (leur numéro, leur case, leur habitat : banquise, mer froide, récif, plateau, large ; leur température, la part que couvre la glace, leur profondeur) ; l'eau douce de chaque zone de terre (sa zone, son habitat : lac, rivière, torrent, delta ; sa surface) |
| `lignees[].eaux` (la 1.3) | les bêtes de la lignée dans l'eau douce de chaque zone (`douces`) et dans chaque zone de mer (`mers`) |
| `lignees[].v1` (la 1.4) | la lignée de la v1 dont elle descend : `id` (son identifiant dans la v1), `nom`, `corps` (son plan de corps dans la v1) ; `null` dans un monde parti des ancêtres du génome |
| `lignees[].memoire` (la 1.5) | ses troupeaux que des joueurs rencontrent : `zone`, `habitat`, `cycle` (la mesure), `exposition` (la part de l'enfance de ses jeunes qu'ils passent avec des joueurs), et les dispositions de la v1, de 0 à 1 : `mefiance`, `habituation`, `attrait`, `traque`, `agressivite`, `neophobie` (neutre à 0,5), `attitude` (le mot de la v1, ou `null`), `epreuves`, `jeune.mefiance` (des jeunes qui n'ont jamais vu de joueur) ; `null` là où personne n'est venu |
| `herbier` (la 1.2) | les plantes : `lignees` (les lignées vivantes : leur nom, la **forme** de la v1 dont elles descendent, de quoi les dessiner ; leur port, leur hauteur, la part caduque de leur feuillage, ce qu'elles donnent, leurs caractères, leur défense, leur parent, leur naissance) ; `zones` (zone par zone, ses plantes, de la plus grande : leur lignée, leur place, leur **stade** ce mois : dormance, feuilles, fleurs, fruits ou graines) ; `habitats` (habitat par habitat, celles qui y pèsent le plus) ; `eteintes`, `compte` (les séparations, les extinctions, les feux depuis le début) ; `brulees` (zone par zone, le cycle du dernier feu) ; la 1.3 : le port de l'algue, et `eaux` (les plantes de l'eau douce de chaque zone, et de chaque zone de mer) |

### La fiche : ce qu'un jeu incarne

Une ou deux fiches par lignée, pour ses représentants principaux, dans leur habitat principal.

**Le paquet anatomique** (`anatomie`). Le corps en chiffres :
- sa masse, sa force, son accroche, sa prise, sa vitesse ;
- ses yeux, ses oreilles, son émetteur, sa carapace ;
- sa digestion, sa toxine, sa couleur (`contraste` : 1 comme les ancêtres, moins un camouflage, plus une couleur vive), sa panse, sa réserve.

Et surtout **son graphe** (`anatomie.graphe.adulte` et `.jeune`), de quoi le dessiner et l'animer sans rien savoir de la biologie :
- **des nœuds**. Les `segment`s forment le tronc, le long de l'axe ; `position` est en mètres depuis la tête. Les `membre`s sont attachés à un segment : `cote` vaut gauche, droite, ou milieu pour un membre seul. Les `fourche`s sont au bout d'un membre (`cote` a ou b). Chaque nœud a sa longueur, son rayon et sa masse (en mètres et en kilogrammes), ses tissus et, s'il en porte, ses capteurs.
- **les tissus**, de 0 à 1 : `muscle` (la force), `accroche` (tenir à une paroi), `membrane` (émettre), `plaque` (une carapace). Un segment a aussi `pigment` (de −1, un camouflage, à +1, une couleur vive), `cavite` (une panse), `reserve` (de la graisse) et `glande` (une toxine).
- **les capteurs** : `lumiere` (un œil) et `son` (une oreille).
- **des articulations**, de nœud à nœud : soudée, souple, rotule ou charnière, avec leurs degrés de liberté. Ils sont publiés, pas simulés.

Le jeune peut différer de l'adulte (`plan.metamorphose`). Rien n'y est nommé par sa fonction : une paire de membres accrocheurs n'est pas « des pattes adhésives ». C'est au jeu d'en faire ce qu'il veut. Un dessin de référence, procédural, est dans `app.js` (« le portrait »).

**Le paquet de comportement** (`regles`, `arbre`). Ce que fait la bête, en règles qu'un jeu exécute sans réseau de neurones.
- **La table** (`regles.table`) : pour chaque situation qu'elle a vécue, ses gestes moyens. Une situation a un indice :
  `k = (((contact × 2 + sombre) × 2 + danger) × 5 + (attrait + 1)) × 2 + tient`
  - contact : 0 au sol, 1 sur une paroi, 2 en l'air, 3 enfouie ;
  - sombre : 1 si la lumière est sous 0,15 ;
  - danger : 1 si un prédateur est en vue ;
  - attrait : −1 rien, 0 à droite, 1 en haut, 2 à gauche, 3 en bas ;
  - tient : 1 si elle porte un objet.
- **Les gestes**, dans l'ordre :
  - `force_x` et `force_y`, de −1 à 1 : une part de sa force ;
  - `accroche`, `creuser`, `saisir` : à faire au-delà de 0,5 ;
  - `emission` : de 0 à 1.

  Une situation absente de la table prend `regles.defaut`.
- **L'arbre** (`arbre.feuilles`) : la même chose en huit règles au plus, en clair (« au sol, à la lumière, ce qui l'attire à gauche → va à gauche »), chacune avec ses gestes. Il rapporte en moyenne 97 % de ce que rapporte la table (le lot E).
- **La fidélité** (`fidelite`, `arbre.fidelite`) : ce que les règles rapportent, rejouées à la place du cerveau, comparé au cerveau. Quand la bête dépend de sa mémoire, aucune règle de situation ne la remplace : c'est signalé dans `approximations`.

**Ce que le compilateur en dit.**
- **`capacites`** : des noms du catalogue (grimpe aux parois, écholocation, leurre, ouïe nocturne, casse des noix…), chacun avec ses **primitives**. Ce sont les verbes que le traducteur doit savoir jouer : `exercer_force`, `exercer_force(vers le haut)`, `adherer`, `emettre(son)`, `emettre(onde)`, `recevoir(son)`, `orienter(force)`, `immobilite`, `manipuler_matiere(saisir)`, `manipuler_matiere(creuser)`, `transferer_energie(chute)`, `transferer_energie(impact)`.
  - Un jeu qui connaît toutes les primitives d'une capacité la joue, même s'il ne l'a jamais vue.
  - Sinon, il prend son repli, ou la signale comme incompatible. Il ne l'invente pas.
  - Une nouvelle primitive viendrait avec une version mineure.
- **`signature`** : ce que lui coûte chacun de ses gestes et de ses sens, le jour et la nuit. Chaque dépendance dit si elle est `nouvelle` (l'ancêtre ne l'a pas) et si le catalogue la `nommee`.
- **`strategies`** : les enchaînements d'actes qui précèdent ses prises (« courir → bondir → courir »).
- **`structures`** : ce que lui rapporte chaque partie du corps (« sans la paire de membres du segment 3, elle prend 57 % de moins »).
- **`comportements`** : ce qui est observé sans nom.
- **`changements`** : ce qui a changé depuis l'ancêtre.
- **`phrase`** : une phrase qui la dit.
- **`replique`**, sur chaque prétention : `true` si elle s'est répliquée sur huit scénarios neufs, `false` sinon, `null` si elle n'a pas été éprouvée. **Un jeu ne devrait incarner que ce qui ne porte pas `replique: false`.** Le bilan est dans `replication`.

## Les pressions

Ce qu'un jeu renvoie au monde (la 1.5) :

```json
{ "contrat": "orvane-v2/1.5", "cycle": 2000, "jeu": "un jeu de chasse", "compte": "7f3a9c", "id": "nuit-0001",
  "pressions": [ { "type": "prelevement", "lignee": 4, "zone": 16, "part": 0.01, "raison": "chasse" },
                 { "type": "blessure", "lignee": 4, "zone": 16, "n": 2, "moyen": "melee" },
                 { "type": "effarouchement", "lignee": 4, "zone": 16, "n": 5, "moyen": "feu" } ] }
```

- **Les actions** : ce que les joueurs ont fait aux bêtes d'une lignée, dans une zone, sur la période. Ce sont les dix que les jeux envoient déjà à la v1 : la rencontre (vue, approchée, sans suite), le prélèvement (tuée), la capture, la libération, le nourrissage, la blessure (frappée, elle survit), l'effarouchement (arrêtée sans mal par le feu, la lumière, le bruit), le pillage (elle s'est servie chez le joueur), l'attaque (elle a porté un assaut), le joueur tombé.
- **Combien** : `n`, de 0 à 10 000. Le prélèvement et la capture peuvent aussi se dire en part de ses bêtes (`part`, de 0 à 1), comme dans la 1.0.
- **Comment** : `moyen`, si le jeu le sait : de près (`melee`), de loin (`distance`), un piège, le feu, la lumière, le bruit.
- **Qui** : `compte`, un condensé opaque du joueur (les plafonds de chaque compte). Sans lui, le jeu est son seul compte.
- **Une seule fois** : `id`, au hasard ; un message renvoyé avec le même identifiant n'est compté qu'une fois.
- `cycle` est celui de l'instantané que le jeu a lu ; `raison` est libre.

**Le monde les lit au cycle suivant, par son tampon** (`tampon.js`) : les règles du tampon de la v1, dont le code est repris.
- **Les retraits** (les prélèvements, les captures) : au plus 30 bêtes par compte et par population ; aucun compte au-delà de 15 % de ce que perd une population, aucun jeu au-delà de 50 % ; puis, pour une lignée et une zone, au plus 2 % par cycle (`REGLES.tampon`), toutes les pressions et tous les jeux ensemble. Le reste est refusé et compté (`bilan.tampon`).
- **Ce que la population a vécu** (le lot J) : par compte, au plus ce que la v1 laisse compter de chaque action (2 joueurs tombés, 5 pillages, 4 prises, 3 blessures, 12 nourrissages) ; puis toute son activité ramenée à une activité normale (60 contacts), ses proportions gardées ; puis aucun jeu au-delà de la moitié de ce que vit la population. Le monde le fait entrer dans l'arène du troupeau que les joueurs rencontrent : ses bêtes l'apprennent (plus bas, « La mémoire »).
- **Les libérations** : des bêtes rendues, au plus 30 par compte et 2 % de la population.
- **Un message des contrats 1.0 à 1.4** (des parts, sans compte) garde les règles d'avant : ses parts réunies, puis les 2 % du monde.

**`lirePressions(message, instantane, etat)`** rend ce qui passe : les retraits (réunis par lignée et par zone), ce que les populations ont vécu (`vecu`), les libérations, l'état du tampon (`etat`, à repasser au message suivant : les identifiants déjà lus), et ce qui est refusé, chacun avec sa raison :
- un message qui ne suit pas le schéma ;
- un autre contrat majeur ;
- une action inconnue, un compte qui n'est pas un nombre de 0 à 10 000 ;
- une lignée qui n'est pas vivante ;
- une zone qui n'existe pas ;
- un message déjà lu.

**Dans Node** : `W.cycle(M, { pressions, vecu })`. **Dans la page** : le travailleur reçoit `{ type: 'pressions', message }`, et répond `{ type: 'pressions', acceptees, refusees, cycle }`.

## La mémoire (la 1.5)

La V2 ne calcule pas les dispositions : ses bêtes les apprennent.
- **La peur et l'attrait appris en une fois** (`cognition.js`) : une bête garde une valeur de ce qu'elle perçoit (un petit corps, un grand, un son, un objet), que la douleur et la nourriture changent d'un coup. Elle s'éloigne de ce qu'elle craint, va vers ce qu'elle recherche ; ses jeunes partent de la valeur des adultes, à la mesure de leur imitation.
- **Le troupeau que les joueurs rencontrent** (`monde.js`) a sa tradition (la lignée, son habitat, la zone). Chaque cycle, un de ses jeunes y grandit, et passe avec les joueurs une part de son enfance : son **exposition**. Le joueur de l'arène y fait ce que les joueurs ont fait : frapper de près ou de loin, le feu, nourrir, se laisser abattre, passer.
- **Les dispositions se mesurent** (`memoire.js`) à chaque compilation. Des jeunes du troupeau, grandis dans sa tradition et avec les joueurs, sont éprouvés contre des jeunes de la même lignée grandis dans la tradition de l'habitat, sans joueurs, sur les mêmes graines. Les dispositions sont celles de la v1, de 0 à 1 :
  - **la méfiance** : la part des épreuves où ils échappent à un joueur qui approche et ne fait rien, de plus ;
  - **l'habituation** : de moins ;
  - **l'attrait** : les appâts qu'ils prennent de plus ;
  - **l'agressivité** : la part des épreuves où ils vont au contact du joueur, de plus ;
  - **la néophobie** : 0,5 s'ils se tiennent d'un feu comme les autres ; plus, s'ils s'en tiennent plus loin ; moins, s'ils s'en approchent plus ;
  - **la traque** : chez qui mange de la chair, les joueurs qu'ils font tomber, de plus.

  L'**attitude** se tire de ces nombres par la règle de la v1 (fuyante, familière, quémandeuse, traqueuse, rôdeuse, agressive, défensive, exigeante).
- **Un jeu les lit comme celles de la v1.** Lisière fait fuir de plus loin une bête méfiante (`Orvane.dispositions`, dans son kit).

## Ce que garantit le contrat

- **Pas de cerveaux.** Un étalon vérifie qu'aucun réseau de neurones n'est dans l'instantané.
- **Le même monde, au bit près**, pour la même graine, les mêmes lois et le même code : l'empreinte est dans chaque série.
- **Ce que le monde publie suit le schéma** : un étalon valide un monde neuf, avant et après son passage en JSON, et les séries du lot E migrées.
- **Le compilateur ne change pas le monde** : avec ou sans ses mécanismes, la même biomasse à chaque cycle.

## Ce que le contrat ne dit pas

- **Les traducteurs.** Chaque jeu a le sien, et Orvane ne connaît pas ses mécaniques ; `traducteur.js` n'est qu'un exemple, pour deux profils (de côté, de dessus).
- **Le dessin.** Le graphe dit ce qu'est le corps, pas à quoi il ressemble ; le portrait de la page n'est qu'une façon de le dessiner.
- **Changer un lieu** : défricher, irriguer, construire, déplacer des bêtes (ce que la v1 sait aussi recevoir). Elles viendraient avec une version mineure.
