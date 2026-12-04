// Classement temporaire (30 jours) : affichage et formulaire de publication.
// Le pseudo n'est JAMAIS gardé dans le navigateur (ni cookie, ni localStorage, ni sessionStorage) :
// une fois publié, le score ne peut plus être relié au joueur.
import { validerPseudo, PSEUDO_MIN, PSEUDO_MAX } from './validation-pseudo.js';

export const AVIS_PUBLIC = "Ton pseudo et ton score seront visibles publiquement pendant 30 jours. N'utilise pas ton vrai nom.";

export async function chargerClassement(aile = 'passe') {
  const reponse = await fetch(`/api/scores?aile=${aile === 'futur' ? 'futur' : 'passe'}`, { cache: 'no-store' });
  if (!reponse.ok) throw new Error('Classement indisponible');
  return (await reponse.json()).scores;
}

// Affichage uniquement via textContent : aucun risque d'injection HTML.
export function remplirTableau(tbody, scores) {
  tbody.replaceChildren();
  if (!scores.length) {
    const cellule = tbody.insertRow().insertCell();
    cellule.colSpan = 4;
    cellule.textContent = 'Aucun score pour le moment. À toi de jouer !';
    return;
  }
  scores.forEach((s, i) => {
    const ligne = tbody.insertRow();
    const valeurs = [i + 1, s.pseudo, s.score, new Date(s.date).toLocaleDateString('fr-FR')];
    valeurs.forEach((v) => { ligne.insertCell().textContent = String(v); });
  });
}

function el(balise, attributs = {}, texte = '') {
  const e = document.createElement(balise);
  Object.entries(attributs).forEach(([k, v]) => e.setAttribute(k, v));
  if (texte) e.textContent = texte;
  return e;
}

// À appeler en fin de partie : monterFormulaireScore(conteneur, score, 'passe' | 'futur', () => ...)
export function monterFormulaireScore(conteneur, score, aile, apresEnvoi = () => {}) {
  const form = el('form', { class: 'carte', novalidate: '' });
  const titre = el('p');
  titre.append('Ton score : ', el('strong', {}, String(score)), ` (classement de l’aile ${aile === 'futur' ? 'Futur' : 'Passé'})`);
  const label = el('label', { for: 'pseudo-score' }, 'Pseudo');
  const champ = el('input', {
    id: 'pseudo-score', name: 'pseudo', minlength: PSEUDO_MIN, maxlength: PSEUDO_MAX,
    autocomplete: 'off', spellcheck: 'false', required: '', 'aria-describedby': 'avis-pseudo erreur-pseudo',
  });
  const avis = el('p', { id: 'avis-pseudo', class: 'avis' }, AVIS_PUBLIC);
  const lien = el('a', { href: '/pages/confidentialite.html#classement' }, 'En savoir plus');
  avis.append(' ', lien);
  const erreur = el('p', { id: 'erreur-pseudo', class: 'erreur', role: 'alert' });
  const actions = el('div', { class: 'actions' });
  const publier = el('button', { type: 'submit' }, 'Publier mon score');
  const passer = el('button', { type: 'button', class: 'secondaire' }, 'Ne pas publier');
  actions.append(publier, passer);
  form.append(titre, label, champ, avis, erreur, actions);
  conteneur.replaceChildren(form);

  passer.addEventListener('click', () => { form.remove(); apresEnvoi(false); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pseudo = validerPseudo(champ.value);
    if (!pseudo.ok) { erreur.textContent = pseudo.erreur; champ.focus(); return; }
    publier.disabled = true;
    try {
      const r = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo: pseudo.valeur, score, aile }),
      });
      const donnees = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(donnees.erreur || 'Envoi impossible.');
      champ.value = '';
      conteneur.replaceChildren(el('p', { class: 'succes', role: 'status' }, 'Score publié pour 30 jours.'));
      apresEnvoi(true);
    } catch (err) {
      erreur.textContent = err.message;
      publier.disabled = false;
    }
  });
}
