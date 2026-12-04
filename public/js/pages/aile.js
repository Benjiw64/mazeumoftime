// Contrôleur du labyrinthe-musée (aile Passé ou Futur, selon ?aile=…)
import { creerAleatoire, genererLabyrinthe, voisinPar, cheminVers, DIRS, OPPOSE, SECRETS } from '../modules/labyrinthe.js';
import { JEUX, probabilite, jouer } from '../modules/casino.js';
import { creerConservateur } from '../modules/ia-conservateur.js';
import { jouerSon, basculerMuet } from '../modules/sons.js';
import { monterFormulaireScore } from '../modules/classement.js';
import { lire, ecrire, CLES } from '../modules/stockage.js';
import { animationsReduites } from '../modules/accessibilite.js';
import { ANOMALIES, marquerTrouvee, etatEnquete, noterIndice, modeJury } from '../modules/anomalies.js';
import { lancerCombat } from '../modules/pingu.js';
import { typeDe, rareteDe, etiquette } from '../modules/catalogue.js';

const PARAMETRES = {
  passe: { nom: 'Aile Passé · 2026 → 2006', largeur: 5, hauteur: 5, base: 0.55, maxEchecs: 2, futur: false },
  futur: { nom: 'Aile Futur · 2026 → 2046', largeur: 6, hauteur: 6, base: 0.45, maxEchecs: 3, futur: true },
};
const NOMS_DIR = { n: 'Nord', e: 'Est', s: 'Sud', o: 'Ouest' };
const TEMPS_MUR = 5; // casser un mur fissuré coûte du temps (le score baisse avec le temps)

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const aile = params.get('aile') === 'futur' ? 'futur' : 'passe';
const P = PARAMETRES[aile];
const graineDemandee = Number.parseInt(params.get('graine'), 10);
const graine = graineDemandee > 0 ? graineDemandee : 1 + Math.floor(Math.random() * 999999);
const rnd = creerAleatoire(graine);
const conservateur = creerConservateur(P.futur);

document.body.classList.add(`aile-${aile}`);
$('#titre-aile').textContent = P.nom;
document.title = `${P.nom} · Musée des réussites de l'Humanité`;

const donnees = await fetch('/assets/data/oeuvres.json').then((r) => r.json());
const lab = genererLabyrinthe({
  largeur: P.largeur,
  hauteur: P.hauteur,
  periodes: donnees.salles[aile],
  oeuvres: donnees.oeuvres.filter((o) => o.aile === aile),
  rnd,
  futur: P.futur,
});
const toutesOeuvres = lab.cellules.flatMap((c) => c.oeuvres);

const etat = {
  position: lab.depart,
  precedente: null,
  forces: { degats: 0, vies: 0, vitesse: 0 },
  points: 0,
  casinoJoue: false,
  portes: 0,
  clics: 0,
  deplacements: 0,
  debut: Date.now(),
  penalite: 0,
  lues: new Set(),
  visitees: new Set([lab.depart]),
  echecs: 0,
  fini: false,
};
let pari = null;

// ───────── Anomalies volontaires (défi CESI, voir docs/anomalies-CESI.md) ─────────
// Les cibles dépendent du labyrinthe généré, mais existent toujours.
const periodes = donnees.salles[aile];
const premiereSalle = (k) => lab.cellules.find((c) => c.periode === periodes[Math.min(k, periodes.length - 1)])?.i;
const cheminSortie = cheminVers(lab, lab.depart, lab.sortie);
const cibles = aile === 'passe'
  ? { A1: toutesOeuvres[0]?.id, B1: premiereSalle(2), C1: premiereSalle(3) }
  : { A2: toutesOeuvres[0]?.id, B2: toutesOeuvres[1]?.id, B3: premiereSalle(5), B4: cheminSortie[cheminSortie.length - 2], C2: premiereSalle(3) };
const visitesSalle = new Map([[lab.depart, 1]]);
let finHoquet = 0;
let enquete = false;
let minuteurCorruption = null;
if (modeJury()) document.body.classList.add('jury');

function inspectable(element, anomalie) {
  element.classList.add('inspectable');
  if (anomalie) element.dataset.anomalie = anomalie;
  else delete element.dataset.anomalie;
  return element;
}

// ───────── Utilitaires ─────────
function el(balise, attributs = {}, texte = '') {
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, v);
  if (texte) e.textContent = texte;
  return e;
}
const secondes = () => Math.floor((Date.now() - etat.debut) / 1000) + etat.penalite;
const formatTemps = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const dialogueOuvert = () => document.querySelector('dialog[open]');

function dire(message, type = 'info', anomalie = null) {
  const journal = $('#journal');
  journal.prepend(inspectable(el('li', { class: type }, message), anomalie));
  while (journal.children.length > 6) journal.lastElementChild.remove();
  appliquerEnquete();
}

// ───────── Améliorations pour le combat final (remplacent les jetons) ─────────
// Sans amélioration, le visiteur arrive devant Pingu lent et fragile.
const FORCE_MAX = 10;
const NOMS_FORCES = { degats: '⚔ Dégâts', vies: '♥ Vie', vitesse: '≫ Vitesse' };

function gagnerPoints(n, raison = '') {
  if (n <= 0) return;
  etat.points += n;
  dire(`${raison ? `${raison} ` : ''}+${n} amélioration(s) à répartir.`, 'succes');
  majAmeliorations();
}

function majAmeliorations() {
  const f = etat.forces;
  $('#hud-forces').textContent = `⚔ ${f.degats} · ♥ ${f.vies} · ≫ ${f.vitesse}`;
  const zone = $('#ameliorations');
  const reste = Object.values(f).some((v) => v < FORCE_MAX);
  zone.hidden = etat.points <= 0 || !reste || etat.fini;
  $('#points-libres').textContent = etat.points;
  zone.querySelectorAll('[data-force]').forEach((b) => {
    b.disabled = f[b.dataset.force] >= FORCE_MAX;
    b.textContent = `${NOMS_FORCES[b.dataset.force]} (${f[b.dataset.force]}/${FORCE_MAX})`;
  });
}

