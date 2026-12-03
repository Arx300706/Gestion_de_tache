const LIMITE_CORPS = 1_500_000; // octets : assez pour une photo réduite (mode démo)

class ErreurHttp extends Error {
  constructor(statut, message, erreurs) {
    super(message);
    this.statut = statut;
    this.erreurs = erreurs;
  }
}

function envoyer(res, statut, donnees) {
  res.writeHead(statut, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(donnees === undefined ? '' : JSON.stringify(donnees));
}

function lireCorps(req) {
  return new Promise((resolve, reject) => {
    const morceaux = [];
    let taille = 0;
    req.on('data', (m) => {
      taille += m.length;
      if (taille <= LIMITE_CORPS) morceaux.push(m);
    });
    req.on('error', reject);
    req.on('end', () => {
      if (taille > LIMITE_CORPS) return reject(new ErreurHttp(413, 'Données trop volumineuses.'));
      if (!taille) return resolve({});
      try {
        const corps = JSON.parse(Buffer.concat(morceaux).toString('utf8'));
        if (!corps || typeof corps !== 'object' || Array.isArray(corps)) throw new Error();
        resolve(corps);
      } catch {
        reject(new ErreurHttp(400, 'JSON invalide.'));
      }
    });
  });
}

module.exports = { ErreurHttp, envoyer, lireCorps };
