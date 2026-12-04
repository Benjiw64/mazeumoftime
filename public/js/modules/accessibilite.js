// Réglages d'accessibilité : appliqués sur chaque page via des classes sur <html>.
import { lire, ecrire, CLES } from './stockage.js';

const DEFAUT = { animationsReduites: false, contrasteEleve: false, daltonisme: false, texteAgrandi: false };

export function lireReglages() {
  return { ...DEFAUT, ...lire(CLES.reglages, {}) };
}

export function appliquerReglages(r = lireReglages()) {
  const html = document.documentElement;
  const systeme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  html.classList.toggle('animations-reduites', r.animationsReduites || systeme);
  html.classList.toggle('contraste-eleve', r.contrasteEleve);
  html.classList.toggle('daltonisme', r.daltonisme);
  html.classList.toggle('texte-agrandi', r.texteAgrandi);
}

// Enregistré seulement quand le visiteur modifie un réglage lui-même.
export function enregistrerReglages(r) {
  ecrire(CLES.reglages, r);
  appliquerReglages(r);
}

// À utiliser par les jeux, glitchs et Pingu avant toute animation.
export function animationsReduites() {
  return document.documentElement.classList.contains('animations-reduites');
}
