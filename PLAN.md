# Labyrinthe-Musée 2006 → 2046 — Plan (Phases 0 et 1)

Nuit de l'Info 2026. Sujet : le musée des réussites de l'Humanité.
Défis : CGI « All in sur l'UX » (casino + IA), CESI « Bug dans la matrice », IUT « Conforme by design », Lasergame « Dédale », KPS « Le pingouin prend la page ».

---

## Mise à jour phase 2 (remplace les hypothèses ci-dessous quand elles diffèrent)

Le classement public de 30 jours impose un petit stockage côté serveur. Choix retenu :
- **Un seul prestataire : Cloudflare** (Workers pour le site et l'API, Workers KV pour le stockage). Remplace GitHub Pages et Umami.
- **Pas de base de données relationnelle, pas de compte** : clés-valeurs qui expirent seules (30 jours pour les scores, 13 mois pour l'audience).
- **Audience maison** sans cookie ni IP (autorisé par le défi IUT), donc aucun script tiers.
- Voir `docs/registre-traitements.md` pour le détail.

## Phase 0 : hypothèses retenues (à corriger si fausses)

| Sujet | Hypothèse |
|---|---|
| Équipe | 4 personnes actives, JS intermédiaire. Nom : `Katavicular Mogged` |
| Hébergement | GitHub Pages, site **100 % statique** |
| Serveur / base de données | **Aucun**. Pas de compte, pas de base, pas de Node/Socket.IO |
| Licence | MIT |
| Audience | Umami Cloud, sans cookie (proposé par le défi IUT) |
| IA | Algorithme **local** uniquement, aucune API LLM (aucune clé, aucun tiers, aucun crédit consommé) |
| Budget Claude | ≤ 25 % des crédits pour ce projet → code compact, l'équipe rédige une partie des fiches d'œuvres |

### Conséquences de « pas de base de données, pas de compte »
- **Classement Lasergame** : local seulement (localStorage, sur l'appareil). Le défi parle de « classements du serveur » : on perd peut-être quelques points sur ce critère, assumé. Multijoueur en ligne abandonné ; reste possible : 2 joueurs sur le même clavier, et des bots.
- **RGPD** : aucune donnée personnelle ne quitte le navigateur, sauf la mesure d'audience (anonyme) et les logs techniques de l'hébergeur. Le registre est donc court et facile à rendre exact.
- **Expérience « à faire rarement »** : pas de récompense quotidienne, pas de notification ; la partie dure 10 à 20 minutes et se termine.

### Points à faire vérifier par un humain
- GitHub Pages est opéré par GitHub Inc. (États-Unis) : il y a un **transfert hors UE** (logs IP de l'hébergeur), à déclarer dans la politique de confidentialité avec son cadre (EU-US Data Privacy Framework) `[À VÉRIFIER]`. Alternative 100 % UE : Codeberg Pages (Allemagne), moins rapide à mettre en place.
- Umami Cloud : choisir la région UE à la création du compte et vérifier qu'elle est bien proposée `[À VÉRIFIER]`. Umami devient sous-traitant → à lister dans les destinataires.

---

## Phase 1 : plan d'architecture

### 1. Concept final
Le visiteur entre dans le **Hall 2026**, choisit une aile :
- **Aile Passé (2026 → 2006)**, facile, vraies innovations ; boss **Pingu du Passé** (rétro).
- **Aile Futur (2026 → 2046)**, difficile, œuvres imaginées ; boss **Pingu du Futur** (glitché).

Chaque aile = grille 2D de salles reliées par des portes. Lire une œuvre rapporte des **jetons de curiosité**. Franchir une porte = un **jeu de casino** (roulette, cartes, pile ou face pondéré) avec probabilités affichées et « pitié » progressive. L'**IA Conservateur** (locale) ajuste la difficulté et recommande des œuvres. Des **anomalies** volontaires (défi CESI) apparaissent, de plus en plus fréquentes vers 2046 ; on les note dans le **carnet d'enquête**. Le combat final contre **Pingu** se joue sur la page même, avec les éléments HTML comme plateformes.

### 2. Arborescence

```
/
├─ index.html                  Hall 2026 (accueil, choix d'aile, consentement, liens légaux)
├─ pages/
│  ├─ aile.html                Labyrinthe (paramètre ?aile=passe|futur)
│  ├─ boss.html                Combat Pingu (?aile=passe|futur)
│  ├─ carnet.html              Carnet d'enquête
│  ├─ classement.html          Classement local
│  ├─ mentions-legales.html
│  ├─ confidentialite.html
│  ├─ accessibilite.html
│  └─ plan-du-site.html
├─ assets/
│  ├─ css/ (base.css, theme.css, passe.css, futur.css)
│  ├─ data/oeuvres.json
│  ├─ fonts/ (police OFL hébergée localement)
│  └─ img/ (SVG générés)
├─ js/
│  ├─ main.js
│  └─ modules/
│     ├─ stockage.js           Clés localStorage + effacement
│     ├─ consentement.js       Bandeau + « Gérer mes cookies »
│     ├─ audience.js           Umami (cookieless)
│     ├─ labyrinthe.js         Génération graine + déplacement + murs destructibles
│     ├─ portes.js             Effets de portes (≥ 8 types, dont cachés)
│     ├─ casino.js             Roulette, cartes, pile/face, pitié, probabilités affichées
│     ├─ ia-conservateur.js    Difficulté adaptative + recommandations
│     ├─ glitchs.js            Anomalies CESI
│     ├─ carnet.js             Validation des anomalies + indices payés en jetons
│     ├─ pingu.js              Boss (getBoundingClientRect)
│     ├─ sons.js               Web Audio API (sons synthétisés)
│     └─ accessibilite.js      Réglages (animations réduites, daltonisme, contraste)
├─ docs/
│  ├─ guide-CGI.md
│  ├─ anomalies-CESI.md
│  ├─ conformite-[nom-equipe].md
│  └─ guide-jury-lasergame.md
├─ README.md · LICENSE · CREDITS.md
```

Pas de dossier `server/`.

### 3. Répartition des 4 personnes

| Personne | Responsabilité | Défis couverts |
|---|---|---|
| **P1 Socle & conformité** | Hall, design system, accessibilité, consentement, pages légales, Umami, déploiement GitHub Pages, PDF conformité | IUT |
| **P2 Labyrinthe & casino** | `labyrinthe.js`, `portes.js`, `casino.js`, classement local, guide jury Lasergame | Lasergame, CGI |
| **P3 Contenu & anomalies** | `oeuvres.json` (25 Passé + 20 Futur), `glitchs.js`, `carnet.js`, doc anomalies CESI | CESI, sujet national |
| **P4 Pingu & IA** | `pingu.js`, `ia-conservateur.js`, `sons.js`, guide CGI | KPS, CGI |

Règle : chacun ne touche que ses fichiers ; `main.js` et `stockage.js` sont gérés par P1.

### 4. Structure de `oeuvres.json`

```json
{
  "version": 1,
  "oeuvres": [
    {
      "id": "p-2007-smartphone",
      "aile": "passe",
      "annee": 2007,
      "salle": "2006-2008",
      "titre": "Le smartphone tactile grand public",
      "auteur": "Industrie (plusieurs constructeurs)",
      "description": "Texte court, reformulé par l'équipe.",
      "anecdote": "Une anecdote vérifiée.",
      "tags": ["communication", "objets"],
      "visuel": "svg:telephone",
      "interaction": { "type": "quiz", "question": "…", "choix": ["…", "…"], "bonne": 0 },
      "verifie": true
    }
  ]
}
```

- `verifie: false` = fait marqué `[À VÉRIFIER]`, affiché avec une mention tant qu'il n'est pas vérifié.
- Aile Futur : `"fictif": true` sur chaque œuvre, affiché clairement au visiteur.

### 5. Anomalies CESI prévues (12)

| ID | Type | Aile / emplacement | Description | Indice |
|---|---|---|---|---|
| A1 | Contradiction | Passé, salle 2006-2008 | Date d'une œuvre décalée d'un an entre la frise et la fiche ; le carnet révèle la bonne | « Les dates ne s'accordent pas toujours » |
| B1 | Visuel | Passé, toutes salles | L'horloge murale affiche 20:46 | « Quelle heure est-il vraiment ? » |
| C1 | Narratif | Passé, salle 2018-2020 | Une plaque annonce une œuvre « exposée ici » qui n'y est pas | « Une œuvre manque à l'appel » |
| A2 | Contradiction | Futur, salles 2030 et 2034 | Le même inventeur porte deux noms différents | « Qui a vraiment inventé ça ? » |
| A3 | Contradiction | Futur, plan | Le plan annonce N salles, le labyrinthe en contient N+1 | « Comptez les salles » |
| B2 | Visuel | Futur, salle 2038 | L'image d'une œuvre change quand on revient dans la salle | « Revenez sur vos pas » |
| B3 | Visuel | Futur, salle 2042 | Un texte se corrompt lettre par lettre (statique si animations réduites) | « Lisez jusqu'au bout » |
| B4 | Visuel | Futur, avant-dernière salle | L'ombre de Pingu passe derrière une vitrine | « Quelqu'un vous observe » |
| C2 | Narratif | Futur, salle 2036 | Un message cite la fin de partie avant qu'elle n'arrive | « Le futur fuit » |
| C3 | Narratif | Les deux boss | Pingu cite le nombre de parties déjà jouées (lu en local, rien n'est envoyé) | « Pingu se souvient » |
| D1 | Réalité | Futur | Le chronomètre recule d'une seconde à 20:46 de jeu | « Le temps a hoqueté » |
| D2 | Réalité | Partout | Message caché dans la console du navigateur et un commentaire HTML | « Regardez sous le capot » |

Règles : aucune anomalie dans les pages légales, le bandeau de consentement ou le carnet lui-même ; pas plus de 3 flashs par seconde ; `prefers-reduced-motion` respecté ; validation annoncée via `aria-live`. Code jury : `?jury=2046` affiche toutes les anomalies.

### 6. Traitements de données prévus (registre)

| # | Traitement | Données | Où | Base / statut cookies | Durée | Destinataires |
|---|---|---|---|---|---|---|
| T1 | Progression du jeu (jetons, œuvres vues, anomalies trouvées, meilleurs temps, pseudo du classement local) | Pseudo libre, scores | localStorage, **jamais envoyé** | Strictement nécessaire au service demandé → exempté | Jusqu'à effacement (bouton « Effacer mes données ») | Aucun |
| T2 | Réglages d'accessibilité | Préférences | localStorage | Strictement nécessaire → exempté | Jusqu'à effacement | Aucun |
| T3 | Choix de consentement | Choix + date | localStorage | Exempté (mémorise le choix) | 6 mois | Aucun |
| T4 | Mesure d'audience | Pages vues, référent, type d'appareil, pays (sans cookie, IP non conservée) | Umami Cloud | Exemptée si conditions CNIL respectées `[À VÉRIFIER]` | Selon la configuration Umami `[À VÉRIFIER]` | Umami (sous-traitant), région UE `[À VÉRIFIER]` |
| T5 | Logs techniques de l'hébergeur | Adresse IP, date, page | GitHub Pages | Intérêt légitime (sécurité) | Selon GitHub `[À VÉRIFIER]` | GitHub Inc. (États-Unis, DPF) `[À VÉRIFIER]` |
| T6 | Boutons de partage | Rien avant le clic (simples liens) | — | Aucun traceur | — | Le réseau choisi, après clic |

Si l'audience est exemptée, **aucun bandeau de consentement n'est strictement nécessaire**. On garde quand même un petit panneau « Gérer mes cookies » qui explique qu'il n'y a rien à accepter, et qui permet de désactiver la mesure d'audience. C'est la meilleure démonstration du « privacy by design ».

### 7. Ordre de priorité (version minimale viable d'abord)

1. Socle + pages légales + Umami + déploiement (P1, avant 21h)
2. Labyrinthe + casino + aile Passé jouable (P2 + P3)
3. Anomalies Passé + carnet + doc CESI (P3)
4. Pingu du Passé (P4)
5. Aile Futur (P3 commence les fiches dès la phase 2)
6. Pingu du Futur (P4)
7. Bots, 2 joueurs local, IA avancée

**Avis franc** : 5 défis en 14 heures, c'est très ambitieux. La version minimale viable = aile Passé complète + Pingu du Passé + 3 anomalies + conformité. L'aile Futur peut être réduite à 8 œuvres si le temps manque.

### 8. Jalons

| Heure | Objectif |
|---|---|
| 19h30 | Dépôt créé, site vide en ligne, visite témoin Umami faite |
| 23h00 | Aile Passé jouable avec casino |
| 02h00 | Anomalies Passé + Pingu du Passé |
| 05h00 | Aile Futur + Pingu du Futur |
| 06h30 | Gel du code, docs, PDF, checklist |
| 07h30 | Vérification finale en ligne (onglet Réseau, clavier, mobile) |
