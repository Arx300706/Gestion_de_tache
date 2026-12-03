const { ErreurHttp, envoyer, lireCorps } = require('./http');
const { identifier } = require('./auth');

// [méthode, chemin, fonction, accès] — accès : « public », « jeton » (profil pas encore créé) ou « membre ».
const ROUTES = [
  ['POST', '/api/utilisateurs/moi', 'creerProfil', 'jeton'],
  ['GET', '/api/utilisateurs/moi', 'lireProfil', 'membre'],
  ['PUT', '/api/utilisateurs/moi', 'modifierProfil', 'membre'],
  ['GET', '/api/animaux', 'listerAnimaux', 'public'],
  ['POST', '/api/animaux', 'publierAnimal', 'membre'],
  ['GET', '/api/animaux/:id', 'lireAnimal', 'public'],
  ['PUT', '/api/animaux/:id', 'modifierAnimal', 'membre'],
  ['DELETE', '/api/animaux/:id', 'supprimerAnimal', 'membre'],
  ['GET', '/api/animaux/:id/demandes', 'demandesRecues', 'membre'],
  ['POST', '/api/animaux/:id/demandes', 'demander', 'membre'],
  ['GET', '/api/demandes/moi', 'mesDemandes', 'membre'],
  ['PATCH', '/api/demandes/:id', 'repondreDemande', 'membre'],
  ['GET', '/api/animaux/:id/suivis', 'listerSuivis', 'membre'],
  ['POST', '/api/animaux/:id/suivis', 'ajouterSuivi', 'membre'],
  ['PUT', '/api/suivis/:id', 'modifierSuivi', 'membre'],
  ['DELETE', '/api/suivis/:id', 'supprimerSuivi', 'membre'],
].map(([methode, chemin, fonction, acces]) => ({
  methode, fonction, acces, motif: new RegExp(`^${chemin.replace(':id', '(\\d+)')}$`),
}));

function creerRouteur({ auth, store, handlers }) {
  return async function router(req, res) {
    try {
      if (req.method === 'OPTIONS') return envoyer(res, 204);
      const url = new URL(req.url, 'http://localhost');
      const chemin = url.pathname.replace(/\/+$/, '');
      if (req.method === 'GET' && (chemin === '' || chemin === '/api')) {
        return envoyer(res, 200, { message: 'API Animaux en marche.', essayer: '/api/animaux', authentification: auth.mode });
      }
      const route = ROUTES.find((x) => x.methode === req.method && x.motif.test(chemin));
      if (!route) throw new ErreurHttp(404, 'Route inconnue.');

      let identite = null;
      let user = null;
      if (route.acces !== 'public' || req.headers.authorization) {
        identite = await identifier(auth, req);
        user = store.data.utilisateurs.find((u) => u.firebase_uid === identite.uid) || null;
        if (route.acces === 'membre' && !user) throw new ErreurHttp(404, 'Profil introuvable.');
      }
      const corps = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await lireCorps(req) : {};
      const [statut, donnees] = handlers[route.fonction]({
        identite, user, corps, query: url.searchParams, id: chemin.match(route.motif)[1],
      });
      envoyer(res, statut, donnees);
    } catch (e) {
      if (!(e instanceof ErreurHttp)) console.error(e);
      envoyer(res, e.statut || 500, { message: e.statut ? e.message : 'Erreur interne.', erreurs: e.erreurs });
    }
  };
}

module.exports = { creerRouteur };
