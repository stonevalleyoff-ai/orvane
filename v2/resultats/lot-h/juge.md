Protocole version 10 (`d80f72173f3e`), séries : resultats/lot-h/graine-1.json, resultats/lot-h/graine-2.json, resultats/lot-h/graine-3.json.

| | test | nature | ce qu'il a donné |
| --- | --- | --- | --- |
| ✗ | plantes-ports | validation | graine 1 : des arbres à 0.14 de place dans 41 zones froides ou de désert, des succulentes dans 86 % de 14 déserts, des roseaux dans 88 % de 16 marais et mangroves · graine 2 : des arbres à 0.17 de place dans 35 zones froides ou de désert, des succulentes dans 62 % de 13 déserts, des roseaux dans 97 % de 30 marais et mangroves · graine 3 : des arbres à 0.15 de place dans 59 zones froides ou de désert, des succulentes dans 67 % de 21 déserts, des roseaux dans 88 % de 25 marais et mangroves |
| ✓ | couvert-pluie | validation | la corrélation de rang du couvert et de l'indice d'aridité, sur les 570 zones des trois séries : 0.73 |
| ≈ | defense-broutage | validation | sur 514 zones où l'on broute (médiane : 1.74 % de la pousse broutée, une défense de 0.01), la corrélation de rang du broutage et de la défense : 0.12 |
| ✗ | succession-feu | validation | graine 1 : 81 feux suivis d'une zone boisée (sur 400) ; en médiane, 6 mois après, les arbres à 36 % de leur place ; 24 mois après, les herbes à -0.17 ; 120 mois après, les arbres à 34 % · graine 2 : 80 feux suivis d'une zone boisée (sur 400) ; en médiane, 6 mois après, les arbres à 41 % de leur place ; 24 mois après, les herbes à -0.04 ; 120 mois après, les arbres à 23 % · graine 3 : 63 feux suivis d'une zone boisée (sur 400) ; en médiane, 6 mois après, les arbres à 40 % de leur place ; 24 mois après, les herbes à -0.16 ; 120 mois après, les arbres à 13 % |
| ✓ | feu-savane | validation | graine 1 : 18 zones au climat de savane, un couvert de 0.03 avec le feu contre 0.84 sans (18 zones), 96 % de moins (cycles 1000 et 1000) · graine 2 : 43 zones au climat de savane, un couvert de 0.24 avec le feu contre 0.79 sans (50 zones), 70 % de moins (cycles 1000 et 1000) · graine 3 : 30 zones au climat de savane, un couvert de 0.05 avec le feu contre 0.87 sans (33 zones), 94 % de moins (cycles 1000 et 1000) |
| ✗ | biomasse-flore | garde-fou | graine 1 : 1 851 874 t avec les plantes, 909 059 t sans (× 2.04) · graine 2 : 473 637 t avec les plantes, 2 460 319 t sans (× 0.19) · graine 3 : 1 691 081 t avec les plantes, 1 206 820 t sans (× 1.4) |
| ✓ | plantes-parite | guide | graine 1 : 1500 lignées de plantes vivantes ; par habitat, une médiane de 128 ; par zone, 19 · graine 2 : 1500 lignées de plantes vivantes ; par habitat, une médiane de 90 ; par zone, 20 · graine 3 : 1498 lignées de plantes vivantes ; par habitat, une médiane de 123.5 ; par zone, 16 |
| ≈ | habitats-riches-h | validation | graine 1 : 13 habitats sur au moins 3 zones (15 en tout : falaise 30, foret 19, savane 17, desert-froid 16, taiga 16, montagne 15, marais 15, desert 14, sommets 14, toundra 13, maquis 8, grotte 6, steppe 4, cote 2, mangrove 1) · graine 2 : 14 habitats sur au moins 3 zones (16 en tout : falaise 38, marais 27, foret 20, montagne 20, savane 19, toundra 15, desert 13, sommets 7, taiga 7, cote 6, grotte 5, mangrove 3, maquis 3, desert-froid 3, jungle 2, steppe 2) · graine 3 : 13 habitats sur au moins 3 zones (16 en tout : falaise 30, savane 25, marais 24, desert 21, toundra 21, sommets 16, taiga 12, foret 9, montagne 8, desert-froid 8, cote 6, grotte 4, steppe 3, mangrove 1, prairie 1, glacier 1) |
| ✓ | isolement-h | validation | graine 1 : 3 régions d'au moins 3 zones, dont 2 de plus de 20 (116, 46, 4, 1, 1… zones) · graine 2 : 3 régions d'au moins 3 zones, dont 2 de plus de 20 (100, 66, 4, 1, 1… zones) · graine 3 : 3 régions d'au moins 3 zones, dont 2 de plus de 20 (94, 70, 4, 1, 1… zones) |
| ✓ | cout-flore | garde-fou | graine 1 : 1.9 s par cycle, 740 Mo au plus haut · graine 2 : 2.36 s par cycle, 771 Mo au plus haut · graine 3 : 2.65 s par cycle, 903 Mo au plus haut |
| ✓ | fondateurs-h | garde-fou | graine 1 : les trois familles · graine 2 : les trois familles · graine 3 : les trois familles |

