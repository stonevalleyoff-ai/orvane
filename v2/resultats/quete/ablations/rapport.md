# Les ablations de la quête partagée

`node orvane-v2/ablations.js --rapport resultats/quete/ablations` : le monde maigre (75 s au lieu de 150) et la quête par mets (avant le correctif), sur trois graines et 1 000 cycles ; la référence est faite des 1 000 premiers cycles des séries à quête partagée. Le commentaire est dans `resultats/quete.md`.

| condition | graine | apprentissage (0,1 au départ) : cycle 200 · 400 · 1000 | imitation · exploration à la fin | ampleur de l'appris à la fin | lignées à la fin | nouveautés (capacités révélées) | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries à quête partagée)) | 1 | 0.1 · 0.086 · 0.119 | 0.201 · 0.506 | 0.013 | 3 | ouïe nocturne, casse des noix en sautant dessus | — s |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries à quête partagée)) | 2 | 0.098 · 0.1 · 0.084 | 0.2 · 0.495 | 0.009 | 5 | aucune | — s |
| reference (le monde complet, tel quel (les 1 000 premiers cycles des séries à quête partagée)) | 3 | 0.025 · 0.025 · 0.004 | 0.171 · 0.494 | 0 | 6 | ouïe nocturne | — s |
| monde_maigre (une quête moitié moindre) | 1 | 0.074 · 0.073 · 0.031 | 0.258 · 0.452 | 0.002 | 4 | ouïe nocturne, casse des noix en sautant dessus | 1211 s |
| monde_maigre (une quête moitié moindre) | 2 | 0.098 · 0.088 · 0.041 | 0.168 · 0.507 | 0.003 | 7 | ouïe nocturne | 1483 s |
| monde_maigre (une quête moitié moindre) | 3 | 0.1 · 0.099 · 0.09 | 0.2 · 0.474 | 0.006 | 4 | ouïe nocturne | 1012 s |
| quete_par_mets (la quête comptée mets par mets (avant le correctif)) | 1 | 0.081 · 0.078 · 0.089 | 0.186 · 0.462 | 0.018 | 5 | ouïe nocturne, casse des noix en sautant dessus | 1096 s |
| quete_par_mets (la quête comptée mets par mets (avant le correctif)) | 2 | 0.106 · 0.098 · 0.099 | 0.208 · 0.514 | 0.051 | 4 | ouïe nocturne | 1017 s |
| quete_par_mets (la quête comptée mets par mets (avant le correctif)) | 3 | 0.101 · 0.101 · 0.106 | 0.212 · 0.497 | 0.03 | 18 | ouïe nocturne, émission utile, écholocation | 1739 s |

**L'écologie II et la biologie II (lot D)**

| condition | graine | lignées à la fin | spéciations · extinctions (les lignées éteintes) | biomasse animale | malades | défense des plantes · broutée | toxine · contraste · panse · réserve | neurones · plasticité | tissus nouveaux qui servent | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| reference | 1 | 3 | 0 · 0 | 328 483 t | 0.0488 | 0.019 · 0.01 | 0 · 0.023 · 0.012 · 0.013 | 10.001 · 0.002 | aucun | — s |
| reference | 2 | 5 | 2 · 0 | 454 038 t | 0.0606 | 0.019 · 0.013 | 0.001 · 0.003 · 0.015 · 0.002 | 9.999 · 0.001 | aucun | — s |
| reference | 3 | 6 | 3 · 0 | 1 555 t | 0 | 0.019 · 0.001 | 0.026 · 0.014 · 0.173 · 0.057 | 9.89 · 0.032 | aucun | — s |
| monde_maigre | 1 | 4 | 5 · 4 (Gael, rampeur, 304 ; Naar, rampeur, 312 ; Thivel, rampeur, 424 ; Testes, rampeur, 558) | 149 313 t | 0.0082 | 0.019 · 0.009 | 0.024 · 0.019 · 0.01 · 0.002 | 9.771 · 0.039 | aucun | 1211 s |
| monde_maigre | 2 | 7 | 5 · 1 (Movel, rampeur, 299) | 176 606 t | 0.0026 | 0.019 · 0.014 | 0 · 0.008 · 0.209 · 0.012 | 10 · 0.041 | sa panse (0.08), la paire de membres du segment 3 sur 3, sa panse (0.41) | 1483 s |
| monde_maigre | 3 | 4 | 1 · 0 | 110 624 t | 0.0238 | 0.019 · 0.005 | 0 · 0 · 0.001 · 0 | 10 · 0.023 | le corps de son milieu (avec celui qu'elle ferait dans un milieu froid, à −5 °C : sa plasticité vaut 0.052) | 1012 s |
| quete_par_mets | 1 | 5 | 2 · 0 | 116 797 t | 0.0072 | 0.019 · 0.006 | 0 · 0 · 0.001 · 0.007 | 10.027 · 0.001 | aucun | 1096 s |
| quete_par_mets | 2 | 4 | 1 · 0 | 1 373 490 t | 0.0653 | 0.022 · 0.105 | 0 · 0 · 0 · 0 | 10 · 0.05 | aucun | 1017 s |
| quete_par_mets | 3 | 18 | 16 · 1 (Kaso, rampeur, 856) | 710 082 t | 0.0591 | 0.019 · 0.025 | 0 · 0.001 · 0 · 0.007 | 9.944 · 0.001 | la paire de membres du segment 3 sur 3, le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 0.222), le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 1), le corps de son milieu (avec celui qu'elle ferait dans un milieu chaud, à 25 °C : sa plasticité vaut 0.055) | 1739 s |

| condition | apprentissage à la fin (moyenne des graines) | imitation | exploration |
| --- | --- | --- | --- |
| reference | 0.069 | 0.191 | 0.498 |
| monde_maigre | 0.054 | 0.209 | 0.478 |
| quete_par_mets | 0.098 | 0.202 | 0.491 |
