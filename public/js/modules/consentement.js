// Panneau « Gérer mes cookies ».
// Le site ne dépose aucun cookie et ne charge aucun service tiers : aucun traceur n'est soumis
// à consentement, donc pas de bandeau. Le panneau informe, permet de s'opposer à la mesure
// d'audience (exemptée) et d'effacer toutes les données locales en un clic.
import { lire, ecrire, supprimer, toutEffacer, CLES } from './stockage.js';

function construireDialogue() {
  const d = document.createElement('dialog');
  d.setAttribute('aria-labelledby', 'titre-cookies');
  d.innerHTML = `
    <h2 id="titre-cookies">Cookies et données locales</h2>
    <p><strong>Ce site ne dépose aucun cookie</strong> et ne charge aucun service tiers (pas de police, vidéo ou script externe). Il n'y a donc rien à accepter.</p>
    <p>Ton navigateur garde seulement, sur ton appareil, ta progression dans le musée et tes réglages d'accessibilité. Ces données ne nous sont jamais envoyées.</p>
    <label class="case"><input type="checkbox" id="choix-audience"> Compter ma visite dans les statistiques anonymes (sans cookie, sans identifiant)</label>
    <p class="avis"><a href="/pages/confidentialite.html">Tout savoir dans la politique de confidentialité</a></p>
    <p class="succes" id="message-cookies" role="status" aria-live="polite"></p>
    <div class="actions">
      <button type="button" data-action="enregistrer">Enregistrer</button>
      <button type="button" class="secondaire" data-action="effacer">Effacer mes données locales</button>
      <button type="button" class="secondaire" data-action="fermer">Fermer</button>
    </div>`;
  const message = d.querySelector('#message-cookies');
  const caseAudience = d.querySelector('#choix-audience');

  d.addEventListener('click', (e) => {
    const action = e.target.dataset?.action;
    if (action === 'enregistrer') {
      if (caseAudience.checked) supprimer(CLES.audienceRefusee);
      else ecrire(CLES.audienceRefusee, true);
      message.textContent = 'Choix enregistré.';
    } else if (action === 'effacer') {
      toutEffacer();
      caseAudience.checked = true;
      message.textContent = 'Toutes tes données locales ont été effacées.';
    } else if (action === 'fermer') {
      d.close();
    }
  });
  return d;
}

export function installerGestionCookies() {
  const boutons = document.querySelectorAll('[data-ouvrir-cookies]');
  if (!boutons.length) return;
  const dialogue = construireDialogue();
  document.body.append(dialogue);
  boutons.forEach((b) => b.addEventListener('click', () => {
    dialogue.querySelector('#choix-audience').checked = !lire(CLES.audienceRefusee, false);
    dialogue.querySelector('#message-cookies').textContent = '';
    dialogue.showModal();
  }));
}
