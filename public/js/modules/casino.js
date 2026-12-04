// Casino des portes : jetons de curiosité uniquement, aucun argent réel, aucun achat.
// Garde-fous : probabilités toujours affichées, « pitié » progressive, ouverture garantie après N échecs.

// Quitte ou double sur les améliorations gagnées en lisant une œuvre.
// Gagner multiplie la mise ; perdre la fait disparaître. Rien d'autre ne change.
export const JEUX = {
  piece: { nom: 'Pile ou face pondéré', modif: 0.1, gain: 1.5, texteGain: 'mise + 50 % (arrondi au-dessus)' },
  cartes: { nom: 'Carte haute contre le Conservateur', modif: 0, gain: 2, texteGain: 'mise doublée' },
  roulette: { nom: 'Roulette des époques', modif: -0.2, gain: 3, texteGain: 'mise triplée' },
};

export const PITIE_PAR_ECHEC = 0.1;

const borner = (v, min, max) => Math.min(max, Math.max(min, v));

export function probabilite({ base, ajustementIA, echecs, maxEchecs, jeu }) {
  if (echecs >= maxEchecs) return 1;
  return borner(base + ajustementIA + echecs * PITIE_PAR_ECHEC + JEUX[jeu].modif, 0.05, 0.95);
}

// Résultat d'un pari. gainNet = jetons gagnés en plus de la mise rendue (succès) ou mise perdue (échec).
export function jouer(alea, p, jeu, mise) {
  const gagne = alea() < p;
  if (!gagne) return { gagne, gainNet: -mise };
  return { gagne, gainNet: Math.ceil(mise * (JEUX[jeu].gain - 1)) };
}
