import { api } from '@/services/api';
import type { Animal, SaisieAnimal } from '@/types';
import { useRequete } from './useRequete';

export function useAnimaux() {
  const { donnees: animaux, chargement, erreur, charger } = useRequete<Animal[]>([]);
  return {
    animaux, chargement, erreur,
    lister: (filtres: Record<string, string> = {}) => {
      const params = new URLSearchParams(Object.entries(filtres).filter(([, v]) => v));
      return charger(() => api<Animal[]>(`/animaux?${params}`));
    },
  };
}

export function useAnimal() {
  const { donnees: animal, chargement, erreur, charger } = useRequete<Animal | null>(null);
  return { animal, chargement, erreur, lire: (id: string) => charger(() => api<Animal>(`/animaux/${id}`)) };
}

export const lireAnimal = (id: string) => api<Animal>(`/animaux/${id}`);
export const publierAnimal = (a: SaisieAnimal) => api<Animal>('/animaux', 'POST', a);
export const modifierAnimal = (id: string, a: SaisieAnimal) => api<Animal>(`/animaux/${id}`, 'PUT', a);
export const supprimerAnimal = (id: number) => api<void>(`/animaux/${id}`, 'DELETE');
