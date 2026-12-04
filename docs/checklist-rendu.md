# Checklist de rendu (avant 8h01)

## À remplir par l'équipe
- [x] Adresse du site (https://mazeumoftime.musee-2046.workers.dev) et du dépôt (https://github.com/Benjiw64/mazeumoftime) reportées partout.
- [ ] Remplacer `[NOM ÉQUIPE]`, `[ÉTABLISSEMENT]` et `[EMAIL DE CONTACT]` partout (rechercher « [ » dans `public/` et `docs/`).
- [ ] Mentions légales : directeur de publication, et adresse de l'hébergeur Cloudflare, Inc.
- [ ] Vérifier sur la politique de Cloudflare la durée de conservation des IP et le cadre de transfert, puis retirer les mentions [À VÉRIFIER].
- [ ] Remplacer les 12 fiches provisoires de l'aile Futur dans `oeuvres.json` (voir le README).

## Déploiement
- [x] Créer l'espace de stockage KV, copier son identifiant dans `wrangler.toml`, puis lancer `npx wrangler deploy`.
- [ ] Relier Cloudflare au dépôt GitHub (Workers & Pages → mazeumoftime → Settings → Build) pour que chaque envoi redéploie le site.
- [ ] Ouvrir le site en ligne : le hall, les deux ailes, le carnet, le classement, les statistiques et les pages légales s'affichent.
- [ ] Aucune erreur dans la console du navigateur, hormis le message volontaire de l'anomalie D2.
- [ ] Aucun cookie dans le panneau Stockage, et aucune requête vers un autre domaine.
- [ ] Faire une visite témoin de `/pages/plan-du-site.html` et vérifier qu'elle apparaît dans les statistiques.
- [ ] Publier un score de test, puis le supprimer avec `wrangler kv key delete` pour tester la procédure.

## Partie complète
- [ ] Jouer une partie dans chaque aile jusqu'à Pingu, au clavier puis sur téléphone.
- [ ] Vérifier que la carte ne montre que les salles à 1 ou 2 portes, avec le type et la rareté des œuvres.
- [ ] Battre les deux Pingu : la fin spéciale s'affiche à la fin de la partie et dans le hall.
- [ ] Trouver les 12 anomalies avec `?jury=2046`, puis vérifier le carnet.

## Envois
- [ ] **CESI** : PDF de `docs/anomalies-CESI.md` à jgallet@cesi.fr.
- [ ] **IUT Bayonne** : PDF de `docs/conformite-musee.md` (4 pages maximum).
- [ ] **CGI, Lasergame, KPS** : URL du site et lien vers le guide jury correspondant dans `docs/`.
- [ ] Dépôt Git public sous licence MIT, avec `LICENSE` et `CREDITS.md`.
