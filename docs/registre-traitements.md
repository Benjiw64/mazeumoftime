# Registre des traitements et récapitulatif technique

Ce document décrit ce que fait réellement le code (état au rendu : phases 1 à 6). Il sert de base à la politique de confidentialité et au PDF du défi « Conforme by design ». **À mettre à jour à chaque nouvelle fonctionnalité.**

Responsable du traitement : Katavicular Mogged (Benjamin CAPITON), benjamin.capiton64@gmail.com.
Unique prestataire : **Cloudflare, Inc.** (États-Unis) : hébergement du site (Workers + fichiers statiques) et stockage clé-valeur (Workers KV). Aucun autre service tiers : pas de CDN, pas de police externe, pas de vidéo, pas de script de réseau social, pas d'API d'IA.

## Registre

| # | Traitement | Finalité | Base légale | Données | Durée | Destinataires | Sécurité |
|---|---|---|---|---|---|---|---|
| T1 | Classement des scores | Afficher un classement public du jeu | Intérêt légitime (art. 6.1.f), publication facultative | Pseudo, score, date de création | 30 jours max (TTL + suppression à chaque lecture/écriture) | Public ; Cloudflare (sous-traitant) | Validation serveur (longueur, caractères, insultes, e-mails, liens) ; affichage par `textContent` ; écritures refusées depuis une autre origine |
| T2 | Statistiques de visite | Mesurer la fréquentation | Intérêt légitime ; aucun accès au terminal → pas de consentement (art. 82 LIL) | Chemin de la page, nombre de vues par jour, heure de dernière vue (minute) | 13 mois (TTL) | Public (page Statistiques) ; Cloudflare | Aucune IP, aucun cookie, aucun identifiant ; opposition possible ; signal GPC respecté |
| T3 | Données locales du navigateur | Progression du jeu et réglages | Strictement nécessaire au service demandé (art. 82 LIL) | Nombre de parties, œuvres vues, anomalies trouvées, Pingu battus, réglages, opposition à l'audience | Jusqu'à effacement par le visiteur | Aucun (restent sur l'appareil) | Bouton « Effacer mes données locales » ; aucun pseudo stocké |
| T4 | Hébergement | Acheminer les pages, protéger le site | Intérêt légitime | IP traitée par Cloudflare (pas par notre code) | Selon Cloudflare [À VÉRIFIER] | Cloudflare (États-Unis, DPF [À VÉRIFIER]) | Journaux applicatifs désactivés (`observability.enabled = false`) |
| T5 | Boutons de partage | Partager le site | — (aucune donnée avant clic) | Aucune | — | Le réseau choisi, après clic | Liens simples, aucun script tiers |

## Où c'est dans le code

| Quoi | Fichier |
|---|---|
| Stockage du classement (clés `s:<aile>:…`, un classement par aile ; métadonnées `p`, `s`, `d` uniquement) | `worker/index.js` → `ajouterScore` |
| **Purge 30 jours** | `worker/index.js` → `expirationTtl: DUREE_SCORE` (Cloudflare supprime seul) **et** `purgerScores()` appelée à chaque lecture (`lireScores`) et à chaque écriture (`ajouterScore`) : `KV.delete` de toute entrée de plus de 30 jours |
| Validation du pseudo (3 à 20 caractères, e-mails, liens, insultes, caractères HTML) | `public/js/modules/validation-pseudo.js` (même fichier côté navigateur et serveur) |
| Mention sous le champ pseudo | `public/js/modules/classement.js` → `AVIS_PUBLIC` |
| Aucune trace du pseudo dans le navigateur | `public/js/modules/classement.js` (aucun appel à `localStorage`, `sessionStorage` ni `document.cookie`) |
| Compteur d'audience | `public/js/modules/audience.js` (envoi) et `worker/index.js` → `compterVisite` |
| Liste des clés localStorage | `public/js/modules/stockage.js` → `CLES` |
| Interdiction des ressources tierces | `public/_headers` (Content-Security-Policy `default-src 'self'`) |

## Journaux serveur et adresse IP (point 7 de la consigne)

- **Notre code** ne lit jamais `CF-Connecting-IP` ni aucun en-tête d'identification, et les journaux Workers sont désactivés dans `wrangler.toml`.
- **Cloudflare** traite l'IP pour acheminer les requêtes et protéger le site (anti-DDoS). Sa durée de conservation dépend de sa politique : **[À VÉRIFIER sur cloudflare.com/privacypolicy avant le rendu]**, puis l'indiquer dans la politique de confidentialité (section 4).
- Après déploiement, vérifier dans l'onglet Réseau du navigateur qu'aucun cookie n'est déposé (Cloudflare peut en ajouter un en cas de protection anti-robots activée).

## Suppression d'un pseudo sur demande (art. 11 RGPD)

```powershell
npx wrangler kv key list --binding KV --prefix "s:" --remote
npx wrangler kv key delete --binding KV "<nom de la clé>" --remote
```
Retrouver la clé grâce aux métadonnées (pseudo, score, date) indiquées par la personne. Aucune donnée d'identification supplémentaire n'est demandée ni conservée.
