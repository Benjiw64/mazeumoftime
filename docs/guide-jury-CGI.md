# « All in sur l'expérience utilisateur » · guide pour le jury CGI

Site : https://mazeumoftime.musee-2046.workers.dev · Dépôt : https://github.com/Benjiw64/mazeumoftime

## En une phrase
Dans notre musée-labyrinthe, lire une œuvre rend le visiteur plus fort pour le combat final. Le casino lui propose de **jouer ces améliorations en quitte ou double** : un vrai choix entre sécurité et risque, sans argent réel et sans rien à acheter.

## Le casino détourné
- **On mise des connaissances, pas de l'argent.** Lire une œuvre (temps de lecture minimum ou mini-quiz, une seule fois par œuvre) rapporte des **améliorations** pour le combat contre Pingu : dégâts, vie, vitesse. Une lecture rapporte 1 amélioration, un quiz réussi 2 ; la rareté en ajoute (+1 pour une épique, +2 pour une légendaire). Chaque force monte jusqu'à 10. Pour avoir de quoi jouer, il faut donc s'instruire.
- **Après chaque lecture**, le visiteur choisit : « Garder » ses améliorations, ou « Quitte ou double au casino ». Le casino est facultatif ; il ne bloque jamais la progression.
- **Trois jeux**, avec les probabilités **toujours affichées avant de jouer** (valeurs de l'aile Passé, sans ajustement de l'IA) :

  | Jeu | Chance de réussite | Si l'on gagne |
  |---|---|---|
  | Pile ou face pondéré | 65 % | mise + 50 % (arrondi au-dessus) |
  | Carte haute contre le Conservateur | 55 % | mise doublée |
  | Roulette des époques | 35 % | mise triplée |

  Perdre fait disparaître la mise, et rien d'autre ne change.
- **Pitié progressive** : +10 points de chance après chaque échec d'affilée, et victoire garantie au bout de 2 échecs (aile Passé) ou 3 (aile Futur).
- **Un choix qui compte vraiment** : sans améliorations, on arrive devant Pingu avec 2 vies, 1 dégât par tir et une marche lente. Le pari n'est donc pas décoratif : il change le combat final.

## La salle Casino : la roulette des forces
Chaque labyrinthe a une salle **Casino**, placée à mi-parcours et signalée sur le plan.
- En y entrant, le visiteur peut miser des **forces déjà acquises** sur un seul tour de roulette. Il choisit lesquelles et combien (par exemple 1 de dégâts, 2 de vitesse et 1 de vie), avec deux limites : **5 points au maximum**, et il doit toujours **en garder au moins un**.
- Tout ce qui est misé est **doublé ou perdu**. Les chances (50 %, ajustées par l'IA entre 30 et 70 %) sont affichées avant de lancer.
- **Un seul tour par partie** ; ensuite la salle affiche « Casino fermé ».

## L'IA « Conservateur », utile et non décorative
Elle fonctionne entièrement dans le navigateur, sans service externe et sans envoyer aucune donnée.
1. **Difficulté adaptative** : à partir de 3 paris, si le joueur en réussit moins de 40 %, elle augmente ses chances de 4 points à chaque pari (jusqu'à +20 % dans l'aile Passé, +15 % dans l'aile Futur). S'il en réussit plus de 75 %, elle les réduit de 3 points (jusqu'à −15 %). Elle l'annonce dans le journal, et l'ajustement fait partie de la probabilité affichée.
2. **Recommandations** : elle apprend les thèmes préférés du joueur à partir des œuvres lues (une lecture de plus de 15 s compte double). Elle recommande l'œuvre non lue qui y correspond le mieux, en donnant sa salle et la raison du choix : un guide de musée personnalisé.
3. **Commentaires** : elle réagit aux événements de la partie (début, série d'échecs ou de réussites, fin).

Fichiers : `public/js/modules/casino.js`, `public/js/modules/ia-conservateur.js`, `public/js/modules/catalogue.js`, et l'intégration dans `public/js/pages/aile.js`.

## Intégration au projet principal
Le casino est branché sur la boucle principale du jeu. On lit une œuvre (défi national), on choisit de garder ou de parier, et le résultat change le combat final contre Pingu (défi KPS). Les anomalies trouvées (défi CESI) rapportent aussi des améliorations.
