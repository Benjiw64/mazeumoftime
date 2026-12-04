# « All in sur l'expérience utilisateur » · guide pour le jury CGI

## En une phrase
Dans notre musée-labyrinthe, chaque porte se gagne au casino, avec des **jetons de curiosité** que l'on gagne en lisant les œuvres. Le casino n'est pas un jeu d'argent : c'est le moteur qui pousse à apprendre. Aucun argent réel, rien à acheter.

## Le casino détourné
- **Mise** : des jetons de curiosité. On en gagne en *lisant* les œuvres : temps de lecture minimum ou mini-quiz, une seule fois par œuvre. La **rareté** de l'œuvre rapporte des jetons en plus : rare +1, épique +2, légendaire +3. Pour jouer, il faut donc s'instruire.
- **Trois jeux au choix**, avec les probabilités **toujours affichées avant de miser** :

  | Jeu | Chance de réussite | Gain sur la mise | Particularité |
  |---|---|---|---|
  | Pile ou face | +10 % | ×1 | Le plus sûr |
  | Cartes | inchangée | ×1,5 | Équilibré |
  | Roulette | −15 % | ×2 | Le plus risqué |

- **Seules les portes verrouillées 🔒 passent par le casino.** Les autres sont ouvertes : le joueur choisit quand prendre un risque. Gagner ouvre la porte pour de bon ; perdre coûte la mise, et on reste dans la salle. Il n'y a ni jackpot ni conséquence surprise.
- **Pitié progressive** : +10 % de chance après chaque échec, et réussite garantie au bout de 2 échecs (aile Passé) ou 3 échecs (aile Futur). Un visiteur ne reste jamais bloqué.
- **Une carte qui aide à décider** : le plan montre les salles atteignables en 1 ou 2 portes, avec le type et la rareté de leurs œuvres. Le joueur choisit sa porte, et donc son pari, en connaissance de cause.

## L'IA « Conservateur », utile et non décorative
Elle fonctionne entièrement dans le navigateur, sans service externe et sans envoyer aucune donnée.
1. **Difficulté adaptative** : elle observe le taux de réussite au casino. À partir de 3 paris, si le joueur réussit moins de 40 % de ses paris, elle augmente ses chances de 4 points à chaque pari (jusqu'à +20 % dans l'aile Passé, +15 % dans l'aile Futur). S'il en réussit plus de 75 %, elle les réduit de 3 points (jusqu'à −15 %). Elle annonce ce changement dans le journal, et l'ajustement est inclus dans la probabilité affichée.
2. **Recommandations** : elle apprend les thèmes préférés du joueur à partir des œuvres lues (une lecture de plus de 15 s compte double). Elle recommande ensuite l'œuvre non lue qui correspond le mieux à ces thèmes, en donnant sa salle et la raison du choix. C'est un guide de musée personnalisé.
3. **Prêt de jetons** : si le joueur n'a plus de quoi miser, elle lui prête un jeton plutôt que de le laisser bloqué.
4. **Commentaires** : elle réagit aux événements de la partie (début, série d'échecs ou de réussites, prêt de jeton, fin).

Fichiers : `public/js/modules/casino.js`, `public/js/modules/ia-conservateur.js`, `public/js/modules/catalogue.js`, et l'intégration dans `public/js/pages/aile.js`.

## Intégration au projet principal
Le casino n'est pas un widget à part : c'est la mécanique de déplacement du labyrinthe (défi Lasergame). Il est relié au carnet d'enquête (un indice coûte 2 jetons, défi CESI) et au combat final (les jetons donnent des vies contre Pingu, défi KPS).
