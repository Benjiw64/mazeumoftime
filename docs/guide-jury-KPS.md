# « Le pingouin prend la page ! » · guide pour le jury KPS

## Où jouer
- **Uniquement au bout de chaque aile** (`/pages/aile.html?aile=passe` ou `?aile=futur`) : Pingu apparaît quand le joueur atteint la sortie (★) et le combat se joue sur la page du labyrinthe. Pour le voir vite, utiliser `?aile=passe&jury=2046` et suivre le chemin vers la sortie.
- **Combat limité** : 90 s pour Pingu du Passé, 120 s pour Pingu du Futur, une seule revanche. La visite complète des deux ailes reste sous 30 minutes.

Pas de canvas ni de page séparée : un calque transparent est posé sur la page, et le jeu lit à chaque image la position réelle des éléments HTML (`getBoundingClientRect`).

## Les éléments HTML détournés
| Élément de la page | Rôle dans le jeu |
|---|---|
| `h1`, `h2`, `h3`, logo | Plateformes solides et indestructibles |
| `p`, `li`, `dd` (tableau de bord), cases du plan | Plateformes **et boucliers** : ils arrêtent les boules de neige, se fissurent au premier impact (pointillés rouges) puis disparaissent au second |
| `button`, liens-boutons, liens du menu | **Tremplins** : sauter dessus fait rebondir très haut, et le bouton s'enfonce |
| `<progress>` | Barre de vie de Pingu |
| Bas de la fenêtre | Sol |

Sur la page du labyrinthe, le terrain change à chaque partie, puisque le plan et les salles sont générés aléatoirement.

## Pingu
- Dessiné par l'équipe en SVG : nœud papillon pour **Pingu du Passé** (rétro), visière pour **Pingu du Futur**.
- **Histoire** : gardien des souvenirs, il vérifie que le visiteur les mérite. Il y a une scène de victoire (« Tu mérites ces souvenirs ») et une scène de défaite (« Pingu garde les souvenirs… pour cette fois »). Battre les deux Pingu débloque une **fin spéciale**, affichée aussi dans le hall.
- **Pingu du Passé** : 30 points de vie, une boule de neige visée toutes les 1,5 s environ, déplacement lent.
- **Pingu du Futur** : 50 points de vie, rafales de 3 boules, déplacements par sauts « glitch ». Pas de malus aléatoire : la difficulté vient seulement de sa résistance et de ses tirs.
- **La curiosité est récompensée** : chaque œuvre lue dans le labyrinthe donne des améliorations que le joueur répartit entre trois forces, de 0 à 10 chacune :
  - **dégâts** : 1 par tir de base, +0,4 par niveau, jusqu'à 5 ;
  - **vie** : 2 vies de base, +1 tous les 2 niveaux, jusqu'à 7 ;
  - **vitesse** : marche de 150 à 250 px/s, un tir toutes les 0,65 s à 0,41 s.
  
  Pendant le combat, la barre de vie de Pingu est en haut de l'écran avec son nom, et les stats du joueur (cœurs, dégâts, vitesse, temps restant) en bas à droite.
  
  Celui qui fonce vers la sortie sans rien lire arrive lent, fragile et peu dangereux. Les améliorations non réparties sont distribuées automatiquement avant le combat. Une victoire rapporte des points au classement : 300 dans l'aile Passé, 500 dans l'aile Futur, plus 50 par vie restante.

## Commandes et accessibilité
- **Commandes simplifiées** : ← → pour bouger, ↑ ou Espace pour sauter (un second appui en l'air donne un double saut, pour monter d'un étage à l'autre), ↓ pour descendre, Échap pour la pause. **Le tir est automatique** : le joueur ne s'occupe que de se placer et d'esquiver.
- **Rappel permanent** : les commandes et la légende des plateformes restent affichées au-dessus des boutons pendant tout le combat (trait jaune = sol solide, trait bleu = bouclier fragile, bouton = tremplin).
- **Tout le labyrinthe est dévoilé** pendant le combat, et la page passe en mise en page « tout sur un écran » : les rangées de salles du plan forment des étages de plateformes.
- **Tactile** : boutons de 48 px en bas de l'écran.
- **Jamais bloquant** : « Passer le combat » dans l'introduction et dans la pause, une revanche, une durée maximale avec compte à rebours affiché, et pause automatique si l'onglet est masqué.
- **Lecteurs d'écran** : l'état du combat est annoncé (zone `role="status"`), et les panneaux sont des dialogues qui reçoivent le focus.
- **Animations réduites** : jeu ralenti de 25 %, sans effet glitch ni rebond visuel. Aucun clignotement.
- **Après le combat**, tout est rétabli : éléments réaffichés et défilement réactivé.

## Fichiers
`public/js/modules/pingu.js` (moteur et Pingu en SVG), `public/assets/css/pingu.css`,  l'intégration dans `public/js/pages/aile.js` (fonction `terminer`).
