import { api } from '@/services/api';
import type { SaisieSuivi, Suivi } from '@/types';
import { useRequete } from './useRequete';

export function useSuivis() {
  const { donnees: suivis, chargement, erreur, charger } = useRequete<Suivi[]>([]);
  return { suivis, chargement, erreur, lister: (animalId: string) => charger(() => api<Suivi[]>(`/animaux/${animalId}/suivis`)) };
}

export const ajouterSuivi = (animalId: string, s: SaisieSuivi) => api(`/animaux/${animalId}/suivis`, 'POST', s);
export const modifierSuivi = (id: number, s: SaisieSuivi) => api(`/suivis/${id}`, 'PUT', s);
export const supprimerSuivi = (id: number) => api(`/suivis/${id}`, 'DELETE');
