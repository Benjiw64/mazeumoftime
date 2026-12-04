// Combat final contre Pingu (défi KPS « Le pingouin prend la page ! »).
// Pas de canvas : la page elle-même devient l'arène. On lit à chaque image la géométrie
// réelle des éléments HTML (getBoundingClientRect) et on leur donne un rôle de jeu.
import { animationsReduites } from './accessibilite.js';
import { jouerSon } from './sons.js';

// Rôles des éléments de la page
// - plateforme : titres et logo, solides et indestructibles
// - bouclier   : paragraphes, lignes de liste, cases du plan, valeurs du tableau de bord ;
//                solides, ils arrêtent les boules de neige mais cèdent après 2 impacts
// - tremplin   : boutons et liens-boutons, ils font rebondir très haut
const ROLES = [
  ['main h1, main h2, main h3, .entete .logo', 'plateforme'],
  ['main p, main li, main dd, main .case', 'bouclier'],
  ['main button, main a.bouton, .entete nav a', 'tremplin'],
];
const NIVEAUX = {
  // duree : le combat s'arrête au bout de ce temps (secondes) ; une seule revanche est possible
  passe: { nom: 'Pingu du Passé', pv: 30, cadence: 1.5, vitesseBoule: 240, rafale: 1, vitesse: 0.55, duree: 90 },
  futur: { nom: 'Pingu du Futur', pv: 50, cadence: 0.95, vitesseBoule: 320, rafale: 3, vitesse: 0.9, duree: 120 },
};
// Commandes simplifiées : se déplacer, sauter (deux fois de suite possible), descendre.
// Le tir est automatique (vers Pingu), il n'y a donc pas de touche de tir.
const TOUCHES = {
  ArrowLeft: 'g', q: 'g', a: 'g', ArrowRight: 'd', d: 'd',
  ArrowUp: 'saut', z: 'saut', w: 'saut', ' ': 'saut', ArrowDown: 'bas', s: 'bas',
};
const AIDE = '← → bouger · ↑ / Espace sauter (×2 en l’air) · ↓ descendre · tir auto · Échap pause\n'
  + 'trait jaune = sol solide · trait bleu = bouclier fragile · bouton = tremplin';
const SAUT = 820;        // hauteur d'un saut ≈ 200 px, de quoi passer d'une rangée du plan à la suivante
const DOUBLE_SAUT = 700; // second saut en l'air

function el(balise, attributs = {}, texte = '') {
  const n = document.createElement(balise);
  for (const [k, v] of Object.entries(attributs)) n.setAttribute(k, v);
  if (texte) n.textContent = texte;
  return n;
}

// Pingu dessiné en SVG par l'équipe : rétro (nœud papillon) ou futuriste (visière)
export function dessinerPingu(futur = false) {
  const ns = 'http://www.w3.org/2000/svg';
  const f = (nom, a) => { const n = document.createElementNS(ns, nom); for (const [k, v] of Object.entries(a)) n.setAttribute(k, v); return n; };
  const svg = f('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' });
  svg.append(
    f('ellipse', { cx: 22, cy: 60, rx: 7, ry: 3, fill: '#ff9d2e' }),
    f('ellipse', { cx: 42, cy: 60, rx: 7, ry: 3, fill: '#ff9d2e' }),
    f('ellipse', { cx: 32, cy: 36, rx: 20, ry: 24, fill: '#1b1f3b' }),
    f('ellipse', { cx: 32, cy: 41, rx: 13, ry: 17, fill: '#f5f7ff' }),
    f('circle', { cx: 25, cy: 25, r: 4.5, fill: '#fff' }),
    f('circle', { cx: 39, cy: 25, r: 4.5, fill: '#fff' }),
    f('circle', { cx: 26, cy: 26, r: 2, fill: '#000' }),
    f('circle', { cx: 38, cy: 26, r: 2, fill: '#000' }),
    f('polygon', { points: '27,31 37,31 32,37', fill: '#ff9d2e' }),
  );
  if (futur) svg.append(f('rect', { x: 18, y: 21, width: 28, height: 8, rx: 4, fill: '#7fdcff', opacity: 0.75 }));
  else svg.append(f('polygon', { points: '25,43 32,46 25,49', fill: '#d33' }), f('polygon', { points: '39,43 32,46 39,49', fill: '#d33' }));
  return svg;
}

