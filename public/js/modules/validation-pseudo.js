// Validation du pseudo et du score du classement.
// Ce fichier est partagé : le navigateur l'utilise pour aider le joueur,
// le serveur (worker/index.js) l'utilise pour refuser toute donnée invalide.

export const PSEUDO_MIN = 3;
export const PSEUDO_MAX = 20;
export const SCORE_MAX = 999999;

// Lettres (toutes langues), chiffres, espace, « - », « _ », « . » : aucun caractère HTML possible.
const CARACTERES_AUTORISES = /^[\p{L}\p{N} _.-]+$/u;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const LIEN = /(https?:|www\.|\.(com|fr|net|org|io|be|ch|eu)\b)/i;

// Remplacements « leet » courants (c0nn4rd -> connard)
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' };

// Filtre basique : mots refusés seulement s'ils sont entiers
const MOTS_EXACTS = ['con', 'conne', 'cons', 'pd', 'tg', 'fdp', 'ntm', 'nik', 'cul', 'vtff'];
// Refusés si un mot commence par eux (évite les faux positifs comme « unique »)
const DEBUTS = ['pute', 'bite', 'nique', 'merde', 'fuck', 'shit', 'dick', 'cunt', 'slut', 'nazi'];
// Refusés n'importe où, même collés à d'autres mots
const PARTOUT = ['connard', 'connasse', 'salope', 'salaud', 'encule', 'batard', 'couille', 'putain',
  'abruti', 'debile', 'bitch', 'nigger', 'nigga', 'whore', 'asshole', 'bastard', 'hitler', 'pedophile'];

function normaliser(texte) {
  return texte
    .toLowerCase()
    .normalize('NFD').replace(/\p{M}/gu, '')        // retire les accents
    .replace(/[0134578]/g, (c) => LEET[c])            // leet -> lettres
    .replace(/(.)\1{2,}/g, '$1$1');                   // « connnnard » -> « connard »
}

export function contientInsulte(texte) {
  const mots = normaliser(texte).split(/[^a-z]+/).filter(Boolean);
  const colle = mots.join('');
  return mots.some((m) => MOTS_EXACTS.includes(m) || DEBUTS.some((d) => m.startsWith(d)))
    || PARTOUT.some((i) => colle.includes(i));
}

function refus(erreur) {
  return { ok: false, erreur };
}

export function validerPseudo(brut) {
  if (typeof brut !== 'string') return refus('Pseudo manquant.');
  const pseudo = brut.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (pseudo.length < PSEUDO_MIN || pseudo.length > PSEUDO_MAX) {
    return refus(`Le pseudo doit faire entre ${PSEUDO_MIN} et ${PSEUDO_MAX} caractères.`);
  }
  if (EMAIL.test(pseudo) || pseudo.includes('@')) return refus("Pas d'adresse e-mail dans le pseudo.");
  if (LIEN.test(pseudo)) return refus('Pas de lien dans le pseudo.');
  if (!CARACTERES_AUTORISES.test(pseudo)) {
    return refus('Utilise uniquement des lettres, des chiffres, des espaces, « - », « _ » ou « . ».');
  }
  if (contientInsulte(pseudo)) return refus("Ce pseudo n'est pas accepté. Choisis-en un autre.");
  return { ok: true, valeur: pseudo };
}

export function validerScore(brut) {
  if (!Number.isInteger(brut) || brut < 0 || brut > SCORE_MAX) return refus('Score invalide.');
  return { ok: true, valeur: brut };
}

// Échappement HTML (en plus de l'usage systématique de textContent côté affichage)
export function echapperHTML(texte) {
  return String(texte).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
