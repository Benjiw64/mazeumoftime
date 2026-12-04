import { lireReglages, enregistrerReglages } from '../modules/accessibilite.js';

const form = document.querySelector('#form-reglages');
const message = document.querySelector('#message-reglages');
const reglages = lireReglages();

for (const [cle, valeur] of Object.entries(reglages)) {
  const champ = form.elements[cle];
  if (champ) champ.checked = valeur;
}

form.addEventListener('change', () => {
  const nouveaux = {};
  for (const cle of Object.keys(reglages)) nouveaux[cle] = form.elements[cle]?.checked ?? false;
  enregistrerReglages(nouveaux);
  message.textContent = 'Réglages appliqués sur tout le site.';
});
