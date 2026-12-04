// Génération du labyrinthe-musée : grille de salles, portes, murs destructibles et effets des portes.
// Tout dépend d'une graine : une même graine redonne le même labyrinthe (utile pour le jury).

export const DIRS = { n: [0, -1], e: [1, 0], s: [0, 1], o: [-1, 0] };
export const OPPOSE = { n: 's', s: 'n', e: 'o', o: 'e' };

// Générateur pseudo-aléatoire à graine (mulberry32)
export function creerAleatoire(graine) {
  let a = graine >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rnd.entier = (n) => Math.floor(rnd() * n);
  rnd.choix = (tab) => tab[rnd.entier(tab.length)];
  rnd.melanger = (tab) => {
    const copie = [...tab];
    for (let i = copie.length - 1; i > 0; i--) {
      const j = rnd.entier(i + 1);
      [copie[i], copie[j]] = [copie[j], copie[i]];
    }
    return copie;
  };
  return rnd;
}

// Deux sortes de portes, toutes visibles sur le plan (aucune porte verrouillée) :
// - libre : on passe ;
// - mystere : l'effet est caché jusqu'au passage (amélioration offerte, piège de +10 s, ou porte qui
//   claque et renvoie dans la salle précédente) ; ensuite elle devient une porte ordinaire.
export const EFFETS = {
  libre: { nom: 'Porte ouverte', icone: '', poids: { passe: 82, futur: 78 } },
  mystere: { nom: 'Porte mystère', icone: '?', poids: { passe: 18, futur: 22 } },
};
export const SECRETS = {
  bonus: { texte: 'c’était un bonus : une amélioration offerte !', points: 1 },
  piege: { texte: 'c’était un piège : +10 secondes au chronomètre.', secondes: 10 },
  referme: { texte: 'elle claque et te renvoie dans la salle d’où tu venais !', retour: true },
};

function tirerSecret(rnd, futur) {
  const r = rnd();
  if (r < (futur ? 0.35 : 0.5)) return 'bonus';
  if (r < (futur ? 0.7 : 0.75)) return 'piege';
  return 'referme';
}

export function tirerEffet(rnd, futur) {
  const cle = futur ? 'futur' : 'passe';
  let r = rnd() * Object.values(EFFETS).reduce((s, e) => s + e.poids[cle], 0);
  for (const [nom, e] of Object.entries(EFFETS)) {
    r -= e.poids[cle];
    if (r < 0) return nom;
  }
  return 'libre';
}

// Numéro de la salle de l'autre côté d'une porte
export function voisinPar(lab, i, dir) {
  const lien = lab.cellules[i].portes[dir];
  if (!lien) return null;
  return lien.a === i ? lien.b : lien.a;
}

function parcours(lab, depart) {
  const parents = new Map([[depart, null]]);
  const distances = new Array(lab.cellules.length).fill(Infinity);
  distances[depart] = 0;
  const file = [depart];
  while (file.length) {
    const i = file.shift();
    for (const dir of Object.keys(DIRS)) {
      const lien = lab.cellules[i].portes[dir];
      if (!lien || lien.type !== 'porte') continue;
      const v = voisinPar(lab, i, dir);
      if (parents.has(v)) continue;
      parents.set(v, i);
      distances[v] = distances[i] + 1;
      file.push(v);
    }
  }
  return { parents, distances };
}

// Plus court chemin (liste de salles, départ compris) en n'empruntant que des portes
export function cheminVers(lab, depart, arrivee) {
  const { parents } = parcours(lab, depart);
  if (!parents.has(arrivee)) return [depart];
  const chemin = [];
  for (let i = arrivee; i !== null; i = parents.get(i)) chemin.unshift(i);
  return chemin;
}

