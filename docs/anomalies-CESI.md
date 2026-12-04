# « La Matrice des souvenirs » · défi CESI « Bug dans la matrice »

> Document destiné au jury, à consulter **après** l'évaluation pour préserver l'effet de découverte.
> Site : https://mazeumoftime.musee-2046.workers.dev · Équipe Katavicular Mogged

## Présentation rapide
Le site est un labyrinthe-musée des innovations de 2006 à 2046. D'après le scénario, nos souvenirs du futur s'effacent : la réalité du musée se corrompt donc peu à peu.
- Il y a quelques détails erronés dans l'aile Passé, et beaucoup plus dans l'aile Futur, à l'approche de 2046.
- **Il n'y a pas de mode enquête** : ce sont de simples incohérences glissées dans le décor (une date impossible, une horloge bloquée, un chronomètre qui recule…). Le visiteur attentif les remarque, les autres continuent leur visite.

**Nombre d'incohérences intégrées : 13.**

## Mode jury
- `/pages/aile.html?aile=passe&jury=2046` et `?aile=futur&jury=2046` : chaque détail erroné présent à l'écran est entouré en pointillés roses.
- Ajouter `&graine=…` pour rejouer exactement le même labyrinthe.

## Liste détaillée

| ID | Type | Où et quand | Le détail erroné | Intention narrative |
|---|---|---|---|---|
| A1 | Contradiction | Aile Passé, carte de la première œuvre placée dans le labyrinthe (ligne « année · auteur ») | La carte affiche l'année suivante ; la fiche de l'œuvre donne la bonne date | Les dates elles-mêmes glissent |
| A4 | Contradiction | Aile Futur, œuvre « ClaudeLand » (carte et fiche) | Datée du **31 février 2029**, un jour qui n'existe pas | Le futur ne respecte même plus le calendrier |
| B1 | Visuel | Aile Passé, horloge de la première salle de la 3e période | Toutes les horloges donnent l'heure réelle ; celle-ci affiche 20:46 | Le futur fuit dans le passé |
| C1 | Narratif | Aile Passé, plaque de la première salle de la 4e période | La plaque recommande une œuvre exposée dans une autre salle | Le musée oublie où sont ses œuvres |
| A2 | Contradiction | Aile Futur, carte de la première œuvre (ligne de l'auteur) | La carte dit « Pingu & associés » ; la fiche donne le vrai auteur | Pingu réécrit l'histoire |
| A3 | Contradiction | Aile Futur, texte sous le plan | « Salles visitées : X sur 35 » alors que le plan compte 36 salles | Une salle non recensée |
| B2 | Visuel | Aile Futur, vignette de la deuxième œuvre, après être revenu dans sa salle | Les couleurs de la vignette changent à chaque retour | Les souvenirs visuels sont instables |
| B3 | Visuel | Aile Futur, titre de la première salle de la 6e période | Le titre se corrompt lettre par lettre (une seule lettre, figée, si les animations sont réduites) | La Matrice se dégrade |
| B4 | Visuel | Aile Futur, plan, dans la salle juste avant la sortie | Une silhouette de pingouin à côté de ta position (●) | Pingu observe avant le combat |
| C2 | Narratif | Aile Futur, journal, en entrant pour la première fois dans la première salle de la 4e période | Un message te félicite d'une victoire contre Pingu pas encore jouée | Fuite temporelle |
| C3 | Narratif | Aile Futur, premier message du journal | Pingu connaît ton nombre de visites (compté seulement sur l'appareil, jamais envoyé) | Le gardien se souvient de toi |
| D1 | Réalité | Aile Futur, chronomètre à 46 secondes de jeu | Le chronomètre recule d'une seconde | Le temps hésite |
| D2 | Réalité | Console du navigateur (toutes les pages sauf les pages légales) et commentaire HTML du hall | « Ce musée a ouvert ses portes le 31 février 2026 » | Récompenser la curiosité technique |

## Garde-fous
- Aucune anomalie dans les mentions légales, la politique de confidentialité ni le panneau « Gérer mes cookies ».
- Aucun vrai bug volontaire : chaque anomalie est reproductible, et les fiches des œuvres réelles de l'aile Passé gardent des dates exactes (seule la carte de A1 est décalée).
- Aucun clignotement ; la corruption du titre est figée si les animations sont réduites.
