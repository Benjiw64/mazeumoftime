// Mesure d'audience maison : envoie uniquement le chemin de la page visitée.
// Aucun cookie, aucun identifiant, aucune lecture d'information sur l'appareil.
// Respecte l'opposition du visiteur et le signal Global Privacy Control.
import { lire, CLES } from './stockage.js';

export function compterVisite() {
  if (lire(CLES.audienceRefusee, false)) return;
  if (navigator.globalPrivacyControl === true) return;
  if (location.protocol === 'file:') return;

  const corps = JSON.stringify({ page: location.pathname });
  try {
    const envoye = navigator.sendBeacon?.('/api/visite', new Blob([corps], { type: 'application/json' }));
    if (!envoye) {
      fetch('/api/visite', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: corps, keepalive: true })
        .catch(() => {});
    }
  } catch { /* la mesure d'audience ne doit jamais gêner la visite */ }
}