$('#ameliorations').addEventListener('click', (e) => {
  const force = e.target.closest('[data-force]')?.dataset.force;
  if (!force || etat.points <= 0 || etat.forces[force] >= FORCE_MAX) return;
  etat.forces[force]++;
  etat.points--;
  jouerSon('jeton');
  majAmeliorations();
});

// Vignette SVG générée à partir de l'identifiant de l'œuvre (aucune image externe)
function visuel(oeuvre, classe = '', variation = 0) {
  const ns = 'http://www.w3.org/2000/svg';
  const creer = (nom, attrs) => {
    const n = document.createElementNS(ns, nom);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  let h = 0;
  for (const ch of oeuvre.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  // Planche imprimée : fond papier teinté, deux formes en aplat, l'année en grand, le type dans le coin.
  // (variation change les teintes : c'est ce qu'utilise l'anomalie B2)
  const teinte = (h + variation * 70) % 360;
  const encre = '#1d1b17';
  const svg = creer('svg', { viewBox: '0 0 100 56', class: `visuel ${classe}`, 'aria-hidden': 'true' });
  const forme = h % 3;
  svg.append(
    creer('rect', { width: 100, height: 56, fill: `hsl(${teinte} 30% 84%)` }),
    forme === 0
      ? creer('circle', { cx: 62 + (h % 18), cy: 22, r: 17, fill: `hsl(${teinte} 42% 38%)` })
      : forme === 1
        ? creer('rect', { x: 52 + (h % 14), y: 6, width: 30, height: 30, fill: `hsl(${teinte} 42% 38%)` })
        : creer('polygon', { points: `${55 + (h % 12)},40 ${75 + (h % 12)},4 ${95},40`, fill: `hsl(${teinte} 42% 38%)` }),
    creer('rect', { x: 30 + (h % 16), y: 2, width: 3, height: 30, fill: `hsl(${(teinte + 170) % 360} 60% 48%)` }),
    creer('rect', { x: 2, y: 2, width: 96, height: 52, fill: 'none', stroke: encre, 'stroke-width': 0.6 }),
  );
  const annee = creer('text', { x: 7, y: 50, 'font-size': 17, 'font-family': 'Palatino Linotype, Palatino, Georgia, serif', 'font-weight': 600, fill: encre });
  annee.textContent = String(oeuvre.annee);
  const symbole = creer('text', { x: 92, y: 50, 'text-anchor': 'end', 'font-size': 9, 'font-family': 'Consolas, monospace', fill: encre });
  symbole.textContent = typeDe(oeuvre).icone;
  svg.append(annee, symbole);
  return svg;
}

// ───────── Affichage ─────────
// Salles atteignables en 1 ou 2 passages de porte : la carte ne montre que ces choix-là.
function horizon() {
  const portee = new Map([[etat.position, 0]]);
  let front = [etat.position];
  for (let pas = 1; pas <= 2; pas++) {
    const suivant = [];
    for (const i of front) {
      for (const dir of Object.keys(DIRS)) {
        const lien = lab.cellules[i].portes[dir];
        if (!lien || lien.type === 'mur') continue;
        const j = voisinPar(lab, i, dir);
        if (!portee.has(j)) { portee.set(j, pas); suivant.push(j); }
      }
    }
    front = suivant;
  }
  return portee;
}

function badgeOeuvre(o) {
  const lue = etat.lues.has(o.id);
  return el('span', { class: `badge rarete-${o.rarete || 'commune'}${lue ? ' lue' : ''}`, title: `${o.titre} (${etiquette(o)})` }, typeDe(o).icone);
}

// Description d'un passage depuis la salle actuelle (porte ou mur fissuré)
function passage(lien) {
  if (lien.type === 'mur') return { icone: '⛏', texte: `mur fissuré, à casser (+${TEMPS_MUR} secondes)` };
  if (lien.effet === 'mystere') return { icone: '?', texte: 'porte mystère (bonus, piège ou surprise)' };
  return { icone: '', texte: 'porte ouverte' };
}

function decrireSalle(s) {
  const oeuvres = s.oeuvres.length
    ? s.oeuvres.map((o) => `${typeDe(o).icone} « ${o.titre} » (${etiquette(o)}${etat.lues.has(o.id) ? ', déjà consultée' : ''})`).join(' ; ')
    : 'salle vide';
  if (s.i === lab.casino) return `salle ${s.periode}, CASINO (roulette des forces${etat.casinoJoue ? ', déjà jouée' : ''})`;
  return `salle ${s.periode}${s.i === lab.sortie ? ', sortie ★' : ''} : ${oeuvres}`;
}

function dessinerCarte() {
  const carte = $('#carte');
  carte.replaceChildren();
  carte.style.gridTemplateColumns = `repeat(${lab.largeur}, 1fr)`;
  const portee = horizon();
  const ici = lab.cellules[etat.position];
  // Salles voisines touchables : par une porte, ou à travers un mur fissuré
  const voisines = new Map();
  for (const dir of Object.keys(DIRS)) {
    const lien = ici.portes[dir];
    if (lien && (lien.type === 'porte' || lien.destructible)) voisines.set(voisinPar(lab, ici.i, dir), dir);
  }

  for (const c of lab.cellules) {
    const p = voisines.has(c.i) ? 1 : portee.get(c.i);
    // Les salles hors de portée restent des cases inconnues (on peut toujours compter le plan)
    if (p === undefined) {
      carte.append(el('div', { class: 'case inconnue', 'aria-hidden': 'true' }));
      continue;
    }
    const dir = voisines.get(c.i);
    const d = dir
      ? el('button', { type: 'button', class: `case portee-1 touchable`, 'aria-label': `Aller au ${NOMS_DIR[dir]} : ${passage(ici.portes[dir]).texte}, ${decrireSalle(c)}` })
      : el('div', { class: `case portee-${p}`, 'aria-hidden': c.i === etat.position ? 'false' : 'true' });
    if (dir) d.addEventListener('click', () => aller(dir));
    if (etat.visitees.has(c.i)) d.classList.add('visitee');
    for (const k of Object.keys(DIRS)) {
      const lien = c.portes[k];
      if (!lien) d.classList.add(`mur-${k}`);
      else if (lien.type === 'mur') d.classList.add(lien.destructible ? `fissure-${k}` : `mur-${k}`);
    }
    // Chronologie visible : chaque salle affiche sa période (ex. « 2018–20 »)
    const [debutP, finP] = c.periode.split('-');
    d.append(el('span', { class: 'periode-case' }, `${debutP}–${finP.slice(-2)}`));
    if (c.i === lab.casino) {
      d.classList.add('casino');
      d.append(el('span', { class: 'casino-case' }, etat.casinoJoue ? 'Casino fermé' : 'Casino'));
    }
    const marque = c.i === etat.position ? '●' : c.i === lab.sortie ? '★' : '';
    if (marque) d.append(el('span', { class: 'marque' }, marque));
    if (dir && passage(ici.portes[dir]).icone) d.append(el('span', { class: 'porte-icone' }, passage(ici.portes[dir]).icone));
    if (c.oeuvres.length) {
      const badges = el('span', { class: 'badges' });
      badges.append(...c.oeuvres.map(badgeOeuvre));
      d.append(badges);
    }
    if (c.i === etat.position) {
      d.classList.add('actuelle');
      // Anomalie B4 : une petite ombre de pingouin à côté de toi sur le plan
      if (c.i === cibles.B4) {
        const ombre = inspectable(el('span', { class: 'ombre' }), 'B4');
        ombre.append(ombrePingu());
        d.append(ombre);
      }
    }
    carte.append(d);
  }

  // Version texte des choix (lecteurs d'écran, et pour lire les détails)
  const liste = $('#choix');
  liste.replaceChildren();
  for (const [i, p] of [...portee].filter(([, p]) => p > 0).sort((a, b) => a[1] - b[1])) {
    const dir = voisines.get(i);
    const debut = dir ? `${NOMS_DIR[dir]} (${passage(ici.portes[dir]).texte})` : 'À 2 portes';
    liste.append(el('li', {}, `${debut} : ${decrireSalle(lab.cellules[i])}.`));
  }
  for (const [i, dir] of voisines) {
    if (!portee.has(i)) liste.append(el('li', {}, `${NOMS_DIR[dir]} (${passage(ici.portes[dir]).texte}) : ${decrireSalle(lab.cellules[i])}.`));
  }

  // Anomalie A3 : dans l'aile Futur, le texte annonce une salle de moins que le plan
  const total = aile === 'futur' ? lab.cellules.length - 1 : lab.cellules.length;
  inspectable($('#carte-texte'), aile === 'futur' ? 'A3' : null).textContent = `Tu es colonne ${ici.x + 1}, rangée ${ici.y + 1}. La sortie (★) est en colonne ${lab.cellules[lab.sortie].x + 1}, rangée ${lab.cellules[lab.sortie].y + 1}. Salles visitées : ${etat.visitees.size} sur ${total}.`;
}

// Anomalie B3 : le titre se corrompt lettre par lettre (figé si les animations sont réduites)
function afficherTitre(c) {
  clearInterval(minuteurCorruption);
  const titre = inspectable($('#titre-salle'), c.i === cibles.B3 ? 'B3' : null);
  titre.textContent = `Salle ${c.periode}`;
  if (c.i !== cibles.B3) return;
  const glyphes = '#Ø▓%¤';
  const corrompre = () => {
    const lettres = [...titre.textContent];
    const saines = lettres.map((l, k) => (glyphes.includes(l) || l === ' ' ? -1 : k)).filter((k) => k >= 0);
    if (saines.length <= lettres.length - 5) return clearInterval(minuteurCorruption);
    lettres[saines[Math.floor(Math.random() * saines.length)]] = glyphes[Math.floor(Math.random() * glyphes.length)];
    titre.textContent = lettres.join('');
  };
  if (animationsReduites()) corrompre();
  else minuteurCorruption = setInterval(corrompre, 1200);
}

// Silhouette de pingouin (anomalie B4)
function ombrePingu() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 20 28');
  svg.setAttribute('class', 'ombre-pingu');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'une petite ombre');
  for (const [cx, cy, rx, ry, fill] of [[10, 16, 8, 11, '#0b0b14'], [10, 18, 5, 8, '#3a3a52'], [10, 6, 5, 5, '#0b0b14']]) {
    const e = document.createElementNS(ns, 'ellipse');
    Object.entries({ cx, cy, rx, ry, fill }).forEach(([k, v]) => e.setAttribute(k, v));
    svg.append(e);
  }
  return svg;
}

