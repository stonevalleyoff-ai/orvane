# Les ablations du compilateur (le lot E)

`node orvane-v2/lote.js --ablations resultats/lot-e/graine-1.etat.json,resultats/lot-e/graine-2.etat.json,resultats/lot-e/graine-3.etat.json`. Les mêmes bêtes (le représentant principal de chaque lignée vivante au cycle 2 000), compilées avec tous les mécanismes du lot E, puis sans chacun. L'état garde les voisins publiés après la dernière compilation : ces fiches ne sont pas exactement celles des séries, mais toutes les conditions partent des mêmes. Le commentaire est dans `resultats/lot-e.md`, § 3.

| graine | condition | évaluations | dépendances nouvelles hors catalogue | stratégies nouvelles | arbres | prétentions publiées · dont non répliquées | capacités | structures qui servent | comportements | épithètes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | complet | 149 | 3 | 0 | 4 | 12 · 0 | 3 | 2 | 2 | Sofamo : brouteur des plaines ; Luqui : casseur de noix des forêts ; Rovelna : écouteur des forêts ; Testes : casseur de noix des forêts |
| 1 | sans_signatures | 118 | 0 | 0 | 4 | 7 · 0 | 3 | 2 | 2 | Sofamo : brouteur des plaines ; Luqui : casseur de noix des forêts ; Rovelna : écouteur des forêts ; Testes : casseur de noix des forêts |
| 1 | sans_sequences | 149 | 3 | 0 | 4 | 12 · 0 | 3 | 2 | 2 | Sofamo : brouteur des plaines ; Luqui : casseur de noix des forêts ; Rovelna : écouteur des forêts ; Testes : casseur de noix des forêts |
| 1 | sans_arbres | 145 | 3 | 0 | 0 | 12 · 0 | 3 | 2 | 2 | Sofamo : brouteur des plaines ; Luqui : casseur de noix des forêts ; Rovelna : écouteur des forêts ; Testes : casseur de noix des forêts |
| 1 | sans_hors_echantillon | 129 | 3 | 0 | 4 | 12 · 0 | 3 | 2 | 2 | Sofamo : brouteur des plaines ; Luqui : casseur de noix des forêts ; Rovelna : écouteur des forêts ; Testes : casseur de noix des forêts |
| 2 | complet | 91 | 0 | 0 | 5 | 2 · 1 | 0 | 0 | 1 | Omel : brouteur des plaines ; Quiel : brouteur des plaines ; Luso : brouteur des plaines ; Movel : brouteur des plaines ; Fakaom : brouteur des plaines |
| 2 | sans_signatures | 68 | 0 | 0 | 5 | 1 · 0 | 0 | 0 | 1 | Omel : brouteur des plaines ; Quiel : brouteur des plaines ; Luso : brouteur des plaines ; Movel : brouteur des plaines ; Fakaom : brouteur des plaines |
| 2 | sans_sequences | 91 | 0 | 0 | 5 | 2 · 1 | 0 | 0 | 1 | Omel : brouteur des plaines ; Quiel : brouteur des plaines ; Luso : brouteur des plaines ; Movel : brouteur des plaines ; Fakaom : brouteur des plaines |
| 2 | sans_arbres | 86 | 0 | 0 | 0 | 2 · 1 | 0 | 0 | 1 | Omel : brouteur des plaines ; Quiel : brouteur des plaines ; Luso : brouteur des plaines ; Movel : brouteur des plaines ; Fakaom : brouteur des plaines |
| 2 | sans_hors_echantillon | 87 | 1 | 0 | 5 | 3 · 0 | 0 | 0 | 1 | Omel : brouteur des plaines ; Quiel : brouteur des plaines ; Luso : brouteur des plaines ; Movel : brouteur des plaines ; Fakaom : brouteur des plaines |
| 3 | complet | 129 | 7 | 0 | 6 | 10 · 2 | 1 | 0 | 1 | Kaarel : casseur de noix des forêts ; Rothi : brouteur des plaines ; Kaso : brouteur des plaines ; Velthimo : brouteur des plaines ; Ommo : brouteur des plaines ; Tesso : brouteur des plaines |
| 3 | sans_signatures | 99 | 0 | 0 | 6 | 2 · 1 | 1 | 0 | 1 | Kaarel : casseur de noix des forêts ; Rothi : brouteur des plaines ; Kaso : brouteur des plaines ; Velthimo : brouteur des plaines ; Ommo : brouteur des plaines ; Tesso : brouteur des plaines |
| 3 | sans_sequences | 129 | 7 | 0 | 6 | 10 · 1 | 1 | 0 | 1 | Kaarel : casseur de noix des forêts ; Rothi : brouteur des plaines ; Kaso : brouteur des plaines ; Velthimo : brouteur des plaines ; Ommo : brouteur des plaines ; Tesso : brouteur des plaines |
| 3 | sans_arbres | 123 | 7 | 0 | 0 | 10 · 2 | 1 | 0 | 1 | Kaarel : casseur de noix des forêts ; Rothi : brouteur des plaines ; Kaso : brouteur des plaines ; Velthimo : brouteur des plaines ; Ommo : brouteur des plaines ; Tesso : brouteur des plaines |
| 3 | sans_hors_echantillon | 113 | 8 | 1 | 6 | 12 · 0 | 1 | 0 | 1 | Kaarel : casseur de noix des forêts ; Rothi : brouteur des plaines ; Kaso : brouteur des plaines ; Velthimo : brouteur des plaines ; Ommo : brouteur des plaines ; Tesso : brouteur des plaines |
