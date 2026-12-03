import { Capacitor } from '@capacitor/core';

const CLE_ADRESSE = 'adresse-api';

// Par défaut : l'émulateur voit le PC en 10.0.2.2 ; le navigateur utilise l'hôte de la page.
const parDefaut =
  import.meta.env.VITE_API_URL ||
  `http://${Capacitor.isNativePlatform() ? '10.0.2.2' : location.hostname}:3001/api`;

export const adresseApi = () => localStorage.getItem(CLE_ADRESSE) || parDefaut;

/** Accepte « 192.168.1.10 », « 192.168.1.10:3001 » ou une adresse complète. Vide : valeur par défaut. */
export function definirAdresseApi(saisie: string) {
  let v = saisie.trim().replace(/\/+$/, '');
  if (!v) return localStorage.removeItem(CLE_ADRESSE);
  if (!/^https?:\/\//.test(v)) v = `http://${v}`;
  const url = new URL(v);
  if (!url.port && url.protocol === 'http:') url.port = '3001';
  localStorage.setItem(CLE_ADRESSE, `${url.origin}/api`);
}

export class ErreurApi extends Error {
  constructor(message: string, public statut = 0, public erreurs: Record<string, string> = {}) {
    super(message);
  }
}

let fournirJeton: () => Promise<string | null> = async () => null;
export const definirJeton = (f: typeof fournirJeton) => { fournirJeton = f; };

export async function api<T>(chemin: string, methode = 'GET', corps?: unknown): Promise<T> {
  let reponse: Response;
  try {
    const jeton = await fournirJeton();
    reponse = await fetch(adresseApi() + chemin, {
      method: methode,
      headers: {
        ...(corps ? { 'Content-Type': 'application/json' } : {}),
        ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}),
      },
      body: corps ? JSON.stringify(corps) : undefined,
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new ErreurApi(`Serveur injoignable (${adresseApi()}). Vérifiez le réseau et que l’API est lancée.`);
  }
  if (reponse.status === 204) return undefined as T;
  const donnees = await reponse.json().catch(() => null);
  if (!reponse.ok) throw new ErreurApi(donnees?.message || `Erreur ${reponse.status}.`, reponse.status, donnees?.erreurs);
  return donnees as T;
}