function dessinerSalle() {
  const c = lab.cellules[etat.position];
  afficherTitre(c);

  const zone = $('#oeuvres');
  zone.replaceChildren();

  // Horloge (anomalie B1) et plaque (anomalie C1)
  const maintenant = new Date();
  const heure = c.i === cibles.B1 ? '20:46' : `${String(maintenant.getHours()).padStart(2, '0')}:${String(maintenant.getMinutes()).padStart(2, '0')}`;
  let plaque = `Plaque : « Années ${c.periode} », ${c.oeuvres.length} œuvre(s) exposée(s).`;
  const absente = c.i === cibles.C1 ? toutesOeuvres.find((o) => !c.oeuvres.includes(o)) : null;
  if (absente) plaque += ` À ne pas manquer ici : « ${absente.titre} ».`;
  const infos = el('div', { class: 'infos-salle' });
  infos.append(
    inspectable(el('p', { class: 'avis' }, `Horloge de la salle : ${heure}`), c.i === cibles.B1 ? 'B1' : null),
    inspectable(el('p', { class: 'avis' }, plaque), absente ? 'C1' : null),
  );
  zone.append(infos);
  if (c.i === lab.casino) {
    const salleCasino = el('article', { class: 'carte salle-casino' });
    salleCasino.append(el('h3', {}, 'Le casino du musée'), el('p', {}, etat.casinoJoue
      ? 'La roulette ne tourne qu’une fois par partie. Le croupier range ses jetons.'
      : 'Un tour de roulette : mise jusqu’à 5 points de forces, doublés ou perdus.'));
    if (!etat.casinoJoue) {
      const b = el('button', { type: 'button' }, 'Jouer à la roulette');
      b.addEventListener('click', ouvrirRoulette);
      salleCasino.append(b);
    }
    zone.append(salleCasino);
  }

  if (!c.oeuvres.length) zone.append(el('p', { class: 'avis' }, 'Cette salle est vide… ou ses souvenirs se sont effacés.'));
  for (const o of c.oeuvres) {
    const article = el('article', { class: 'carte oeuvre' });
    const lue = etat.lues.has(o.id);
    const bouton = el('button', { type: 'button', class: lue ? 'secondaire' : '' }, lue ? 'Revoir (déjà consultée)' : 'Consulter l’œuvre');
    bouton.addEventListener('click', () => lireOeuvre(o));
    // Anomalies A1 (date décalée), A2 (auteur changé), B2 (vignette qui change à chaque retour)
    const annee = o.id === cibles.A1 ? o.annee + 1 : o.annee;
    const auteur = o.id === cibles.A2 ? 'Pingu & associés' : o.auteur;
    const anomalieLigne = (o.id === cibles.A1 && 'A1') || (o.id === cibles.A2 && 'A2') || null;
    const retours = o.id === cibles.B2 ? (visitesSalle.get(c.i) || 1) - 1 : 0;
    const image = inspectable(el('div'), retours > 0 ? 'B2' : null);
    image.append(visuel(o, '', retours));
    const type = el('p', { class: `etiquette rarete-${o.rarete || 'commune'}` }, `${typeDe(o).icone} ${etiquette(o)}`);
    article.append(image, el('h3', {}, o.titre), type, inspectable(el('p', { class: 'avis' }, `${annee} · ${auteur}`), anomalieLigne), bouton);
    zone.append(article);
  }

  const reco = conservateur.recommander(toutesOeuvres, etat.lues);
  $('#recommandation').textContent = reco
    ? `Le Conservateur te recommande « ${reco.oeuvre.titre} » (salle ${reco.oeuvre.salle}), ${reco.raison}`
    : 'Tu as consulté toutes les œuvres de cette aile. Bravo !';
}

