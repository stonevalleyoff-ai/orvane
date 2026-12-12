Protocole version 8 (`02ab83de1cef`), séries : resultats/lot-e/graine-1.json, resultats/lot-e/graine-2.json, resultats/lot-e/graine-3.json.

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✓ | compilateur-neutre | garde-fou | graine 1 : la même biomasse à chaque cycle · graine 2 : la même biomasse à chaque cycle · graine 3 : la même biomasse à chaque cycle |
| ✓ | hors-echantillon | validation | 45 prétentions sur 53 se répliquent (85 %) · graine 1 : 21 sur 21 · graine 2 : 6 sur 10 · graine 3 : 18 sur 22 |
| ✓ | signatures-inedites | validation | graine 1 : Sofamo : sans voir, le jour, elle prend 80 % de moins ; Sofamo : sans voir, la nuit, elle prend 62 % de moins ; Sofamo : sans voir, le jour, elle prend 74 % de moins · graine 2 : Luso : sans voir, la nuit, elle prend 87 % de moins ; Movel : sans voir, le jour, elle prend 66 % de moins · graine 3 : Kaarel : sans voir, le jour, elle prend 87 % de moins ; Kaarel : sans voir, le jour, elle prend 93 % de moins ; Kaso : sans voir, le jour, elle prend 54 % de moins |
| ✓ | arbres-fideles | validation | 21 fiches : l'arbre (5.6 feuilles en moyenne) rapporte 0.79 de ce que rapporte le cerveau, la table 0.82 (97 %) |
| ✓ | strategies-nouvelles | validation | graine 1 : Testes : « courir → bondir → courir » (3.48 fois le hasard) ; Testes : « bondir → courir » (2.82 fois le hasard) · graine 2 : Movel : « courir → bondir → attendre » (2.41 fois le hasard) ; Movel : « bondir → attendre » (2.22 fois le hasard) · graine 3 : Kaarel : « courir → bondir → attendre » (3.34 fois le hasard) ; Kaarel : « courir → attendre → courir » (3.11 fois le hasard) ; Kaarel : « courir → bondir → courir » (2.73 fois le hasard) |
| ✓ | convergences | validation | graine 1 : dépend de voir le jour (rampeur et brouteur, cycle 975) ; dépend de voir la nuit (rampeur et brouteur, cycle 975) · graine 2 : dépend de voir le jour (brouteur et rampeur, cycle 1300) ; dépend de voir la nuit (chasseur et brouteur, cycle 1475) · graine 3 : dépend de voir le jour (rampeur et chasseur, cycle 475) ; dépend de voir la nuit (rampeur et brouteur, cycle 525) |

| graine | dépendances au journal | convergences | stratégies | capacités | structures | comportements |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 8 | 2 | 11 | 3 | 2 | 9 |
| 2 | 5 | 2 | 15 | 1 | 0 | 8 |
| 3 | 11 | 2 | 14 | 4 | 1 | 12 |