/**
 * Lance le combat. Résout { victoire, passe, vies } quand le visiteur termine ou passe le combat.
 * forces = améliorations gagnées dans le labyrinthe (0 à 4 chacune) : sans elles, le visiteur est
 * lent, fragile et fait peu de dégâts ; avec, il devient un vrai adversaire pour Pingu.
 */
export function lancerCombat({ aile = 'passe', forces = {}, annoncer = () => {} } = {}) {
  return new Promise((resoudre) => {
    const N = NIVEAUX[aile] ?? NIVEAUX.passe;
    const futur = aile === 'futur';
    const reduit = animationsReduites();
    const tempo = reduit ? 0.75 : 1;
    // Forces de 0 à 10. Sans amélioration : 2 vies, 1 dégât, lent (150 px/s), un tir toutes les 0,65 s.
    // À 10 : 7 vies, 5 dégâts, 250 px/s, un tir toutes les 0,41 s.
    const FORCE_MAX = 10;
    const niveau = (f) => Math.max(0, Math.min(FORCE_MAX, Number(forces[f]) || 0));
    const viesMax = 2 + Math.floor(niveau('vies') / 2);
    const degats = Math.round((1 + 0.4 * niveau('degats')) * 10) / 10;
    const vitesseMarche = 150 + 10 * niveau('vitesse');
    const cadenceTir = 0.65 - 0.024 * niveau('vitesse');
    const affichage = (x) => String(x).replace('.', ',');
    const html = document.documentElement;
    const ancienOverflow = html.style.overflow;

    // ───── Construction de l'arène (calque transparent posé sur la page) ─────
    const arene = el('div', { class: `arene arene-${aile}` });
    const joueur = el('div', { class: 'pingu-joueur', 'aria-hidden': 'true' });
    const pingu = el('div', { class: 'pingu-boss', 'aria-hidden': 'true' });
    pingu.append(dessinerPingu(futur));
    // Un <progress> détourné en barre de vie du boss
    // En haut : la vie de Pingu (avec son nom). En bas, près du joueur : ses propres stats.
    const bandeauPingu = el('div', { class: 'pingu-bandeau' });
    const barre = el('progress', { class: 'pingu-pv', max: N.pv, value: N.pv, 'aria-label': `Points de vie de ${N.nom}` });
    bandeauPingu.append(el('span', { class: 'pingu-nom' }, N.nom), barre);
    const vies = el('p', { class: 'pingu-vies', 'aria-label': 'Tes statistiques' });
    const statut = el('p', { class: 'pingu-statut', role: 'status', 'aria-live': 'polite' });
    const panneau = el('div', { class: 'pingu-panneau', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pingu-titre' });
    const commandes = el('div', { class: 'pingu-commandes', role: 'group', 'aria-label': 'Commandes tactiles du combat' });
    for (const [action, texte, nom] of [['g', '←', 'Gauche'], ['d', '→', 'Droite'], ['saut', '↑', 'Sauter'], ['bas', '↓', 'Descendre']]) {
      const b = el('button', { type: 'button', 'aria-label': nom, 'data-action': action }, texte);
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        touches.add(action);
        if (action === 'saut') sautDemande = true;
      });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => touches.delete(action));
      commandes.append(b);
    }
    const bPause = el('button', { type: 'button' }, 'Pause');
    bPause.addEventListener('click', () => pause());
    commandes.append(bPause);
    // Rappel des commandes, affiché en permanence pendant le combat
    const aide = el('p', { class: 'pingu-aide' }, AIDE);
    arene.append(bandeauPingu, aide, vies, statut, joueur, pingu, commandes, panneau);

    // ───── État ─────
    const touches = new Set();
    const pvElements = new WeakMap();
    const brises = new Set();
    let J, P, boules, tirs, mode = 'intro', dernier = 0, raf = 0, dernierPalier = 4, restant = N.duree, revanches = 1;
    let sautDemande = false; // un appui = un saut (permet le double saut)

    function reinitialiser() {
      for (const e of brises) e.classList.remove('pingu-brise', 'pingu-fissure');
      brises.clear();
      for (const p of document.querySelectorAll('.projectile')) p.remove();
      J = { x: 30, y: innerHeight - 90, vx: 0, vy: 0, l: 22, h: 30, sol: false, vies: viesMax, invuln: 0, recharge: 0.5, sautsEnLair: 1 };
      P = { x: innerWidth / 2, y: 80, l: 64, h: 64, pv: N.pv, t: 0, tir: 2.5, glitch: 0 };
      boules = []; tirs = [];
      barre.value = N.pv;
      dernierPalier = 4;
      restant = N.duree;
    }

    function dire(texte) { statut.textContent = texte; annoncer(texte); }

    function decor() {
      const liste = [];
      for (const [sel, role] of ROLES) {
        for (const e of document.querySelectorAll(sel)) {
          if (brises.has(e) && e.classList.contains('pingu-brise')) continue;
          if (arene.contains(e)) continue;
          const r = e.getBoundingClientRect();
          if (r.width < 30 || r.height < 10 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
          liste.push({ e, r, role });
        }
      }
      return liste;
    }

    function abimer(d) {
      if (d.role !== 'bouclier') return;
      const pv = (pvElements.get(d.e) ?? 2) - 1;
      pvElements.set(d.e, pv);
      brises.add(d.e);
      d.e.classList.add(pv <= 0 ? 'pingu-brise' : 'pingu-fissure');
    }

    function projectile(classe, x, y, vx, vy) {
      const n = el('span', { class: `projectile ${classe}`, 'aria-hidden': 'true' });
      arene.append(n);
      return { n, x, y, y0: y, vx, vy, r: 6 };
    }

    // ───── Boucle de jeu ─────
    function image(t) {
      raf = requestAnimationFrame(image);
      const dt = Math.min(0.05, (t - (dernier || t)) / 1000);
      dernier = t;
      if (mode !== 'jeu') return;
      // Combat limité dans le temps : l'expérience complète doit rester sous 30 minutes
      restant -= dt;
      if (restant <= 0) return finir(false, true);
      const W = innerWidth, H = innerHeight;
      const elements = decor();

      // Joueur
      const dx = (touches.has('d') ? 1 : 0) - (touches.has('g') ? 1 : 0);
      J.vx = dx * vitesseMarche * tempo;
      if (sautDemande) {
        if (J.sol) { J.vy = -SAUT; J.sol = false; J.sautsEnLair = 1; }
        else if (J.sautsEnLair > 0) { J.vy = -DOUBLE_SAUT; J.sautsEnLair--; }
        sautDemande = false;
      }
      J.vy += 1700 * dt;
      const ancienBas = J.y + J.h;
      J.x = Math.max(0, Math.min(W - J.l, J.x + J.vx * dt));
      J.y += J.vy * dt;
      J.sol = false;
      if (J.vy >= 0 && !touches.has('bas')) {
        for (const d of elements) {
          if (J.x + J.l > d.r.left && J.x < d.r.right && ancienBas <= d.r.top + 2 && J.y + J.h >= d.r.top) {
            J.y = d.r.top - J.h;
            if (d.role === 'tremplin') {
              J.vy = -920;
              d.e.classList.add('pingu-rebond');
              setTimeout(() => d.e.classList.remove('pingu-rebond'), 180);
              jouerSon('porte');
            } else { J.vy = 0; J.sol = true; J.sautsEnLair = 1; }
            break;
          }
        }
      }
      if (J.y + J.h >= H - 2) { J.y = H - 2 - J.h; J.vy = 0; J.sol = true; J.sautsEnLair = 1; }
      if (J.y < 0) { J.y = 0; J.vy = 0; }
      J.invuln -= dt;
      J.recharge -= dt;
      if (J.recharge <= 0) { // tir automatique vers Pingu
        J.recharge = cadenceTir;
        const cx = J.x + J.l / 2, cy = J.y;
        const vx = P.x + P.l / 2 - cx, vy = P.y + P.h / 2 - cy, n = Math.hypot(vx, vy) || 1;
        tirs.push(projectile('jeton-vol', cx, cy, (vx / n) * 560, (vy / n) * 560));
      }

      // Pingu
      P.t += dt * tempo;
      const amp = Math.max(0, (W - P.l - 40) / 2);
      P.x = 20 + amp + Math.sin(P.t * N.vitesse) * amp;
      P.y = 70 + Math.sin(P.t * 1.3) * 28;
      if (futur && Math.random() < dt * 0.3) { P.t += 1 + Math.random() * 3; P.glitch = 0.3; }
      P.glitch -= dt;
      P.tir -= dt * tempo;
      if (P.tir <= 0) {
        P.tir = N.cadence * (0.8 + Math.random() * 0.4);
        const cx = P.x + P.l / 2, cy = P.y + P.h;
        const base = Math.atan2(J.y + J.h / 2 - cy, J.x + J.l / 2 - cx);
        for (let i = 0; i < N.rafale; i++) {
          const a = base + (i - (N.rafale - 1) / 2) * 0.28;
          boules.push(projectile('boule', cx, cy, Math.cos(a) * N.vitesseBoule * tempo, Math.sin(a) * N.vitesseBoule * tempo));
        }
      }

      // Boules de neige : arrêtées par les éléments de la page, qu'elles abîment
      boules = boules.filter((b) => {
        b.x += b.vx * dt; b.y += b.vy * dt;
        // Seuls les éléments situés sous le point de lancement arrêtent la boule
        const touche = elements.find((d) => d.r.top > b.y0 && b.x > d.r.left && b.x < d.r.right && b.y > d.r.top && b.y < d.r.bottom);
        if (touche) { abimer(touche); b.n.remove(); return false; }
        if (b.x > J.x && b.x < J.x + J.l && b.y > J.y && b.y < J.y + J.h) {
          b.n.remove();
          if (J.invuln <= 0) {
            J.vies--; J.invuln = 1.5; jouerSon('echec');
            dire(J.vies > 0 ? `Touché ! Il te reste ${J.vies} vie${J.vies > 1 ? 's' : ''}.` : 'Touché…');
            if (J.vies <= 0) finir(false);
          }
          return false;
        }
        if (b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) { b.n.remove(); return false; }
        return true;
      });

      // Jetons lancés par le joueur : ils traversent la page et touchent Pingu
      tirs = tirs.filter((s) => {
        // Les jetons de curiosité sont légèrement attirés par Pingu
        const ax = P.x + P.l / 2 - s.x, ay = P.y + P.h / 2 - s.y, an = Math.hypot(ax, ay) || 1;
        s.vx += (ax / an) * 1400 * dt; s.vy += (ay / an) * 1400 * dt;
        const v = Math.hypot(s.vx, s.vy) || 1;
        s.vx = (s.vx / v) * 560; s.vy = (s.vy / v) * 560;
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.x > P.x && s.x < P.x + P.l && s.y > P.y && s.y < P.y + P.h) {
          s.n.remove();
          P.pv = Math.max(0, P.pv - degats);
          barre.value = P.pv;
          jouerSon('jeton');
          const palier = Math.ceil((P.pv / N.pv) * 4);
          if (palier < dernierPalier) { dernierPalier = palier; if (P.pv > 0) dire(`${N.nom} : ${Math.ceil(P.pv)} points de vie sur ${N.pv}.`); }
          if (P.pv <= 0) finir(true);
          return false;
        }
        s.t = (s.t || 0) + dt;
        if (s.t > 2.5 || s.x < -20 || s.x > W + 20 || s.y < -20 || s.y > H + 20) { s.n.remove(); return false; }
        return true;
      });

      // Rendu
      joueur.style.transform = `translate(${J.x}px, ${J.y}px)`;
      joueur.classList.toggle('invulnerable', J.invuln > 0);
      pingu.style.transform = `translate(${P.x}px, ${P.y}px)`;
      pingu.classList.toggle('glitch', P.glitch > 0 && !reduit);
      for (const p of [...boules, ...tirs]) p.n.style.transform = `translate(${p.x - p.r}px, ${p.y - p.r}px)`;
      vies.textContent = `Toi : ${'♥'.repeat(J.vies)}${'♡'.repeat(Math.max(0, viesMax - J.vies))} · ⚔ ${affichage(degats)} par tir · ≫ ${niveau('vitesse')}/${FORCE_MAX} · ⏱ ${Math.ceil(restant)} s`;
    }

    // ───── Panneaux (intro, pause, fin) ─────
    function panneauAvec(titre, paragraphes, boutons) {
      panneau.replaceChildren(el('h2', { id: 'pingu-titre' }, titre), ...paragraphes.map((p) => el('p', {}, p)));
      const actions = el('div', { class: 'actions' });
      for (const [texte, action, secondaire] of boutons) {
        const b = el('button', { type: 'button', class: secondaire ? 'secondaire' : '' }, texte);
        b.addEventListener('click', action);
        actions.append(b);
      }
      panneau.append(actions);
      panneau.hidden = false;
      actions.querySelector('button').focus();
    }

    function jouer() {
      panneau.hidden = true;
      mode = 'jeu';
      dernier = 0;
      document.activeElement?.blur?.();
    }

    function pause() {
      if (mode !== 'jeu') return;
      mode = 'pause';
      touches.clear();
      panneauAvec('Pause', ['Le combat est en pause.'], [['Reprendre', jouer], ['Passer le combat', () => fermer({ victoire: false, passe: true }), true]]);
    }

    function intro() {
      mode = 'intro';
      const texte = [
        `${N.nom}, gardien des souvenirs, bloque la sortie. Il veut vérifier que tu mérites ce que tu as vu.`,
        'La page devient l’arène : les titres sont des plateformes, les paragraphes, les cases du plan et le tableau de bord te protègent de ses boules de neige (ils cèdent après deux impacts) et les boutons sont des tremplins.',
        niveau('vies') + niveau('degats') + niveau('vitesse') === 0
          ? `Tu n’as pris aucune amélioration en route : ${viesMax} vies, ${degats} dégât par tir, et tu es lent. Bon courage…`
          : `Tes améliorations : ${viesMax} vies, ${affichage(degats)} dégât${degats > 1 ? 's' : ''} par tir, vitesse ${niveau('vitesse')}/${FORCE_MAX}.`,
        `Le combat dure au plus ${N.duree} secondes, avec une seule revanche possible.`,
        'Commandes : ← → pour te déplacer, ↑ ou Espace pour sauter (appuie une deuxième fois en l’air pour monter encore), ↓ pour descendre d’un étage. Tu tires tout seul vers Pingu : concentre-toi sur les esquives. Boutons tactiles en bas de l’écran.',
      ];
      if (futur) texte.splice(3, 0, 'Pingu du Futur est plus résistant, lance ses boules de neige par trois et se déplace par sauts.');
      panneauAvec(`${N.nom} t’attend !`, texte, [['Combattre', jouer], ['Passer le combat (sans bonus)', () => fermer({ victoire: false, passe: true }), true]]);
    }

    function finir(victoire, tempsEcoule = false) {
      mode = 'fin';
      touches.clear();
      jouerSon(victoire ? 'jackpot' : 'echec');
      if (victoire) {
        pingu.classList.add('vaincu');
        panneauAvec('Pingu est vaincu !', [`« Tu mérites ces souvenirs », dit ${N.nom} en s’inclinant. Il te reste ${J.vies} vie${J.vies > 1 ? 's' : ''}.`],
          [['Continuer', () => fermer({ victoire: true, passe: false, vies: J.vies })]]);
      } else {
        const raison = tempsEcoule ? 'Le temps est écoulé : Pingu repart avec les souvenirs.' : 'Tu n’as plus de vie.';
        const continuer = ['Continuer sans bonus', () => fermer({ victoire: false, passe: false, vies: 0 }), revanches > 0];
        const boutons = revanches > 0
          ? [['Revanche (dernier essai)', () => { revanches--; reinitialiser(); jouer(); }], continuer]
          : [continuer];
        panneauAvec('Pingu garde les souvenirs… pour cette fois',
          [raison, revanches > 0 ? 'Tu as droit à une revanche.' : 'Plus de revanche : la visite continue, sans bonus.'], boutons);
      }
    }

    function fermer(resultat) {
      cancelAnimationFrame(raf);
      removeEventListener('keydown', clavierBas, true);
      removeEventListener('keyup', clavierHaut, true);
      document.removeEventListener('visibilitychange', cache);
      for (const e of brises) e.classList.remove('pingu-brise', 'pingu-fissure');
      html.classList.remove('combat-pingu');
      html.style.overflow = ancienOverflow;
      arene.remove();
      resoudre(resultat);
    }

    // ───── Clavier ─────
    function clavierBas(e) {
      if (mode === 'jeu' && e.key === 'Escape') { e.preventDefault(); return pause(); }
      if (mode === 'pause' && e.key === 'Escape') { e.preventDefault(); return jouer(); }
      const action = TOUCHES[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (mode !== 'jeu' || !action) return;
      e.preventDefault();
      e.stopPropagation();
      if (action === 'saut' && !e.repeat) sautDemande = true;
      touches.add(action);
    }
    function clavierHaut(e) {
      const action = TOUCHES[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (action) touches.delete(action);
    }
    function cache() { if (document.hidden) pause(); }

    addEventListener('keydown', clavierBas, true);
    addEventListener('keyup', clavierHaut, true);
    document.addEventListener('visibilitychange', cache);
    window.scrollTo(0, 0);
    html.style.overflow = 'hidden';
    html.classList.add('combat-pingu');
    document.body.append(arene);
    reinitialiser();
    intro();
    raf = requestAnimationFrame(image);
  });
}
