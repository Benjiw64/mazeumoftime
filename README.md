# Musée des réussites de l'Humanité · 2006 → 2046

Projet de la Nuit de l'Info 2026 par Katavicular Mogged. Un labyrinthe-musée des innovations de 2006 à 2046 : on y lit les œuvres pour gagner des améliorations (dégâts, vie, vitesse), qu'on peut jouer au casino en quitte ou double ; des anomalies se cachent dans les salles, et Pingu attend au bout de chaque aile.

Site en ligne : https://mazeumoftime.musee-2046.workers.dev · Licence : MIT (code) · Ressources : toutes créées par l'équipe (voir `CREDITS.md`)

## Les 5 défis et où les trouver

| Défi | Dans le site | Document pour le jury |
|---|---|---|
| CGI « All in sur l'expérience utilisateur » | Casino des portes, IA « Conservateur » | `docs/guide-jury-CGI.md` |
| CESI « Bug dans la matrice » | 13 détails erronés glissés dans le décor (ex. « 31 février 2029 ») ; mode jury `?jury=2046` | `docs/anomalies-CESI.md` (PDF à envoyer à jgallet@cesi.fr) |
| IUT Bayonne « Conforme by design » | Pages légales, « Gérer mes cookies », statistiques publiques | `docs/conformite-musee.md` (PDF, 4 pages max), `docs/registre-traitements.md` |
| Lasergame « Dédale » | Labyrinthe généré, portes à effets cachés, murs destructibles, classement | `docs/guide-jury-lasergame.md` |
| KPS « Le pingouin prend la page ! » | Combat contre Pingu sur la page (hall et fin des ailes) | `docs/guide-jury-KPS.md` |

## Structure

```
public/          Site statique (servi tel quel par Cloudflare)
  index.html     Hall 2026
  pages/         Ailes, classement, statistiques, pages légales
  js/commun.js   Chargé sur chaque page, puis charge js/pages/<data-page>.js
  js/modules/    labyrinthe, casino, ia-conservateur, anomalies, pingu, catalogue, classement, stockage…
  assets/        CSS, données des œuvres (assets/data/oeuvres.json)
  _headers       En-têtes de sécurité (CSP : aucune ressource tierce)
worker/index.js  API : classement 30 jours + compteur d'audience
tests/           Tests de l'API (sans compte Cloudflare)
docs/            Registre des traitements, dossier de conformité, guides jury
```

## Modifier les œuvres

Tout est dans `public/assets/data/oeuvres.json`. Chaque œuvre a :
- `type` : `sante`, `espace`, `science`, `numerique`, `communication`, `climat`, `energie`, `societe` ou `a-definir` (liste et icônes dans `js/modules/catalogue.js`) ;
- `rarete` : `commune`, `rare`, `epique` ou `legendaire` (+0, +0, +1 ou +2 améliorations à la lecture) ;
- `salle` : une des périodes listées en haut du fichier ; `interaction` : lecture chronométrée ou quiz.

Les 12 œuvres de l'aile Futur sont des **fiches provisoires** (`"provisoire": true`) en attendant les textes de l'équipe : remplacer titre, auteur, description, anecdote, type et rareté, puis retirer `provisoire`. Garder des faits exacts pour l'aile Passé ; en cas de doute, mettre `"verifie": false` (le site affiche alors « [À VÉRIFIER] »).

## Prérequis

- Node.js 20 ou plus récent
- Un compte Cloudflare gratuit (à créer par un membre de l'équipe)

## Lancer en local

```powershell
npm install
npm test
npx wrangler dev
```
Puis ouvrir http://localhost:8787. Le stockage KV est simulé localement.

## Publier : code sur GitHub, site sur Cloudflare

Le code est public sur GitHub (licence MIT). Cloudflare déploie le site automatiquement à chaque `git push`. GitHub ne sert pas le site : Cloudflare reste le seul hébergeur à déclarer dans les documents RGPD.

### 1. Mettre le code sur GitHub (une fois)
Créer un dépôt **public** vide sur github.com (sans README ni licence), puis :

```powershell
git init
git add .
git commit -m "Musée des réussites de l'Humanité"
git branch -M main
git remote add origin https://github.com/<compte>/<depot>.git
git push -u origin main
```

### 2. Créer le stockage du classement (une fois)
```powershell
npx wrangler login
npx wrangler kv namespace create KV
```
Copier l'`id` affiché dans `wrangler.toml` (ligne `id = "A_REMPLACER…"`). Cet identifiant n'est pas un secret, il peut être publié. Ensuite, committer et pousser.

### 3. Relier Cloudflare au dépôt (une fois)
Dans le tableau de bord Cloudflare : **Workers & Pages → Créer → Importer un dépôt** (Import a repository), choisir le dépôt GitHub, puis :
- commande de build : vide ;
- commande de déploiement : `npx wrangler deploy`.

Chaque `git push` sur `main` redéploie ensuite le site. L'adresse finale est en `….workers.dev`.

Pour déployer sans passer par GitHub : `npx wrangler deploy`.

## Données personnelles

Aucun compte, aucun cookie, aucune base de joueurs. Classement public purgé à 30 jours, statistiques sans IP, progression stockée seulement dans le navigateur. Détails dans `docs/registre-traitements.md`.
