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

// Trois sortes de portes seulement, toutes visibles sur le plan :
// - libre : on passe sans jouer ;
// - verrou : il faut gagner au casino (une fois ouverte, elle le reste) ;
// - mystere : l'effet est caché jusqu'au passage (bonus +2 jetons, piège −1 jeton, ou porte qui
//   claque et se verrouille derrière toi : l'effet de la porte change en cours de partie).
export const EFFETS = {
  libre: { nom: 'Porte ouverte', icone: '', poids: { passe: 55, futur: 45 } },
  verrou: { nom: 'Porte verrouillée', icone: '🔒', poids: { passe: 30, futur: 38 } },
  mystere: { nom: 'Porte mystère', icone: '?', poids: { passe: 15, futur: 17 } },
};
export const SECRETS = {
  bonus: { texte: 'c’était un bonus, +2 jetons !', jetons: 2 },
  piege: { texte: 'c’était un piège, −1 jeton.', jetons: -1 },
  referme: { texte: 'elle claque derrière toi et se verrouille ! Pour revenir, il faudra passer par le casino.', jetons: 0, devient: 'verrou' },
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

  // 3. Quelques boucles (plusieurs chemins possibles), sortes de portes, murs fissurés (destructibles)
  for (const lien of liens) {
    if (lien.type === 'mur' && rnd() < 0.12) lien.type = 'porte';
    if (lien.type === 'porte') {
      lien.effet = tirerEffet(rnd, futur);
      if (lien.effet === 'mystere') lien.secret = tirerSecret(rnd, futur);
    } else if (rnd() < 0.25) lien.destructible = true;
  }

  // 4. Sortie = salle la plus lointaine ; les périodes suivent la distance depuis l'entrée
  const { distances } = parcours(lab, 0);
  const max = Math.max(...distances);
  lab.sortie = distances.indexOf(max);
  for (const c of cellules) {
    c.periode = periodes[Math.min(periodes.length - 1, Math.floor((distances[c.i] / (max + 1)) * periodes.length))];
  }

  // 5. Œuvres placées dans leur période, une seule par salle (beaucoup de salles restent vides) ;
  //    s'il n'y a plus de salle libre dans la période, une deuxième œuvre est acceptée.
  for (const p of periodes) {
    const cases = rnd.melanger(cellules.filter((c) => c.periode === p && c.i !== 0 && c.i !== lab.sortie));
    rnd.melanger(oeuvres.filter((o) => o.salle === p)).forEach((o, k) => {
      const c = cases[k] ?? cases[k % Math.max(1, cases.length)];
      if (c && c.oeuvres.length < 2) c.oeuvres.push(o);
    });
  }
  return lab;
}
