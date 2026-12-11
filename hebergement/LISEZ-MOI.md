# L'hébergement : un monde pour tous les jeux, sans serveur

Orvane fait vivre **un seul monde**, `mondes/orvane/`, et tous les jeux s'y branchent. Chaque jeu le montre à sa façon (ses espèces, ses sols, ses variantes) et y renvoie ce que font ses joueurs. Chaque heure, l'action GitHub `cycle` regarde chaque monde : celui dont l'heure est venue avance (une fois par jour pour le monde d'Orvane, `monde.cycle`, docs/19), et le résultat est commité ; GitHub Pages le sert, avec CORS ouvert, à tous les traducteurs. Les pressions des joueurs passent par **le Supabase d'Orvane**, qui n'appartient à aucun jeu.

```
mondes/orvane/
  profil.json         le profil du monde : où lire les pressions, comment elles pèsent (influence)
  amorce.json         le monde né de la genèse (moteur/genese.js sur moteur/biomes-universels.json)
  generation-0.json   l'amorce, publiée telle quelle au premier cycle : les traducteurs s'y comparent
  etat.json           l'instantané courant, complet : le moteur repart de là
  instantane.json     le même, compact, avec le cycle d'avant allégé (precedent) : ce que les traducteurs lisent
  historique.json     les derniers cycles allégés (profil.monde.historique) : ce que l'observatoire trace
  jeux.json           les jeux branchés et ce que chacun montre (exposition) : chaque traducteur y lit la sienne
  tampon.json         la mémoire du tampon (lissage), la dernière ligne lue, et le cumul du bilan de la saison en cours
  bilans/             le bilan de chaque saison, jeu par jeu (docs/4) : <saison>.json pour une saison finie (écrit une fois, jamais
                      réécrit), en-cours.json (la saison en cours, refait à chaque cycle), index.json
  lots/               des lots déposés à la main (lus puis rangés dans lots/traites/)
  chronique/          l'histoire du monde (docs/37) : index.json (les dernières entrées, les années, les records) et <année>.json
  museum.json         un spécimen par lignée, gardé après son extinction, avec sa cause et son nom commun (docs/37)
  noms/               des noms proposés à la main (lus puis rangés dans noms/traites/) ; noms-refuses.json : la modération
```

## Le monde

