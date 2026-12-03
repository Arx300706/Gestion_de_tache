import { ref, type Ref } from 'vue';

/** État commun d'un chargement : données, indicateur et message d'erreur. */
export function useRequete<T>(initial: T) {
  const donnees = ref(initial) as Ref<T>;
  const chargement = ref(false);
  const erreur = ref('');
  let dernier = 0;

  async function charger(requete: () => Promise<T>) {
    const numero = ++dernier;
    chargement.value = true;
    erreur.value = '';
    try {
      const resultat = await requete();
      if (numero === dernier) donnees.value = resultat;
    } catch (e) {
      if (numero === dernier) { donnees.value = initial; erreur.value = (e as Error).message; }
    } finally {
      if (numero === dernier) chargement.value = false;
    }
  }

  return { donnees, chargement, erreur, charger };
}