export function genererLabyrinthe({ largeur, hauteur, periodes, oeuvres, rnd, futur }) {
  const cellules = Array.from({ length: largeur * hauteur }, (_, i) => ({
    i, x: i % largeur, y: Math.floor(i / largeur), portes: {}, oeuvres: [], periode: null,
  }));
  const liens = [];
  const lab = { largeur, hauteur, cellules, liens, depart: 0, sortie: 0 };
  const voisin = (c, d) => {
    const x = c.x + DIRS[d][0];
    const y = c.y + DIRS[d][1];
    return x < 0 || y < 0 || x >= largeur || y >= hauteur ? null : cellules[y * largeur + x];
  };

  // 1. Tous les murs intérieurs (un lien partagé entre les deux salles)
  for (const c of cellules) {
    for (const d of ['e', 's']) {
      const v = voisin(c, d);
      if (!v) continue;
      const lien = { a: c.i, b: v.i, type: 'mur', destructible: false, effet: 'libre', secret: null };
      c.portes[d] = lien;
      v.portes[OPPOSE[d]] = lien;
      liens.push(lien);
    }
  }

  // 2. Labyrinthe parfait par exploration en profondeur
  const vu = new Set([0]);
  const pile = [cellules[0]];
  while (pile.length) {
    const c = pile[pile.length - 1];
    const options = rnd.melanger(Object.keys(DIRS)).map((d) => [d, voisin(c, d)]).filter(([, v]) => v && !vu.has(v.i));
    if (!options.length) {
      pile.pop();
      continue;
    }
    const [d, v] = options[0];
    c.portes[d].type = 'porte';
    vu.add(v.i);
    pile.push(v);
  }

  // 3. Quelques boucles (plusieurs chemins possibles) et sortes de portes
  for (const lien of liens) {
    if (lien.type === 'mur' && rnd() < 0.12) lien.type = 'porte';
    if (lien.type === 'porte') {
      lien.effet = tirerEffet(rnd, futur);
      if (lien.effet === 'mystere') lien.secret = tirerSecret(rnd, futur);
    }
  }

  // 4. Sortie = salle la plus lointaine ; les périodes suivent la distance depuis l'entrée,
  //    donc la chronologie avance d'au plus une période à chaque porte franchie.
  const { distances } = parcours(lab, 0);
  const max = Math.max(...distances);
  lab.sortie = distances.indexOf(max);
  const rang = (i) => Math.min(periodes.length - 1, Math.floor((distances[i] / (max + 1)) * periodes.length));
  for (const c of cellules) c.periode = periodes[rang(c.i)];

  // 5. Murs fissurés (raccourcis) seulement entre salles de périodes identiques ou voisines :
  //    un raccourci fait gagner du chemin, jamais sauter des années.
  for (const lien of liens) {
    if (lien.type === 'mur' && Math.abs(rang(lien.a) - rang(lien.b)) <= 1 && rnd() < 0.3) lien.destructible = true;
  }

  // 6. Œuvres placées dans leur période, dans la salle qui en a le moins (une par salle tant que c'est
  //    possible : beaucoup de salles restent vides). La salle de départ ne sert qu'en dernier recours,
  //    la sortie jamais (c'est la salle du combat). Aucune œuvre n'est perdue.
  //    Si une période n'a pas de salle utilisable (souvent la dernière, réduite à la sortie),
  //    ses œuvres vont dans la période voisine la plus proche.
  // 5 bis. Une salle Casino, à mi-parcours (période du milieu), ni l'entrée ni la sortie, sans œuvre.
  const milieu = Math.floor(periodes.length / 2);
  const candidatsCasino = cellules
    .filter((c) => c.i !== 0 && c.i !== lab.sortie)
    .sort((a, b) => Math.abs(rang(a.i) - milieu) - Math.abs(rang(b.i) - milieu));
  const proches = candidatsCasino.filter((c) => rang(c.i) === rang(candidatsCasino[0].i));
  lab.casino = rnd.choix(proches).i;

  const utilisables = (r) => cellules.filter((c) => rang(c.i) === r && c.i !== lab.sortie && c.i !== 0 && c.i !== lab.casino);
  periodes.forEach((p, r) => {
    let cases = utilisables(r);
    for (let ecart = 1; !cases.length && ecart < periodes.length; ecart++) cases = [...utilisables(r - ecart), ...utilisables(r + ecart)];
    if (!cases.length) cases = cellules.filter((c) => c.i !== lab.sortie && c.i !== lab.casino);
    cases = rnd.melanger(cases);
    for (const o of rnd.melanger(oeuvres.filter((x) => x.salle === p))) {
      if (!cases.length) break;
      cases.reduce((moins, c) => (c.oeuvres.length < moins.oeuvres.length ? c : moins)).oeuvres.push(o);
    }
  });
  return lab;
}
