const http = require('http');
const { creerAuth } = require('./auth');
const { creerStore } = require('./store');
const { creerHandlers } = require('./handlers');
const { creerRouteur } = require('./router');

// Appelle la Cloud Function d'envoi, si elle est configurée. Un échec ne bloque pas l'API.
function notifier(jeton, titre, message) {
  const { NOTIFY_URL, NOTIFY_SECRET } = process.env;
  if (!NOTIFY_URL || !NOTIFY_SECRET) return;
  fetch(NOTIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-secret': NOTIFY_SECRET },
    body: JSON.stringify({ jeton, titre, message }),
    signal: AbortSignal.timeout(8000),
  })
    .then((r) => { if (!r.ok) console.error(`Notification refusée (${r.status}).`); })
    .catch((e) => console.error('Notification non envoyée :', e.message));
}

function creerServeur({ auth = creerAuth(), store = creerStore(), notification = notifier } = {}) {
  const handlers = creerHandlers(store, notification);
  return http.createServer(creerRouteur({ auth, store, handlers }));
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3001);
  try {
    const auth = creerAuth();
    creerServeur({ auth }).listen(port, '0.0.0.0', () => {
      console.log(`API Animaux prête sur le port ${port} (authentification : ${auth.mode})`);
      if (auth.mode === 'demo') console.log('ATTENTION : mode démo, les identités ne sont pas vérifiées.');
    });
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

module.exports = { creerServeur };
