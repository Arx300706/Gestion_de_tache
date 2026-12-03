<template>
  <page-simple titre="Suivi">
    <form class="ion-padding" @submit.prevent="enregistrer">
      <h2>{{ enModification ? 'Modifier le suivi' : 'Ajouter un suivi' }}</h2>
      <ion-list>
        <ion-item>
          <ion-select v-model="saisie.type" label="Type">
            <ion-select-option v-for="t in TYPES_SUIVI" :key="t" :value="t">{{ t }}</ion-select-option>
          </ion-select>
        </ion-item>
        <ion-item><ion-input v-model="saisie.date" type="date" label="Date" label-placement="stacked" /></ion-item>
        <p v-if="erreurs.date" class="erreur-champ">{{ erreurs.date }}</p>
        <ion-item><ion-textarea v-model="saisie.note" label="Note" label-placement="stacked" :auto-grow="true" :rows="3" /></ion-item>
        <p v-if="erreurs.note" class="erreur-champ">{{ erreurs.note }}</p>
      </ion-list>
      <photo-picker v-model="saisie.image_url" @occupe="photoEnCours = $event" />
      <ion-button type="submit" expand="block" :disabled="envoi || photoEnCours">Enregistrer</ion-button>
      <ion-button v-if="enModification" expand="block" fill="clear" @click="reinitialiser">Annuler</ion-button>
    </form>
    <h2 class="ion-padding-horizontal">Historique</h2>
    <etat-vide v-if="erreur || !suivis.length" message="Aucun suivi pour le moment." :erreur="erreur" :chargement="chargement" @reessayer="actualiser" />
    <suivi-item v-for="s in suivis" :key="s.id" :suivi="s" @modifier="modifier(s)" @supprimer="supprimer(s)" />
  </page-simple>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { IonButton, IonInput, IonItem, IonList, IonSelect, IonSelectOption, IonTextarea, onIonViewWillEnter } from '@ionic/vue';
import PageSimple from '@/components/PageSimple.vue';
import PhotoPicker from '@/components/PhotoPicker.vue';
import EtatVide from '@/components/EtatVide.vue';
import SuiviItem from '@/components/SuiviItem.vue';
import { ajouterSuivi, modifierSuivi, supprimerSuivi, useSuivis } from '@/composables/useSuivis';
import { ErreurApi } from '@/services/api';
import { TYPES_SUIVI, type SaisieSuivi, type Suivi } from '@/types';
import { aujourdhui } from '@/utils/date';
import { confirmer, informer, signaler } from '@/utils/ui';

const id = String(useRoute().params.id);
const { suivis, chargement, erreur, lister } = useSuivis();
const vide = (): SaisieSuivi => ({ type: 'Nouvelles', date: aujourdhui(), note: '', image_url: '' });
const saisie = ref(vide());
const enModification = ref<number | null>(null);
const erreurs = ref<Record<string, string>>({});
const envoi = ref(false);
const photoEnCours = ref(false);

const actualiser = () => lister(id);
function reinitialiser() { saisie.value = vide(); enModification.value = null; erreurs.value = {}; }
onIonViewWillEnter(() => { reinitialiser(); actualiser(); });

function modifier({ id: numero, type, date, note, image_url }: Suivi) {
  enModification.value = numero;
  saisie.value = { type, date, note, image_url };
  document.querySelector<HTMLIonContentElement>('.ion-page:not(.ion-page-hidden) ion-content')?.scrollToTop(300);
}

async function enregistrer() {
  envoi.value = true;
  erreurs.value = {};
  try {
    await (enModification.value ? modifierSuivi(enModification.value, saisie.value) : ajouterSuivi(id, saisie.value));
    informer('Suivi enregistré.');
    reinitialiser();
    await actualiser();
  } catch (e) {
    if (e instanceof ErreurApi) erreurs.value = e.erreurs;
    signaler(e);
  } finally {
    envoi.value = false;
  }
}

async function supprimer(s: Suivi) {
  if (!(await confirmer('Supprimer ce suivi ?', 'Cette action est définitive.', 'Supprimer'))) return;
  try {
    await supprimerSuivi(s.id);
    if (enModification.value === s.id) reinitialiser();
    await actualiser();
  } catch (e) { signaler(e); }
}
</script>
