// Casino des portes : jetons de curiosité uniquement, aucun argent réel, aucun achat.
// Garde-fous : probabilités toujours affichées, « pitié » progressive, ouverture garantie après N échecs.

export const JEUX = {
  piece: {
    nom: 'Pile ou face pondéré',
    modif: 0.1,
    gain: 1,
    jackpot: 0,
    texteGain: 'tu récupères ta mise',
  },
  cartes: {
    nom: 'Carte haute contre le Conservateur',
    modif: 0,
    gain: 1.5,
    jackpot: 0,
    texteGain: 'ta mise + 50 %',
  },
  roulette: {
    nom: 'Roulette des époques',
    modif: -0.15,
    gain: 2,
    jackpot: 0,
    texteGain: 'ta mise doublée',
  },
};
// Pas de jackpot ni de conséquence surprise : un échec coûte seulement la mise, et on reste dans la salle.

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
  return { gagne, gainNet: Math.floor(mise * (JEUX[jeu].gain - 1)) };
}
