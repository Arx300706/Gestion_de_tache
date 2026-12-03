const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { creerServeur } = require('./server');
const { creerAuth } = require('./auth');
const { creerStore } = require('./store');

const fichier = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'animaux-')), 'data.json');
const notifications = [];
let serveur;
let base;

async function appel(methode, chemin, qui, corps) {
  const r = await fetch(base + chemin, {
    method: methode,
    headers: qui ? { Authorization: `Bearer demo:${qui}@test.mg` } : {},
    body: corps && JSON.stringify(corps),
  });
  const texte = await r.text();
  return { statut: r.status, corps: texte ? JSON.parse(texte) : null };
}

function demarrer() {
  serveur = creerServeur({ auth: creerAuth('demo'), store: creerStore(fichier), notification: (...n) => notifications.push(n) });
  return new Promise((ok) => serveur.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${serveur.address().port}/api`; ok(); }));
}
const arreter = () => new Promise((ok) => serveur.close(ok));
const animal = { nom: 'Bobby', espece: 'Chien', age: 2, type_annonce: 'Adoption', localisation: 'Antananarivo' };

test('scénario complet et règles', async () => {
  await demarrer();
  for (const qui of ['miora', 'armando', 'tiers']) {
    assert.equal((await appel('POST', '/utilisateurs/moi', qui, { nom: qui })).statut, 201);
  }
  await appel('PUT', '/utilisateurs/moi', 'miora', { fcm_token: 'telephone-miora' });

  assert.equal((await appel('POST', '/animaux', null, animal)).statut, 401);
  assert.equal((await appel('POST', '/animaux', 'miora', { nom: 'x' })).statut, 422);
  const a = (await appel('POST', '/animaux', 'miora', animal)).corps;
  assert.equal(a.statut, 'Disponible');
  assert.equal((await appel('PUT', `/animaux/${a.id}`, 'armando', { nom: 'Vol' })).statut, 403);
  assert.equal((await appel('GET', '/animaux?espece=chien&q=bob', null)).corps.length, 1);

  const message = { message: 'Je souhaite adopter cet animal.' };
  assert.equal((await appel('POST', `/animaux/${a.id}/demandes`, 'miora', message)).statut, 403);
  const d1 = (await appel('POST', `/animaux/${a.id}/demandes`, 'armando', message)).corps;
  assert.equal(notifications.length, 1);
  assert.equal((await appel('POST', `/animaux/${a.id}/demandes`, 'armando', message)).statut, 409);
  const d2 = (await appel('POST', `/animaux/${a.id}/demandes`, 'tiers', message)).corps;
  assert.equal((await appel('GET', `/animaux/${a.id}`, null)).corps.statut, 'Réservé');
  assert.equal((await appel('PUT', `/animaux/${a.id}`, 'miora', { type_annonce: 'Perdu' })).statut, 422);
  assert.equal((await appel('PATCH', `/demandes/${d1.id}`, 'armando', { statut: 'Acceptée' })).statut, 403);
  assert.equal((await appel('PATCH', `/demandes/${d1.id}`, 'miora', { statut: 'Acceptée' })).statut, 200);
  assert.equal((await appel('GET', `/animaux/${a.id}`, null)).corps.statut, 'Adopté');
  const mes = (await appel('GET', '/demandes/moi', 'miora')).corps;
  assert.equal(mes.recues.find((d) => d.id === d2.id).statut, 'Refusée');

  const suivi = { type: 'Vaccin', date: '2026-12-01', note: 'Rappel effectué.' };
  assert.equal((await appel('POST', `/animaux/${a.id}/suivis`, 'tiers', suivi)).statut, 403);
  assert.equal((await appel('POST', `/animaux/${a.id}/suivis`, 'armando', { ...suivi, date: '2026-02-31' })).statut, 422);
  const s = (await appel('POST', `/animaux/${a.id}/suivis`, 'armando', suivi)).corps;
  assert.equal((await appel('GET', `/animaux/${a.id}/suivis`, 'miora')).corps.length, 1);
  assert.equal((await appel('DELETE', `/suivis/${s.id}`, 'miora')).statut, 403);

  const public_ = JSON.stringify((await appel('GET', '/animaux', null)).corps);
  assert.ok(!public_.includes('@test.mg') && !public_.includes('telephone-miora'));

  await arreter();
  await demarrer(); // les données survivent au redémarrage
  assert.equal((await appel('GET', '/animaux', null)).corps.length, 1);
  assert.equal((await appel('DELETE', `/animaux/${a.id}`, 'miora')).statut, 204);
  const apres = creerStore(fichier).data;
  assert.equal(apres.demandes.length + apres.suivis.length, 0);
  await arreter();
});

test('un refus rend l’animal disponible', async () => {
  await demarrer();
  const a = (await appel('POST', '/animaux', 'miora', animal)).corps;
  const d = (await appel('POST', `/animaux/${a.id}/demandes`, 'armando', { message: 'Je souhaite l’adopter.' })).corps;
  await appel('PATCH', `/demandes/${d.id}`, 'miora', { statut: 'Refusée' });
  assert.equal((await appel('GET', `/animaux/${a.id}`, null)).corps.statut, 'Disponible');
  await arreter();
});