Il est né de la genèse « universelle » : 24 biomes neutres (de la banquise aux abysses, la terre, l'eau douce, la mer, le sous-sol), 19 ancêtres très simples (des brouteurs, un fouisseur, un insecte, un oiseau ; des prédateurs à chaque étage de taille, du mangeur d'insectes au grand rôdeur, un rapace, un serpent, une grenouille ; des filtreurs, des chasseurs d'eau douce, des récifs et du large, un crabe), 900 cycles d'évolution accélérée : 112 lignées, dont 13 vrais carnivores. L'eau douce et la mer sont distinctes : une bête nageuse porte `plan.eau` (`douce`, `salee` ou `mixte`), et un poisson de lac ne vit pas au large. Le monde a ses propres règles (`monde.regles`, docs/13) : un omnivore tire moins des plantes qu'un herbivore et ne dispute aux carnivores qu'une part de leurs proies. Aucun jeu n'en a dessiné la faune : chaque jeu la traduit (pour Stone Valley, `traducteurs/stone-valley/correspondance.js` : ses sols deviennent des biomes du monde, ses gabarits rendent les lignées).

## Le chemin d'une pression

1. Le joueur chasse, lie, croise des bêtes : le traducteur du jeu accumule un lot (`schemas/pression.schema.json`).
2. De temps en temps (pour Stone Valley, à une sauvegarde, une fois par demi-heure au plus), le jeu appelle `orvane_deposer(cle, compte, lot)` sur le Supabase d'Orvane, avec la clé publique du projet et **la clé de son jeu**. Le compte est l'identifiant du joueur dans le jeu ; Orvane n'en garde qu'une empreinte.
3. Quand le cycle du monde est dû (l'action passe à la 17ᵉ minute de chaque heure ; le monde d'Orvane, réglé à `24h`, tourne chaque jour vers 03:17 UTC), `hebergement/cycle.js --auto` lit les jeux (`orvane_lire_jeux`) et les lots nouveaux (`orvane_lire_lots`), avec le secret de lecture d'Orvane. Le tampon lit chaque lot avec **l'exposition de son jeu** : une variante que le jeu montre à 2 % mais qui vit à 20 % voit ses pertes redressées, et un jeu qui montre tout tel quel n'est pas redressé. Puis les plafonds (par compte, part d'un seul compte, **part d'un seul jeu**, le plafond d'un jeu, part d'une population), le lissage, le moteur ; `instantane.json`, `historique.json`, `jeux.json` et le bilan de la saison (`bilans/` : ce que chaque jeu a ôté et rendu à chaque population, plafonds compris, docs/4) sont écrits, puis publiés.
4. Au prochain lancement du jeu, le traducteur lit `instantane.json` et `jeux.json`, et étale le changement sur `propagation_cycles`.

## Le Supabase d'Orvane

`hebergement/supabase.sql`, collé une fois dans l'éditeur SQL du projet (il peut être recollé). Aucune table n'est lisible directement ; tout passe par dix fonctions :

| fonction | qui l'appelle | ce qu'elle fait |
| --- | --- | --- |
| `orvane_inscrire_jeu(nom, contact)` | n'importe qui | inscrit un jeu ; rend son identifiant, **sa clé** (publique : elle va dans le code du jeu) et **sa clé d'administration** (secrète). 30 inscriptions par heure au plus |
| `orvane_regler_jeu(cle_admin, exposition, nom)` | l'auteur du jeu | ce que le jeu sait montrer (`schemas/profil.schema.json`, `exposition` ; 32 Ko au plus) |
| `orvane_deposer(cle, compte, lot, cle_depot)` | le jeu, ou son serveur | un lot : 64 Ko et 500 événements au plus, chacun au contrat (une action connue, `n` de 0 à 10 000), 48 lots par joueur et par jour, et le quota du jeu (500 lots par jour pour un jeu neuf, relevé par paliers : « Relever le quota d'un jeu », plus bas ; 20 000 pour Stone Valley). Un lot renvoyé avec le même `id` répond `{ ok: true, deja: true }`, reconnu avant les quotas, sans rien consommer. `cle_depot` : facultative, sauf pour un jeu qui l'exige |
| `orvane_cle_depot(cle_admin)` | l'auteur du jeu | crée ou renouvelle la clé de dépôt du jeu, réservée à son serveur ; rendue une fois, Orvane n'en garde que l'empreinte |
| `orvane_exiger_cle_depot(cle_admin, exiger)` | l'auteur du jeu | n'accepter que les dépôts qui portent la clé de dépôt (non par défaut) |
| `orvane_nommer(cle, compte, monde, taxon, nom, auteur)` | le jeu | un joueur propose le nom commun d'une lignée (docs/37) : 2 à 40 lettres, dix par jour et par joueur ; `deja` dit si quelqu'un l'a devancé |
| `orvane_jeu(cle)` | le jeu | ce qu'Orvane sait du jeu |
| `orvane_lire_lots(secret, monde, après)` | l'action nocturne | les lots, par pages de 1000, comptes pseudonymisés |
| `orvane_lire_jeux(secret)` | l'action nocturne | les jeux et leur exposition |
| `orvane_lire_noms(secret, monde, après)` | l'action nocturne | les noms proposés, dans l'ordre d'arrivée ; le cycle retient le premier valable de chaque lignée (docs/37) |

Les lectures de l'action ne voient que les jeux actifs (suspendre un jeu écarte aussi ses lots en attente), et seulement ce qui est arrivé depuis plus de deux minutes (un dépôt encore en cours n'est jamais sauté). Avec pg_cron, les lots de plus de 14 jours et les noms de plus de 90 jours sont effacés chaque jour ; sans lui, la requête est dans le script, à lancer à la main.

Le secret de lecture n'est gardé que par son empreinte, dans un schéma que l'API ne sert pas. Orvane n'a la clé de service d'aucun jeu, et aucun jeu n'a la sienne. La clé d'administration et la clé de dépôt d'un jeu ne sont gardées, elles aussi, que par leur empreinte (sha256) ; la clé de dépôt se compare octet par octet, sans s'arrêter au premier écart (`orvane_prive.egales`).

## Brancher un jeu

Le guide pas à pas, avec les adresses, les appels et les erreurs : [BRANCHER-UN-JEU.md](../BRANCHER-UN-JEU.md). Pour s'inscrire sans écrire de code : la page `inscription/` du site publié (`https://<compte>.github.io/orvane/inscription/`).

1. **S'inscrire** : appeler `orvane_inscrire_jeu` (`POST https://<projet>.supabase.co/rest/v1/rpc/orvane_inscrire_jeu`, en-tête `apikey` : la clé publique du projet, corps `{"p_nom": "Mon jeu"}`). Garder la clé d'administration.
2. **Dire ce qu'on montre** : `orvane_regler_jeu` avec l'exposition du jeu. Sans exposition, le jeu est lu « tel quel ».
3. **Lire le monde** : `https://<compte>.github.io/orvane/mondes/orvane/instantane.json` (docs/1), `generation-0.json` pour le mode relatif, `jeux.json` pour son exposition.
4. **Renvoyer des pressions** : `orvane_deposer` (docs/4), `lot.monde = "orvane"`.

## Relever le quota d'un jeu

Un jeu neuf a **500 lots par jour** (`orvane_jeux.quota_jour`, compté sur les 24 dernières heures, tous joueurs confondus). Un lot par joueur et par cycle, déposé à un moment naturel, en fait 500 joueurs par jour. Le plafond de 48 lots par joueur et par jour ne bouge pas, ni les plafonds du tampon : relever un quota ne donne pas plus de poids à un jeu dans le monde (ce que pèse un compte, puis un jeu, est plafonné au cycle, docs/4). Il lui permet seulement d'être entendu pour tous ses joueurs. Ce qu'un quota coûte à Orvane, c'est la place des lots (gardés 14 jours, 64 Ko au plus chacun) et le temps de leur lecture la nuit ; ce qu'il risque, c'est une clé publique qui dépose beaucoup au nom d'un jeu. D'où une montée par paliers, chacun mérité au précédent.

**La demande.** Le jeu ouvre une issue sur le dépôt, avec le modèle « Relever le quota d'un jeu » (`.github/ISSUE_TEMPLATE/quota.md`) : l'identifiant du jeu, le quota voulu, ses joueurs par jour (aujourd'hui et attendus), combien de lots un joueur dépose par jour et à quel moment, et un contact. Jamais de clé dans l'issue.

**Les paliers.** 500 → 2 000 → 5 000 → 20 000 lots par jour (Stone Valley en a 20 000). Un palier à la fois, au plus une fois par semaine. Au-delà de 20 000, la demande se discute à part (le volume de la nuit, la place).

| pour passer à | le jeu doit |
| --- | --- |
| 2 000 | être actif depuis 7 jours au moins à son quota présent, et l'avoir approché (60 % au moins, un jour sur trois) ; des lots tous acceptés au contrat (moins de 2 % de refus pour « événement mal formé » sur 7 jours) ; un `p_compte` stable et opaque par joueur (un joueur, un pseudonyme : pas un compte neuf à chaque partie) ; des lots déposés à des moments naturels (une sauvegarde, une fin de partie), pas un lot par événement ; son traducteur qui passe le banc générique (`node outils/banc-traducteur.js`, docs/39) |
| 5 000 | tout ce qui précède, plus : déposer depuis son serveur avec sa **clé de dépôt**, l'exigence de clé activée pour lui (BRANCHER-UN-JEU.md, chapitre 6) ; un `id` à chaque lot, pour que les renvois ne comptent qu'une fois |
| 20 000 | tout ce qui précède, plus : 14 jours au palier de 5 000 sans anomalie ; s'engager à suivre son bilan de saison (ce qu'il a retiré à chaque population, et la part de l'effectif : `mondes/orvane/bilans/`, docs/4) et à répondre à son contact sous une semaine |

Tant que la clé de dépôt n'existe pas sur le Supabase d'Orvane, le palier de 5 000 et au-delà demande au moins que le jeu dépose depuis son serveur, la clé du jeu hors du client, et Orvane ne le relève qu'après le passage de la migration.

**Ce qu'Orvane vérifie**, dans l'éditeur SQL du Supabase (clé de service, jamais dans un jeu) :

```sql
-- les 14 derniers jours d'un jeu : lots par jour, joueurs distincts, lots par joueur, taille moyenne
select date_trunc('day', recu) jour, count(*) lots, count(distinct compte) joueurs,
       round(count(*)::numeric / nullif(count(distinct compte), 0), 2) lots_par_joueur,
       round(avg(pg_column_size(lot))) octets
from public.orvane_lots where jeu = 'mon-jeu' and recu > now() - interval '14 days' group by 1 order by 1;
-- les joueurs qui déposent le plus (un seul pseudonyme au plafond de 48 chaque jour est un signe à regarder)
select compte, count(*) from public.orvane_lots where jeu = 'mon-jeu' and recu > now() - interval '1 day' group by 1 order by 2 desc limit 20;
```

Les refus ne laissent pas de ligne : le jeu les compte de son côté (chaque dépôt refusé reçoit `ok: false` et sa raison) et les donne dans sa demande. Côté monde, ce que les jeux envoient et ce que le monde en fait se lit dans l'Observatoire (vue Santé, docs/51) ; ce que chaque jeu a ôté à chaque population, et ce que ses plafonds en ont raboté, dans son bilan de saison (vue Bilans, `mondes/orvane/bilans/`, docs/4).

**Relever, baisser, suspendre.** Une ligne SQL, notée dans l'issue de la demande (qui fait foi) :

```sql
update public.orvane_jeux set quota_jour = 2000 where id = 'mon-jeu';    -- relever (ou baisser) le quota
update public.orvane_jeux set actif = false where id = 'mon-jeu';        -- suspendre : ses dépôts sont refusés, ses lots en attente écartés
```

Orvane peut redescendre d'un palier, ou suspendre un jeu, quand une condition n'est plus tenue : des lots qui ne disent pas des choses réelles (docs/4, « Ce que représente une créature du jeu » dans BRANCHER-UN-JEU.md), une rafale de pseudonymes neufs, une clé de jeu qui a fui. Le jeu en est prévenu par son contact et dans l'issue, avec la raison.

## Mettre en place

- **Supabase** : coller `hebergement/supabase.sql`, puis le script d'installation (qu'on ne publie pas : il pose l'empreinte du secret de lecture, et peut inscrire les premiers jeux). Le profil du monde dit où lire : `monde.pressions` (l'adresse du projet, sa clé **publique**, les deux fonctions de lecture).
- **Secret du dépôt** (Settings › Secrets and variables › Actions) : `ORVANE_LECTURE_SECRET`, le secret de lecture. Il n'ouvre que la lecture des lots et des jeux.
- **L'action** : `.github/workflows/cycle.yml`, qui fait tourner chaque dossier de `mondes/` dont le profil ne dit pas `monde.nocturne = false`, à son rythme (`monde.cycle` et `monde.heure`, au plus `monde.rattrapage` cycles d'un coup : docs/19). « Run workflow » fait tourner chaque monde du nombre de cycles demandé (1 par défaut), sans regarder l'heure. Un dossier qui commence par un point ne passe pas par « Add files › Upload files » : créer le fichier par « Add file › Create new file », en tapant le chemin `.github/workflows/cycle.yml`.
- **Pages** : Settings › Pages, « Deploy from a branch », branche **`publication`**, dossier `/`.
- **Le déclencheur** (conseillé) : GitHub ne garantit pas l'heure des actions programmées. `hebergement/declencheur.sql`, collé dans le Supabase d'Orvane, lance l'action chaque heure à la 5ᵉ minute (`pg_cron`, `pg_net`) ; le monde d'Orvane fait ainsi son cycle à 03:05 UTC. Il lui faut un jeton GitHub qui ne permet que de lancer les actions du dépôt, rangé dans le coffre du projet (les étapes sont en tête du fichier).

