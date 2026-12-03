const fs = require('fs');
const path = require('path');

const VIDE = () => ({ utilisateurs: [], animaux: [], demandes: [], suivis: [], compteurs: {} });

function creerStore(fichier = process.env.DATA_FILE || path.join(__dirname, 'data.json')) {
  // Un fichier illisible arrête le démarrage : on ne l'écrase jamais en silence.
  const data = fs.existsSync(fichier) ? { ...VIDE(), ...JSON.parse(fs.readFileSync(fichier, 'utf8')) } : VIDE();

  function sauver() {
    const temporaire = `${fichier}.tmp`;
    fs.writeFileSync(temporaire, JSON.stringify(data, null, 2));
    fs.renameSync(temporaire, fichier);
  }

  function ajouter(table, objet) {
    data.compteurs[table] = (data.compteurs[table] || 0) + 1;
    const ligne = { id: data.compteurs[table], ...objet };
    data[table].push(ligne);
    return ligne;
  }

  const trouver = (table, id) => data[table].find((l) => l.id === Number(id));

  function supprimerAnimal(id) {
    data.animaux = data.animaux.filter((a) => a.id !== id);
    data.demandes = data.demandes.filter((d) => d.animal_id !== id);
    data.suivis = data.suivis.filter((s) => s.animal_id !== id);
  }

  function supprimerSuivi(id) {
    data.suivis = data.suivis.filter((s) => s.id !== id);
  }

  return { data, sauver, ajouter, trouver, supprimerAnimal, supprimerSuivi };
}

module.exports = { creerStore };
