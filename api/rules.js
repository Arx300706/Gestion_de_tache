/* Règles métier : droits d'accès et changements de statut. */
const { ErreurHttp } = require('./http');

const estProprietaire = (animal, user) => !!user && animal.utilisateur_id === user.id;

const estAdoptant = (data, animal, user) =>
  !!user && data.demandes.some((d) => d.animal_id === animal.id && d.utilisateur_id === user.id && d.statut === 'Acceptée');

function exigerProprietaire(animal, user) {
  if (!estProprietaire(animal, user)) throw new ErreurHttp(403, 'Réservé au propriétaire de l’annonce.');
}

function exigerAccesSuivi(data, animal, user) {
  if (!estProprietaire(animal, user) && !estAdoptant(data, animal, user)) {
    throw new ErreurHttp(403, 'Le suivi est réservé au propriétaire et à l’adoptant.');
  }
}

function verifierDemandePossible(data, animal, user) {
  if (estProprietaire(animal, user)) throw new ErreurHttp(403, 'Vous ne pouvez pas adopter votre propre animal.');
  if (animal.type_annonce !== 'Adoption') throw new ErreurHttp(409, 'Cette annonce n’est pas proposée à l’adoption.');
  if (animal.statut === 'Adopté') throw new ErreurHttp(409, 'Cet animal est déjà adopté.');
  if (data.demandes.some((d) => d.animal_id === animal.id && d.utilisateur_id === user.id && d.statut === 'En attente')) {
    throw new ErreurHttp(409, 'Vous avez déjà une demande en attente pour cet animal.');
  }
}

function recalculerStatut(data, animal) {
  const demandes = data.demandes.filter((d) => d.animal_id === animal.id);
  if (demandes.some((d) => d.statut === 'Acceptée')) animal.statut = 'Adopté';
  else if (demandes.some((d) => d.statut === 'En attente')) animal.statut = 'Réservé';
  else animal.statut = 'Disponible';
}

function exigerEnAttente(demande) {
  if (demande.statut !== 'En attente') throw new ErreurHttp(409, 'Cette demande a déjà reçu une réponse.');
}

function repondre(data, animal, demande, reponse) {
  exigerEnAttente(demande);
  demande.statut = reponse;
  const refusees = [];
  if (reponse === 'Acceptée') {
    for (const d of data.demandes) {
      if (d.animal_id === animal.id && d.id !== demande.id && d.statut === 'En attente') {
        d.statut = 'Refusée';
        refusees.push(d);
      }
    }
  }
  recalculerStatut(data, animal);
  return refusees;
}

module.exports = {
  estProprietaire, estAdoptant, exigerProprietaire, exigerAccesSuivi,
  verifierDemandePossible, recalculerStatut, exigerEnAttente, repondre,
};
