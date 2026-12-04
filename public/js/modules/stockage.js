// Inventaire COMPLET des clés localStorage du site (reprises dans le registre des traitements).
// Aucune clé ne contient de pseudo ni d'identifiant : rien ne relie un visiteur à un score du classement.
// Ces données restent sur l'appareil et ne sont jamais envoyées au serveur.
export const CLES = {
  progression: 'musee.progression',          // jetons, œuvres vues, anomalies trouvées (phases 3 et 4)
  reglages: 'musee.reglages',                // réglages d'accessibilité choisis par le visiteur
  audienceRefusee: 'musee.audience-refusee', // opposition à la mesure d'audience
};

export function lire(cle, defaut = null) {
  try {
    const v = localStorage.getItem(cle);
    return v === null ? defaut : JSON.parse(v);
  } catch {
    return defaut;
  }
}

export function ecrire(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Stockage indisponible (navigation privée, stockage bloqué) : le site fonctionne quand même.
  }
}

export function supprimer(cle) {
  try {
    localStorage.removeItem(cle);
  } catch { /* rien à faire */ }
}

export function toutEffacer() {
  Object.values(CLES).forEach(supprimer);
}
