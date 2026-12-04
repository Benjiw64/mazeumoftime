# Conforme by design · dossier de conformité

> Contenu du PDF pour le défi de l'IUT de Bayonne (4 pages maximum). Exporter ce fichier en PDF après avoir remplacé les crochets.
> Équipe : Katavicular Mogged · Contact : benjamin.capiton64@gmail.com

## 1. Le site et ses statistiques

- **URL du site** : https://mazeumoftime.musee-2046.workers.dev
- **Statistiques en lecture publique** : https://mazeumoftime.musee-2046.workers.dev/pages/statistiques.html, sans compte ni mot de passe.
- **Page à visiter pour le test du jury** : https://mazeumoftime.musee-2046.workers.dev/pages/plan-du-site.html. Après la visite, il faut cliquer sur « Actualiser » dans la page Statistiques. La ligne `/pages/plan-du-site.html` augmente alors de 1, et sa colonne « Dernière visite » affiche la minute de la visite (la mise à jour du stockage peut prendre jusqu'à une minute).
  - Le compteur est désactivé si le navigateur envoie le signal Global Privacy Control (GPC) ou si l'on s'est opposé à la mesure dans « Gérer mes cookies ». Le jury doit donc faire le test avec un navigateur standard.
- Le site est un jeu : un labyrinthe-musée des innovations de 2006 à 2046. Il fonctionne **sans compte, sans cookie et sans base de données de joueurs**. C'est une expérience ponctuelle, pour laquelle nous n'avons rien besoin de savoir sur le visiteur.

## 2. Registre des traitements (art. 30 RGPD)

Responsable de traitement : Katavicular Mogged (directeur de la publication : Benjamin CAPITON). Un seul sous-traitant : **Cloudflare, Inc.**, hébergement et stockage clé-valeur, données hébergées aux États-Unis et dans le réseau mondial de Cloudflare ; cadre de transfert : Data Privacy Framework [À VÉRIFIER].

| # | Traitement | Finalité | Base légale | Données | Durée | Destinataires |
|---|---|---|---|---|---|---|
| T1 | Classement public | Afficher les meilleurs scores | Intérêt légitime (6.1.f) ; publication facultative | Pseudo, score, date | **30 jours max** | Public ; Cloudflare |
| T2 | Mesure d'audience | Compter les pages vues | Intérêt légitime ; exemptée de consentement (§ 3) | Chemin de la page, nombre de vues par jour, minute de la dernière vue | 13 mois | Public (page Statistiques) ; Cloudflare |
| T3 | Données locales | Progression du jeu et réglages | Strictement nécessaire (art. 82 LIL) | Nombre de parties, œuvres vues, anomalies trouvées, Pingu battus, réglages | Jusqu'à effacement | Aucun : rien ne quitte l'appareil |
| T4 | Hébergement | Acheminer et protéger le site | Intérêt légitime | Adresse IP, traitée par Cloudflare uniquement | Selon Cloudflare [À VÉRIFIER] | Cloudflare |
| T5 | Liens de partage | Partager le site | Aucune donnée avant le clic | — | — | Réseau choisi, après le clic |

**Classement (T1), détails**
- Il ne stocke que le pseudo, le score et la date : ni IP, ni navigateur, ni identifiant d'appareil.
- Aucun lien n'est fait entre le joueur et son score : le pseudo n'est jamais écrit dans le navigateur, que ce soit en cookie, localStorage ou sessionStorage.
- La purge à 30 jours est double. Chaque entrée a une durée de vie (TTL) de 30 jours dans Cloudflare KV, et chaque lecture ou écriture du classement supprime aussi toute entrée de plus de 30 jours (`worker/index.js`, fonction `purgerScores`).
- Le pseudo est vérifié dans le navigateur **et** sur le serveur : 3 à 20 caractères, pas d'e-mail, pas de lien, filtre anti-insultes. Il est échappé à l'affichage.
- Sous le champ, la mention exacte : « Ton pseudo et ton score seront visibles publiquement pendant 30 jours. N'utilise pas ton vrai nom. »
- Effacement sur demande par e-mail. Selon l'article 11, nous ne demandons aucune donnée d'identification supplémentaire : la personne indique son pseudo, son score et la date, et nous supprimons l'entrée. Les commandes sont dans `docs/registre-traitements.md`.

