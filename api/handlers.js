const { ErreurHttp } = require('./http');
const v = require('./validation');
const r = require('./rules');

function creerHandlers(store, notifier) {
  const { data } = store;

  const exiger = (table, id, nom) => {
    const ligne = store.trouver(table, id);
    if (!ligne) throw new ErreurHttp(404, `${nom} introuvable.`);
    return ligne;
  };

  const nomDe = (id) => store.trouver('utilisateurs', id)?.nom || 'Utilisateur';

  // Ne jamais exposer firebase_uid, email ou fcm_token des autres.
  const vueAnimal = (a, user) => ({
    ...a,
    proprietaire_nom: nomDe(a.utilisateur_id),
    est_proprietaire: r.estProprietaire(a, user),
    est_adoptant: r.estAdoptant(data, a, user),
    ma_demande: user ? data.demandes.filter((d) => d.animal_id === a.id && d.utilisateur_id === user.id).at(-1)?.statut || null : null,
  });

  const vueDemande = (d) => {
    const animal = store.trouver('animaux', d.animal_id);
    return { ...d, demandeur_nom: nomDe(d.utilisateur_id), animal_nom: animal?.nom || '' };
  };

  const vueSuivi = (s, user) => ({ ...s, auteur_nom: nomDe(s.utilisateur_id), est_auteur: s.utilisateur_id === user.id });

  const vueProfil = ({ id, nom, email }) => ({ id, nom, email });

  function prevenir(utilisateurId, titre, message) {
    const jeton = store.trouver('utilisateurs', utilisateurId)?.fcm_token;
    if (jeton) notifier(jeton, titre, message);
  }

  return {
    /* Profil */
    creerProfil({ identite, corps }) {
      const profil = v.validerProfil(corps);
      let user = data.utilisateurs.find((u) => u.firebase_uid === identite.uid);
      const statut = user ? 200 : 201;
      if (user) Object.assign(user, profil);
      else user = store.ajouter('utilisateurs', { firebase_uid: identite.uid, email: identite.email, fcm_token: '', ...profil });
      store.sauver();
      return [statut, vueProfil(user)];
    },
    lireProfil: ({ user }) => [200, vueProfil(user)],
    modifierProfil({ user, corps }) {
      const profil = v.validerProfil({ nom: user.nom, ...corps });
      // Un téléphone ne doit être rattaché qu'à un seul compte.
      if (profil.fcm_token) data.utilisateurs.forEach((u) => { if (u.fcm_token === profil.fcm_token) u.fcm_token = ''; });
      Object.assign(user, profil);
      store.sauver();
      return [200, vueProfil(user)];
    },

    /* Animaux */
    listerAnimaux({ user, query }) {
      const filtre = (cle) => (query.get(cle) || '').trim().toLowerCase();
      const [q, espece, type, statut, lieu, sexe] = ['q', 'espece', 'type_annonce', 'statut', 'localisation', 'sexe'].map(filtre);
      const compatibilites = ['ok_enfants', 'ok_chiens', 'ok_chats'].filter((c) => query.get(c) === '1');
      const liste = data.animaux.filter((a) =>
        (!q || `${a.nom} ${a.espece} ${a.description}`.toLowerCase().includes(q)) &&
        (!espece || a.espece.toLowerCase() === espece) &&
        (!type || a.type_annonce.toLowerCase() === type) &&
        (!statut || a.statut.toLowerCase() === statut) &&
        (!lieu || a.localisation.toLowerCase().includes(lieu)) &&
        (!sexe || (a.sexe || '').toLowerCase() === sexe) &&
        compatibilites.every((c) => a[c]) &&
        (query.get('miens') !== '1' || r.estProprietaire(a, user)) &&
        (query.get('adoptes') !== '1' || r.estAdoptant(data, a, user)));
      return [200, liste.map((a) => vueAnimal(a, user)).reverse()];
    },
    lireAnimal: ({ user, id }) => [200, vueAnimal(exiger('animaux', id, 'Animal'), user)],
    publierAnimal({ user, corps }) {
      const animal = store.ajouter('animaux', { utilisateur_id: user.id, ...v.validerAnimal(corps), statut: 'Disponible' });
      store.sauver();
      return [201, vueAnimal(animal, user)];
    },
    modifierAnimal({ user, id, corps }) {
      const animal = exiger('animaux', id, 'Animal');
      r.exigerProprietaire(animal, user);
      const saisie = v.validerAnimal({ ...animal, ...corps });
      if (saisie.type_annonce !== animal.type_annonce && animal.statut !== 'Disponible') {
        throw new ErreurHttp(422, 'Données invalides.', { type_annonce: 'Impossible de changer le type : une adoption est en cours ou terminée.' });
      }
      Object.assign(animal, saisie);
      store.sauver();
      return [200, vueAnimal(animal, user)];
    },
    supprimerAnimal({ user, id }) {
      const animal = exiger('animaux', id, 'Animal');
      r.exigerProprietaire(animal, user);
      store.supprimerAnimal(animal.id);
      store.sauver();
      return [204];
    },

    /* Demandes d'adoption */
    demandesRecues({ user, id }) {
      const animal = exiger('animaux', id, 'Animal');
      r.exigerProprietaire(animal, user);
      return [200, data.demandes.filter((d) => d.animal_id === animal.id).map(vueDemande).reverse()];
    },
    mesDemandes({ user }) {
      const miens = new Set(data.animaux.filter((a) => a.utilisateur_id === user.id).map((a) => a.id));
      return [200, {
        envoyees: data.demandes.filter((d) => d.utilisateur_id === user.id).map(vueDemande).reverse(),
        recues: data.demandes.filter((d) => miens.has(d.animal_id)).map(vueDemande).reverse(),
      }];
    },
    demander({ user, id, corps }) {
      const animal = exiger('animaux', id, 'Animal');
      r.verifierDemandePossible(data, animal, user);
      const demande = store.ajouter('demandes', {
        animal_id: animal.id, utilisateur_id: user.id, ...v.validerDemande(corps),
        statut: 'En attente', date_demande: new Date().toISOString(),
        // Accusé de réception envoyé automatiquement par le serveur.
        reponse: `Bonjour ${user.nom}, nous avons bien reçu votre demande pour ${animal.nom}. Nous vous répondrons très vite.`,
        reponse_auto: true,
      });
      r.recalculerStatut(data, animal);
      store.sauver();
      prevenir(animal.utilisateur_id, 'Nouvelle demande d’adoption', `${user.nom} souhaite adopter ${animal.nom}.`);
      return [201, vueDemande(demande)];
    },
    repondreDemande({ user, id, corps }) {
      const demande = exiger('demandes', id, 'Demande');
      const animal = exiger('animaux', demande.animal_id, 'Animal');
      r.exigerProprietaire(animal, user);
      const { statut, reponse } = v.validerReponse(corps);
      let refusees = [];
      if (statut) refusees = r.repondre(data, animal, demande, statut);
      else r.exigerEnAttente(demande);
      // Sans message personnalisé, l'accusé de réception est remplacé par une réponse type.
      demande.reponse = reponse || (statut === 'Acceptée'
        ? `Bonne nouvelle : votre demande pour ${animal.nom} est acceptée. Contactez-nous pour convenir d’une visite.`
        : `Votre demande pour ${animal.nom} n’a pas été retenue. Merci de votre intérêt.`);
      demande.reponse_auto = false;
      demande.date_reponse = new Date().toISOString();
      store.sauver();
      prevenir(demande.utilisateur_id, statut ? `Demande ${statut.toLowerCase()}` : `Message à propos de ${animal.nom}`, demande.reponse);
      refusees.forEach((d) => Object.assign(d, { reponse: `${animal.nom} a été adopté par une autre personne.`, reponse_auto: true }));
      store.sauver();
      refusees.forEach((d) => prevenir(d.utilisateur_id, 'Demande refusée', `${animal.nom} a été adopté par une autre personne.`));
      return [200, vueDemande(demande)];
    },

    /* Suivis */
    listerSuivis({ user, id }) {
      const animal = exiger('animaux', id, 'Animal');
      r.exigerAccesSuivi(data, animal, user);
      const liste = data.suivis.filter((s) => s.animal_id === animal.id)
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
      return [200, liste.map((s) => vueSuivi(s, user))];
    },
    ajouterSuivi({ user, id, corps }) {
      const animal = exiger('animaux', id, 'Animal');
      r.exigerAccesSuivi(data, animal, user);
      const suivi = store.ajouter('suivis', { animal_id: animal.id, utilisateur_id: user.id, ...v.validerSuivi(corps) });
      store.sauver();
      return [201, vueSuivi(suivi, user)];
    },
    modifierSuivi({ user, id, corps }) {
      const suivi = exiger('suivis', id, 'Suivi');
      if (suivi.utilisateur_id !== user.id) throw new ErreurHttp(403, 'Réservé à l’auteur du suivi.');
      Object.assign(suivi, v.validerSuivi({ ...suivi, ...corps }));
      store.sauver();
      return [200, vueSuivi(suivi, user)];
    },
    supprimerSuivi({ user, id }) {
      const suivi = exiger('suivis', id, 'Suivi');
      if (suivi.utilisateur_id !== user.id) throw new ErreurHttp(403, 'Réservé à l’auteur du suivi.');
      store.supprimerSuivi(suivi.id);
      store.sauver();
      return [204];
    },
  };
}

module.exports = { creerHandlers };
