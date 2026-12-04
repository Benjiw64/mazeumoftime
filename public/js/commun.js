// Chargé sur toutes les pages : réglages, panneau cookies, partage, audience,
// puis le script propre à la page (attribut data-page sur <body>).
import { appliquerReglages } from './modules/accessibilite.js';
import { installerGestionCookies } from './modules/consentement.js';
import { installerPartage } from './modules/partage.js';
import { compterVisite } from './modules/audience.js';

appliquerReglages();
installerGestionCookies();
installerPartage();
compterVisite();

// Anomalie D2 (défi CESI) : un code caché dans la console, jamais sur les pages légales
if (!/mentions-legales|confidentialite/.test(location.pathname)) {
  console.info('%cPingu était là. Code des coulisses : LUNE-2046 (à noter dans le carnet d’enquête).', 'color:#ffd54a;font-weight:bold');
}

const page = document.body.dataset.page;
if (page) import(`./pages/${page}.js`);
