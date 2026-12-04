# Guide jury · Lasergame Evolution « Dédale emagresal of ze night »

Site : https://mazeumoftime.musee-2046.workers.dev/pages/aile.html?aile=passe · Dépôt : https://github.com/Benjiw64/mazeumoftime

## Principe
Un labyrinthe 2D de salles de musée, généré à chaque partie : 5×5 pour l'aile Passé, 6×6 pour l'aile Futur.
- **Le but** : trouver la sortie (★), qui est la salle la plus éloignée de l'entrée.
- **La chronologie est progressive** : chaque salle appartient à une période, qui dépend de sa distance à l'entrée. Dans l'aile Passé, on part de 2024–2026 et la sortie est en 2006–2008 (l'inverse dans l'aile Futur). Chaque porte fait avancer d'une période au plus, et les raccourcis ne font jamais sauter d'années. Nous l'avons vérifié automatiquement sur 1 000 labyrinthes par aile.
- **La plupart des salles sont vides** : une salle contient au plus une œuvre tant que c'est possible.

## Le choix central : se renforcer ou foncer
Aucune porte n'est verrouillée : on peut courir droit à la sortie. Mais chaque œuvre lue en chemin donne des **améliorations** pour le combat final contre Pingu, à répartir entre **dégâts**, **vie** et **vitesse** (10 au maximum chacune). Celui qui fonce arrive lent et fragile ; celui qui explore arrive fort mais avec un chrono plus long, et le temps fait baisser le score.

## Commandes : uniquement au toucher
- On touche (ou clique) une salle voisine sur le plan pour s'y rendre. Il n'y a aucun raccourci clavier.
- Les cases sont de vrais boutons, donc aussi utilisables avec Tab + Entrée pour l'accessibilité.
- Le plan ne montre que les salles atteignables en 1 ou 2 portes. Chaque case visible affiche sa période, ainsi que le type et la rareté de son œuvre. Les autres salles restent hachurées.

## Plein écran
Le bouton **« Plein écran »** du tableau de bord passe le jeu en plein écran, avec une mise en page compacte où tout tient dans l'écran : tableau de bord en haut, plan à gauche à la hauteur de l'écran, salle, améliorations et journal à droite. Si le navigateur refuse le vrai plein écran (certains téléphones), la mise en page compacte s'applique quand même.

## Salle Casino
Une salle du labyrinthe, à mi-parcours, est un casino : un seul tour de roulette pour miser jusqu'à 5 points de forces, doublés ou perdus (voir `guide-jury-CGI.md`).

## Rejouer exactement le même labyrinthe
Ajouter `&graine=123456` à l'adresse (la graine est affichée dans le tableau de bord).

## Portes
| Porte | Sur le plan | Effet |
|---|---|---|
| Ouverte | aucune icône | on passe librement |
| Mystère | ? | **effet caché**, révélé au passage : une amélioration offerte, un piège (+10 secondes au chronomètre), ou une **porte qui claque** et renvoie le joueur dans la salle d'où il venait. Les pièges et les portes qui claquent sont plus fréquents dans l'aile Futur |

Une porte mystère change d'effet une seule fois (elle devient ensuite une porte ordinaire) : le joueur peut planifier son chemin.

## Séquence secrète : la Rose des vents
Franchir quatre portes d'affilée dans les quatre directions (Nord, Sud, Est, Ouest, dans n'importe quel ordre) rapporte 1 amélioration. C'est une surprise que rien n'annonce, et elle ne se déclenche qu'une fois par partie, pour qu'on ne puisse pas en gagner en tournant en rond.

## Murs destructibles
Certains murs intérieurs sont fissurés, ce qui se voit sur le plan (pointillés, icône ⛏). Ils ne relient que des salles de périodes identiques ou voisines. Toucher la salle de l'autre côté casse le mur contre 5 secondes au chronomètre et crée un raccourci. Les murs pleins sont indestructibles.

## Casino : quitte ou double (facultatif)
Après chaque lecture, on peut garder ses améliorations ou les jouer :
- **Pile ou face pondéré** : +10 points de chance, mise + 50 % ;
- **Carte haute** : mise doublée ;
- **Roulette des époques** : −20 points de chance, mise triplée.

Les probabilités sont toujours affichées, et une victoire est garantie après 2 échecs d'affilée (aile Passé) ou 3 (aile Futur). Détails dans `guide-jury-CGI.md`.

## Classements et mesures
Score = 1000 + 40 × œuvres lues + 10 × salles découvertes − 2 × secondes, plus un bonus si Pingu est battu. On compte les salles découvertes plutôt que les portes franchies, pour qu'on ne puisse pas gonfler son score par des allers-retours.

En fin de partie s'affichent le temps, les salles découvertes, les portes franchies, les œuvres lues, les forces et le nombre de clics. Il y a **deux classements sur le serveur**, un par aile (Passé et Futur), visibles sur `/pages/classement.html`. Chaque entrée garde seulement le pseudo, le score et la date, pendant 30 jours.
