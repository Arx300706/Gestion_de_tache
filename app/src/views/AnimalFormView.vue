<template>
  <page-simple :titre="id ? 'Modifier l’annonce' : 'Publier un animal'">
    <etat-vide v-if="chargement || erreur" message="" :erreur="erreur" :chargement="chargement" @reessayer="initialiser" />
    <form v-else class="ion-padding" @submit.prevent="enregistrer">
      <photo-picker v-model="saisie.image_url" @occupe="photoEnCours = $event" />
      <ion-list>
        <ion-item><ion-input v-model="saisie.nom" label="Nom" label-placement="stacked" /></ion-item>
        <p v-if="erreurs.nom" class="erreur-champ">{{ erreurs.nom }}</p>
        <ion-item><ion-input v-model="saisie.espece" label="Espèce" label-placement="stacked" placeholder="Chien, chat…" /></ion-item>
        <p v-if="erreurs.espece" class="erreur-champ">{{ erreurs.espece }}</p>
        <ion-item><ion-input v-model="saisie.race" label="Race (facultatif)" label-placement="stacked" /></ion-item>
        <ion-item>
          <ion-select v-model="saisie.sexe" label="Sexe">
            <ion-select-option v-for="s in SEXES" :key="s" :value="s">{{ s }}</ion-select-option>
          </ion-select>
        </ion-item>
        <ion-item v-for="c in COMPATIBILITES" :key="c.cle">
          <ion-toggle v-model="saisie[c.cle]">{{ c.icone }} S’entend avec les {{ c.libelle.toLowerCase() }}</ion-toggle>
        </ion-item>
        <ion-item><ion-input v-model="saisie.age" type="number" inputmode="decimal" min="0" label="Âge (années, facultatif)" label-placement="stacked" /></ion-item>
        <p v-if="erreurs.age" class="erreur-champ">{{ erreurs.age }}</p>
        <ion-item>
          <ion-select v-model="saisie.type_annonce" label="Type d’annonce">
            <ion-select-option v-for="t in TYPES_ANNONCE" :key="t" :value="t">{{ t }}</ion-select-option>
          </ion-select>
        </ion-item>
        <p v-if="erreurs.type_annonce" class="erreur-champ">{{ erreurs.type_annonce }}</p>
        <ion-item><ion-input v-model="saisie.localisation" label="Lieu" label-placement="stacked" /></ion-item>
        <p v-if="erreurs.localisation" class="erreur-champ">{{ erreurs.localisation }}</p>
        <ion-item><ion-textarea v-model="saisie.description" label="Description" label-placement="stacked" :auto-grow="true" :rows="3" /></ion-item>
        <p v-if="erreurs.description || erreurs.image_url" class="erreur-champ">{{ erreurs.description || erreurs.image_url }}</p>
      </ion-list>
      <ion-button type="submit" expand="block" :disabled="envoi || photoEnCours">Enregistrer</ion-button>
    </form>
  </page-simple>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { IonButton, IonInput, IonItem, IonList, IonSelect, IonSelectOption, IonTextarea, IonToggle, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import PageSimple from '@/components/PageSimple.vue';
import PhotoPicker from '@/components/PhotoPicker.vue';
import EtatVide from '@/components/EtatVide.vue';
import { lireAnimal, modifierAnimal, publierAnimal } from '@/composables/useAnimaux';
import { ErreurApi } from '@/services/api';
import { COMPATIBILITES, SEXES, TYPES_ANNONCE, type SaisieAnimal } from '@/types';
import { informer, signaler } from '@/utils/ui';

const id = useRoute().params.id as string | undefined;
const router = useIonRouter();
const vide = (): SaisieAnimal => ({ nom: '', espece: '', age: null, description: '', type_annonce: 'Adoption', localisation: '', image_url: '', sexe: 'Inconnu', race: '', ok_enfants: false, ok_chiens: false, ok_chats: false });
const saisie = ref(vide());
const erreurs = ref<Record<string, string>>({});
const envoi = ref(false);
const photoEnCours = ref(false);
const chargement = ref(false);
const erreur = ref('');

async function initialiser() {
  saisie.value = vide();
  erreurs.value = {};
  erreur.value = '';
  if (!id) return;
  chargement.value = true;
  try {
    const a = await lireAnimal(id);
    const { nom, espece, age, description, type_annonce, localisation, image_url } = a;
    saisie.value = { ...vide(), nom, espece, age, description, type_annonce, localisation, image_url,
      sexe: a.sexe ?? 'Inconnu', race: a.race ?? '', ok_enfants: !!a.ok_enfants, ok_chiens: !!a.ok_chiens, ok_chats: !!a.ok_chats };
  } catch (e) {
    erreur.value = (e as Error).message;
  } finally {
    chargement.value = false;
  }
}
onIonViewWillEnter(initialiser);

async function enregistrer() {
  envoi.value = true;
  erreurs.value = {};
  try {
    const animal = await (id ? modifierAnimal(id, saisie.value) : publierAnimal(saisie.value));
    informer('Annonce enregistrée.');
    router.replace(`/animaux/${animal.id}`);
  } catch (e) {
    if (e instanceof ErreurApi) erreurs.value = e.erreurs;
    signaler(e);
  } finally {
    envoi.value = false;
  }
}
</script>
