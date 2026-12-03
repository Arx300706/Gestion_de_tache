import { computed, ref } from 'vue';
import { api, definirJeton, ErreurApi } from '@/services/api';
import * as firebase from '@/services/firebase';
import type { Utilisateur } from '@/types';

const CLE = 'demo-email';
const utilisateur = ref<Utilisateur | null>(null);

definirJeton(async () => {
  if (!firebase.modeDemo) return firebase.jetonFirebase();
  const email = localStorage.getItem(CLE);
  return email ? `demo:${encodeURIComponent(email)}` : null;
});

async function chargerProfil(nom: string) {
  try {
    utilisateur.value = await api<Utilisateur>('/utilisateurs/moi');
    if (nom && nom !== utilisateur.value.nom) utilisateur.value = await api<Utilisateur>('/utilisateurs/moi', 'PUT', { nom });
  } catch (e) {
    if (!(e instanceof ErreurApi) || e.statut !== 404) throw e;
    utilisateur.value = await api<Utilisateur>('/utilisateurs/moi', 'POST', { nom });
  }
}

export async function restaurerSession() {
  try {
    const connu = firebase.modeDemo ? localStorage.getItem(CLE) : await firebase.attendreUtilisateur();
    if (connu) await chargerProfil('');
  } catch {
    utilisateur.value = null; // API injoignable au démarrage : on reste déconnecté
  }
}

const messagesFirebase: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
  'auth/email-already-in-use': 'Un compte existe déjà avec cet e-mail.',
  'auth/weak-password': 'Mot de passe trop court (6 caractères minimum).',
  'auth/invalid-email': 'Adresse e-mail invalide.',
  'auth/network-request-failed': 'Pas de réseau.',
};

export function useAuth() {
  async function connecter(email: string, motDePasse: string, nom: string, inscription: boolean) {
    email = email.trim().toLowerCase();
    if (firebase.modeDemo) {
      localStorage.setItem(CLE, email);
    } else {
      try {
        await (inscription ? firebase.inscrireFirebase : firebase.connecterFirebase)(email, motDePasse);
      } catch (e) {
        throw new Error(messagesFirebase[(e as { code?: string }).code ?? ''] ?? 'Connexion impossible.');
      }
    }
    try {
      await chargerProfil(nom.trim() || (inscription ? email.split('@')[0] : ''));
    } catch (e) {
      // Première connexion sans nom : on en crée un à partir de l'e-mail.
      if (e instanceof ErreurApi && e.statut === 422 && !nom.trim()) await chargerProfil(email.split('@')[0]);
      else { await deconnecter(); throw e; }
    }
  }

  async function deconnecter() {
    if (utilisateur.value) await api('/utilisateurs/moi', 'PUT', { fcm_token: '' }).catch(() => {});
    localStorage.removeItem(CLE);
    await firebase.deconnecterFirebase();
    utilisateur.value = null;
  }

  async function renommer(nom: string) {
    utilisateur.value = await api<Utilisateur>('/utilisateurs/moi', 'PUT', { nom });
  }

  return { utilisateur, connecte: computed(() => !!utilisateur.value), modeDemo: firebase.modeDemo, connecter, deconnecter, renommer };
}
