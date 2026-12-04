// Tests de l'API sans compte Cloudflare : KV simulé en mémoire.
// Lancer : node tests/test-api.js
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import { validerPseudo } from '../public/js/modules/validation-pseudo.js';

class FauxKV {
  constructor() { this.donnees = new Map(); }
  async put(name, value, opts = {}) { this.donnees.set(name, { value, metadata: opts.metadata ?? null }); }
  async getWithMetadata(name) { const e = this.donnees.get(name); return e ? e : { value: null, metadata: null }; }
  async delete(name) { this.donnees.delete(name); }
  async list({ prefix = '' } = {}) {
    const keys = [...this.donnees.keys()].filter((k) => k.startsWith(prefix)).sort()
      .map((name) => ({ name, metadata: this.donnees.get(name).metadata }));
    return { keys, list_complete: true };
  }
}

const env = { KV: new FauxKV(), ASSETS: { fetch: async () => new Response('page') } };
const attentes = [];
const ctx = { waitUntil: (p) => attentes.push(p) };
const BASE = 'https://musee.test';
const appel = (chemin, methode = 'GET', corps, origine = BASE) => worker.fetch(new Request(BASE + chemin, {
  method: methode,
  headers: { 'Content-Type': 'application/json', Origin: origine },
  body: corps === undefined ? undefined : JSON.stringify(corps),
}), env, ctx);

// 1. Validation des pseudos
for (const ok of ['Alice', 'Joueur 42', 'unique', 'Constance', 'Zoé-2046', 'connexion']) {
  assert.equal(validerPseudo(ok).ok, true, `devrait accepter : ${ok}`);
}
for (const ko of ['ab', 'a'.repeat(21), 'c0nn4rd', 'moi@mail.fr', '<script>', 'super con', 'www.site', 'SALOPE', 'pd du 13']) {
  assert.equal(validerPseudo(ko).ok, false, `devrait refuser : ${ko}`);
}

// 2. Ajout et ordre du classement (un classement par aile)
assert.equal((await appel('/api/scores', 'POST', { pseudo: 'Alice', score: 120, aile: 'passe' })).status, 201);
assert.equal((await appel('/api/scores', 'POST', { pseudo: 'Bob', score: 900, aile: 'passe' })).status, 201);
assert.equal((await appel('/api/scores', 'POST', { pseudo: 'Zoé', score: 500, aile: 'futur' })).status, 201);
assert.equal((await appel('/api/scores', 'POST', { pseudo: 'Sans aile', score: 10 })).status, 400);
assert.equal((await appel('/api/scores', 'POST', { pseudo: 'Mauvaise', score: 10, aile: 'cave' })).status, 400);
assert.equal((await appel('/api/scores', 'POST', { pseudo: 'c0nn4rd', score: 5, aile: 'passe' })).status, 400);
assert.equal((await appel('/api/scores', 'POST', { pseudo: 'Eve', score: -3, aile: 'passe' })).status, 400);
assert.equal((await appel('/api/scores', 'POST', { pseudo: 'Mallory', score: 1, aile: 'passe' }, 'https://pirate.test')).status, 403);
let { scores } = await (await appel('/api/scores?aile=passe')).json();
assert.deepEqual(scores.map((s) => s.pseudo), ['Bob', 'Alice']);
assert.deepEqual(Object.keys(scores[0]).sort(), ['date', 'pseudo', 'score']);
assert.deepEqual((await (await appel('/api/scores?aile=futur')).json()).scores.map((s) => s.pseudo), ['Zoé']);

// 3. Purge : une entrée de 31 jours est supprimée à la lecture
const vieux = Date.now() - 31 * 24 * 3600 * 1000;
await env.KV.put('s:passe:000000:1:vieux', '', { metadata: { p: 'Ancien', s: 999999, d: vieux } });
({ scores } = await (await appel('/api/scores?aile=passe')).json());
assert.ok(!scores.some((s) => s.pseudo === 'Ancien'));
assert.ok(!env.KV.donnees.has('s:passe:000000:1:vieux'), "l'entrée expirée doit être supprimée du stockage");

// 4. Aucune donnée en dehors de pseudo, score, date
for (const [cle, { value, metadata }] of env.KV.donnees) {
  if (cle.startsWith('s:')) {
    assert.equal(value, '');
    assert.deepEqual(Object.keys(metadata).sort(), ['d', 'p', 's']);
  }
}

// 5. Audience
assert.equal((await appel('/api/visite', 'POST', { page: '/' })).status, 204);
assert.equal((await appel('/api/visite', 'POST', { page: '/pages/classement.html' })).status, 204);
assert.equal((await appel('/api/visite', 'POST', { page: '/' })).status, 204);
assert.equal((await appel('/api/visite', 'POST', { page: '/pages/classement' })).status, 204); // adresse sans .html
assert.equal((await appel('/api/visite', 'POST', { page: '/../../etc' })).status, 400);
const stats = await (await appel('/api/stats')).json();
const accueil = stats.pages.find((p) => p.page === '/');
assert.equal(accueil.total, 2);
assert.equal(accueil.aujourdhui, 2);
assert.match(accueil.derniereVisite, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/);
assert.equal(stats.pages.find((p) => p.page === '/pages/classement.html').total, 2);

await Promise.all(attentes);
console.log('Tous les tests passent.');
