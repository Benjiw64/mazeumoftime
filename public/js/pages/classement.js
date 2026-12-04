import { chargerClassement, remplirTableau } from '../modules/classement.js';

const etat = document.querySelector('#etat-classement');

Promise.all(['passe', 'futur'].map(async (aile) => {
  remplirTableau(document.querySelector(`#tableau-${aile} tbody`), await chargerClassement(aile));
}))
  .then(() => { etat.textContent = ''; })
  .catch(() => { etat.textContent = 'Le classement est momentanément indisponible.'; });
