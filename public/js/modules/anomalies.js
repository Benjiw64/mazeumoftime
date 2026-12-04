// « La Matrice des souvenirs » (défi CESI) : catalogue des anomalies volontaires et carnet d'enquête.
// Les anomalies n'apparaissent JAMAIS dans les pages légales, le panneau cookies ou le carnet lui-même.
// Les anomalies trouvées et les indices achetés sont gardés dans la clé locale « musee.progression ».
import { lire, ecrire, CLES } from './stockage.js';

export const CODE_COULISSES = 'LUNE-2046';

export const ANOMALIES = [
  {
    id: 'A1', aile: 'passe', type: 'Contradiction', titre: 'La date qui glisse',
    emplacement: 'Aile Passé : la carte de la première œuvre du labyrinthe (année sous la vignette).',
    indice: 'Compare la date écrite sous une œuvre avec celle de sa fiche.',
    explication: 'La carte affichait l’année suivante. La bonne date est celle de la fiche.',
    intention: 'Premier signe que les souvenirs se brouillent : même les dates glissent. La fiche rétablit la vérité.',
  },
  {
    id: 'B1', aile: 'passe', type: 'Visuel', titre: 'L’horloge arrêtée',
    emplacement: 'Aile Passé : horloge de la première salle de la 3e période.',
    indice: 'Chaque salle a une horloge. L’une d’elles vit dans une autre année…',
    explication: 'L’horloge indiquait 20:46, comme 2046 : le futur fuit dans le passé.',
    intention: 'Un détail du décor qui relie l’aile Passé à 2046.',
  },
  {
    id: 'C1', aile: 'passe', type: 'Narratif', titre: 'La plaque menteuse',
    emplacement: 'Aile Passé : plaque de la première salle de la 4e période.',
    indice: 'Une plaque annonce une œuvre que personne n’a jamais vue dans sa salle.',
    explication: 'La plaque citait une œuvre exposée dans une autre salle.',
    intention: 'Le musée lui-même ne sait plus où sont ses œuvres.',
  },
  {
    id: 'A2', aile: 'futur', type: 'Contradiction', titre: 'L’inventeur fantôme',
    emplacement: 'Aile Futur : la carte de la première œuvre du labyrinthe (ligne de l’auteur).',
    indice: 'Qui a vraiment inventé ça ? La carte et la fiche ne sont pas d’accord.',
    explication: 'La carte attribuait l’œuvre à « Pingu & associés » ; la fiche donne le vrai collectif.',
    intention: 'Pingu réécrit discrètement l’histoire du futur.',
  },
  {
    id: 'A3', aile: 'futur', type: 'Contradiction', titre: 'La salle en trop',
    emplacement: 'Aile Futur : texte sous le plan (« salles visitées sur … »).',
    indice: 'Compte les salles du plan, puis relis le texte en dessous.',
    explication: 'Le texte annonçait une salle de moins que le plan n’en contient.',
    intention: 'Une salle existe sans être recensée : un souvenir oublié.',
  },
  {
    id: 'B2', aile: 'futur', type: 'Visuel', titre: 'La vignette changeante',
    emplacement: 'Aile Futur : vignette de la deuxième œuvre du labyrinthe, après être revenu dans sa salle.',
    indice: 'Reviens dans une salle déjà visitée et regarde bien les vignettes.',
    explication: 'Les couleurs de la vignette changeaient à chaque retour dans la salle.',
    intention: 'Les souvenirs visuels du futur ne sont pas stables.',
  },
  {
    id: 'B3', aile: 'futur', type: 'Visuel', titre: 'Le titre corrompu',
    emplacement: 'Aile Futur : titre de la première salle de la 6e période.',
    indice: 'Près de 2046, même les titres des salles s’abîment.',
    explication: 'Le titre de la salle se corrompait lettre par lettre.',
    intention: 'La Matrice se dégrade à l’approche de 2046.',
  },
  {
    id: 'B4', aile: 'futur', type: 'Visuel', titre: 'L’ombre de Pingu',
    emplacement: 'Aile Futur : sur le plan, à côté de ta position, dans la salle juste avant la sortie (sur le plus court chemin).',
    indice: 'Juste avant la sortie, regarde bien ta position sur le plan : tu n’es pas seul.',
    explication: 'Une silhouette de pingouin se tenait à côté de toi.',
    intention: 'Pingu observe le visiteur avant le combat final.',
  },
  {
    id: 'C2', aile: 'futur', type: 'Narratif', titre: 'Le message du futur',
    emplacement: 'Aile Futur : message du journal en entrant dans la première salle de la 4e période.',
    indice: 'Le journal du Conservateur reçoit parfois des messages… trop en avance.',
    explication: 'Un message te félicitait d’une victoire contre Pingu qui n’a pas encore eu lieu.',
    intention: 'Une fuite temporelle : le futur parle avant d’arriver.',
  },
  {
    id: 'C3', aile: 'futur', type: 'Narratif', titre: 'Pingu se souvient',
    emplacement: 'Aile Futur : premier message du journal.',
    indice: 'Quelqu’un sait combien de fois tu es venu…',
    explication: 'Pingu connaissait ton nombre de visites (compté uniquement sur ton appareil).',
    intention: 'Le gardien des souvenirs se souvient de toi, même quand toi tu oublies.',
  },
  {
    id: 'D1', aile: 'futur', type: 'Réalité', titre: 'Le hoquet du temps',
    emplacement: 'Aile Futur : chronomètre du tableau de bord, à 46 secondes de jeu.',
    indice: 'Regarde le chronomètre autour de 46 secondes.',
    explication: 'Le chronomètre reculait d’une seconde à 0:46.',
    intention: 'Le temps lui-même hésite.',
  },
  {
    id: 'D2', aile: 'partout', type: 'Réalité', titre: 'Les coulisses',
    emplacement: 'Console du navigateur (toutes les pages de jeu) et commentaire dans le code HTML du hall.',
    indice: 'Les vrais enquêteurs regardent sous le capot du site.',
    explication: `Un code était caché dans les coulisses : ${CODE_COULISSES}.`,
    intention: 'Récompenser la curiosité technique des visiteurs.',
  },
];

// Copie en mémoire, au cas où le stockage local est indisponible
const memoire = { anomalies: new Set(), indices: new Set() };

export function etatEnquete() {
  const p = lire(CLES.progression, {});
  return {
    trouvees: [...new Set([...(p.anomalies || []), ...memoire.anomalies])],
    indices: [...new Set([...(p.indices || []), ...memoire.indices])],
  };
}

function mettreAJour(champ, id) {
  memoire[champ].add(id);
  const p = lire(CLES.progression, {});
  ecrire(CLES.progression, { ...p, [champ]: [...new Set([...(p[champ] || []), id])] });
}

export function marquerTrouvee(id) {
  if (etatEnquete().trouvees.includes(id)) return false;
  mettreAJour('anomalies', id);
  return true;
}

export function noterIndice(id) {
  mettreAJour('indices', id);
}

export const modeJury = () => new URLSearchParams(location.search).get('jury') === '2046';
