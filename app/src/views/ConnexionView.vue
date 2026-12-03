<template>
  <page-simple :titre="inscription ? 'Inscription' : 'Connexion'">
    <form class="ion-padding" @submit.prevent="valider">
      <p v-if="modeDemo">🧪 <strong>Mode démo</strong> : saisissez seulement un e-mail (et votre nom la première fois).</p>
      <ion-list>
        <ion-item v-if="modeDemo || inscription"><ion-input v-model="nom" label="Nom" label-placement="stacked" autocomplete="name" /></ion-item>
        <ion-item><ion-input v-model="email" type="email" label="E-mail" label-placement="stacked" autocomplete="email" required /></ion-item>
        <ion-item v-if="!modeDemo"><ion-input v-model="motDePasse" type="password" label="Mot de passe" label-placement="stacked" required /></ion-item>
      </ion-list>
      <ion-button type="submit" expand="block" :disabled="envoi">{{ inscription ? 'Créer mon compte' : 'Se connecter' }}</ion-button>
      <ion-button v-if="!modeDemo" expand="block" fill="clear" @click="inscription = !inscription">
        {{ inscription ? 'J’ai déjà un compte' : 'Créer un compte' }}
      </ion-button>
      <ion-button expand="block" fill="clear" color="medium" @click="reglerServeur">⚙️ Adresse du serveur</ion-button>
    </form>
  </page-simple>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { IonButton, IonInput, IonItem, IonList, useIonRouter } from '@ionic/vue';
import PageSimple from '@/components/PageSimple.vue';
import { useAuth } from '@/composables/useAuth';
import { reglerServeur, signaler } from '@/utils/ui';

const { connecter, modeDemo } = useAuth();
const route = useRoute();
const router = useIonRouter();
const nom = ref('');
const email = ref('');
const motDePasse = ref('');
const inscription = ref(false);
const envoi = ref(false);

async function valider() {
  if (!/^[^\s@]+@[^\s@]+$/.test(email.value.trim())) return signaler(new Error('Saisissez un e-mail valide.'));
  envoi.value = true;
  try {
    await connecter(email.value, motDePasse.value, nom.value, inscription.value);
    const retour = typeof route.query.retour === 'string' && route.query.retour.startsWith('/') ? route.query.retour : '/animaux';
    router.replace(retour);
    nom.value = email.value = motDePasse.value = '';
  } catch (e) {
    signaler(e);
  } finally {
    envoi.value = false;
  }
}
</script>
