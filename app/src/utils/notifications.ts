import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { api } from '@/services/api';
import { informer } from './ui';

let ecoute = false;

/** Sans google-services.json, l'enregistrement ferait planter l'application : d'où VITE_PUSH_ENABLED. */
export async function activerNotifications() {
  if (!Capacitor.isNativePlatform() || import.meta.env.VITE_PUSH_ENABLED !== 'true') return;
  if (!ecoute) {
    ecoute = true;
    await PushNotifications.addListener('registration', (t) => {
      api('/utilisateurs/moi', 'PUT', { fcm_token: t.value }).catch(() => {});
    });
    await PushNotifications.addListener('pushNotificationReceived', (n) => {
      informer(`${n.title} : ${n.body}`, 'primary');
    });
  }
  if ((await PushNotifications.requestPermissions()).receive === 'granted') await PushNotifications.register();
}
