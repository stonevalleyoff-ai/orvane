# Orvane V2 (`mondes/orvane-v2/`)

Le monde de la V2, à côté du monde d'Orvane (`mondes/orvane/`), publié comme lui pour les jeux (la vue au format de la v1 : `instantane.json`, `flore.json`, `morceaux/`, `historique.json`), et tournant dans la même action (`.github/workflows/cycle.yml`), par le service de la V2 (`v2/service.js` ; `hebergement/LISEZ-MOI.md`, « Un monde de la V2 »).

- **Chaque jour**, à 03:00 UTC, 13 cycles de la V2 (un mois du monde chacun : l'année du monde avance d'un an et d'un mois par jour), une publication.
- **L'amorce** (`amorce.v2.gz`) : la graine 3 du lot N au cycle 2 000 (247 lignées vivantes ; provisoire : la graine du monde en ligne se choisit avec le verdict du lot N, `v2/resultats/lot-n.md`), l'état entier de la V2, compressé. Le premier jour part d'elle ; les suivants, de ce que le jour d'avant a publié (`etat.v2.gz`, dans la branche `publication`).
- **Les lots** se déposent pour le monde `orvane-v2`, dans le même Supabase que ceux d'Orvane (`profil.json` : `pressions.comme`, rien n'est recopié). Un jeu qui joue la vue v1 dépose ses lots comme pour la v1 ; ils sont traduits pour la V2 (`v2/lotsv1.js`). Ceux qui tombent dans les eaux ne sont pas encore reçus (le contrat 1.5 de la V2 ne reçoit de pressions que sur la terre) : ils sont comptés à part (`tampon.json`).
- **Pour rejouer un jour** : `journal.json` garde, pour chaque jour, l'empreinte de l'état avant et après, et ce qui y est entré.
