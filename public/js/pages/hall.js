// Hall 2026 : affiche la fin spéciale si les deux Pingu ont été battus (lu sur l'appareil, rien n'est envoyé).
import { lire, CLES } from '../modules/stockage.js';

const battus = lire(CLES.progression, {}).pingu || {};
if (battus.passe && battus.futur) document.querySelector('#fin-speciale').hidden = false;