| condition | graine | lignées animales (moyenne des cycles 500 à 1 000) | spéciations · extinctions | habitats au cycle 1 000 (sur 3 zones au moins) | forêt · taïga · paysages ouverts | biomasse animale (moyenne) | plantes vivantes · feux |
| --- | --- | --- | --- | --- | --- | --- | --- |
| les plantes (la référence) | 1 | 3.0 | 7 · 7 | 16 (14) | 12 · 15 · 39 | 1.85 Mt | 935 · 1663 |
| les plantes (la référence) | 2 | 4.0 | 2 · 1 | 16 (14) | 20 · 7 · 31 | 0.47 Mt | 1018 · 2001 |
| les plantes (la référence) | 3 | 5.0 | 9 · 7 | 15 (12) | 8 · 9 · 34 | 1.69 Mt | 881 · 1994 |
| chaines-courtes | 1 | 4.0 | 2 · 1 | 18 (13) | 14 · 5 · 36 | 1.96 Mt | 842 · 1863 |
| chaines-courtes | 2 | 4.3 | 6 · 4 | 17 (12) | 15 · 11 · 34 | 1.88 Mt | 969 · 1753 |
| chaines-courtes | 3 | 9.1 | 12 · 6 | 17 (14) | 24 · 7 · 52 | 1.71 Mt | 1028 · 2163 |
| plantes-fixes | 1 | 4.1 | 8 · 8 | 16 (14) | 13 · 13 · 37 | 2.02 Mt | 35 · 1589 |
| plantes-fixes | 2 | 3.9 | 5 · 3 | 16 (13) | 20 · 5 · 31 | 2.15 Mt | 35 · 1893 |
| plantes-fixes | 3 | 7.1 | 10 · 5 | 15 (12) | 8 · 9 · 33 | 1.42 Mt | 35 · 1951 |
| production | 1 | 5.9 | 10 · 8 | 13 (9) | 56 · 37 · 2 | 0.91 Mt | — · — |
| production | 2 | 2.4 | 2 · 3 | 13 (12) | 51 · 16 · 7 | 2.46 Mt | — · — |
| production | 3 | 6.9 | 7 · 4 | 15 (10) | 39 · 25 · 5 | 1.21 Mt | — · — |
| sans-feu | 1 | 2.9 | 5 · 6 | 14 (9) | 55 · 22 · 3 | 1.59 Mt | 1322 · 0 |
| sans-feu | 2 | 3.5 | 5 · 3 | 13 (11) | 53 · 6 · 4 | 1.88 Mt | 1430 · 0 |
| sans-feu | 3 | 6.8 | 9 · 9 | 13 (9) | 42 · 19 · 3 | 1.36 Mt | 1343 · 0 |