### Appliquer une version nouvelle de supabase.sql

Le fichier se recolle tel quel dans l'éditeur SQL du projet : il ne fait qu'ajouter, et ce qui existe reste (les jeux, les lots, les noms, les clés). Il passe d'un bloc (`begin;` … `commit;`) : une erreur au milieu ne laisse rien à moitié, et il n'y a jamais d'instant sans `orvane_deposer`. Celui du 19 novembre (#32, les dépôts sûrs) ajoute :
- à `orvane_jeux` : `depot_empreinte` (l'empreinte de la clé de dépôt), `depot_exige` (faux pour tous les jeux), `depot_cree` ; à `orvane_lots` : `lot_id` (l'`id` du lot), et l'index unique `orvane_lots_jeu_lot_id` (un même `id`, d'un même jeu, n'entre qu'une fois ; les lots d'avant n'en ont pas) ;
- `orvane_cle_depot`, `orvane_exiger_cle_depot`, `orvane_prive.egales` ;
- `orvane_deposer` prend un quatrième paramètre, `p_cle_depot`, nul par défaut : l'appel d'avant, à trois paramètres, est servi comme avant. L'ancienne fonction est retirée (`drop function … (text, text, jsonb)`), pour que l'API n'ait pas deux fonctions du même nom entre lesquelles choisir ; la fin du fichier redonne les droits et demande à l'API de relire ses fonctions (`notify pgrst`).

