// Carnet d'enquête : anomalies trouvées, indices achetés, code des coulisses, mode jury (?jury=2046).
import { ANOMALIES, CODE_COULISSES, etatEnquete, marquerTrouvee, modeJury } from '../modules/anomalies.js';

const NOMS_AILE = { passe: 'Aile Passé', futur: 'Aile Futur', partout: 'Partout' };
const jury = modeJury();

function el(balise, attributs = {}, texte = '') {
  const e = document.createElement(balise);
  Object.entries(attributs).forEach(([k, v]) => e.setAttribute(k, v));
  if (texte) e.textContent = texte;
  return e;
}

function afficher() {
  const { trouvees, indices } = etatEnquete();
  document.querySelector('#compteur').textContent = `${trouvees.length} / ${ANOMALIES.length} anomalies`;
  document.querySelector('#message-final').hidden = trouvees.length < ANOMALIES.length;
  const liste = document.querySelector('#liste-anomalies');
  liste.replaceChildren();
  for (const a of ANOMALIES) {
    const trouvee = trouvees.includes(a.id);
    const li = el('li', { class: 'carte' });
    li.append(el('h2', {}, trouvee || jury ? `${trouvee ? '✓ ' : ''}${a.titre}` : '??? Anomalie non découverte'));
    li.append(el('p', { class: 'avis' }, `${NOMS_AILE[a.aile]} · ${a.type}`));
    if (trouvee || jury) li.append(el('p', {}, a.explication));
    else if (indices.includes(a.id)) li.append(el('p', {}, `Indice : ${a.indice}`));
    if (jury) {
      li.append(el('p', { class: 'avis' }, `Où : ${a.emplacement}`));
      li.append(el('p', { class: 'avis' }, `Intention : ${a.intention}`));
    }
    liste.append(li);
  }
}

document.querySelector('#form-code').addEventListener('submit', (e) => {
  e.preventDefault();
  const saisie = document.querySelector('#champ-code').value.trim().toUpperCase();
  const message = document.querySelector('#message-code');
  if (saisie === CODE_COULISSES) {
    message.textContent = marquerTrouvee('D2') ? 'Code accepté : anomalie « Les coulisses » ajoutée au carnet !' : 'Ce code est déjà dans ton carnet.';
    afficher();
  } else {
    message.textContent = 'Ce code ne correspond à rien… pour l’instant.';
  }
});

afficher();