function majHUD() {
  // Anomalie D1 : dans l'aile Futur, le chronomètre recule d'une seconde à 0:46
  let s = secondes();
  // (>= et non === : les pénalités de temps peuvent faire sauter la seconde 46)
  if (aile === 'futur' && s >= 46 && !finHoquet) {
    s -= 1;
    finHoquet = Date.now() + 6000;
  }
  inspectable($('#hud-temps'), Date.now() < finHoquet ? 'D1' : null).textContent = formatTemps(s);
  $('#hud-portes').textContent = etat.portes;
  $('#hud-oeuvres').textContent = `${etat.lues.size} / ${toutesOeuvres.length}`;
  $('#hud-graine').textContent = graine;
}

function rafraichir() {
  dessinerCarte();
  dessinerSalle();
  majHUD();
  appliquerEnquete();
  if (!etat.fini && etat.position === lab.sortie) terminer();
}

// ───────── Mode enquête et carnet (défi CESI) ─────────
function appliquerEnquete() {
  $('main').classList.toggle('mode-enquete', enquete);
  document.querySelectorAll('.inspectable').forEach((e) => {
    if (enquete) e.tabIndex = 0;
    else e.removeAttribute('tabindex');
  });
}

function majCompteurEnquete() {
  $('#compteur-anomalies').textContent = `${etatEnquete().trouvees.length} / ${ANOMALIES.length}`;
}

function inspecter(cible) {
  const id = cible.dataset.anomalie;
  if (!id) return dire('Rien d’anormal ici… ou alors c’est très bien caché.');
  const a = ANOMALIES.find((x) => x.id === id);
  if (!marquerTrouvee(id)) return dire(`Déjà notée dans ton carnet : « ${a.titre} ».`);
  let detail = a.explication;
  const oeuvre = toutesOeuvres.find((o) => o.id === cibles.A1);
  if (id === 'A1' && oeuvre) detail += ` « ${oeuvre.titre} » date bien de ${oeuvre.annee}.`;
  jouerSon('jackpot');
  dire(`Anomalie trouvée : « ${a.titre} ». ${detail}`, 'succes');
  gagnerPoints(1, 'Récompense d’enquêteur :');
  majCompteurEnquete();
  majHUD();
  if (etatEnquete().trouvees.length === ANOMALIES.length) {
    dire('Toutes les anomalies sont dans ton carnet : tu as réparé la Matrice des souvenirs. Pingu va devoir trouver autre chose…', 'succes');
  }
}

$('#bouton-enquete').addEventListener('click', (e) => {
  enquete = !enquete;
  e.currentTarget.setAttribute('aria-pressed', String(enquete));
  e.currentTarget.textContent = enquete ? 'Quitter le mode enquête' : 'Mode enquête';
  dire(enquete ? 'Mode enquête : clique (ou Tab puis Entrée) sur ce qui te semble anormal.' : 'Mode enquête désactivé.');
});

