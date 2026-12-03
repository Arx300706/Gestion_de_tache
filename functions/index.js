/* Cloud Function HTTPS appelée par l'API pour envoyer une notification (FCM). */
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();
const secret = defineSecret('NOTIFY_SECRET');

exports.notifier = onRequest({ secrets: [secret] }, async (req, res) => {
  if (req.method !== 'POST' || req.get('x-secret') !== secret.value()) return res.status(403).send('Interdit');
  const { jeton, titre, message } = req.body || {};
  if (!jeton || !titre || !message) return res.status(400).send('Champs manquants');
  try {
    await getMessaging().send({ token: jeton, notification: { title: titre, body: message } });
    res.status(204).end();
  } catch (e) {
    console.error(e);
    res.status(502).send('Envoi impossible');
  }
});
