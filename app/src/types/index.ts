export type TypeAnnonce = 'Adoption' | 'Perdu' | 'Trouvé';
export type StatutAnimal = 'Disponible' | 'Réservé' | 'Adopté';
export type StatutDemande = 'En attente' | 'Acceptée' | 'Refusée';
export type TypeSuivi = 'Vaccin' | 'Visite' | 'Santé' | 'Nouvelles';

export const TYPES_ANNONCE: TypeAnnonce[] = ['Adoption', 'Perdu', 'Trouvé'];
export type Sexe = 'Mâle' | 'Femelle' | 'Inconnu';
export const SEXES: Sexe[] = ['Mâle', 'Femelle', 'Inconnu'];
export const COMPATIBILITES = [
  { cle: 'ok_enfants', libelle: 'Enfants', icone: '🧒' },
  { cle: 'ok_chiens', libelle: 'Chiens', icone: '🐶' },
  { cle: 'ok_chats', libelle: 'Chats', icone: '🐱' },
] as const;
export const TYPES_SUIVI: TypeSuivi[] = ['Vaccin', 'Visite', 'Santé', 'Nouvelles'];

export interface Utilisateur {
  id: number;
  nom: string;
  email: string;
}

export interface SaisieAnimal {
  nom: string;
  espece: string;
  age: number | string | null;
  description: string;
  type_annonce: TypeAnnonce;
  localisation: string;
  image_url: string;
  sexe?: Sexe;
  race?: string;
  ok_enfants?: boolean;
  ok_chiens?: boolean;
  ok_chats?: boolean;
}

export interface Animal extends SaisieAnimal {
  id: number;
  utilisateur_id: number;
  age: number | null;
  statut: StatutAnimal;
  proprietaire_nom: string;
  est_proprietaire: boolean;
  est_adoptant: boolean;
  ma_demande: StatutDemande | null;
}

export interface DemandeAdoption {
  id: number;
  animal_id: number;
  utilisateur_id: number;
  message: string;
  statut: StatutDemande;
  date_demande: string;
  demandeur_nom: string;
  animal_nom: string;
  telephone?: string;
  reponse?: string;
  reponse_auto?: boolean;
}

export interface SaisieSuivi {
  type: TypeSuivi;
  date: string;
  note: string;
  image_url: string;
}

export interface Suivi extends SaisieSuivi {
  id: number;
  animal_id: number;
  utilisateur_id: number;
  auteur_nom: string;
  est_auteur: boolean;
}