$('#bouton-indice').addEventListener('click', () => {
  const { trouvees, indices } = etatEnquete();
  const restantes = ANOMALIES.filter((a) => (a.aile === aile || a.aile === 'partout') && !trouvees.includes(a.id));
  if (!restantes.length) return dire('Plus aucune anomalie à trouver dans cette aile.');
  const a = restantes.find((x) => !indices.includes(x.id)) || restantes[0];
  etat.penalite += 10;
  noterIndice(a.id);
  dire(`Indice (noté dans ton carnet, +10 s au chronomètre) : ${a.indice}`, 'effet');
  majHUD();
});

// En mode enquête, un clic sur un élément inspectable l'examine au lieu de l'activer
$('main').addEventListener('click', (e) => {
  if (!enquete) return;
  const cible = e.target.closest('.inspectable');
  if (!cible) return;
  e.preventDefault();
  e.stopPropagation();
  inspecter(cible);
}, true);

// ───────── Déplacements ─────────
function deplacerSans(i) {
  // Anomalie C2 : message du futur en entrant pour la première fois dans une salle précise
  if (aile === 'futur' && i === cibles.C2 && !etat.visitees.has(i)) {
    dire('Message reçu de 2046 : « Bravo pour ta victoire contre Pingu du Futur ! »', 'effet', 'C2');
  }
  visitesSalle.set(i, (visitesSalle.get(i) || 0) + 1);
  etat.precedente = etat.position;
  etat.position = i;
  etat.visitees.add(i);
}

// Séquence secrète « Rose des vents » : les 4 directions d'affilée, dans n'importe quel ordre.
// Une seule fois par partie (sinon on pourrait tourner en rond autour de 4 salles pour gagner des améliorations).
let directions = [];
let roseTrouvee = false;
function traverser(dir) {
  deplacerSans(voisinPar(lab, etat.position, dir));
  etat.portes++;
  etat.deplacements++;
  directions = [...directions, dir].slice(-4);
  if (!roseTrouvee && new Set(directions).size === 4) {
    roseTrouvee = true;
    jouerSon('jackpot');
    gagnerPoints(1, 'Rose des vents ! Nord, Sud, Est et Ouest d’affilée (une seule fois par partie) :');
    directions = [];
  }
  rafraichir();
}

// Toucher une salle voisine sur le plan : porte ouverte (on passe), porte mystère (effet révélé
// au passage, une seule fois) ou mur fissuré (on le casse, ça coûte du temps).
function aller(dir) {
  if (etat.fini || dialogueOuvert()) return;
  const lien = lab.cellules[etat.position].portes[dir];
  if (!lien) return;
  if (lien.type === 'mur') {
    if (!lien.destructible) return;
    lien.type = 'porte';
    lien.effet = 'libre';
    etat.penalite += TEMPS_MUR;
    jouerSon('succes');
    dire(`Le mur fissuré s’effondre (+${TEMPS_MUR} s au chronomètre) : nouveau passage !`, 'succes');
    return traverser(dir);
  }
  jouerSon('porte');
  if (lien.effet === 'mystere') {
    const s = SECRETS[lien.secret] ?? SECRETS.bonus;
    lien.effet = 'libre';
    dire(`Porte mystère : ${s.texte}`, s.points ? 'succes' : 'effet');
    if (s.points) gagnerPoints(s.points);
    if (s.secondes) etat.penalite += s.secondes;
    if (s.retour) {
      // La porte claque : on la franchit, puis on est renvoyé aussitôt d'où l'on vient
      jouerSon('bizarre');
      traverser(dir);
      if (!etat.fini) traverser(OPPOSE[dir]);
      return;
    }
  }
  traverser(dir);
  // Entrer dans la salle Casino propose la roulette (une seule fois par partie)
  if (etat.position === lab.casino && !etat.casinoJoue && !etat.fini) ouvrirRoulette();
}

// ───────── Salle Casino : la roulette des forces (défi CGI) ─────────
// On mise des niveaux de forces déjà acquis (5 points au plus, répartis comme on veut) :
// un seul tour, tout ce qui est misé est doublé ou perdu. Chances affichées, ajustées par l'IA.
const MISE_MAX = 5;
const champsMise = () => [...document.querySelectorAll('#dialogue-roulette [data-mise]')];
const chancesRoulette = () => Math.min(0.7, Math.max(0.3, 0.5 + conservateur.ajustement));

function lireMises() {
  const mises = {};
  for (const champ of champsMise()) {
    const f = champ.dataset.mise;
    mises[f] = Math.max(0, Math.min(etat.forces[f], Number.parseInt(champ.value, 10) || 0));
  }
  return mises;
}

// On ne peut jamais miser toutes ses forces : au plus 5 points, et il en reste toujours au moins 1.
const miseLimite = () => Math.min(MISE_MAX, Object.values(etat.forces).reduce((s, v) => s + v, 0) - 1);

function majRoulette() {
  const mises = lireMises();
  const total = Object.values(mises).reduce((s, v) => s + v, 0);
  const limite = miseLimite();
  const trop = total > limite;
  $('#roulette-total').textContent = limite < 1
    ? 'Il te faut au moins 2 points de forces pour jouer (tu dois toujours en garder un).'
    : `Mise : ${total} / ${limite} point(s) maximum${trop ? ' : c’est trop, retire des points (tu ne peux pas tout miser).' : ''}`;
  $('#roulette-lancer').disabled = total < 1 || trop;
}

