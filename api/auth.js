/*
 * Vérification de l'identité.
 * - mode « firebase » (par défaut) : jeton Firebase vérifié avec la clé de compte de service.
 * - mode « demo » (AUTH_MODE=demo) : jeton « demo:<email> », SANS vérification.
 *   À réserver aux essais sur un réseau de confiance.
 */
const fs = require('fs');
const path = require('path');
const { ErreurHttp } = require('./http');

function creerAuth(mode = process.env.AUTH_MODE || 'firebase') {
  if (mode === 'demo') {
    return {
      mode,
      async verifier(jeton) {
        if (!jeton.startsWith('demo:')) throw new Error('jeton démo attendu');
        const email = decodeURIComponent(jeton.slice(5)).toLowerCase();
        if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw new Error('email invalide');
        return { uid: `demo-${email}`, email };
      },
    };
  }

  const fichier = process.env.SERVICE_ACCOUNT || path.join(__dirname, 'serviceAccountKey.json');
  if (!fs.existsSync(fichier)) {
    throw new Error(`Clé Firebase introuvable : ${fichier}\nSans projet Firebase, lancez : npm run start:demo`);
  }
  const { initializeApp, cert } = require('firebase-admin/app');
  const { getAuth } = require('firebase-admin/auth');
  initializeApp({ credential: cert(require(path.resolve(fichier))) });
  return {
    mode: 'firebase',
    async verifier(jeton) {
      const { uid, email } = await getAuth().verifyIdToken(jeton);
      return { uid, email: email || '' };
    },
  };
}

async function identifier(auth, req) {
  const entete = req.headers.authorization || '';
  if (!entete.startsWith('Bearer ')) throw new ErreurHttp(401, 'Connectez-vous pour continuer.');
  try {
    return await auth.verifier(entete.slice(7));
  } catch {
    throw new ErreurHttp(401, 'Session invalide ou expirée. Reconnectez-vous.');
  }
}

module.exports = { creerAuth, identifier };