## 3. Nos choix pour l'audience et le partage, avec les preuves

**Mesure d'audience : compteur fait maison, exempté de consentement.** Il respecte les conditions d'exemption de la CNIL pour la mesure d'audience :
- **Finalité unique** : compter les pages vues. Il ne suit pas les personnes, ne croise aucune donnée et ne sert pas à la publicité.
- **Aucun accès au terminal** : pas de cookie ni de stockage local pour la mesure, donc rien qui relève de l'article 82 de la loi Informatique et Libertés.
- **Données anonymes** : pas d'IP, pas d'identifiant, pas de navigateur. La date est tronquée à la minute.
- **Pas de transmission** à un autre service : le code et le stockage sont chez notre unique hébergeur.
- **Information et opposition** : le visiteur est informé dans la politique de confidentialité, peut s'opposer en un clic dans « Gérer mes cookies », et le signal GPC est respecté.

Preuves : `public/js/modules/audience.js` (seul le chemin de la page est envoyé) et `worker/index.js` → `compterVisite` (seules sont stockées la date du jour, la page et la minute). Dans l'onglet Réseau des outils de développement, le panneau Stockage ne montre aucun cookie et l'appel `POST /api/visite` ne contient que le chemin.

**Partage : de simples liens, sans consentement nécessaire.** Les boutons Bluesky, LinkedIn et Facebook sont des liens `<a>` ordinaires. Aucun script ni bouton tiers n'est chargé, donc rien n'est transmis au réseau avant le clic. Sur mobile, un bouton « Autre… » utilise le partage du téléphone (`navigator.share`).

Preuve : la Content-Security-Policy `default-src 'self'` dans `public/_headers` interdit techniquement toute ressource tierce : police, script, iframe ou image externe.

**Bandeau** : « Gérer mes cookies » est accessible depuis chaque page. Comme aucun traceur n'est soumis à consentement, le site n'affiche **pas de bandeau imposé** : le panneau explique simplement qu'il n'y a aucun cookie, permet de s'opposer à l'audience et d'effacer les données locales en un clic. Refuser est aussi simple qu'accepter.

## 4. Privacy by design (art. 25 RGPD)

- **Pas de compte ni de base de joueurs** : le jeu se fait une fois, sans inscription.
- **Minimisation** : 3 champs pour le classement, 3 pour l'audience, et rien d'autre côté serveur.
- **Durées courtes et appliquées par le code** : 30 jours pour le classement, 13 mois pour l'audience.
- **Pas de tiers** :
  - pas de Google Fonts, de CDN, de vidéo intégrée ni de script de réseau social ;
  - la CSP le garantit techniquement ;
  - l'IA « Conservateur » fonctionne entièrement dans le navigateur, sans API externe.
- **Journaux applicatifs désactivés** dans `wrangler.toml` (`observability.enabled = false`). Notre code ne lit jamais l'adresse IP.
- **Données de jeu locales**, effaçables en un clic, jamais envoyées.
- **Accessibilité** : navigation au clavier, réglages d'animations, de contraste et de taille du texte, page de déclaration d'accessibilité.
- **Ce qui reste hors de notre contrôle** : Cloudflare traite l'IP pour acheminer et protéger le site, et sa durée de conservation relève de sa propre politique [À VÉRIFIER avant le rendu : cloudflare.com/privacypolicy]. Il faut aussi vérifier après déploiement que la protection anti-robots de Cloudflare ne dépose pas de cookie.

## 5. Vérifications faites pour éviter toute contradiction

- [ ] Aucun cookie dans Stockage → Cookies, sur toutes les pages, après déploiement.
- [ ] L'onglet Réseau ne montre que des requêtes vers notre domaine.
- [ ] Le test de visite apparaît bien dans les statistiques.
- [ ] Un pseudo publié apparaît dans le classement, et aucune donnée n'est ajoutée dans localStorage à ce moment-là.
- [ ] Les mentions légales indiquent l'éditeur, le directeur de publication et l'hébergeur Cloudflare avec son adresse (art. 6 LCEN).
- [ ] Tous les crochets [À VÉRIFIER] et Katavicular Mogged sont remplacés dans le site et dans ce PDF.