function ouvrirRoulette() {
  if (etat.casinoJoue || dialogueOuvert()) return;
  const disponibles = Object.values(etat.forces).reduce((s, v) => s + v, 0);
  for (const champ of champsMise()) {
    const f = champ.dataset.mise;
    champ.value = 0;
    champ.max = Math.min(MISE_MAX, etat.forces[f]);
    champ.disabled = etat.forces[f] === 0;
    $(`#dialogue-roulette [data-dispo="${f}"]`).textContent = `(tu as ${etat.forces[f]})`;
  }
  $('#roulette-chances').textContent = `Chances de gagner : ${Math.round(chancesRoulette() * 100)} % (50 %, ajusté par le Conservateur selon tes paris précédents).`;
  $('#roulette-resultat').textContent = disponibles ? '' : 'Tu n’as encore aucune force à miser : répartis d’abord tes améliorations, ou reviens plus tard.';
  $('#roulette-lancer').hidden = false;
  $('#roulette-fermer').textContent = 'Ne pas jouer';
  majRoulette();
  $('#dialogue-roulette').showModal();
}

$('#dialogue-roulette').addEventListener('input', majRoulette);
$('#roulette-fermer').addEventListener('click', () => $('#dialogue-roulette').close());
$('#roulette-lancer').addEventListener('click', async () => {
  const mises = lireMises();
  const total = Object.values(mises).reduce((s, v) => s + v, 0);
  if (total < 1 || total > miseLimite() || etat.casinoJoue) return;
  etat.casinoJoue = true;
  $('#roulette-lancer').hidden = true;
  champsMise().forEach((c) => { c.disabled = true; });
  const gagne = Math.random() < chancesRoulette();
  if (!animationsReduites()) await suspense('roulette', $('#roulette-resultat'));
  const avis = conservateur.noterPari(gagne);
  const detail = [];
  let perdusAuPlafond = 0;
  for (const [f, m] of Object.entries(mises)) {
    if (!m) continue;
    if (gagne) {
      const avant = etat.forces[f];
      etat.forces[f] = Math.min(FORCE_MAX, avant + m);
      perdusAuPlafond += avant + m - etat.forces[f];
    } else etat.forces[f] -= m;
    detail.push(`${NOMS_FORCES[f]} ${gagne ? '+' : '−'}${m}`);
  }
  jouerSon(gagne ? 'jackpot' : 'echec');
  const texte = gagne
    ? `Rouge ! Ta mise est doublée : ${detail.join(', ')}.${perdusAuPlafond ? ` (${perdusAuPlafond} point(s) au-delà du maximum de ${FORCE_MAX} sont perdus.)` : ''}`
    : `Noir… Tout ce qui était misé est perdu : ${detail.join(', ')}.`;
  $('#roulette-resultat').textContent = texte;
  $('#roulette-fermer').textContent = 'Continuer';
  dire(`Casino : ${texte}`, gagne ? 'succes' : 'echec');
  if (avis) dire(avis, 'effet');
  majAmeliorations();
  rafraichir();
});

// ───────── Casino : quitte ou double sur les améliorations d'une œuvre (défi CGI) ─────────
function proba(jeu) {
  return probabilite({ base: P.base, ajustementIA: conservateur.ajustement, echecs: etat.echecs, maxEchecs: P.maxEchecs, jeu });
}

function ouvrirCasino(mise) {
  pari = { mise, resultat: null };
  $('#casino-porte').textContent = `Tu mises ${mise} amélioration(s). Gagne et elles se multiplient ; perds et elles disparaissent.`;
  const liste = $('#casino-jeux');
  liste.replaceChildren();
  Object.entries(JEUX).forEach(([cle, j], k) => {
    const label = el('label', { class: 'case' });
    const radio = el('input', { type: 'radio', name: 'jeu', value: cle });
    radio.checked = k === 0;
    label.append(radio, ` ${j.nom} : ${Math.round(proba(cle) * 100)} % de chances, ${j.texteGain}.`);
    liste.append(label);
  });
  const aj = Math.round(conservateur.ajustement * 100);
  $('#casino-ia').textContent = `Aide du Conservateur (IA) : ${aj >= 0 ? '+' : ''}${aj} points. `
    + (etat.echecs ? `Pitié : +${etat.echecs * 10} points après ${etat.echecs} échec(s) d’affilée. ` : '')
    + `Victoire garantie après ${P.maxEchecs} échecs d’affilée.`;
  $('#casino-resultat').textContent = '';
  $('#casino-jouer').hidden = false;
  $('#casino-renoncer').hidden = false;
  $('#casino-continuer').hidden = true;
  $('#dialogue-casino').showModal();
}

function suspense(jeu, zone = $('#casino-resultat')) {
  const images = {
    piece: ['Pile…', 'Face…'],
    cartes: ['🂠 contre 🂠', 'Le Conservateur bluffe…'],
    roulette: donnees.salles[aile],
  }[jeu];
  return new Promise((fini) => {
    let k = 0;
    const t = setInterval(() => {
      zone.textContent = images[k++ % images.length];
      if (k > 8) {
        clearInterval(t);
        fini();
      }
    }, 110);
  });
}

function recit(jeu, r, mise) {
  let texte;
  if (jeu === 'piece') texte = r.gagne ? 'Face !' : 'Pile…';
  else if (jeu === 'cartes') {
    const haute = 3 + Math.floor(Math.random() * 11);
    const basse = 2 + Math.floor(Math.random() * (haute - 2));
    texte = r.gagne ? `Ta carte : ${haute}, celle du Conservateur : ${basse}.` : `Ta carte : ${basse}, celle du Conservateur : ${haute}.`;
  } else {
    texte = `La bille s’arrête sur « ${rnd.choix(donnees.salles[aile])} ».`;
  }
  return r.gagne
    ? `${texte} Gagné : ${mise + r.gainNet} amélioration(s) au lieu de ${mise} !`
    : `${texte} Perdu : les ${mise} amélioration(s) s’envolent.`;
}

