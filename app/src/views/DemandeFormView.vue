<template>
  <page-simple titre="Demande d’adoption">
    <form class="ion-padding" @submit.prevent="envoyer">
      <div v-if="animal" class="resume">
        <img v-if="animal.image_url" :src="animal.image_url" :alt="animal.nom" />
        <div><h2>{{ animal.nom }}</h2><p>{{ animal.race || animal.espece }} · {{ animal.localisation }}</p></div>
      </div>
      <p>Présentez-vous, décrivez votre logement et expliquez pourquoi vous souhaitez adopter cet animal.</p>
      <ion-item><ion-input v-model="telephone" type="tel" label="Téléphone (facultatif)" label-placement="stacked" autocomplete="tel" /></ion-item>
      <p v-if="erreurs.telephone" class="erreur-champ">{{ erreurs.telephone }}</p>
      <ion-item><ion-textarea v-model="message" label="Votre message" label-placement="stacked" :auto-grow="true" :rows="5" :maxlength="1000" :counter="true" /></ion-item>
      <p v-if="erreurs.message" class="erreur-champ">{{ erreurs.message }}</p>
      <ion-button type="submit" expand="block" color="secondary" :disabled="envoi">Envoyer ma demande</ion-button>
    </form>
  </page-simple>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { IonButton, IonInput, IonItem, IonTextarea, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import PageSimple from '@/components/PageSimple.vue';
import { useAnimal } from '@/composables/useAnimaux';
import { demanderAdoption } from '@/composables/useDemandes';
import { ErreurApi } from '@/services/api';
import { informer, signaler } from '@/utils/ui';

const id = String(useRoute().params.id);
const router = useIonRouter();
const { animal, lire } = useAnimal();
const message = ref('');
const telephone = ref('');
const erreurs = ref<Record<string, string>>({});
const envoi = ref(false);
onIonViewWillEnter(() => { message.value = ''; erreurs.value = {}; lire(id); });

async function envoyer() {
  envoi.value = true;
  erreurs.value = {};
  try {
    await demanderAdoption(id, message.value, telephone.value);
    informer('Demande envoyée.');
    router.replace('/demandes');
  } catch (e) {
    if (e instanceof ErreurApi) erreurs.value = e.erreurs;
    signaler(e);
  } finally {
    envoi.value = false;
  }
}
</script>

<style scoped>
.resume { display: flex; gap: 14px; align-items: center; padding: 12px; background: #fff; border-radius: 18px; }
.resume img { width: 84px; height: 84px; object-fit: cover; border-radius: 14px; }
.resume h2 { margin: 0; font-weight: 800; }
.resume p { margin: 4px 0 0; }
</style>
