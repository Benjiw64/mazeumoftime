# « La Matrice des souvenirs » · défi CESI « Bug dans la matrice »

> Document destiné au jury, à consulter **après** l'évaluation pour préserver l'effet de découverte.

## Présentation rapide
Le site est un labyrinthe-musée des innovations de 2006 à 2046. Le scénario officiel dit que nos souvenirs du futur s'effacent : la réalité du musée se corrompt donc peu à peu. Quelques anomalies discrètes dans l'aile Passé (pour apprendre à les repérer), beaucoup plus dans l'aile Futur, à l'approche de 2046.

**Nombre d'incohérences intégrées : 12.**

## Comment enquêter
- Dans une aile, bouton **« Mode enquête »** : cliquer (ou Tab puis Entrée) sur un élément qui semble anormal. Un élément normal répond « Rien d'anormal ici ». Une anomalie trouvée rapporte une amélioration pour le combat final et s'inscrit dans le carnet.
- Bouton **« Indice (+10 s) »** : donne un indice contre 10 secondes au chronomètre (donc un peu de score).
- Page **Carnet d'enquête** (`/pages/carnet.html`) : compteur « X / 12 », indices achetés, explications, champ pour le code des coulisses, et message final quand tout est trouvé.

## Mode jury
- `/pages/aile.html?aile=passe&jury=2046` et `?aile=futur&jury=2046` : chaque anomalie active est entourée en pointillés roses.
- `/pages/carnet.html?jury=2046` : toutes les anomalies avec leur emplacement et leur intention.
- Ajouter `&graine=…` pour rejouer exactement le même labyrinthe.

## Liste détaillée

| ID | Type | Emplacement et déclenchement | Description | Indice | Intention narrative |
|---|---|---|---|---|---|
| A1 | Contradiction | Aile Passé, carte de la première œuvre placée dans le labyrinthe (ligne « année · auteur ») | La carte affiche l'année suivante, la fiche la bonne date. En la signalant, le journal rappelle la vraie date (aucune fausse information ne reste) | Compare la date d'une carte et de sa fiche | Les dates elles-mêmes glissent |
| B1 | Visuel | Aile Passé, horloge de la première salle de la 3e période | Toutes les horloges donnent l'heure réelle, celle-ci affiche 20:46 | Une horloge vit dans une autre année | Le futur fuit dans le passé |
| C1 | Narratif | Aile Passé, plaque de la première salle de la 4e période | La plaque recommande une œuvre exposée dans une autre salle | Une plaque annonce une œuvre absente | Le musée oublie où sont ses œuvres |
| A2 | Contradiction | Aile Futur, carte de la première œuvre (ligne de l'auteur) | La carte dit « Pingu & associés », la fiche donne le vrai collectif | La carte et la fiche ne sont pas d'accord | Pingu réécrit l'histoire |
| A3 | Contradiction | Aile Futur, texte sous le plan | « Salles visitées : X sur 24 » alors que le plan compte 25 salles | Compte les salles du plan | Une salle non recensée |
| B2 | Visuel | Aile Futur, vignette de la deuxième œuvre, après être revenu dans sa salle | Les couleurs de la vignette changent à chaque retour | Reviens dans une salle déjà visitée | Les souvenirs visuels sont instables |
| B3 | Visuel | Aile Futur, titre de la première salle de la 6e période | Le titre se corrompt lettre par lettre (une seule lettre, figée, si les animations sont réduites) | Près de 2046, les titres s'abîment | La Matrice se dégrade |
| B4 | Visuel | Aile Futur, plan, dans la salle juste avant la sortie | Une silhouette de pingouin à côté de ta position (●) | Regarde ta position sur le plan : tu n'es pas seul | Pingu observe avant le combat |
| C2 | Narratif | Aile Futur, journal, en entrant pour la première fois dans la première salle de la 4e période | Message qui félicite d'une victoire contre Pingu pas encore jouée | Des messages arrivent trop en avance | Fuite temporelle |
| C3 | Narratif | Aile Futur, premier message du journal | Pingu connaît le nombre de visites (compté seulement sur l'appareil, jamais envoyé) | Quelqu'un sait combien de fois tu es venu | Le gardien se souvient de toi |
| D1 | Réalité | Aile Futur, chronomètre à 46 secondes de jeu | Le chronomètre recule d'une seconde ; il reste « inspectable » 6 secondes | Regarde le chronomètre vers 46 s | Le temps hésite |
| D2 | Réalité | Console du navigateur (toutes les pages sauf pages légales) et commentaire HTML du hall | Code « LUNE-2046 », à saisir dans le carnet | Regarde sous le capot | Récompenser la curiosité technique |

## Garde-fous
- Aucune anomalie dans les mentions légales, la politique de confidentialité, le panneau « Gérer mes cookies » ni le carnet.
- Aucun vrai bug volontaire : chaque anomalie est reproductible et validable.
- Aucun clignotement ; la corruption du titre est figée si les animations sont réduites.
- Les anomalies sont aussi accessibles au clavier et aux lecteurs d'écran (éléments focusables en mode enquête, résultats annoncés dans le journal `aria-live`).
