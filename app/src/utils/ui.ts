import { alertController, toastController } from '@ionic/vue';
import { adresseApi, definirAdresseApi } from '@/services/api';

export async function informer(message: string, couleur = 'success') {
  (await toastController.create({ message, color: couleur, duration: 2500, position: 'bottom' })).present();
}

export const signaler = (e: unknown) => informer((e as Error).message, 'danger');

export async function confirmer(header: string, message: string, action = 'Confirmer') {
  const alerte = await alertController.create({
    header, message,
    buttons: [{ text: 'Annuler', role: 'cancel' }, { text: action, role: 'confirm' }],
  });
  await alerte.present();
  return (await alerte.onDidDismiss()).role === 'confirm';
}

/** Permet de changer l'adresse de l'API sans reconstruire l'APK. Renvoie true si elle a été enregistrée. */
export async function reglerServeur() {
  const alerte = await alertController.create({
    header: 'Adresse du serveur',
    message: 'IP du PC qui lance l’API. Laisser vide pour la valeur par défaut.',
    inputs: [{ name: 'adresse', value: adresseApi(), placeholder: '192.168.1.10:3001' }],
    buttons: [{ text: 'Annuler', role: 'cancel' }, { text: 'Enregistrer', role: 'confirm' }],
  });
  await alerte.present();
  const { role, data } = await alerte.onDidDismiss();
  if (role !== 'confirm') return false;
  try {
    definirAdresseApi(data.values.adresse);
    return true;
  } catch {
    await signaler(new Error('Adresse invalide.'));
    return false;
  }
}
