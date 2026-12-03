import { initializeApp } from 'firebase/app';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, type Auth, type User,
} from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const env = import.meta.env;

/** Sans clé Firebase, l'application fonctionne en mode démo. */
export const modeDemo = !env.VITE_FIREBASE_API_KEY;

const application = modeDemo
  ? null
  : initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    });

const auth: Auth | null = application ? getAuth(application) : null;

export function attendreUtilisateur(): Promise<User | null> {
  if (!auth) return Promise.resolve(null);
  return new Promise((ok) => {
    const stop = onAuthStateChanged(auth, (u) => { stop(); ok(u); });
  });
}

export const jetonFirebase = async () => (await auth?.currentUser?.getIdToken()) ?? null;
export const connecterFirebase = (email: string, motDePasse: string) => signInWithEmailAndPassword(auth!, email, motDePasse);
export const inscrireFirebase = (email: string, motDePasse: string) => createUserWithEmailAndPassword(auth!, email, motDePasse);
export const deconnecterFirebase = async () => { if (auth) await signOut(auth); };

function reduire(fichier: File, cote: number): Promise<HTMLCanvasElement> {
  return new Promise((ok, echec) => {
    const url = URL.createObjectURL(fichier);
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, cote / Math.max(img.width, img.height));
      const toile = document.createElement('canvas');
      toile.width = Math.round(img.width * ratio);
      toile.height = Math.round(img.height * ratio);
      toile.getContext('2d')!.drawImage(img, 0, 0, toile.width, toile.height);
      URL.revokeObjectURL(url);
      ok(toile);
    };
    img.onerror = () => { URL.revokeObjectURL(url); echec(new Error('Image illisible.')); };
    img.src = url;
  });
}

/** Firebase Storage, ou image intégrée aux données en mode démo. */
export async function envoyerPhoto(fichier: File): Promise<string> {
  const toile = await reduire(fichier, modeDemo ? 900 : 1600);
  if (!application) return toile.toDataURL('image/jpeg', 0.75);
  const image = await new Promise<Blob>((ok) => toile.toBlob((b) => ok(b!), 'image/jpeg', 0.85));
  const cible = ref(getStorage(application), `photos/${auth!.currentUser!.uid}/${Date.now()}.jpg`);
  await uploadBytes(cible, image, { contentType: 'image/jpeg' });
  return getDownloadURL(cible);
}