Rien ne change pour un jeu branché : ses lots sans `id` passent comme avant, et aucun jeu n'exige de clé de dépôt tant qu'il ne l'a pas demandé. `node outils/essai-sql.js` rejoue tout cela sur un Postgres jetable, avant de toucher au vrai : le fichier de `main`, un jeu et un lot ; puis celui-ci, deux fois ; puis la clé de dépôt, les renvois (dix dépôts du même lot à la fois), les quotas, les droits, et le client des serveurs sous Node et Deno (`--deno <chemin>`), dans une seconde base un recollage interrompu, une version plus ancienne recollée et le retour en arrière ci-dessous. Sans Postgres sur la machine, il ne fait rien. Pour vérifier après l'avoir collé :

```sql
select pg_get_function_identity_arguments(oid) from pg_proc where proname = 'orvane_deposer';   -- une seule ligne : p_cle text, p_compte text, p_lot jsonb, p_cle_depot text
select id, depot_exige, depot_empreinte is not null as a_une_cle from public.orvane_jeux order by id;
```

### Ne jamais recoller une version plus ancienne

Recoller par-dessus un `supabase.sql` d'avant le 19 novembre ajoute une seconde `orvane_deposer`, à trois paramètres, à côté de celle à quatre : Postgres ne sait plus laquelle prendre (`function public.orvane_deposer(unknown, unknown, jsonb) is not unique`), et plus aucun dépôt ne passe. Selon la façon dont l'API choisit, un appel pourrait même aller à l'ancienne, qui ne connaît pas l'exigence de la clé de dépôt. **Ne le faites jamais.** Pour revenir vraiment à une version d'avant :

