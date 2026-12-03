import type { Animal } from '@/types';

/** « Femelle · 2 ans » */
export function resumeAnimal(a: Animal) {
  const sexe = a.sexe && a.sexe !== 'Inconnu' ? a.sexe : '';
  const age = a.age === null ? 'Âge inconnu' : `${a.age} an${a.age > 1 ? 's' : ''}`;
  return [sexe, age].filter(Boolean).join(' · ');
}
