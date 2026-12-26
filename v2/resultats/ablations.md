# Pourquoi l'évolution éteint l'apprentissage

Dans les trois séries de 2 000 cycles, le gène d'apprentissage tombe de 0,1 à moins de 0,01. Deux façons de chercher pourquoi, sans rien régler pour obtenir un résultat : mesurer directement ce qu'apprendre fait aux bêtes, et refaire les mondes en changeant une seule chose à la fois (25 novembre 2026).

## 1. La dissection : ce qu'apprendre fait aux bêtes

`node orvane-v2/ablations.js --dissection resultats/graine-1.etat.json,resultats/graine-2.etat.json,resultats/graine-3.etat.json`

Chaque lignée vivante à la fin des trois séries, et son ancêtre au même endroit (les mêmes conditions, les mêmes voisins, les mêmes chasseurs), sur 12 scénarios appariés, avec le gène d'apprentissage remis à 0,1. Le rapport entre ce que prend l'adulte et ce que prend la même bête naïve :

- **apprendre** : l'enfance en apprenant, puis l'adulte qui explore encore (le monde tel qu'il est) ;
- **apprendre, adulte sans bruit** : la même enfance, puis un adulte qui n'explore plus ;
- **le bruit de l'adulte seul** : une bête qui n'apprend presque rien mais explore (le prix du bruit sur ses gestes).

| | n | apprendre | apprendre, adulte sans bruit | le bruit de l'adulte seul |
| --- | --- | --- | --- | --- |
| les bêtes évoluées (moyenne géométrique) | 24 | 0.959 | 0.992 | 0.981 |
| leurs ancêtres, au même endroit (moyenne géométrique) | 24 | 1.020 | 0.991 | 0.998 |

**Ce qui se lit.** Sur les bêtes évoluées, apprendre fait perdre 4 % en moyenne : 2 % viennent du bruit que l'adulte met dans ses gestes en explorant, et sans ce bruit, apprendre est neutre (0,99). Sur leurs ancêtres, au même endroit, c'est neutre aussi (1,02). Les écarts sont grands d'une bête à l'autre (de 0,47 à 1,64 pour les ancêtres, de 0,73 à 1,27 pour les bêtes évoluées), mais ils se compensent. Dans l'étalon de la cognition, les ancêtres gagnaient 22 % à apprendre ; c'était dans des arènes types, sans voisins : parmi les chasseurs et sous les conditions des mondes qui ont évolué, ce gain disparaît. Le cas qui paie le plus est celui qu'on attendait : la lignée qui casse les noix en sautant dessus (graine 1, +27 %, et +48 % sans bruit d'adulte).

## 2. Les mondes, une chose changée à la fois

`node orvane-v2/ablations.js --condition C --graine N --cycles 800`, puis `--rapport resultats/ablations/`. Mode complet, 800 cycles (67 ans), les trois graines ; la référence est la série publiée de chaque graine (elle se reproduit au bit près). Les fiches de chaque monde sont dans `resultats/ablations/`.

