const { ErreurHttp } = require('./http');

const TYPES_ANNONCE = ['Adoption', 'Perdu', 'Trouvé'];
const TYPES_SUIVI = ['Vaccin', 'Visite', 'Santé', 'Nouvelles'];
const REPONSES = ['Acceptée', 'Refusée'];
const SEXES = ['Mâle', 'Femelle', 'Inconnu'];

const texte = (v) => (typeof v === 'string' ? v.trim() : '');

function verifier(erreurs) {
  if (Object.keys(erreurs).length) throw new ErreurHttp(422, 'Données invalides.', erreurs);
}

function image(v, erreurs) {
  const url = texte(v);
  if (url && !/^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/.test(url)) erreurs.image_url = 'Image non reconnue.';
  return url;
}

function dateValide(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}

function validerProfil(c) {
  const erreurs = {};
  const nom = texte(c.nom);
  if (nom.length < 2 || nom.length > 60) erreurs.nom = 'Le nom doit contenir 2 à 60 caractères.';
  verifier(erreurs);
  const profil = { nom };
  if (typeof c.fcm_token === 'string') profil.fcm_token = c.fcm_token.slice(0, 500);
  return profil;
}

function validerAnimal(c) {
  const erreurs = {};
  const a = {
    nom: texte(c.nom),
    espece: texte(c.espece),
    age: c.age === '' || c.age === null || c.age === undefined ? null : Number(c.age),
    description: texte(c.description),
    type_annonce: texte(c.type_annonce),
    localisation: texte(c.localisation),
    image_url: image(c.image_url, erreurs),
    sexe: texte(c.sexe) || 'Inconnu',
    race: texte(c.race),
    ok_enfants: c.ok_enfants === true,
    ok_chiens: c.ok_chiens === true,
    ok_chats: c.ok_chats === true,
  };
  if (!SEXES.includes(a.sexe)) erreurs.sexe = 'Sexe non reconnu.';
  if (a.race.length > 60) erreurs.race = '60 caractères maximum.';
  if (a.nom.length < 2 || a.nom.length > 60) erreurs.nom = 'Le nom doit contenir 2 à 60 caractères.';
  if (!a.espece || a.espece.length > 40) erreurs.espece = 'L’espèce est obligatoire.';
  if (a.age !== null && !(a.age >= 0 && a.age <= 100)) erreurs.age = 'L’âge doit être compris entre 0 et 100 ans.';
  if (a.description.length > 2000) erreurs.description = '2000 caractères maximum.';
  if (!TYPES_ANNONCE.includes(a.type_annonce)) erreurs.type_annonce = 'Choisissez un type d’annonce.';
  if (!a.localisation || a.localisation.length > 100) erreurs.localisation = 'Le lieu est obligatoire.';
  verifier(erreurs);
  return a;
}

function validerDemande(c) {
  const erreurs = {};
  const message = texte(c.message);
  if (message.length < 10 || message.length > 1000) erreurs.message = 'Écrivez un message de 10 à 1000 caractères.';
  const telephone = texte(c.telephone);
  if (telephone && !/^\+?[\d .-]{6,20}$/.test(telephone)) erreurs.telephone = 'Numéro de téléphone invalide.';
  verifier(erreurs);
  return { message, telephone };
}

function validerReponse(c) {
  const erreurs = {};
  const reponse = texte(c.reponse);
  // Un message seul est permis : la demande reste alors en attente.
  const messageSeul = c.statut === undefined && reponse;
  if (!messageSeul && !REPONSES.includes(c.statut)) erreurs.statut = 'La réponse doit être « Acceptée » ou « Refusée ».';
  if (reponse.length > 1000) erreurs.reponse = '1000 caractères maximum.';
  verifier(erreurs);
  return { statut: c.statut, reponse };
}

function validerSuivi(c) {
  const erreurs = {};
  const s = { type: texte(c.type), date: texte(c.date), note: texte(c.note), image_url: image(c.image_url, erreurs) };
  if (!TYPES_SUIVI.includes(s.type)) erreurs.type = 'Choisissez un type de suivi.';
  if (!dateValide(s.date)) erreurs.date = 'Date invalide.';
  if (s.note.length < 3 || s.note.length > 1000) erreurs.note = 'La note doit contenir 3 à 1000 caractères.';
  verifier(erreurs);
  return s;
}

module.exports = { validerProfil, validerAnimal, validerDemande, validerReponse, validerSuivi };
