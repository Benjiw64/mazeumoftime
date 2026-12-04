# Guide jury · Lasergame Evolution « Dédale emagresal of ze night »

Site : https://mazeumoftime.musee-2046.workers.dev/pages/aile.html?aile=passe · Dépôt : https://github.com/Benjiw64/mazeumoftime

## Principe
Un labyrinthe 2D de salles de musée, généré à chaque partie : 5×5 pour l'aile Passé, 6×6 pour l'aile Futur. Le joueur part de 2026 et cherche la sortie (★), qui est la salle la plus éloignée. Une salle contient au plus une œuvre, si bien que la plupart des salles sont vides. Il faut choisir son chemin.

## Commandes : uniquement au toucher
- On touche (ou clique) une salle voisine sur le plan pour s'y rendre. Il n'y a aucun raccourci clavier.
- Les cases sont de vrais boutons, donc aussi utilisables avec Tab + Entrée pour l'accessibilité.
- Le plan ne montre que les salles atteignables en 1 ou 2 portes, avec le type et la rareté de leurs œuvres. Les autres salles restent hachurées.

## Rejouer exactement le même labyrinthe
Ajouter `&graine=123456` à l'adresse (la graine est affichée dans le tableau de bord).

## Portes : 3 sortes, toutes signalées sur le plan
| Porte | Sur le plan | Effet |
|---|---|---|
| Ouverte | aucune icône | on passe librement |
| Verrouillée | 🔒 | il faut gagner au casino ; une fois ouverte, elle le reste |
| Mystère | ? | **effet caché**, révélé au passage : bonus (+2 jetons), piège (−1 jeton) ou **porte qui claque** et se verrouille derrière le joueur (pour revenir, il faut passer par le casino). Les pièges et les portes qui claquent sont plus fréquents dans l'aile Futur |

Seules les portes mystère changent en cours de partie, et une seule fois : le joueur peut planifier son chemin.

## Séquence secrète : la Rose des vents
Franchir quatre portes d'affilée dans les quatre directions (Nord, Sud, Est, Ouest, dans n'importe quel ordre) rapporte +5 jetons. C'est une surprise que rien n'annonce, et elle ne se déclenche qu'une fois par partie, pour qu'on ne puisse pas gagner des jetons en tournant en rond.

## Murs destructibles
Environ 25 % des murs intérieurs sont fissurés, ce qui se voit sur le plan (pointillés rouges, icône ⛏). Toucher la salle de l'autre côté casse le mur pour 2 jetons et crée un raccourci. Les murs pleins sont indestructibles.

## Casino (portes verrouillées)
- **Pile ou face pondéré** : +10 points de chance, mise rendue.
- **Carte haute** : mise +50 %.
- **Roulette des époques** : −15 points de chance, mise doublée.
- Les probabilités sont toujours affichées. Après chaque échec d'affilée, les chances augmentent de 10 points, et l'ouverture est garantie après 2 échecs (Passé) ou 3 (Futur).
- En cas d'échec, on perd seulement sa mise et on reste dans la salle.

## Stratégie
Chaque déplacement demande de peser trois choses :
- prendre un chemin ouvert mais plus long ;
- tenter le casino sur une porte verrouillée ;
- payer 2 jetons pour casser un mur fissuré.

Les jetons se gagnent en lisant les œuvres, et les œuvres rares en rapportent davantage. Le plan à 2 portes d'avance permet de décider en connaissance de cause.

## Classements et mesures
Score = 1000 + 40 × œuvres lues + 10 × salles découvertes + 5 × jetons − 2 × secondes (les salles découvertes plutôt que les portes, pour qu'on ne puisse pas gonfler son score par des allers-retours), plus un bonus si Pingu est battu. En fin de partie s'affichent le temps, les portes franchies, les œuvres, les jetons et le nombre de clics. Il y a **deux classements sur le serveur**, un par aile (Passé et Futur), visibles sur `/pages/classement.html`. Chaque entrée garde seulement le pseudo, le score et la date, pendant 30 jours.