```sql
drop function public.orvane_deposer(text, text, jsonb, text);   -- d'abord : la fonction nouvelle
-- puis coller le fichier d'avant, en entier ; les colonnes ajoutées (depot_*, lot_id) restent, sans gêner
select pg_get_function_identity_arguments(oid) from pg_proc where proname = 'orvane_deposer';   -- une seule ligne : p_cle text, p_compte text, p_lot jsonb
```

Recoller ensuite la version d'ici reprend tout : les `id` déjà reçus sont reconnus, les clés de dépôt et leur exigence restent. Si la requête de contrôle rend deux lignes, retirer celle qui ne doit pas être là (`drop function public.orvane_deposer(text, text, jsonb);` pour garder la nouvelle), puis la relancer.

### Exiger la clé de dépôt d'un jeu

C'est l'auteur du jeu qui le fait, avec sa clé d'administration (`BRANCHER-UN-JEU.md`, chapitre 6) : `orvane_cle_depot` (la clé, montrée une fois, va dans les secrets de son serveur), puis, une fois que son serveur dépose, `orvane_exiger_cle_depot` avec `p_exiger: true`. Orvane ne voit jamais la clé. Un jeu qui s'est fermé la porte (sa clé de dépôt perdue) en demande une autre ; un jeu qui a tout perdu, clé d'administration comprise, se rouvre à la main, dans l'éditeur SQL : `update public.orvane_jeux set depot_exige = false where id = '…';`.

### Ce que les plafonds ne protègent pas encore

Le plafond d'un jeu (5 % d'une population par cycle, docs/5) est compté par jeu inscrit, et l'inscription est libre : une même personne qui inscrit quatre jeux, chacun avec sa clé, prend ensemble 20 % d'une population par cycle (`part_max_population` borne toujours le tout). La clé de dépôt n'y change rien : elle protège un jeu de qui se fait passer pour lui, pas le monde d'un jeu de plus. La piste : qu'un jeu neuf soit validé (à la main, comme son quota se relève) avant que ses lots comptent dans le monde d'Orvane ; d'ici là, un jeu neuf n'a que 500 lots par jour.

