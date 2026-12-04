// API du musée, exécutée par Cloudflare Workers.
//  - Classement temporaire : pseudo + score + date de création, rien d'autre.
//  - Compteur d'audience maison : nombre de vues par page et par jour, sans cookie ni identifiant.
// Ce code ne lit et ne stocke JAMAIS l'adresse IP, le user-agent ni aucun identifiant d'appareil.
// Les fichiers du site (dossier public/) sont servis par Cloudflare, ce code ne gère que /api/*.

import { validerPseudo, validerScore, SCORE_MAX } from '../public/js/modules/validation-pseudo.js';

const JOUR = 24 * 3600;
const DUREE_SCORE = 30 * JOUR;          // classement : 30 jours maximum
const DUREE_AUDIENCE = 395 * JOUR;      // statistiques : 13 mois maximum
const NB_SCORES_AFFICHES = 50;
const TAILLE_MAX_CORPS = 1024;
const PAGE_VALIDE = /^\/(?:pages\/[a-z0-9-]{1,40}\.html)?$/;
const AILES = ['passe', 'futur']; // un classement par aile (défi Lasergame : « un des classements »)
const lireAile = (valeur) => (AILES.includes(valeur) ? valeur : null);

const ENTETES = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

class ErreurClient extends Error {}

function json(donnees, statut = 200) {
  return new Response(JSON.stringify(donnees), { status: statut, headers: ENTETES });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    // Les écritures ne sont acceptées que depuis le site lui-même
    if (request.method === 'POST') {
      const origine = request.headers.get('Origin');
      if (origine && origine !== url.origin) return json({ erreur: 'Origine refusée.' }, 403);
    }

    try {
      switch (`${request.method} ${url.pathname}`) {
        case 'GET /api/scores': return await lireScores(env, url.searchParams.get('aile'));
        case 'POST /api/scores': return await ajouterScore(request, env, ctx);
        case 'POST /api/visite': return await compterVisite(request, env);
        case 'GET /api/stats': return await lireStats(env);
        default: return json({ erreur: 'Route inconnue.' }, 404);
      }
    } catch (e) {
      if (e instanceof ErreurClient) return json({ erreur: e.message }, 400);
      return json({ erreur: 'Erreur interne.' }, 500);
    }
  },
};

async function lireCorps(request) {
  const texte = await request.text();
  if (texte.length > TAILLE_MAX_CORPS) throw new ErreurClient('Requête trop volumineuse.');
  try {
    return JSON.parse(texte) ?? {};
  } catch {
    throw new ErreurClient('JSON invalide.');
  }
}

async function listerTout(env, prefix) {
  const cles = [];
  let cursor;
  do {
    const page = await env.KV.list({ prefix, cursor });
    cles.push(...page.keys);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return cles;
}

// ───────── Classement ─────────
// Clé : s:<aile>:<SCORE_MAX - score>:<horodatage>:<aléa>. L'ordre alphabétique des clés = ordre du classement.
// <aile> (passe ou futur) désigne le classement, pas le joueur.
// Valeur : vide. Métadonnées : { p: pseudo, s: score, d: date de création en ms }.
// L'aléa sert uniquement à éviter deux clés identiques ; il n'est jamais renvoyé au joueur.

// PURGE 30 JOURS, double sécurité :
//  1) chaque entrée est écrite avec expirationTtl = 30 jours : Cloudflare la supprime seul ;
//  2) à chaque lecture et à chaque écriture, toute entrée de plus de 30 jours est supprimée (DELETE).
async function purgerScores(env) {
  const limite = Date.now() - DUREE_SCORE * 1000;
  const valides = [];
  const suppressions = [];
  for (const cle of await listerTout(env, 's:')) {
    if (!cle.metadata || cle.metadata.d < limite) suppressions.push(env.KV.delete(cle.name));
    else valides.push(cle);
  }
  await Promise.all(suppressions);
  return valides;
}

async function lireScores(env, aileDemandee) {
  const aile = lireAile(aileDemandee) ?? 'passe';
  const valides = (await purgerScores(env)).filter((cle) => cle.name.startsWith(`s:${aile}:`));
  const scores = valides.slice(0, NB_SCORES_AFFICHES).map(({ metadata: m }) => ({
    pseudo: m.p,
    score: m.s,
    date: new Date(m.d).toISOString().slice(0, 10),
  }));
  return json({ aile, scores, conservation: '30 jours' });
}

async function ajouterScore(request, env, ctx) {
  const corps = await lireCorps(request);
  const pseudo = validerPseudo(corps.pseudo);
  if (!pseudo.ok) throw new ErreurClient(pseudo.erreur);
  const score = validerScore(corps.score);
  if (!score.ok) throw new ErreurClient(score.erreur);
  const aile = lireAile(corps.aile);
  if (!aile) throw new ErreurClient('Classement inconnu.');

  const maintenant = Date.now();
  const rang = String(SCORE_MAX - score.valeur).padStart(6, '0');
  const cle = `s:${aile}:${rang}:${maintenant}:${crypto.randomUUID().slice(0, 8)}`;
  await env.KV.put(cle, '', {
    expirationTtl: DUREE_SCORE,
    metadata: { p: pseudo.valeur, s: score.valeur, d: maintenant },
  });
  ctx.waitUntil(purgerScores(env));
  // On ne renvoie rien qui permettrait au joueur de retrouver ou réclamer son entrée plus tard.
  return json({ ok: true }, 201);
}

// ───────── Audience (compteur maison) ─────────
// v:<jour>:<page>  -> métadonnées { n: nombre de vues ce jour-là }
// l:<page>         -> métadonnées { t: date de la dernière vue, à la minute } (preuve de la visite témoin)
async function compterVisite(request, env) {
  const { page } = await lireCorps(request);
  // Cloudflare sert /pages/aile.html à l'adresse /pages/aile : on compte les deux sous le même nom
  let chemin = typeof page === 'string' ? page.replace(/index(\.html)?$/, '') : '';
  if (/^\/pages\/[a-z0-9-]{1,40}$/.test(chemin)) chemin += '.html';
  if (!PAGE_VALIDE.test(chemin)) throw new ErreurClient('Page inconnue.');

  const maintenant = new Date().toISOString();
  const cle = `v:${maintenant.slice(0, 10)}:${chemin}`;
  const { metadata } = await env.KV.getWithMetadata(cle);
  const n = (metadata?.n ?? 0) + 1;
  await Promise.all([
    env.KV.put(cle, '', { expirationTtl: DUREE_AUDIENCE, metadata: { n } }),
    env.KV.put(`l:${chemin}`, '', { expirationTtl: DUREE_AUDIENCE, metadata: { t: `${maintenant.slice(0, 16)}Z` } }),
  ]);
  return new Response(null, { status: 204, headers: ENTETES });
}

async function lireStats(env) {
  const [visites, dernieres] = await Promise.all([listerTout(env, 'v:'), listerTout(env, 'l:')]);
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const pages = {};
  const fiche = (chemin) => (pages[chemin] ??= { page: chemin, total: 0, aujourdhui: 0, derniereVisite: null });

  for (const cle of visites) {
    const [, jour, ...reste] = cle.name.split(':');
    const p = fiche(reste.join(':'));
    const n = cle.metadata?.n ?? 0;
    p.total += n;
    if (jour === aujourdhui) p.aujourdhui += n;
  }
  for (const cle of dernieres) fiche(cle.name.slice(2)).derniereVisite = cle.metadata?.t ?? null;

  return json({
    genereLe: new Date().toISOString(),
    conservation: '13 mois',
    pages: Object.values(pages).sort((a, b) => b.total - a.total),
  });
}
