# Les ablations du lot D

`node orvane-v2/ablations.js --rapport resultats/ablations-d` : neuf conditions et la référence, sur trois graines et 1 000 cycles (le commentaire est dans `resultats/lot-d.md`, § 3). Les entrées « qui servent » viennent du journal des calculs, faits avec le compilateur d'avant le contrat `orvane-v2/0.4` (voir `resultats/lot-d.md`, § 5) ; dans les conditions « plantes fixes », la part broutée n'est pas mesurée (0 dans le tableau).

| condition | graine | apprentissage (0,1 au départ) : cycle 200 · 400 · 1000 | imitation · exploration à la fin | ampleur de l'appris à la fin | lignées à la fin | nouveautés (capacités révélées) | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries)) | 1 | 0.081 · 0.078 · 0.089 | 0.186 · 0.462 | 0.018 | 5 | ouïe nocturne, casse des noix en sautant dessus | — s |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries)) | 2 | 0.106 · 0.098 · 0.099 | 0.208 · 0.514 | 0.051 | 4 | ouïe nocturne | — s |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries)) | 3 | 0.101 · 0.101 · 0.106 | 0.212 · 0.497 | 0.03 | 18 | ouïe nocturne, émission utile, écholocation | — s |
| sans_maladies (aucune maladie) | 1 | 0.049 · 0.059 · 0.063 | 0.207 · 0.502 | 0.003 | 4 | ouïe nocturne, casse des noix en sautant dessus | 1783 s |
| sans_maladies (aucune maladie) | 2 | 0.11 · 0.1 · 0.099 | 0.202 · 0.496 | 0.043 | 4 | leurre, écholocation, ouïe nocturne | 1658 s |
| sans_maladies (aucune maladie) | 3 | 0.097 · 0.133 · 0.092 | 0.22 · 0.493 | 0.007 | 11 | ouïe nocturne | 1929 s |
| plantes_fixes (les défenses des plantes n'évoluent pas) | 1 | 0.071 · 0.071 · 0.098 | 0.208 · 0.5 | 0.005 | 5 | ouïe nocturne, casse des noix en sautant dessus | 1614 s |
| plantes_fixes (les défenses des plantes n'évoluent pas) | 2 | 0.099 · 0.1 · 0.102 | 0.208 · 0.514 | 0.032 | 5 | ouïe nocturne, leurre, écholocation | 1411 s |
| plantes_fixes (les défenses des plantes n'évoluent pas) | 3 | 0.1 · 0.099 · 0.091 | 0.2 · 0.506 | 0.009 | 4 | ouïe nocturne | 1510 s |
| sans_matiere (la pousse du climat seul, sans sol) | 1 | 0.036 · 0.034 · 0.099 | 0.202 · 0.489 | 0.012 | 3 | ouïe nocturne, casse des noix en sautant dessus | 1297 s |
| sans_matiere (la pousse du climat seul, sans sol) | 2 | 0.095 · 0.095 · 0.088 | 0.162 · 0.52 | 0.012 | 7 | ouïe nocturne | 1437 s |
| sans_matiere (la pousse du climat seul, sans sol) | 3 | 0.101 · 0.091 · 0.091 | 0.199 · 0.527 | 0.058 | 4 | ouïe nocturne | 1464 s |
| sans_organes (sans les tissus du lot D) | 1 | 0.055 · 0.055 · 0.083 | 0.202 · 0.515 | 0.031 | 3 | ouïe nocturne, casse des noix en sautant dessus | 1234 s |
| sans_organes (sans les tissus du lot D) | 2 | 0.09 · 0.099 · 0.096 | 0.206 · 0.505 | 0.043 | 5 | écholocation, ouïe nocturne | 1380 s |
| sans_organes (sans les tissus du lot D) | 3 | 0.104 · 0.101 · 0.111 | 0.237 · 0.558 | 0.014 | 12 | ouïe nocturne | 1888 s |
| sans_couleurs (sans pigment) | 1 | 0.077 · 0.07 · 0.1 | 0.21 · 0.514 | 0.004 | 5 | ouïe nocturne, casse des noix en sautant dessus | 1516 s |
| sans_couleurs (sans pigment) | 2 | 0.107 · 0.099 · 0.098 | 0.201 · 0.502 | 0.042 | 5 | émission utile, écholocation, ouïe nocturne, leurre, casse des noix en sautant dessus | 1351 s |
| sans_couleurs (sans pigment) | 3 | 0.1 · 0.137 · 0.1 | 0.209 · 0.486 | 0.03 | 22 | ouïe nocturne, casse des noix en sautant dessus | 2463 s |
| sans_toxines (sans toxine) | 1 | 0.102 · 0.098 · 0.09 | 0.192 · 0.502 | 0.01 | 3 | ouïe nocturne, casse des noix en sautant dessus | 1522 s |
| sans_toxines (sans toxine) | 2 | 0.099 · 0.119 · 0.123 | 0.234 · 0.503 | 0.011 | 4 | casse des noix en sautant dessus | 1539 s |
| sans_toxines (sans toxine) | 3 | 0.098 · 0.1 · 0.097 | 0.202 · 0.499 | 0.01 | 6 | ouïe nocturne | 1902 s |
| sans_plasticite (un seul corps partout) | 1 | 0.098 · 0.073 · 0.123 | 0.173 · 0.549 | 0.008 | 5 | ouïe nocturne, casse des noix en sautant dessus, leurre | 1544 s |
| sans_plasticite (un seul corps partout) | 2 | 0.075 · 0.105 · 0.098 | 0.234 · 0.528 | 0.007 | 4 | ouïe nocturne | 1493 s |
| sans_plasticite (un seul corps partout) | 3 | 0.099 · 0.092 · 0.091 | 0.187 · 0.527 | 0.057 | 6 | ouïe nocturne | 1410 s |
| cerveau_fixe (dix neurones, toujours) | 1 | 0.159 · 0.114 · 0.074 | 0.206 · 0.508 | 0.035 | 7 | ouïe nocturne, casse des noix en sautant dessus, émission utile, leurre | 1579 s |
| cerveau_fixe (dix neurones, toujours) | 2 | 0.12 · 0.102 · 0.102 | 0.204 · 0.48 | 0.01 | 3 | aucune | 1297 s |
| cerveau_fixe (dix neurones, toujours) | 3 | 0.093 · 0.112 · 0.106 | 0.201 · 0.496 | 0.031 | 3 | ouïe nocturne | 1402 s |
| monde_maigre (une quête moitié moindre) | 1 | 0.1 · 0.101 · 0.121 | 0.122 · 0.46 | 0.009 | 5 | ouïe nocturne, casse des noix en sautant dessus | 1579 s |
| monde_maigre (une quête moitié moindre) | 2 | 0.098 · 0.1 · 0.1 | 0.2 · 0.498 | 0.01 | 3 | ouïe nocturne | 1347 s |
| monde_maigre (une quête moitié moindre) | 3 | 0.09 · 0.1 · 0.08 | 0.199 · 0.499 | 0.027 | 5 | ouïe nocturne | 1356 s |

**L'écologie II et la biologie II (lot D)**

| condition | graine | lignées à la fin | spéciations · extinctions (les lignées éteintes) | biomasse animale | malades | défense des plantes · broutée | toxine · contraste · panse · réserve | neurones · plasticité | tissus nouveaux qui servent | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| reference | 1 | 5 | 2 · 0 | 116 797 t | 0.0072 | 0.019 · 0.006 | 0 · 0 · 0.001 · 0.007 | 10.027 · 0.001 | aucun | — s |
| reference | 2 | 4 | 1 · 0 | 1 373 490 t | 0.0653 | 0.022 · 0.105 | 0 · 0 · 0 · 0 | 10 · 0.05 | aucun | — s |
| reference | 3 | 18 | 16 · 1 (Kaso, rampeur, 856) | 710 082 t | 0.0591 | 0.019 · 0.025 | 0 · 0.001 · 0 · 0.007 | 9.944 · 0.001 | la paire de membres du segment 3 sur 3, le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 0.222), le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 1), son pigment (une couleur vive, un contraste de 1.04), son pigment (une couleur vive, un contraste de 1.09), le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 0.055) | — s |
| sans_maladies | 1 | 4 | 1 · 0 | 292 759 t | 0 | 0.019 · 0.01 | 0 · 0 · 0 · 0 | 10.133 · 0.001 | aucun | 1783 s |
| sans_maladies | 2 | 4 | 2 · 1 (Omel, rampeur, 995) | 2 621 963 t | 0 | 0.023 · 0.164 | 0.005 · 0.001 · 0.005 · 0 | 10 · 0.01 | aucun | 1658 s |
| sans_maladies | 3 | 11 | 9 · 1 (Kaso, rampeur, 934) | 1 380 259 t | 0 | 0.02 · 0.039 | 0 · 0 · 0.004 · 0.005 | 10 · 0.001 | la paire de membres du segment 3 sur 3, le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 0.5) | 1929 s |
| plantes_fixes | 1 | 5 | 2 · 0 | 153 281 t | 0.0315 | 0 · 0 | 0 · 0 · 0 · 0 | 10 · 0.001 | aucun | 1614 s |
| plantes_fixes | 2 | 5 | 2 · 0 | 1 494 575 t | 0.0651 | 0 · 0 | 0.006 · 0.005 · 0.003 · 0.002 | 10 · 0.058 | le corps de son milieu (avec celui qu'elle ferait dans un milieu froid, à −5 °C : sa plasticité vaut 0.264) | 1411 s |
| plantes_fixes | 3 | 4 | 2 · 1 (Quilu, rampeur, 947) | 512 063 t | 0.0665 | 0 · 0 | 0 · 0 · 0 · 0 | 10 · 0 | aucun | 1510 s |
| sans_matiere | 1 | 3 | 0 · 0 | 455 112 t | 0.0604 | 0.019 · 0.014 | 0 · 0.004 · 0 · 0.004 | 10 · 0 | aucun | 1297 s |
| sans_matiere | 2 | 7 | 4 · 0 | 1 453 597 t | 0.0168 | 0.023 · 0.137 | 0.029 · 0.001 · 0.007 · 0 | 10.876 · 0.121 | aucun | 1437 s |
| sans_matiere | 3 | 4 | 1 · 0 | 656 095 t | 0.0675 | 0.019 · 0.027 | 0 · 0.005 · 0 · 0 | 10 · 0 | aucun | 1464 s |
| sans_organes | 1 | 3 | 0 · 0 | 298 486 t | 0.0635 | 0.019 · 0.01 | 0 · 0 · 0 · 0 | 10 · 0.003 | aucun | 1234 s |
| sans_organes | 2 | 5 | 2 · 0 | 1 494 314 t | 0.0684 | 0.021 · 0.09 | 0 · 0 · 0 · 0 | 9.92 · 0.067 | la paire de membres du segment 3 sur 3 | 1380 s |
| sans_organes | 3 | 12 | 12 · 3 (Kaso, rampeur, 816 ; Criberqui, rampeur, 969 ; Lurozu, rampeur, 988) | 828 617 t | 0.017 | 0.02 · 0.053 | 0 · 0 · 0 · 0 | 10.002 · 0 | aucun | 1888 s |
| sans_couleurs | 1 | 5 | 2 · 0 | 195 014 t | 0.0312 | 0.019 · 0.007 | 0 · 0 · 0 · 0 | 10 · 0 | aucun | 1516 s |
| sans_couleurs | 2 | 5 | 2 · 0 | 1 793 658 t | 0.0666 | 0.022 · 0.11 | 0.004 · 0 · 0 · 0 | 9.893 · 0.011 | aucun | 1351 s |
| sans_couleurs | 3 | 22 | 23 · 4 (Soni, rampeur, 919 ; Kaso, rampeur, 940 ; Dranadra, rampeur, 979 ; Drazu, rampeur, 991) | 1 334 011 t | 0.0645 | 0.02 · 0.048 | 0 · 0 · 0 · 0 | 10 · 0.056 | la paire de membres du segment 3 sur 3, sa panse (0.06), le corps de son milieu (avec celui qu'elle ferait dans un milieu froid, à −5 °C : sa plasticité vaut 1), sa panse (0.07), le corps de son milieu (avec celui qu'elle ferait dans un milieu froid, à −5 °C : sa plasticité vaut 0.366), le corps de son milieu (avec celui qu'elle ferait dans un milieu froid, à −5 °C : sa plasticité vaut 0.07) | 2463 s |
| sans_toxines | 1 | 3 | 2 · 2 (Sofamo, rampeur, 943 ; Testes, rampeur, 979) | 443 009 t | 0.0558 | 0.019 · 0.014 | 0 · 0.004 · 0.012 · 0.008 | 10.006 · 0.031 | le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 0.309), son pigment (un camouflage, un contraste de 0.96) | 1522 s |
| sans_toxines | 2 | 4 | 1 · 0 | 1 446 292 t | 0.0241 | 0.021 · 0.102 | 0 · 0.034 · 0 · 0.009 | 11.787 · 0.044 | aucun | 1539 s |
| sans_toxines | 3 | 6 | 4 · 1 (Kaso, rampeur, 869) | 347 202 t | 0.0175 | 0.019 · 0.024 | 0 · 0.037 · 0.001 · 0.019 | 10 · 0 | aucun | 1902 s |
| sans_plasticite | 1 | 5 | 2 · 0 | 385 644 t | 0.0082 | 0.02 · 0.022 | 0.003 · 0.012 · 0.095 · 0 | 9.998 · 0 | sa panse (0.16) | 1544 s |
| sans_plasticite | 2 | 4 | 1 · 0 | 389 569 t | 0.0208 | 0.019 · 0.012 | 0.182 · 0.007 · 0.003 · 0 | 10 · 0 | sa glande (une toxine de 0.09) | 1493 s |
| sans_plasticite | 3 | 6 | 3 · 0 | 587 830 t | 0.0537 | 0.019 · 0.026 | 0 · 0.002 · 0 · 0.033 | 10.001 · 0 | aucun | 1410 s |
| cerveau_fixe | 1 | 7 | 4 · 0 | 495 546 t | 0.0418 | 0.019 · 0.021 | 0.009 · 0.015 · 0 · 0.006 | 10 · 0.01 | aucun | 1579 s |
| cerveau_fixe | 2 | 3 | 0 · 0 | 421 066 t | 0.067 | 0.019 · 0.012 | 0 · 0 · 0 · 0.01 | 10 · 0 | aucun | 1297 s |
| cerveau_fixe | 3 | 3 | 2 · 2 (Kaso, rampeur, 715 ; Quilu, rampeur, 966) | 1 361 720 t | 0.0678 | 0.021 · 0.057 | 0 · 0 · 0.002 · 0 | 10 · 0.001 | aucun | 1402 s |
| monde_maigre | 1 | 5 | 2 · 0 | 798 713 t | 0.0228 | 0.019 · 0.029 | 0.001 · 0.063 · 0.02 · 0 | 10 · 0.142 | la paire de membres du segment 3 sur 3 | 1579 s |
| monde_maigre | 2 | 3 | 0 · 0 | 500 387 t | 0.0624 | 0.019 · 0.014 | 0.001 · 0 · 0 · 0 | 10 · 0 | aucun | 1347 s |
| monde_maigre | 3 | 5 | 3 · 1 (Kaso, rampeur, 583) | 1 139 090 t | 0.0668 | 0.021 · 0.061 | 0 · 0.001 · 0 · 0 | 10 · 0.056 | le corps de son milieu (avec celui qu'elle ferait dans un milieu froid, à −5 °C : sa plasticité vaut 0.5) | 1356 s |

| condition | apprentissage à la fin (moyenne des graines) | imitation | exploration |
| --- | --- | --- | --- |
| reference | 0.098 | 0.202 | 0.491 |
| sans_maladies | 0.085 | 0.210 | 0.497 |
| plantes_fixes | 0.097 | 0.205 | 0.507 |
| sans_matiere | 0.093 | 0.188 | 0.512 |
| sans_organes | 0.097 | 0.215 | 0.526 |
| sans_couleurs | 0.099 | 0.207 | 0.501 |
| sans_toxines | 0.103 | 0.209 | 0.501 |
| sans_plasticite | 0.104 | 0.198 | 0.535 |
| cerveau_fixe | 0.094 | 0.204 | 0.495 |
| monde_maigre | 0.100 | 0.174 | 0.486 |