$('#casino-jouer').addEventListener('click', async () => {
  const jeu = $('#casino-jeux input:checked')?.value || 'piece';
  const p = proba(jeu);
  $('#casino-jouer').hidden = true;
  $('#casino-renoncer').hidden = true;
  const r = jouer(Math.random, p, jeu, pari.mise);
  if (!animationsReduites()) await suspense(jeu);
  const avis = conservateur.noterPari(r.gagne);
  if (r.gagne) {
    etat.echecs = 0;
    jouerSon('succes');
  } else {
    etat.echecs++;
    jouerSon('echec');
  }
  pari.resultat = r;
  $('#casino-resultat').textContent = recit(jeu, r, pari.mise);
  if (avis) dire(avis, 'effet');
  $('#casino-continuer').hidden = false;
  $('#casino-continuer').focus();
});

$('#casino-continuer').addEventListener('click', () => $('#dialogue-casino').close());
$('#casino-renoncer').addEventListener('click', () => $('#dialogue-casino').close());

// Fermeture (Continuer, « je garde » ou Échap) : on applique le résultat ; sans pari joué, on garde la mise
$('#dialogue-casino').addEventListener('close', () => {
  if (!pari) return;
  const { mise, resultat: r } = pari;
  pari = null;
  if (!r) gagnerPoints(mise, 'Tu gardes tes améliorations.');
  else if (r.gagne) gagnerPoints(mise + r.gainNet, 'Quitte ou double gagné.');
  else dire('Quitte ou double perdu : pas d’amélioration cette fois.', 'echec');
});

// ───────── Œuvres ─────────
function lireOeuvre(o) {
  const d = $('#dialogue-oeuvre');
  const corps = $('#oeuvre-corps');
  const ouverture = Date.now();
  const bonus = rareteDe(o).bonus;
  corps.replaceChildren(
    visuel(o, 'grand'),
    el('h2', { id: 'oeuvre-titre' }, o.titre),
    el('p', { class: 'avis' }, `${o.annee} · ${o.auteur}${o.fictif ? ' · œuvre imaginée (fiction)' : ''}`),
    el('p', { class: `etiquette rarete-${o.rarete || 'commune'}` }, `${typeDe(o).icone} ${etiquette(o)}${bonus ? ` · +${bonus} amélioration(s) de rareté` : ''}`),
    el('p', {}, o.description),
    el('p', {}, `Le saviez-vous ? ${o.anecdote}`),
  );
  if (o.provisoire) corps.append(el('p', { class: 'avis' }, 'Fiche provisoire : le contenu définitif arrive bientôt.'));
  if (!o.verifie) corps.append(el('p', { class: 'avis' }, '[À VÉRIFIER] Cette fiche n’a pas encore été vérifiée par l’équipe.'));
  const zone = el('div', { class: 'actions' });
  const message = el('p', { class: 'succes', role: 'status' });
  corps.append(zone, message);

  // Une œuvre lue rapporte des améliorations : on peut les garder, ou les jouer au casino
  const valider = (base, texte) => {
    if (etat.lues.has(o.id)) return;
    etat.lues.add(o.id);
    conservateur.noterLecture(o, (Date.now() - ouverture) / 1000);
    jouerSon('jeton');
    const n = base + bonus;
    message.textContent = `${texte} Tu gagnes ${n} amélioration(s).`;
    const garder = el('button', { type: 'button' }, `Garder (+${n})`);
    const jouerCasino = el('button', { type: 'button', class: 'secondaire' }, 'Quitte ou double au casino');
    let casino = false;
    garder.addEventListener('click', () => d.close());
    jouerCasino.addEventListener('click', () => { casino = true; d.close(); });
    zone.replaceChildren(garder, jouerCasino);
    // Un seul gain, appliqué à la fermeture : « Garder », Échap ou Fermer = garder ; sinon casino
    d.addEventListener('close', () => {
      zone.replaceChildren();
      if (casino) ouvrirCasino(n);
      else gagnerPoints(n, `« ${o.titre} » consultée.`);
    }, { once: true });
    garder.focus();
    rafraichir();
  };

  if (etat.lues.has(o.id)) {
    message.textContent = 'Déjà consultée pendant cette partie.';
  } else if (o.interaction?.type === 'quiz') {
    const q = o.interaction;
    zone.append(el('p', {}, q.question));
    const ordre = q.choix.map((texte, i) => ({ texte, i })).sort(() => Math.random() - 0.5);
    for (const { texte, i } of ordre) {
      const b = el('button', { type: 'button', class: 'secondaire' }, texte);
      b.addEventListener('click', () => valider(
        i === q.bonne ? 2 : 1,
        i === q.bonne ? 'Bonne réponse !' : `Raté : la bonne réponse était « ${q.choix[q.bonne]} ».`,
      ));
      zone.append(b);
    }
  } else {
    let reste = o.interaction?.secondes ?? 8;
    const b = el('button', { type: 'button' }, `Lis encore ${reste} s…`);
    b.disabled = true;
    const minuteurLecture = setInterval(() => {
      reste--;
      if (reste > 0) {
        b.textContent = `Lis encore ${reste} s…`;
        return;
      }
      clearInterval(minuteurLecture);
      b.disabled = false;
      b.textContent = 'J’ai lu cette œuvre';
    }, 1000);
    d.addEventListener('close', () => clearInterval(minuteurLecture), { once: true });
    b.addEventListener('click', () => valider(1, 'Merci de ta visite !'));
    zone.append(b);
  }
  d.showModal();
}

$('#dialogue-oeuvre [data-fermer]').addEventListener('click', () => $('#dialogue-oeuvre').close());

// ───────── Fin de partie ─────────
let minuteur = null;