### La branche de publication

Le site (l'accueil, l'observatoire, et les mondes que lisent les jeux) est servi depuis la branche `publication`, que l'action réécrit à chaque passe en **un seul commit, sans historique** : le code de `main`, et l'état de chaque monde. Quand l'état du monde vivait dans `main`, chaque cycle y ajoutait l'état entier (27 Mo réécrits), et le dépôt aurait dépassé le gigaoctet en moins d'un an. Les adresses que lisent les jeux ne changent pas.

- Au début de chaque passe, l'action reprend l'état de chaque monde dans la branche `publication` (`hebergement/publication.js`) : ce que le cycle écrit (`etat.json`, `instantane.json`, `historique.json`, la chronique, le muséum, les morceaux, les bilans de saison…) vient de la publication ; ce qu'on écrit à la main (`profil.json`, `amorce.json`, `ancetres.json`, `genese.json`, les lots et les noms déposés dans `lots/` et `noms/`) vient de `main`.
- `main` l'emporte quand il porte un état plus récent (un cycle plus avancé) ou un monde né à nouveau (un autre `monde.ne`).
- Un changement poussé sur `main` (le code, un profil) est publié dans la foulée ; un monde ne tourne pas pour autant avant son heure. Une passe sans rien de neuf ne publie rien.
- Les fichiers de `mondes/` que `main` garde sont l'état au moment du passage à la publication : le monde vivant est dans la branche `publication` (`git fetch origin publication`).
- Le premier passage : fusionner, attendre que l'action ait créé la branche `publication` (l'onglet Actions, quelques minutes après la fusion), puis choisir cette branche dans Settings › Pages. Tant que Pages sert `main`, le site garde le monde du dernier cycle publié dans `main`.

## La fiabilité

Trois gardes, qui ne demandent rien d'autre que le dépôt.

### Les vérifications

`.github/workflows/verifications.yml` tourne à chaque PR et à chaque changement de `main` :
- **le contrat** (une minute) : chaque fichier JavaScript se lit ; les types (`types/orvane.d.ts`) sont bien ceux des schémas, et passent `tsc --strict` ; chaque profil, chaque amorce et chaque instantané du dépôt respecte le contrat (`outils/verifier.js`) ;
- **les bancs** : tous, chacun dans sa version courte, en quatre parts de durées à peu près égales, sur quatre machines à la fois (`outils/bancs.js --part k/4`) : une vingtaine de minutes.

Chaque nuit, à 05:23 UTC, elle fait tourner dans leur version entière les bancs qui en ont une courte (le monde à parcelles sur 200 cycles, la stabilité sur 1 000, la fusion, les ponts, la flore, les souches, les machines, les corps). « Run workflow » les lance à la demande (`rapides`, `longs` ou `tous`). Le bilan, banc par banc, est dans le résumé de chaque passe.

Une vérification qu'on sait en échec, et pourquoi, s'affiche « ⚠ connue » : elle ne fait pas échouer son banc, et dit quand elle repasse. Il y en a une, le 6 novembre : la minoritaire de sa bande ne tient plus mieux avec la flore (docs/17).

Pour qu'une PR en échec ne puisse pas être fusionnée : Settings › Branches › « Add branch ruleset » (ou « Add rule ») pour `main`, « Require status checks to pass », et choisir `contrat` et les quatre `bancs (k/4)` (ils n'apparaissent dans la liste qu'après une première passe).

À la main :

```
node outils/bancs.js                  # les bancs rapides (versions courtes)
node outils/bancs.js corps tampon     # ceux-là seulement
node outils/bancs.js --longs          # les bancs longs, entiers
node outils/bancs.js --part 1/4 --liste   # ce que ferait la première des quatre parts, sans rien lancer
```

Un banc nouveau est pris tout seul : il suffit qu'il finisse par `process.exit` (0 s'il passe). S'il est long, qu'il ait une version courte (`--court`) : c'est elle qui tourne à chaque PR, l'entière la nuit. Sa durée se note dans `DUREES` d'`outils/bancs.js`, pour que les quatre parts restent égales.

