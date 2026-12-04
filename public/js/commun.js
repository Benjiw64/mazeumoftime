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

// Anomalie D2 (défi CESI) : une date impossible cachée dans la console, jamais sur les pages légales
if (!/mentions-legales|confidentialite/.test(location.pathname)) {
  console.info('%cPingu était là. Ce musée a ouvert ses portes le 31 février 2026.', 'color:#ffd54a;font-weight:bold');
}

const page = document.body.dataset.page;
if (page) import(`./pages/${page}.js`);