| condition | graine | apprentissage (0,1 au départ) : cycle 200 · 400 · 800 | imitation · exploration à la fin | ampleur de l'appris à la fin | lignées à la fin | nouveautés (capacités révélées) | calcul |
| --- | --- | --- | --- | --- | --- | --- | --- |
| reference (le monde complet, tel quel (les séries publiées, jusqu'au cycle 800)) | 1 | 0.01 · 0.013 · 0.027 | 0.149 · 0.467 | 0.005 | 4 | ouïe nocturne, casse des noix en sautant dessus | 372 s |
| reference (le monde complet, tel quel (les séries publiées, jusqu'au cycle 800)) | 2 | 0.1 · 0.017 · 0.006 | 0.12 · 0.557 | 0.001 | 6 | casse des noix en sautant dessus, ouïe nocturne | 490 s |
| reference (le monde complet, tel quel (les séries publiées, jusqu'au cycle 800)) | 3 | 0.103 · 0.093 · 0.082 | 0.226 · 0.509 | 0.009 | 4 | ouïe nocturne, casse des noix en sautant dessus | 472 s |
| sans_cout (apprendre et imiter ne coûtent rien) | 1 | 0.097 · 0.097 · 0.103 | 0.199 · 0.506 | 0.02 | 4 | ouïe nocturne, casse des noix en sautant dessus | 386 s |
| sans_cout (apprendre et imiter ne coûtent rien) | 2 | 0.068 · 0.063 · 0.008 | 0.15 · 0.496 | 0.001 | 3 | casse des noix en sautant dessus, ouïe nocturne | 407 s |
| sans_cout (apprendre et imiter ne coûtent rien) | 3 | 0.106 · 0.088 · 0.097 | 0.201 · 0.48 | 0.022 | 5 | casse des noix en sautant dessus, ouïe nocturne, émission utile | 435 s |
| sans_bruit_adulte (l'adulte n'explore plus) | 1 | 0.095 · 0.144 · 0.152 | 0.231 · 0.644 | 0.041 | 2 | ouïe nocturne, leurre | 390 s |
| sans_bruit_adulte (l'adulte n'explore plus) | 2 | 0.096 · 0.101 · 0.085 | 0.15 · 0.563 | 0.012 | 5 | ouïe nocturne, casse des noix en sautant dessus | 481 s |
| sans_bruit_adulte (l'adulte n'explore plus) | 3 | 0.089 · 0.034 · 0.005 | 0.202 · 0.395 | 0.001 | 4 | émission utile, ouïe nocturne, casse des noix en sautant dessus | 348 s |
| gratuit_sans_bruit (les deux à la fois) | 1 | 0.112 · 0.11 · 0.068 | 0.119 · 0.609 | 0.01 | 3 | ouïe nocturne | 391 s |
| gratuit_sans_bruit (les deux à la fois) | 2 | 0.093 · 0.088 · 0.081 | 0.233 · 0.446 | 0.01 | 4 | casse des noix en sautant dessus, ouïe nocturne | 414 s |
| gratuit_sans_bruit (les deux à la fois) | 3 | 0.099 · 0.097 · 0.098 | 0.217 · 0.441 | 0.01 | 3 | ouïe nocturne, terrier | 305 s |
| saisons (l'arène vit les saisons) | 1 | 0.1 · 0.098 · 0.066 | 0.099 · 0.527 | 0.012 | 5 | ouïe nocturne, leurre, écholocation | 615 s |
| saisons (l'arène vit les saisons) | 2 | 0.033 · 0.079 · 0.234 | 0.233 · 0.518 | 0.038 | 4 | casse des noix en sautant dessus, ouïe nocturne, terrier, leurre | 555 s |
| saisons (l'arène vit les saisons) | 3 | 0.099 · 0.087 · 0.008 | 0.266 · 0.515 | 0.001 | 2 | ouïe nocturne, casse des noix en sautant dessus | 551 s |
| annuel (les scénarios changent chaque année) | 1 | 0.088 · 0.076 · 0.046 | 0.189 · 0.49 | 0.007 | 5 | ouïe nocturne, casse des noix en sautant dessus | 478 s |
| annuel (les scénarios changent chaque année) | 2 | 0.08 · 0.056 · 0.08 | 0.153 · 0.389 | 0.021 | 4 | casse des noix en sautant dessus, ouïe nocturne | 508 s |
| annuel (les scénarios changent chaque année) | 3 | 0.094 · 0.041 · 0.061 | 0.151 · 0.51 | 0.006 | 4 | ouïe nocturne, casse des noix en sautant dessus | 361 s |

| condition | apprentissage à la fin (moyenne des graines) | imitation | exploration |
| --- | --- | --- | --- |
| reference | 0.038 | 0.165 | 0.511 |
| sans_cout | 0.069 | 0.183 | 0.494 |
| sans_bruit_adulte | 0.081 | 0.194 | 0.534 |
| gratuit_sans_bruit | 0.082 | 0.190 | 0.499 |
| saisons | 0.103 | 0.199 | 0.520 |
| annuel | 0.062 | 0.164 | 0.463 |

## Ce qui se lit

- **Le coût fait tomber le gène ; sans lui, apprendre est neutre.** Quand apprendre et imiter ne coûtent rien et que l'adulte n'explore plus, le gène reste près de son départ dans les trois graines (0,068, 0,081, 0,098) : rien ne le pousse ni vers le haut ni vers le bas. Sans le coût seul, il reste à 0,1 dans deux graines sur trois. La sélection ne trouve donc pas d'avantage à apprendre ; elle trouve seulement un prix (un dixième du gène en métabolisme, le bruit de l'adulte), et elle le refuse. C'est ce que dit la dissection.
- **Changer l'arène plus souvent ne suffit pas.** Avec des scénarios renouvelés chaque année, le gène baisse moins vite (0,062 en moyenne contre 0,038) mais baisse. Avec les saisons dans l'arène, il monte à 0,23 dans la graine 2 (le seul monde où il double), reste à 0,07 dans la graine 1 et tombe à 0,008 dans la graine 3 : un écart entre graines plus grand que l'effet. Rien de ce qu'on a essayé ne rend l'apprentissage clairement payant.
- **Pourquoi apprendre ne paie pas ici** : une hypothèse, que ces mesures appuient sans la prouver. Ce qu'une bête peut apprendre dans son enfance (bondir près d'une noix, émettre dans le marais) vaut pour toute sa lignée, partout et toujours, dans son habitat : les gènes peuvent le fixer eux-mêmes, sans payer l'apprentissage. Il faudrait des mondes où ce qui paie change d'une génération à l'autre, mais reste le même le temps d'une vie ; nos arènes ne le font pas, et la règle d'apprentissage (seule la couche de sortie, lente, bruitée) trouve peu.
- **Les saisons font plus de nouveautés, peut-être** : en 800 cycles, les mondes à saisons révèlent le plus de capacités — un leurre dans deux graines, une écholocation, un terrier —, là où la référence n'a que l'ouïe nocturne et les noix. Mais les autres conditions en révèlent aussi quelques-unes (un leurre sans bruit d'adulte, un terrier, deux « émissions utiles ») : changer une chose change toute la trajectoire, et une part de ces nouveautés est du hasard. Il faut plus de graines pour le départager ; c'est la prochaine question à poser.
- **Le coût de calcul** : de 300 à 620 s pour 800 cycles ; les saisons coûtent le plus (les conditions de l'arène changent chaque mois, et ses expériences sont à refaire).

## Le détail de la dissection

| lignée | qui | habitat | apprendre / naïve | apprendre, adulte sans bruit / naïve | le bruit de l'adulte seul / naïve |
| --- | --- | --- | --- | --- | --- |
| graine 1 · Sofamo | elle | foret | 0.96 | 0.98 | 1.01 |
| graine 1 · Sofamo | son ancêtre | foret | 1.00 | 1.06 | 0.97 |
| graine 1 · Testes | elle | foret | 1.27 | 1.48 | 0.76 |
| graine 1 · Testes | son ancêtre | foret | 0.47 | 0.41 | 0.98 |
| graine 1 · Omvel | elle | plaine | 0.91 | 0.99 | 1.01 |
| graine 1 · Omvel | son ancêtre | plaine | 0.71 | 0.71 | 0.98 |
| graine 1 · Gael | elle | foret | 0.87 | 1.02 | 0.87 |
| graine 1 · Gael | son ancêtre | foret | 1.64 | 1.48 | 1.08 |
| graine 1 · Naar | elle | plaine | 0.94 | 0.99 | 1.01 |
| graine 1 · Naar | son ancêtre | plaine | 0.71 | 0.71 | 0.98 |
| graine 2 · Quiel | elle | marais | 0.92 | 0.95 | 1.02 |
| graine 2 · Quiel | son ancêtre | marais | 0.95 | 0.98 | 0.96 |
| graine 2 · Fakaom | elle | plaine | 1.02 | 1.00 | 0.96 |
| graine 2 · Fakaom | son ancêtre | plaine | 1.05 | 1.06 | 1.01 |
| graine 2 · Omna | elle | plaine | 0.73 | 0.74 | 1.01 |
| graine 2 · Omna | son ancêtre | plaine | 1.05 | 1.06 | 1.01 |
| graine 2 · Tesluqui | elle | marais | 1.08 | 1.12 | 1.04 |
| graine 2 · Tesluqui | son ancêtre | marais | 0.96 | 0.98 | 1.09 |
| graine 2 · Luarka | elle | plaine | 0.99 | 0.95 | 0.93 |
| graine 2 · Luarka | son ancêtre | plaine | 0.96 | 0.93 | 0.98 |
| graine 2 · Criro | elle | plaine | 0.98 | 0.97 | 1.01 |
| graine 2 · Criro | son ancêtre | plaine | 0.96 | 0.93 | 0.98 |
| graine 2 · Famo | elle | plaine | 0.95 | 0.96 | 0.98 |
| graine 2 · Famo | son ancêtre | plaine | 0.96 | 0.93 | 0.98 |
| graine 2 · Arveldra | elle | plaine | 1.00 | 1.01 | 0.98 |
| graine 2 · Arveldra | son ancêtre | plaine | 1.05 | 1.06 | 1.01 |
| graine 2 · Naber | elle | plaine | 0.98 | 1.05 | 0.97 |
| graine 2 · Naber | son ancêtre | plaine | 1.05 | 1.06 | 1.01 |
| graine 2 · Naga | elle | marais | 1.01 | 1.01 | 1.03 |
| graine 2 · Naga | son ancêtre | marais | 0.96 | 0.98 | 1.09 |
| graine 2 · Gaomna | elle | marais | 1.11 | 1.18 | 1.09 |
| graine 2 · Gaomna | son ancêtre | marais | 0.95 | 0.98 | 0.96 |
| graine 3 · Kaarel | elle | plaine | 1.00 | 0.98 | 0.99 |
| graine 3 · Kaarel | son ancêtre | plaine | 1.49 | 1.03 | 1.01 |
| graine 3 · Rothi | elle | plaine | 0.88 | 0.98 | 0.95 |
| graine 3 · Rothi | son ancêtre | plaine | 1.47 | 1.64 | 1.06 |
| graine 3 · Velthimo | elle | plaine | 1.06 | 1.07 | 1.00 |
| graine 3 · Velthimo | son ancêtre | plaine | 1.00 | 0.97 | 1.07 |
| graine 3 · Tesso | elle | plaine | 0.97 | 1.06 | 0.97 |
| graine 3 · Tesso | son ancêtre | plaine | 1.47 | 1.64 | 1.06 |
| graine 3 · Niel | elle | foret | 0.75 | 0.76 | 1.05 |
| graine 3 · Niel | son ancêtre | foret | 0.87 | 0.94 | 1.00 |
| graine 3 · Zuvel | elle | plaine | 0.88 | 0.79 | 1.08 |
| graine 3 · Zuvel | son ancêtre | plaine | 1.49 | 1.03 | 1.01 |
| graine 3 · Moquicri | elle | foret | 1.01 | 1.03 | 0.94 |
| graine 3 · Moquicri | son ancêtre | foret | 1.06 | 1.03 | 0.84 |
| graine 3 · Thinaga | elle | foret | 0.90 | 0.96 | 0.95 |
| graine 3 · Thinaga | son ancêtre | foret | 1.06 | 1.03 | 0.84 |