Les bancs qui partent du monde d'Orvane partent du monde d'avant le mécanisme qu'ils vérifient (`bancs/monde.js`, `etat(['climat'])`) : le monde vivant a depuis éveillé presque tous ses mécanismes, et un banc du « jour de l'éveil » ne vérifiait plus rien (neuf bancs échouaient ainsi le 6 novembre).

### La veille

`.github/workflows/veille.yml` regarde toutes les trois heures si chaque monde qui tourne a eu son dernier cycle (`hebergement/veille.js`, au même rythme que le cycle : `hebergement/rythme.js`). Le monde d'Orvane tourne une fois par jour, à 03:00 UTC : si le cycle d'une heure passée depuis plus de quatre heures n'a pas eu lieu, c'est un retard. Elle regarde aussi ce que montre le site : un site qui montre un cycle plus vieux que la publication n'est pas servi depuis la branche `publication`.

Au premier retard, elle ouvre une issue « veille » (GitHub l'envoie par courriel à qui suit le dépôt), qu'elle tient à jour ; quand tout repart, elle la ferme.

```
node hebergement/veille.js <la branche publication extraite> [--site https://…/] [--maintenant 2026-11-07T09:00:00Z]
```

### Les sauvegardes

La branche `publication` n'a pas d'historique : sans sauvegarde, un état abîmé ne se rattraperait pas. Chaque passe du cycle où un monde a tourné garde donc l'état de ce monde dans un artefact de la passe, « etat-mondes », pendant 30 jours (quelques mégaoctets compressés).

Pour revenir en arrière :
1. Actions › cycle : ouvrir la passe dont on veut l'état. Son numéro est le nombre à la fin de l'adresse de sa page (`…/actions/runs/19234567890`).
2. Actions › cycle › « Run workflow », et dans « restaurer », ce numéro.
3. La passe repart de cet état (`node hebergement/publication.js restaurer`), puis fait les cycles dus (au plus `monde.rattrapage`), et publie.

Ce qu'on écrit à la main (le profil, l'amorce) vient toujours de `main`. Une sauvegarde d'un autre monde (une autre naissance) n'est pas restaurée.

**Au-delà de 30 jours : les archives** (`.github/workflows/archives.yml`, docs/59). Le 1er de chaque mois, et à la demande (Actions › archives › Run workflow), l'état publié de chaque monde devient une release du dépôt, « archive-AAAA-MM-JJ », gardée sans limite de durée. Elle pointe sur le commit de `main` qui faisait tourner les mondes, et porte aussi la référence de chaque monde (`outils/reference.js`) et le dernier rapport de l'étalon. Pour y revenir : Actions › cycle › Run workflow, et dans « restaurer », son nom.

**Rejouer un cycle.** Chaque monde garde un journal (`journal.json`) : pour chacun de ses 400 derniers cycles, le commit du code, l'empreinte de l'état que le moteur a reçu et de celui qu'il a rendu, les pressions des jeux. Depuis l'état d'une sauvegarde, `node outils/rejouer.js <etat.json> <journal.json>` rejoue le cycle suivant et dit s'il rend le même monde, au bit près.

## À la main

```
node hebergement/cycle.js orvane --sans-reseau          # un cycle, lots du dossier seulement (expositions du dernier jeux.json)
node hebergement/cycle.js orvane --cycles 7             # rattraper une semaine (lots en ligne + dossier)
node hebergement/cycle.js .essai --sans-reseau --cycles 5   # rejouer des lots sur une copie du monde, chez soi (docs/5, « Rejouer ses lots »)
```

Le premier cycle part de l'amorce du profil (`monde.amorce`), et pose la naissance du monde (`monde.ne`). Une **fusion** se commande dans le profil (`monde.fusions : [{ id, source, part }]`) : le cycle de la nuit suivante verse la source dans le monde, une seule fois (docs/14). C'est ainsi que la mer d'Orvane (`mondes/marin/`) rejoint le monde d'Orvane (`mer-1`). Avec `ponts` (`{ id, source, ponts: 3 }`), la source devient plutôt un continent du monde, relié par quelques ponts (docs/23). De même, `monde.parcelles : { par: 4 }` découpe le monde en parcelles au cycle suivant, une fois pour toutes (docs/15) : l'état tourne alors par parcelle, l'instantané publié et l'historique restent par biome. Et `monde.synthetique : true` éveille la Mère au cycle suivant, une fois pour toutes : la vie synthétique (docs/16) ; `monde.flore : true`, la flore (docs/17), dont les plantes sont publiées à part (`flore.json`) ; `monde.pathogenes : true`, les souches (docs/18). Pour repartir de zéro : supprimer `etat.json`, `generation-0.json`, `instantane.json`, `historique.json`, `tampon.json`, et poser dans le profil `monde.renaitre` (une date, `"2026-11-06"`) : la passe suivante repart de `main` au lieu de la branche `publication`, une fois ; une autre date, une autre renaissance. Les traducteurs verront un monde neuf (autre naissance) et repartiront de sa génération 0.

