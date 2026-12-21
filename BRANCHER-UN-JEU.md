# Brancher un jeu sur Orvane

Orvane fait vivre un seul monde, le monde d'Orvane, et tous les jeux s'y branchent. Un jeu **lit** le monde (des fichiers JSON publiés chaque nuit) et **renvoie** ce que font ses joueurs (des lots de comptes, déposés dans le Supabase d'Orvane). Ce guide donne les étapes, les adresses et les appels exacts. Il se suffit à lui-même, pour un développeur comme pour une IA qui code à sa place ; les chapitres de [docs/](docs/LISEZ-MOI.md) approfondissent la traduction.

## En bref

1. **S'inscrire** sur la [page d'inscription](https://stonevalleyoff-ai.github.io/orvane/inscription/) (ou par un appel) : on reçoit la **clé du jeu**, publique, et la **clé d'administration**, secrète.
2. **Lire le monde** : `instantane.json`, une fois par jour, depuis GitHub Pages. Aucune clé n'est nécessaire.
3. **Traduire** : relier les terrains du jeu aux biomes d'Orvane, et faire de chaque lignée une créature. En TypeScript, `types/orvane.d.ts` donne chaque champ (docs/39). En **Unity** ou en **Godot**, un kit lit le monde, compte et dépose les lots à votre place ([kits/LISEZ-MOI.md](kits/LISEZ-MOI.md)).
4. **Régler l'exposition** (facultatif) : dire à Orvane ce que le jeu sait montrer, avec la clé d'administration.
5. **Renvoyer des pressions** : compter ce que font les joueurs et déposer des lots avec `orvane_deposer` et la clé du jeu. `node outils/verifier.js mon-lot.json` dit, avant le premier dépôt, si le lot sera accepté. Un jeu qui a un serveur peut y déposer, avec une clé de dépôt que lui seul connaît (chapitre 6).
6. **Lire son bilan de saison** : à chaque saison, Orvane publie ce que chaque jeu a ôté et rendu à chaque population, et la part de l'effectif que cela représente (chapitre 8).

C'est la contrepartie du branchement : la [licence](LICENSE) permet à tout jeu de se brancher, même commercial, à condition de renvoyer au monde ce que ses joueurs y font (son article 4).

## Les adresses

| quoi | adresse |
| --- | --- |
| le monde (lecture, CORS ouvert) | `https://stonevalleyoff-ai.github.io/orvane/mondes/orvane/` |
| la page d'inscription | `https://stonevalleyoff-ai.github.io/orvane/inscription/` |
| le Supabase d'Orvane | `https://rospodujiyltmxitykwc.supabase.co` |
| la clé publique du projet (en-tête `apikey`) | `sb_publishable_F98uYIaPrLTjhj3n7QiBOg_SOtFynn8` |
| l'observatoire (voir le monde vivre) | `https://stonevalleyoff-ai.github.io/orvane/` |
| le bilan de saison de chaque jeu (lecture) | `https://stonevalleyoff-ai.github.io/orvane/mondes/orvane/bilans/index.json` |

La clé publique du projet peut figurer dans le code d'un jeu : elle n'ouvre que les fonctions ci-dessous, et aucune table n'est lisible directement.

Toutes les fonctions s'appellent de la même façon : `POST https://rospodujiyltmxitykwc.supabase.co/rest/v1/rpc/<fonction>`, avec les en-têtes `apikey: <clé publique du projet>` et `Content-Type: application/json`, et pour corps un objet JSON de paramètres `p_…`. La réponse est toujours un objet JSON avec `ok` : `{"ok": true, …}` ou `{"ok": false, "erreur": "…"}`. Le code HTTP est 200 dans les deux cas : **c'est `ok` qu'il faut lire**.

| fonction | paramètres | sert à |
| --- | --- | --- |
| `orvane_inscrire_jeu` | `p_nom` (2 à 60 caractères), `p_contact` (facultatif, 200 au plus) | inscrire un jeu, recevoir ses clés |
| `orvane_regler_jeu` | `p_cle_admin`, `p_exposition` (objet, 32 Ko au plus ; `null` le laisse tel quel), `p_nom` (facultatif) | régler ce que le jeu montre, renommer le jeu |
| `orvane_deposer` | `p_cle`, `p_compte`, `p_lot`, `p_cle_depot` (facultatif) | déposer un lot de pressions ; un lot renvoyé avec le même `id` répond `{"ok": true, "deja": true}` |
| `orvane_cle_depot` | `p_cle_admin` | créer ou renouveler la clé de dépôt du jeu, réservée à son serveur (chapitre 6) |
| `orvane_exiger_cle_depot` | `p_cle_admin`, `p_exiger` (`true` ou `false`) | n'accepter que les dépôts qui portent la clé de dépôt |
| `orvane_jeu` | `p_cle` | vérifier une clé : ce qu'Orvane sait du jeu |
| `orvane_nommer` | `p_cle`, `p_compte`, `p_monde`, `p_taxon`, `p_nom` (2 à 40 lettres), `p_auteur` (facultatif) | un joueur propose le nom commun d'une lignée ; le premier valable l'emporte au cycle suivant (docs/37) |

## 1. S'inscrire

Le plus simple : la [page d'inscription](https://stonevalleyoff-ai.github.io/orvane/inscription/). Ou par un appel :

```sh
curl -X POST https://rospodujiyltmxitykwc.supabase.co/rest/v1/rpc/orvane_inscrire_jeu \
  -H "apikey: sb_publishable_F98uYIaPrLTjhj3n7QiBOg_SOtFynn8" -H "Content-Type: application/json" \
  -d '{"p_nom": "Mon jeu", "p_contact": "moi@exemple.fr"}'
```

```json
{ "ok": true, "jeu": "mon-jeu", "cle": "orv_3f9c…", "cle_admin": "orvadm_8a21…",
  "note": "la clé va dans le code du jeu ; la clé d'administration se garde secrète (orvane_regler_jeu)" }
```

| champ | ce que c'est | où le garder |
| --- | --- | --- |
| `jeu` | l'identifiant du jeu dans Orvane (`jeux.json`, les lots) | dans le code |
| `cle` | la clé du jeu : elle signe les dépôts | dans le code du jeu, elle est publique |
| `cle_admin` | la clé d'administration : elle règle le jeu | **jamais dans le jeu** ; dans un gestionnaire de mots de passe |
| `cle_depot` (plus tard, si le jeu a un serveur : `orvane_cle_depot`) | la clé de dépôt : elle seule dépose, quand le jeu l'exige | **jamais dans le client** ; dans les secrets du serveur du jeu (chapitre 6) |

Orvane ne garde que l'empreinte de la clé d'administration : perdue, elle ne se retrouve pas, et il faut inscrire le jeu à nouveau. Trente inscriptions par heure au plus, tous jeux confondus.

## 2. Lire le monde

Le cycle nocturne tourne vers 03:05 UTC (le déclencheur du Supabase d'Orvane, `hebergement/declencheur.sql` ; à défaut, l'action GitHub de 03:17), puis publie dans `https://stonevalleyoff-ai.github.io/orvane/mondes/orvane/` :

| fichier | ce que le jeu en fait |
| --- | --- |
| `instantane.json` | **le monde du jour** : ses biomes, ses lignées, leurs populations par biome et leurs variantes ; avec `precedent`, le cycle d'avant allégé, pour étaler un changement |
| `morceaux/` | le même monde par morceaux : `index.json` (quelques dizaines de Ko), puis un fichier par biome et un par lignée (ci-dessous) |
| `generation-0.json` | le monde à sa naissance : la référence du mode relatif (chapitre 5) |
| `jeux.json` | les jeux branchés et l'exposition de chacun |
| `historique.json` | les derniers cycles allégés (pour tracer des courbes) |

Lisez-les au lancement du jeu, avec `cache: 'no-cache'`, et gardez la dernière copie pour jouer hors ligne :

```js
const MONDE = 'https://stonevalleyoff-ai.github.io/orvane/mondes/orvane/';
const inst = await (await fetch(MONDE + 'instantane.json', { cache: 'no-cache' })).json();
// l'identité du monde : son id et sa naissance. Si monde.ne change, le monde a été refait de zéro :
// le jeu repart de la nouvelle generation-0.json.
const identite = inst.monde.id + '@' + inst.monde.ne;
for (const t of inst.taxons) {
  if (t.eteint != null) continue;                     // éteint : il reste listé dix cycles
  for (const p of t.populations) console.log(t.id, t.nom, p.biome, p.effectif);
}
```

**Seulement les biomes qu'on joue.** `instantane.json` fait plus d'un mégaoctet. Avec `tampon/morceaux.js`, un jeu lit l'index et ses biomes, et reçoit un instantané au même contrat, réduit à ces biomes ([docs/21](docs/21-morceaux-et-anglais.md)) :

```js
const inst = await OrvaneMorceaux.lire(MONDE, { biomes: ['prairie', 'foret'] });   // 50 lignées au lieu de 112
```

Ce que porte une lignée (`inst.taxons[i]`) :
- `id` est stable : c'est la clé de votre table de correspondance. `nom` est son nom. `parent` dit de quelle lignée elle s'est séparée. `statut` vaut `croissance`, `stable`, `declin`, `menace` ou `eteint`.
- `plan` : `regime`, `masse_kg`, `taille_m`, `locomotion` (`marche`, `course`, `vol`, `nage`, `grimpe`…), `activite`, `temperament`, `sociabilite`, `vitesse_rel`, `perception`, `longevite`, et `corps`, sa silhouette : forme, pattes, proportions, organes, couleurs (`moteur/corps.js`).
- `populations` : par biome, `effectif`, `tendance` et les traits continus `quant` (taille, vitesse, audace, sociabilité : une moyenne et une variance, chapitre 8).
- `phenotypes` : les variantes, chacune avec ses `traits` et sa `frequence` (globale et par biome).
- `origine` (rare) : la lignée est arrivée d'un autre monde par une fusion ; elle paraît comme une lignée nouvelle ([docs/14](docs/14-fusion.md)).
- `populations[].parcelles` (si le monde a des parcelles) : la répartition de la population entre les parcelles de son biome ; la liste des parcelles est dans `inst.parcelles` ([docs/15](docs/15-parcelles.md)). Un jeu peut l'ignorer.
- **les machines** (si la Mère est éveillée, `inst.monde.mere`) : une lignée dont `plan.regime` vaut `synthetique` est une machine. Ses `plan.modules` (panneau, pince, blindage, arme…) disent à quoi elle ressemble et ce qu'elle fait, `plan.role` son rôle (`regulateur`, `foreuse`, `recycleur`, `capteur`) ; chaque population dit sa `posture` face aux joueurs (`neutre`, `defensive`, `fuyante`, `hostile`) et son `energie`. Chez les bêtes, `populations[].regulation` dit la part de leurs morts que les machines ont faites : c'est ce qu'un régulateur chasse. Une machine détruite se renvoie comme un prélèvement. Un jeu qui ne sait pas jouer une machine l'ignore ([docs/16](docs/16-vie-synthetique.md)).

**Un monde qui n'est pas la Terre.** Un monde peut porter son propre catalogue (`inst.catalogue.monde`) : des axes de biome (la magie), des traits, des organes et des formes de corps à lui. Leurs définitions sont dans l'instantané ; pour dessiner ses silhouettes, appelez `OrvaneCorps.etendre(inst.catalogue.monde)` une fois, à la lecture ([docs/20](docs/20-catalogues-ouverts.md)). Le monde d'Orvane n'en a pas.

**Un monde à soi, solo ou hors ligne.** `moteur/solo.js` fait vivre dans le jeu une copie du monde, partie de l'instantané : elle avance avec le temps réel (un cycle toutes les dix minutes, par exemple) ou en accéléré, ce que fait le joueur y pèse, et elle se sauvegarde. Rien n'en part vers le monde partagé ([docs/19](docs/19-le-temps.md)) : un jeu qui n'aurait que ce monde solo, sans rien renvoyer, demande l'accord de StoneValley ([LICENSE](LICENSE)). Un genre la règle d'un mot : `OrvaneSolo.creer(instantane, { genre: 'horreur' })` fait un monde qui change vite et dérange, `'cozy'` un monde qui se répare, `'collection'` un monde riche en lignées ([docs/41](docs/41-profils-de-genre.md)).

`cycle.n` est le numéro du cycle, `cycle.saison` la saison du monde. Le détail champ par champ : [docs/1](docs/1-lire-un-instantane.md) et `schemas/instantane.schema.json`.

## 3. Traduire

**Les biomes.** Le monde publié a **47 biomes** au cycle 59 (24 à sa naissance), et il en gagne : un lieu se transforme ou naît (une île sortie d'un volcan, `ile-1`, docs/28 et 31), une fusion en apporte d'autres (docs/23). Chaque terrain du jeu doit correspondre à un ou plusieurs biomes ; chaque biome dit son `milieu`, ses cinq `axes` (docs/1) et ses `voisins`.

| milieu | biomes (cycle 59) |
| --- | --- |
| `terrestre` | `banquise` `toundra` `taiga` `steppe` `prairie` `foret` `jungle` `savane` `desert` `desert-froid` `maquis` `montagne` `sommets` `volcan` `bois` `lande` `falaise` `pierre` `neige` `canyon` `sylve` `cristal` `caldeira` `braises` `ossuaire` `terres-creuses` `cerisaie` `ile-1` |
| `souterrain` | `grotte` |
| `amphibie` | `marais` `mangrove` `cote` `rivage` `tourbiere` `roseliere` `delta` |
| `aquatique` (eau douce) | `lac` `riviere` `torrent` `lac-profond` `etang` `source-chaude` `grotte-inondee` |
| `marin` | `recif` `large` `mer-froide` `abysses` |

**Un traducteur ignore les lieux qu'il ne connaît pas** (docs/43) : un biome nouveau ne doit jamais faire tomber le jeu. Au mieux, il le rapproche d'un de ses terrains par son `milieu` et ses `axes` ; sinon il n'y fait rien paraître, et ne renvoie rien pour lui. La liste du jour est toujours `inst.biomes`.

**Les lignées.** Une lignée vit là où elle a un effectif. Faites-la apparaître dans les terrains qui correspondent à ses biomes, en proportion de son effectif ; tirez son comportement de `plan.regime`, `temperament`, `sociabilite` et `activite`, sa taille de `masse_kg`, ses déplacements de `locomotion`, son dessin de `plan.corps`. Une lignée qui disparaît de l'instantané, ou dont `eteint` n'est plus `null`, quitte le jeu.

**Ce que représente une créature du jeu.** C'est la règle qui garde le monde juste :
- **Une créature tirée d'une lignée est un membre de sa population**, dans le biome où elle paraît. Ce qui lui arrive se renvoie : une rencontre, une mort, une capture. Elle peut être transformée par le jeu (un animal infecté, une monture, une bête dressée) : tant que c'est elle, ce qui lui arrive compte.
- **Une créature propre au jeu ne se renvoie pas** : un humain, un monstre, un boss, un villageois, même si le jeu tire son allure ou ses traits d'une lignée (un humain infecté par une souche tirée d'une lignée animale n'est pas une bête de cette lignée). Sa mort n'est pas un prélèvement sur la lignée : au plus, ne renvoyez rien.
- **Un événement par chose réelle**, compté une fois, dans le biome où il a eu lieu. Ni démonstration, ni galerie, ni partie d'essai : seulement ce que les joueurs ont vraiment fait dans le monde partagé.

**Les familles.** Une lignée est d'une famille : `animale`, `synthetique` (une machine, [docs/16](docs/16-vie-synthetique.md)) ou `vegetale` (une plante, [docs/17](docs/17-flore.md) ; les plantes sont publiées à part, dans `flore.json`, à côté de l'instantané). Chez les bêtes, `populations[].nourriture` dit ce qu'un brouteur trouve à brouter, rapporté à l'éveil de la flore : un jeu peut le montrer sans jouer les plantes. Et `populations[].infection` dit, pour chaque souche qui circule (`inst.monde.pathogenes`), la part des bêtes infectées et immunisées : de quoi montrer des bêtes malades ([docs/18](docs/18-souches-et-symbioses.md)) . Dans tout monde à souches, les événements d'une souche disent laquelle et ce qui lui arrive (`souche`, `nature`, et pour une extinction son `nom` et ses derniers `lieux`) ; dans un monde à parcelles, `populations[].infection_par_parcelle` donne l'infection parcelle par parcelle, et un événement dit sa `parcelle`. Les kits les lisent pour le jeu (`Orvane.souches()`, `infection`, `foyers`, `evenements_souches`). Un jeu dit les familles qu'il sait jouer, et ne reçoit pas les autres : une nouveauté du monde n'arrive chez lui que s'il la demande.
- **à la lecture** : `Tampon.filtrer(inst, { familles: ['animale'] })` rend l'instantané sans les lignées des autres familles (et, avec `biomes`, sans les biomes où le jeu ne va pas) ;
- **à l'envoi** : le lot dit ses familles (`"familles": ["animale", "synthetique"]`), ou l'exposition du jeu les dit une fois pour toutes (`exposition.familles`). Sans rien, c'est `animale` seule, et le tampon ne lit pas les événements d'un jeu sur une famille qu'il ne joue pas.

**Les variantes.** Le tampon (`tampon/tampon.js`, à copier dans le jeu) transforme les fréquences réelles en fréquences montrées selon l'exposition du jeu : il comprime les raretés, étale les changements sur plusieurs jours et masque ce que le jeu ne sait pas dessiner.

**L'exemple complet.** Le traducteur de Stone Valley, de bout en bout : `traducteurs/stone-valley/` (correspondances, traducteur, banc) et [docs/6](docs/6-exemple-stone-valley.md). Pour faire d'un corps des statistiques de jeu : [docs/3](docs/3-traduire-un-phenotype.md) ; pour ce que les traits font faire aux bêtes : [docs/7](docs/7-conduites.md).

## 4. Régler l'exposition (facultatif)

L'exposition dit ce que le jeu sait montrer et comment : la compression des raretés, l'étalement des changements, les traits rendus. Sans exposition, les lots du jeu sont lus tels quels. Elle se règle sur la page d'inscription, ou par un appel :

```js
await fetch('https://rospodujiyltmxitykwc.supabase.co/rest/v1/rpc/orvane_regler_jeu', {
  method: 'POST', headers: { apikey: 'sb_publishable_F98uYIaPrLTjhj3n7QiBOg_SOtFynn8', 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_cle_admin: 'orvadm_…', p_exposition: {
    compression: { defaut: 0.1 },          // une variante à 20 % dans Orvane en fait 2,4 % dans le jeu
    propagation_cycles: 3,                 // un changement s'étale sur trois cycles
    inertie_max: 0.05,                     // 5 points de fréquence au plus par cycle
    traits_rendus: ['albinisme', 'melanisme', 'gigantisme']
  } }) });
```

N'appelez jamais `orvane_regler_jeu` depuis le jeu publié : la clé d'administration n'a rien à y faire. Le schéma complet est `schemas/profil.schema.json`, propriété `exposition`, et il est expliqué dans [docs/5](docs/5-profil-et-essais.md). L'exposition d'un jeu est publiée chaque nuit dans `jeux.json`.

## 5. Renvoyer des pressions

Le jeu compte ce que font ses joueurs, sans rien conclure, et dépose ces comptes par lots :

```json
{ "orvane": "1.0", "monde": "orvane", "instantane": 41, "id": "5f0c9e1a7b2d4c3e8f6a1b2c3d4e5f60",
  "source": { "jeu": "mon-jeu", "compte": "h:9c1e44", "zone": "carte:3" },
  "periode": { "debut": "2026-10-29T18:02:11Z", "fin": "2026-10-29T19:40:03Z" },
  "evenements": [
    { "taxon": "dunvi", "biome": "savane", "action": "rencontre", "n": 12 },
    { "taxon": "dunvi", "phenotype": "base", "biome": "savane", "action": "prelevement", "n": 3, "age": "adulte", "q": { "taille": 0.8 } } ] }
```

- `instantane` est le `cycle.n` que le jeu utilisait. `taxon` est l'`id` de la lignée, `biome` un biome d'Orvane, déjà traduit.
- `id` (facultatif, conseillé) : l'identifiant du lot, tiré au hasard quand le jeu clôt le lot (un UUID, 32 chiffres hexadécimaux), et gardé avec lui. Si la réponse d'un dépôt se perd, le jeu renvoie le même lot, avec le même `id` : Orvane ne le compte qu'une fois, répond `{"ok": true, "deja": true}` et ne décompte rien des quotas. De 1 à 64 lettres, chiffres ou `. _ : -` (pas au début) ; il est propre à chaque jeu. Les kits le font.
- `action` vaut :
  - `rencontre` : la bête a été vue, une fois par bête ;
  - `prelevement` : la bête est morte du fait du joueur ;
  - `capture` : elle a été apprivoisée ; `liberation` : elle a été relâchée ;
  - `nourrissage`, `reproduction` : le joueur l'a aidée ;
  - `deplacement` : elle a été emportée ailleurs, avec `vers` ;
  - `habitat_perdu`, `habitat_gagne` : de l'habitat a été détruit ou créé, en `n` unités ;
  - `defrichage`, `reboisement`, `assechement`, `irrigation`, `construction`, ou `transformation` avec `axe` et `sens` : le joueur a changé le milieu, en `n` unités de surface. Ces actions n'ont pas de `taxon`. Construire retire aussi de l'habitat ([docs/22](docs/22-milieu-transforme.md)).
  - `blessure`, `effarouchement`, `pillage`, `attaque`, `joueur_tombe` : ce que les bêtes vivent des joueurs sans être retirées (frappée et survivante, arrêtée par un feu, servie dans les vivres, un assaut, un joueur tombé), avec `moyen` si le jeu sait comment (`melee`, `distance`, `piege`, `feu`, `lumiere`, `bruit`). Le monde en tire la mémoire de ses populations, chaque lignée à son caractère : frappée de près (`melee`, ou sans moyen), une lignée combative apprend à faire front ; de loin ou au piège, elle n'a personne à charger, et apprend à fuir. Dites le moyen d'un prélèvement ou d'une blessure quand le jeu le sait. **Ne les envoyez que si l'instantané lu porte `monde.memoire`** : ailleurs, le serveur refuse le lot entier ([docs/50](docs/50-memoire.md)).
- Ne comptez ni les morts naturelles, ni les proies des autres bêtes, ni les bêtes d'un autre joueur. Comptez une mort au moment où le jeu la cause, pas en surveillant les points de vie.
- `q` (facultatif) donne la valeur moyenne des traits continus des bêtes prises : c'est ce qui dit à Orvane si les joueurs prennent les plus grandes.
- `parcelle` (facultatif, si le monde a des parcelles) : la parcelle où l'événement a eu lieu, prise dans `inst.parcelles` parmi celles de son biome. La chasse y est posée, au lieu d'être répartie sur tout le biome. Si la lignée n'y vit pas, ou trop peu, ce qu'elle ne peut pas y perdre est pris dans les parcelles où elle vit : rien ne se perd ([docs/15](docs/15-parcelles.md)).

Puis le dépôt :

```js
const r = await fetch('https://rospodujiyltmxitykwc.supabase.co/rest/v1/rpc/orvane_deposer', {
  method: 'POST', headers: { apikey: 'sb_publishable_F98uYIaPrLTjhj3n7QiBOg_SOtFynn8', 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_cle: 'orv_…', p_compte: compteOpaque, p_lot: lot }) });
const rep = await r.json();
if (rep.ok) oublierLeLot(); else garderPourPlusTard(rep.erreur);
```

- `p_compte` est un identifiant opaque du joueur, par exemple un hachage de son identifiant de compte. Orvane n'en garde qu'un pseudonyme et ne s'en sert que pour les plafonds par joueur.
- Gardez le lot en mémoire et dans le stockage local jusqu'à `ok: true`, avec son `id`, puis envoyez-le à un moment naturel : une sauvegarde, une déconnexion, un changement de zone. Sans réponse, renvoyez-le tel quel : `deja: true` dit qu'il était déjà entré.
- Limites : 500 événements et 64 Ko par lot ; chaque événement au contrat (une action connue, `n` entre 0 et 10 000) ; 48 lots par joueur et par jour ; 500 lots par jour pour un jeu neuf, relevé par paliers sur demande (2 000, 5 000, 20 000 : la procédure et ce qu'elle demande en échange sont dans [hebergement/LISEZ-MOI.md](hebergement/LISEZ-MOI.md#relever-le-quota-dun-jeu) ; Stone Valley en a 20 000).

La nuit suivante, le cycle lit les lots de tous les jeux et les rapporte à l'exposition de chacun. Il les plafonne : un joueur ne pèse pas plus qu'un autre ; un jeu ne fait pas seul la pression sur une espèce que d'autres jeux montrent ; et, même seul, un jeu n'ôte pas plus de 5 % d'une population par cycle, compté avant le lissage. Dans un monde à parcelles, ce qu'il dit dans une parcelle ne lui prend pas plus de 5 % de ce que la lignée y compte : le reste va aux parcelles où elle vit (sauf ce que le lissage reporte des jours passés, posé selon les effectifs). Ce qu'il rend (libérations, nourrissages, élevage) n'a pas ce plafond. Un jeu peut le baisser dans son exposition, jamais le relever ([docs/5](docs/5-profil-et-essais.md), [docs/15](docs/15-parcelles.md)). Puis il les lisse et fait avancer le monde. L'effet se lit dans l'instantané du lendemain. Le détail est dans [docs/4](docs/4-renvoyer-des-pressions.md) et `schemas/pression.schema.json`.

## 6. Déposer depuis un serveur

La clé du jeu est publique : elle est dans le client, et qui la lit peut déposer au nom du jeu, en changeant de compte à chaque lot. Un jeu qui a un serveur (une fonction Supabase, un serveur Node) peut s'en garder : il dépose depuis ce serveur, avec une **clé de dépôt** que le client ne voit jamais, puis demande à Orvane de **l'exiger**. Les lots sans elle sont alors refusés. Rien ne change pour un jeu qui ne le fait pas.

**1. Créer la clé de dépôt**, avec la clé d'administration (une fois ; la redemander la renouvelle, et l'ancienne ne vaut plus rien aussitôt) :

```sh
curl -X POST https://rospodujiyltmxitykwc.supabase.co/rest/v1/rpc/orvane_cle_depot \
  -H "apikey: sb_publishable_F98uYIaPrLTjhj3n7QiBOg_SOtFynn8" -H "Content-Type: application/json" \
  -d '{"p_cle_admin": "orvadm_…"}'
```

```json
{ "ok": true, "jeu": "mon-jeu", "cle_depot": "orvdep_4b1f…", "exigee": false, "note": "…" }
```

Elle n'est montrée qu'une fois : Orvane n'en garde que l'empreinte. Rangez-la dans les secrets du serveur (pour une fonction Supabase : `supabase secrets set ORVANE_CLE_DEPOT=orvdep_…`), jamais dans le client, ni dans un dépôt de code.

**2. Déposer depuis le serveur**, avec `kits/serveur/depot.mjs` : un petit client sans dépendance, qui ne se sert que de `fetch` (Node 18 ou plus, Deno). Il donne un `id` au lot s'il n'en a pas (et l'écrit dans le lot), et le renvoie de lui-même si le réseau ou Orvane flanche (quatre essais, une demi-seconde puis le double) : grâce à l'`id`, un renvoi n'est jamais compté deux fois.

Une fonction Supabase (Deno), à qui le client du jeu envoie son lot :

```ts
// supabase/functions/orvane-depot/index.ts — depot.mjs (et depot.d.ts) copiés à côté, depuis kits/serveur/
import { deposer } from './depot.mjs';

// un identifiant opaque du joueur : un hachage, jamais son identifiant en clair
const opaque = async (id: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mon-jeu:' + id))),
  (o) => o.toString(16).padStart(2, '0')).join('').slice(0, 32);

Deno.serve(async (req) => {
  const joueur = await joueurDeLaSession(req);    // à vous : le joueur que la session du jeu authentifie, pas un compte écrit par le client
  if (!joueur) return new Response('non', { status: 401 });
  const lot = await req.json();                   // le lot que le client a clos, avec son id
  const r = await deposer({ cle: Deno.env.get('ORVANE_CLE_JEU')!, cleDepot: Deno.env.get('ORVANE_CLE_DEPOT')! }, await opaque(joueur.id), lot);
  // r : { ok: true, id } · { ok: true, deja: true, id } · { ok: false, erreur, id, plusTard, config? }
  if (r.ok) return Response.json({ ok: true, id: r.id });                            // le jeu oublie le lot (accepté, ou déjà là)
  console.error('dépôt Orvane refusé :', r.erreur, r.config ? '(configuration à réparer : une clé)' : '');   // pour vous, pas pour le joueur
  // plusTard : le jeu garde le lot et le renvoie plus tard, tel quel (le réseau, un quota, une clé renouvelée) ; sinon, il le met de côté
  return Response.json({ ok: false, id: r.id, plusTard: r.plusTard }, { status: r.plusTard ? 503 : 422 });
});
```

Un serveur Node :

```js
import { deposer } from 'orvane/serveur';          // npm install github:stonevalleyoff-ai/orvane#<version> ; en CommonJS : require('orvane/serveur')
const options = { cle: process.env.ORVANE_CLE_JEU, cleDepot: process.env.ORVANE_CLE_DEPOT };
const r = await deposer(options, compteOpaque, lot);
if (r.ok) oublier(lot.id);                        // accepté, ou déjà là (r.deja)
else if (r.plusTard) garderPourPlusTard(lot);     // le réseau, un quota du jour, une clé à réparer (r.config) : le même lot, le même id, plus tard
else mettreDeCote(lot, r.erreur);                 // le lot lui-même (hors du contrat, un id déjà pris) : le renvoyer n'y changera rien
if (r.config) signaler(r.erreur);                 // une clé de dépôt renouvelée, fausse, absente : à réparer, les lots attendent
```

Copier `depot.mjs` à côté de la fonction est plus sûr que de l'importer d'une adresse : le code qui tient la clé de dépôt ne change pas sans vous. Pour l'importer quand même, épinglez une version publiée, la première qui le porte ou une plus récente (`CHANGELOG.md`), jamais une branche : `https://cdn.jsdelivr.net/gh/stonevalleyoff-ai/orvane@<version>/kits/serveur/depot.mjs`.

**3. L'exiger**, une fois que le serveur dépose :

```sh
curl -X POST https://rospodujiyltmxitykwc.supabase.co/rest/v1/rpc/orvane_exiger_cle_depot \
  -H "apikey: sb_publishable_F98uYIaPrLTjhj3n7QiBOg_SOtFynn8" -H "Content-Type: application/json" \
  -d '{"p_cle_admin": "orvadm_…", "p_exiger": true}'
```

`orvane_jeu` le dit ensuite (`cle_depot_exigee: true`). `p_exiger: false` revient en arrière. Une clé de dépôt fausse est refusée même quand elle n'est pas exigée.

**Le client du jeu**, lui, compte et clôt ses lots comme avant, puis les envoie à son serveur au lieu de les déposer : avec le kit Godot, `Orvane.prochain_lot()` rend le prochain lot en attente (avec son `id`), et `Orvane.oublier_lot(id)` le retire quand le serveur a répondu `ok` (`oublier_lot(id, true)` quand il l'a refusé pour de bon : le lot est mis de côté, `lots_refuses()`) ; avec le kit Unity, `compteur.Prochain()`, puis `compteur.Depose()` ou `compteur.Refuse()`. Quand le serveur répond `plusTard`, le lot reste en tête de file. Un lot refusé pour de bon ne bloque jamais les suivants : en déposant eux-mêmes (`Orvane.deposer`, `OrvaneUnity.Deposer`), les kits le mettent de côté aussi. Le serveur ne fait confiance qu'à ce qu'il sait : le joueur de la session, pas un compte écrit dans le lot.

**Renouveler la clé** (une fuite, un départ) : `orvane_cle_depot` donne une clé neuve, l'ancienne ne vaut plus rien. Le temps de mettre la neuve dans les secrets du serveur, ses dépôts sont refusés (`clé de dépôt invalide`) : le client répond `plusTard` et `config`, le serveur et le jeu gardent les lots, et les renvoient tels quels, avec leur `id`, une fois la neuve en place. Pour n'en refuser aucun, ne plus l'exiger le temps du changement, puis l'exiger de nouveau.

## 7. Essayer ses lots sur une copie du monde

Le monde `essai` garde les lots quatorze jours sans qu'aucun monde ne les lise : il dit si un dépôt passe, pas ce qu'il fait au monde. Pour le voir, rejouez vos lots sur une copie du monde d'aujourd'hui, chez vous, sans réseau : [docs/5](docs/5-profil-et-essais.md), « Rejouer ses lots ».

## 8. Lire son bilan de saison

Le tampon sait ce que chaque jeu a retiré à chaque population. À chaque saison (30 cycles dans le monde d'Orvane, alignés sur ses saisons), le cycle de nuit le publie, jeu par jeu : c'est la référence. Un jeu qui publie son propre bilan (Hors-Cordon s'y est engagé ; un jeu qui demande 20 000 lots par jour s'engage à le suivre) relaie celui-ci, ou s'y compare.

- **Où** : `https://stonevalleyoff-ai.github.io/orvane/mondes/orvane/bilans/` : `index.json` (les saisons finies, la plus récente d'abord, et celle en cours), `en-cours.json` (refait à chaque cycle), et un fichier par saison finie (`an-0-ete.json`…), écrit une fois et jamais réécrit. Le format : `schemas/bilan.schema.json`. Dans l'Observatoire : la vue Bilans.
- **Ce qu'il dit**, pour chaque jeu (son `id` et son nom public, ceux de `jeux.json`), lignée par lignée et biome par biome : ce que ses lots demandaient (`demande`), ce qui a été appliqué après tous les plafonds (`applique`), ce que chaque plafond a raboté (`rabote` : l'activité d'un compte, le plafond par compte, la part d'un compte, d'un jeu, le plafond de 5 % d'un jeu, la part d'une population), séparément pour ce qui est ôté (`ote` : prélèvements, captures, déplacements) et rendu (`rendu` : libérations, nourrissages, élevage). Et la part de l'effectif : sur la saison (`part`, rapportée à l'effectif moyen de la population aux cycles où le jeu l'a touchée) et la plus forte en un seul cycle (`part_max_cycle`, jamais plus que le plafond du jeu).
- **En bêtes** : celles que le moteur retire ou ajoute (un adulte prélevé en compte 1,2 ; un nourrissage rend 0,2 bête). Chaque cycle compte ce que le tampon a retenu, plafonds compris, avant le lissage : ce qui est compté à la fin d'une saison pèse surtout au début de la suivante.
- **Aucune donnée de joueur** : ni compte ni pseudonyme, seulement les jeux.

```js
const base = 'https://stonevalleyoff-ai.github.io/orvane/mondes/orvane/bilans/';
const index = await (await fetch(base + 'index.json')).json();
const bilan = await (await fetch(base + index.saisons[0].fichier)).json();   // la dernière saison finie
const moi = bilan.jeux.find(j => j.id === 'mon-jeu');                       // absent : rien déposé cette saison
```

Le détail (la saison, l'effectif de référence, ce que le bilan ne dit pas, un exemple réel) : [docs/4](docs/4-renvoyer-des-pressions.md), « Le bilan de saison ».

## Réponses et erreurs

| `erreur` | cause | que faire |
| --- | --- | --- |
| `nom de jeu : 2 à 60 caractères` | nom trop court ou trop long | corriger le nom |
| `trop d'inscriptions en ce moment, réessayez dans une heure` | trente inscriptions dans l'heure | réessayer plus tard |
| `clé d'administration inconnue` | mauvaise clé d'administration | vérifier la clé ; perdue, réinscrire le jeu |
| `exposition : un objet de 32 Ko au plus` | exposition qui n'est pas un objet, ou trop grosse | corriger le JSON |
| `clé de jeu inconnue` | mauvaise clé du jeu | vérifier avec `orvane_jeu` |
| `ce jeu est suspendu` | jeu suspendu par Orvane | écrire au projet |
| `compte : 1 à 128 caractères` | `p_compte` vide ou trop long | hacher l'identifiant du joueur |
| `lot mal formé` | `p_lot` n'est pas un objet, ou n'a pas de tableau `evenements` | suivre le schéma |
| `lot trop gros` | plus de 500 événements ou de 64 Ko | couper le lot |
| `événement mal formé (schemas/pression.schema.json)` | un événement qui n'est pas un objet, une action inconnue, un `n` négatif, absent ou au-delà de 10 000, un nom qui n'est pas une chaîne | suivre le schéma |
| `nom : 2 à 40 lettres, espaces, apostrophes ou traits d'union` | un nom commun qui n'en est pas un (`orvane_nommer`) | corriger le nom |
| `dix noms par jour et par joueur` | `orvane_nommer` | attendre demain |
| `trop de dépôts aujourd'hui pour ce joueur` | 48 lots dans les 24 dernières heures | regrouper, garder le lot pour demain |
| `quota du jeu atteint pour aujourd'hui` | le quota du jeu en 24 heures (500 pour un jeu neuf) | garder les lots pour demain ; un jeu qui a besoin de plus ouvre une demande de quota (une issue, modèle « Relever le quota d'un jeu ») |
| `id du lot : 1 à 64 lettres, chiffres, points, tirets, deux-points` | un `id` vide, trop long, qui n'est pas une chaîne ou porte un autre signe | tirer l'`id` au hasard (un UUID, 32 chiffres hexadécimaux) |
| `id du lot déjà pris par un autre lot de ce jeu` | le même `id` pour un autre lot (le même lot renvoyé, même par un autre compte, répond `deja`) | un `id` neuf pour chaque lot ; le même seulement pour renvoyer le même lot ; ce lot-là se met de côté |
| `ce jeu ne dépose que depuis son serveur : clé de dépôt manquante` | le jeu exige sa clé de dépôt, le dépôt ne la porte pas | déposer depuis le serveur (chapitre 6) |
| `clé de dépôt invalide` | une clé de dépôt fausse, ou remplacée | garder les lots ; mettre dans le serveur la clé du dernier `orvane_cle_depot`, puis les renvoyer |
| `pas encore de clé de dépôt : la créer d'abord (orvane_cle_depot)` | `orvane_exiger_cle_depot` avant d'avoir une clé | `orvane_cle_depot` d'abord |

## Règles

- La clé d'administration ne va jamais dans un jeu publié, ni dans un dépôt de code ; la clé de dépôt non plus, ni dans le client. Aucune clé de service Supabase ne sert à brancher un jeu.
- Orvane ne reçoit que des comptes (« 14 tués, 31 croisés »), jamais des conclusions, et aucune donnée personnelle : `p_compte` est opaque.
- Le monde appartient à tous les jeux : un jeu n'y pèse qu'en proportion de ses joueurs ; même seul, il n'ôte pas plus de 5 % d'une population par cycle, et quand plusieurs jeux chassent une même population, la part d'un seul est ramenée à la moitié de la pression (section 5).
- **Les versions.** Le contrat est versionné (`"orvane": "1.1"` dans chaque instantané). Tant que le premier chiffre ne change pas, rien ne casse : il suffit que le jeu **ignore ce qu'il ne connaît pas** (un champ, une valeur, un biome). Un changement qui casserait un jeu est annoncé à l'avance dans [CHANGELOG.md](CHANGELOG.md) (docs/43). En JavaScript, le moteur et le tampon s'installent à une version précise : `npm install github:stonevalleyoff-ai/orvane#v1.0.0`.
- **La licence.** Orvane est sous la licence de branchement Orvane ([LICENSE](LICENSE)).
  - **Permis**, à un jeu inscrit : lire le monde et en faire ses créatures, même dans un jeu commercial ou au code fermé ; montrer ses lignées, leurs noms, leurs silhouettes ; copier dans le jeu les pièces de branchement (`schemas/`, `types/`, `tampon/`, `kits/`, `traducteurs/exemple/`, `index.js`, `outils/verifier.js`, `outils/banc-traducteur.js`, `monde/silhouette.js`, `monde/herbier.js`, `monde/fiche.js`, le contrat de la V2 ; la liste entière est dans la licence), les adapter et les distribuer avec lui ; utiliser le paquet `orvane` dans le jeu, monde solo compris, sans modifier ni extraire le moteur.
  - **Exigé** : renvoyer les pressions de ses joueurs au monde qu'il lit (les rencontres, et chaque action que le jeu permet sur les bêtes), au moins une fois par cycle où des joueurs ont joué, avec des comptes vrais. Le monde `essai` ne suffit plus dès que le jeu est ouvert à des joueurs. Garder en tête de chaque fichier copié la ligne `Copyright StoneValley — Licence de branchement Orvane (https://github.com/stonevalleyoff-ai/orvane/blob/main/LICENSE)`.
  - **Interdit** sans l'accord écrit de StoneValley : réutiliser le reste du code (le moteur, la genèse, l'hébergement, l'observatoire, les mondes), faire tourner le moteur hors d'un jeu branché, fournir un produit concurrent.
  - Un jeu qui ne renvoie pas ses pressions est prévenu ; trente jours plus tard, sa licence prend fin et sa clé peut être suspendue.

## Liste de vérification

- [ ] La clé du jeu est dans le code, la clé d'administration est rangée ailleurs.
- [ ] `orvane_jeu` avec la clé du jeu répond `ok: true` et le nom du jeu.
- [ ] Le jeu lit `instantane.json`, garde `monde.ne` et repart de `generation-0.json` quand il change.
- [ ] Chaque terrain du jeu correspond à au moins un biome d'Orvane.
- [ ] Les lignées apparaissent selon leurs effectifs, et une lignée éteinte quitte le jeu.
- [ ] Chaque événement est compté une seule fois, dans le biome d'Orvane où il a eu lieu, et seulement pour une créature qui est un membre de sa lignée (pas pour un humain, un monstre ou un boss du jeu).
- [ ] Le jeu filtre les familles qu'il ne sait pas jouer (`Tampon.filtrer`) et dit dans ses lots celles qu'il joue.
- [ ] Un lot déposé répond `ok: true` ; sinon, il est gardé et renvoyé plus tard, avec le même `id`.
- [ ] Un jeu qui dépose depuis son serveur garde sa clé de dépôt dans les secrets du serveur, et l'exige (`orvane_exiger_cle_depot`).
- [ ] Le lendemain, `pressions_recues` monte dans `cycle` de l'instantané.
- [ ] Le jeu trouve son `id` dans le bilan de la saison (`bilans/en-cours.json`), et ce qu'il y lit (`demande`) correspond à ce qu'il a compté.
- [ ] Le jeu ignore les champs, les valeurs et les biomes qu'il ne connaît pas (docs/43).
- [ ] Le traducteur passe le banc générique : `node outils/banc-traducteur.js mon-traducteur.js` (docs/39 ; le modèle : `traducteurs/exemple/traducteur.js`).

## In English, briefly

Orvane runs one shared ecosystem world that any game can plug into. **The full guide in English is [CONNECT-A-GAME.md](CONNECT-A-GAME.md)**, and every French field name is translated in [docs/glossary.md](docs/glossary.md).
1. **Register** on the [sign-up page](https://stonevalleyoff-ai.github.io/orvane/inscription/), or call the `orvane_inscrire_jeu` RPC described below. You get a public **game key** (`orv_…`, it goes in your game) and a secret **admin key** (`orvadm_…`, never ship it).
2. **Read** the world once a day from `https://stonevalleyoff-ai.github.io/orvane/mondes/orvane/instantane.json`: its biomes (47 at cycle 59, and growing: ignore any you do not know), and lineages (`taxons`) with a body plan (`plan`), populations per biome (`populations[].effectif`) and variants (`phenotypes`). It is published nightly, around 03:05 UTC.
   A world may carry its own catalogue (`catalogue.monde`: extra biome axes, traits, organs, body forms); their definitions are in the snapshot, and `OrvaneCorps.etendre(inst.catalogue.monde)` lets `corps.js` draw them (docs/20).
   For a solo or offline game, `moteur/solo.js` runs a private copy of the world inside the game, in real time or accelerated, and nothing goes back to the shared world (docs/19). A game that only runs such a copy and sends nothing back needs StoneValley's consent (`LICENSE`).
3. **Translate**: map your terrains to Orvane biomes, and spawn each lineage where it lives, in proportion to its population. The reference translator is `traducteurs/stone-valley/`. A creature drawn from a lineage is a member of that population: report what happens to it. A creature that belongs to your game (a human, a monster, a boss), even if its looks come from a lineage, is not: report nothing for it. Lineages come in families (`animale`, `synthetique` for machines); keep only those your game can play with `Tampon.filtrer(inst, { familles: ['animale'] })`, and list them in each batch (`"familles": [...]`). By default a game plays animals only, so new kinds of life never reach it unasked.
4. **Report** what players do as raw counts (encounters, kills, captures…) in batches. Use `orvane_deposer(p_cle, p_compte, p_lot)`, where `p_compte` is an opaque player id. A batch holds at most 500 events and 64 KB, and each player can send 48 batches a day. Give each batch a random `id` and keep it with the batch: a batch resent with the same `id` counts once (`{"ok": true, "deja": true}`). A game with a server can deposit from it, with a server-only deposit key (`orvane_cle_depot`, then `orvane_exiger_cle_depot`; client: `kits/serveur/depot.mjs`). The batch format is in `schemas/pression.schema.json`.
5. **Read your season report**: every season, Orvane publishes what each game removed from and gave back to each population, and the share of the head count it represents (`mondes/orvane/bilans/index.json`, `schemas/bilan.schema.json`; no player data).

Every RPC is `POST https://rospodujiyltmxitykwc.supabase.co/rest/v1/rpc/<function>`, with headers `apikey: sb_publishable_F98uYIaPrLTjhj3n7QiBOg_SOtFynn8` and `Content-Type: application/json`. The JSON body holds the `p_…` parameters. Every answer is `{"ok": true, …}` or `{"ok": false, "erreur": "…"}`, with HTTP 200 in both cases.

Licence: the Orvane Connection Licence (`LICENSE`). Any registered game, commercial or closed-source, may connect and ship the connection pieces, provided it sends its players' pressures back to the world it reads. The rest of the code is not reusable without StoneValley's written consent.
