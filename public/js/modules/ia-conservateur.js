// IA « Conservateur » : fonctionne entièrement dans le navigateur, sans service externe.
//  1. Difficulté adaptative : observe le taux de réussite au casino et ajuste les probabilités.
//  2. Recommandations : apprend les thèmes préférés (tags des œuvres lues, pondérés par le temps de lecture).
//  3. Commentaires : réagit à la partie.

const PHRASES = {
  debut: [
    'Bienvenue. Lis les œuvres en chemin : chacune te rend plus fort pour affronter Pingu à la sortie.',
    'Les souvenirs s’effacent vite. Choisis bien tes portes.',
  ],
  aide: [
    'Tu sembles en difficulté : j’ai discrètement amélioré tes chances.',
    'La chance tourne. Je pousse un peu la roulette de ton côté.',
  ],
  facile: [
    'Tu gagnes trop souvent… Je resserre un peu les probabilités.',
    'Trop facile ? Voyons si tu tiens la distance.',
  ],
  pret: ['Plus de jetons ? Je t’en prête un : la curiosité ne doit jamais rester bloquée.'],
};

export function creerConservateur(futur) {
  const etat = { tentatives: 0, succes: 0, ajustement: 0, tags: {}, prets: 0, dernierAvis: null };
  const limiteHaute = futur ? 0.15 : 0.2;
  const hasard = (liste) => liste[Math.floor(Math.random() * liste.length)];

  return {
    get ajustement() {
      return etat.ajustement;
    },

    // Renvoie un commentaire quand l'ajustement change de sens
    noterPari(gagne) {
      etat.tentatives++;
      if (gagne) etat.succes++;
      if (etat.tentatives < 3) return null;
      const taux = etat.succes / etat.tentatives;
      let avis = null;
      if (taux < 0.4) {
        etat.ajustement = Math.min(etat.ajustement + 0.04, limiteHaute);
        avis = 'aide';
      } else if (taux > 0.75) {
        etat.ajustement = Math.max(etat.ajustement - 0.03, -0.15);
        avis = 'facile';
      }
      if (avis && avis !== etat.dernierAvis) {
        etat.dernierAvis = avis;
        return hasard(PHRASES[avis]);
      }
      return null;
    },

    noterLecture(oeuvre, dureeSecondes) {
      const poids = dureeSecondes > 15 ? 2 : 1;
      for (const t of oeuvre.tags || []) etat.tags[t] = (etat.tags[t] || 0) + poids;
    },

    recommander(oeuvres, lues) {
      const restantes = oeuvres.filter((o) => !lues.has(o.id));
      if (!restantes.length) return null;
      const score = (o) => (o.tags || []).reduce((s, t) => s + (etat.tags[t] || 0), 0);
      const oeuvre = restantes.reduce((meilleure, o) => (score(o) > score(meilleure) ? o : meilleure));
      const theme = (oeuvre.tags || []).find((t) => etat.tags[t]);
      return { oeuvre, raison: theme ? `parce que tu t’intéresses au thème « ${theme} ».` : 'pour bien commencer ta visite.' };
    },

    preter() {
      etat.prets++;
      return 1;
    },

    phrase(evenement) {
      return hasard(PHRASES[evenement] || PHRASES.debut);
    },

    bilan() {
      return { tentatives: etat.tentatives, succes: etat.succes, ajustement: etat.ajustement, prets: etat.prets };
    },
  };
}