## Un monde de la V2

Un monde dont le profil dit `monde.moteur = "v2"` (le lot K de la V2, `v2/REMPLACER-LA-V1.md`) tourne dans la même action, le même dossier (`mondes/<id>/`) et la même publication qu'un monde de la v1, mais c'est `v2/service.js` qui fait sa journée, et non `hebergement/cycle.js` :
- **le rythme.** Une fois par jour, à `monde.heure`, il joue `monde.cycles_par_jour` cycles de la V2 (13 par défaut ; jamais un multiple de 12, sinon chaque jour publierait la même saison), et publie une fois. Les jours manqués se rattrapent, `monde.rattrapage` au plus ;
- **l'état.** Il vit dans `etat.v2.gz` (l'état entier de la V2, compressé), repris de la publication comme celui de la v1. Le premier jour part de l'amorce (`monde.amorce`, d'ordinaire `amorce.v2.gz`, écrite à la main dans `main`). `etat.json` ne porte que ce que lisent la reprise, la veille et la sauvegarde (`cycle.n`, `cycle.date`, `monde.ne`) ;
- **les lots.** Ils se lisent dans le Supabase du monde que nomme `monde.pressions.comme` (son URL, sa clé publique, le nom de son secret : rien n'est recopié), pour l'identifiant de ce monde-ci ;
- **ce qui est publié.** La vue au format de la v1 (`instantane.json`, `flore.json`, `morceaux/`, `historique.json`), validée par le schéma de la v1 avant toute écriture, que les jeux lisent comme un monde de la v1 ; l'instantané de la V2 (`v2/instantane.json`) ; les liens entre les deux (`v2.json`) ; le journal des empreintes, pour rejouer un jour au bit près ;
- **les lois.** `monde.lois` change des lois du monde en cours (`v2/changerlois.js` ; aujourd'hui, seule `digestion_chasseur`, le lot P) : le premier jour où elles diffèrent de celles de l'état, le service les y met, refait les corps qu'elles touchent, et le note dans `journal.json` ; l'état les garde ensuite. Une loi à `null` est ôtée ; ôter la ligne du profil ne change rien ;
- **les gardes.** Son profil est vérifié par le service (`node v2/service.js --verifier-profil mondes/<id>/profil.json`), pas par le schéma de profil de la v1 ; `outils/reference.js` ne le mesure pas ; les archives et les sauvegardes le gardent comme les autres.

```
node v2/service.js orvane-v2 --sans-reseau --jours 1 --coeurs 4   # un jour, lots du dossier seulement
node v2/service.js orvane-v2 --auto                               # les jours dus (ce que fait l'action)
```

## La santé du moteur

Chaque lundi, un rapport de santé du monde d'Orvane paraît dans l'Observatoire (vue Santé, docs/51). Ses mesures viennent de `outils/sante.js`, son récit d'une tâche planifiée. Les rapports vivent sur la branche `sante` (`sante/<monde>/index.json` et un fichier par rapport), jamais sur `main` : l'étape « les rapports de santé » du cycle les recopie dans le site à chaque passe. Un rapport poussé sur `sante` est en ligne dans l'heure ; sans la branche, le site se publie comme avant.

## Les mondes d'avant

`mondes/sv-1/` (le monde fait pour Stone Valley, ses lots dans le Supabase du jeu) et `mondes/genese-7/` (une genèse à observer) restent publiés, mais ne tournent plus (`monde.nocturne = false`). Un lot sans jeu (déposé à la main) est lu avec l'exposition du profil du monde s'il en a une, sinon tel quel.