async function terminer() {
  etat.fini = true;
  clearInterval(minuteur);
  const temps = secondes(); // le temps du combat n'est pas compté
  dire(`Pingu bloque la sortie de l’aile ${aile === 'passe' ? 'Passé' : 'Futur'} !`, 'alerte');

  // Améliorations pas encore réparties : on les répartit à tour de rôle avant le combat
  const ordre = ['degats', 'vies', 'vitesse'];
  for (let k = 0; etat.points > 0 && ordre.some((f) => etat.forces[f] < FORCE_MAX); k++) {
    const f = ordre[k % 3];
    if (etat.forces[f] < FORCE_MAX) { etat.forces[f]++; etat.points--; }
  }
  majAmeliorations();

  // Combat final dans la page (défi KPS) ; toujours passable, jamais bloquant
  const combat = await lancerCombat({ aile, forces: etat.forces });
  const bonus = combat.victoire ? (aile === 'futur' ? 500 : 300) + combat.vies * 50 : 0;
  // Les salles découvertes (et non les portes franchies) rapportent des points : impossible de gonfler
  // son score en faisant des allers-retours entre deux salles.
  const score = Math.max(0, Math.round(1000 + etat.lues.size * 40 + etat.visitees.size * 10 - temps * 2 + bonus));

  // Progression locale (jamais envoyée) : parties, œuvres déjà vues, Pingu battus
  const progression = lire(CLES.progression, {});
  const battus = { ...(progression.pingu || {}), ...(combat.victoire ? { [aile]: true } : {}) };
  ecrire(CLES.progression, {
    ...progression,
    parties: (progression.parties || 0) + 1,
    vues: [...new Set([...(progression.vues || []), ...etat.lues])],
    pingu: battus,
  });

  jouerSon('jackpot');
  $('#fin').hidden = false;
  $('#fin-score').textContent = score;
  $('#fin-pingu').textContent = combat.victoire
    ? `Pingu vaincu : +${bonus} points.${battus.passe && battus.futur ? ' Tu as battu les deux Pingu : les souvenirs de 2006 à 2046 sont sauvés. Fin spéciale débloquée, merci d’avoir sauvé le musée !' : ''}`
    : combat.passe ? 'Combat contre Pingu passé : pas de bonus cette fois.' : 'Pingu a gagné ce combat : pas de bonus cette fois.';
  $('#fin').classList.toggle('fin-speciale', Boolean(battus.passe && battus.futur && combat.victoire));
  $('#fin-stats').textContent = `Temps : ${formatTemps(temps)} · Salles découvertes : ${etat.visitees.size}/${lab.cellules.length} · Portes franchies : ${etat.portes} · Œuvres : ${etat.lues.size}/${toutesOeuvres.length} · Forces : ⚔ ${etat.forces.degats} ♥ ${etat.forces.vies} ≫ ${etat.forces.vitesse} · Clics : ${etat.clics}`;
  monterFormulaireScore($('#fin-formulaire'), score, aile);
  const autre = aile === 'passe' ? 'futur' : 'passe';
  $('#autre-aile').href = `?aile=${autre}`;
  $('#autre-aile').textContent = battus[autre] ? 'Retour au hall' : `Visiter l’aile ${autre === 'futur' ? 'Futur' : 'Passé'}`;
  if (battus[autre]) $('#autre-aile').href = '/';
  $('#rejouer').href = `?aile=${aile}`;
  $('#meme-graine').href = `?aile=${aile}&graine=${graine}`;
  dire('Tu as trouvé la sortie de l’aile. Les souvenirs tiennent encore… pour l’instant.', 'succes');
  $('#titre-fin').focus();
}

// ───────── Commandes ─────────
document.addEventListener('keydown', (e) => {
  if (enquete && (e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('inspectable')) {
    e.preventDefault();
    return inspecter(e.target);
  }
  // Pas de raccourcis de déplacement : on se déplace en touchant le plan
  // (les cases sont des boutons, donc aussi utilisables avec Tab + Entrée).
});
$('main').addEventListener('click', () => { etat.clics++; });
$('#bouton-son').addEventListener('click', (e) => {
  const muet = basculerMuet();
  e.currentTarget.setAttribute('aria-pressed', String(muet));
  e.currentTarget.textContent = muet ? 'Remettre le son' : 'Couper le son';
});

// Mode plein écran : tout l'essentiel tient dans l'écran (plan, salle, forces, journal).
// Si le navigateur refuse le vrai plein écran (certains mobiles), la mise en page compacte s'applique quand même.
const boutonPleinEcran = $('#bouton-plein-ecran');
function appliquerPleinEcran(actif) {
  document.body.classList.toggle('plein-ecran', actif);
  boutonPleinEcran.setAttribute('aria-pressed', String(actif));
  boutonPleinEcran.textContent = actif ? 'Quitter le plein écran' : 'Plein écran';
}
boutonPleinEcran.addEventListener('click', async () => {
  const actif = !document.body.classList.contains('plein-ecran');
  if (actif) {
    try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch { /* mise en page compacte seule */ }
  } else if (document.fullscreenElement) {
    await document.exitFullscreen().catch(() => {});
  }
  appliquerPleinEcran(actif);
  window.scrollTo(0, 0);
});
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && document.body.classList.contains('plein-ecran')) appliquerPleinEcran(false);
});

minuteur = setInterval(majHUD, 1000);
dire(conservateur.phrase('debut'));
// Anomalie C3 : Pingu connaît ton nombre de visites (compté uniquement sur ton appareil)
if (aile === 'futur') {
  const visite = (lire(CLES.progression, {}).parties || 0) + 1;
  dire(`Pingu te souhaite la bienvenue pour ta ${visite === 1 ? '1re' : `${visite}e`} visite du musée.`, 'info', 'C3');
}
majCompteurEnquete();
majAmeliorations();
rafraichir();
