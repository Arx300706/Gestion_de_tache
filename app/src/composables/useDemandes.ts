import { api } from '@/services/api';
import type { DemandeAdoption } from '@/types';
import { useRequete } from './useRequete';

export function useDemandes() {
  const { donnees: demandes, chargement, erreur, charger } = useRequete<{ envoyees: DemandeAdoption[]; recues: DemandeAdoption[] }>({ envoyees: [], recues: [] });
  return { demandes, chargement, erreur, lister: () => charger(() => api('/demandes/moi')) };
}

export const demanderAdoption = (animalId: string, message: string, telephone: string) =>
  api(`/animaux/${animalId}/demandes`, 'POST', { message, telephone });
/** Sans statut : simple message, la demande reste en attente. */
export const repondreDemande = (id: number, reponse: string, statut?: 'Acceptée' | 'Refusée') =>
  api(`/demandes/${id}`, 'PATCH', { statut, reponse });
