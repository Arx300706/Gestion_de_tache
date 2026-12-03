<template>
  <page-simple titre="Mon profil">
    <div class="ion-padding">
      <ion-item><ion-input v-model="nom" label="Nom" label-placement="stacked" /></ion-item>
      <p>✉️ {{ utilisateur?.email }}</p>
      <ion-button expand="block" @click="enregistrer">Enregistrer</ion-button>
      <ion-button expand="block" fill="outline" router-link="/demandes">Mes demandes</ion-button>
      <ion-button expand="block" fill="clear" color="danger" @click="quitter">Se déconnecter</ion-button>
    </div>
    <h2 class="ion-padding-horizontal">Mes annonces</h2>
    <etat-vide v-if="miens.erreur.value || !miens.animaux.value.length" message="Aucune annonce." :erreur="miens.erreur.value" :chargement="miens.chargement.value" @reessayer="actualiser" />
    <animal-card v-for="a in miens.animaux.value" :key="a.id" :animal="a" />
    <template v-if="adoptes.animaux.value.length">
      <h2 class="ion-padding-horizontal">Mes adoptions</h2>
      <animal-card v-for="a in adoptes.animaux.value" :key="a.id" :animal="a" />
    </template>
  </page-simple>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { IonButton, IonInput, IonItem, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import PageSimple from '@/components/PageSimple.vue';
import AnimalCard from '@/components/AnimalCard.vue';
import EtatVide from '@/components/EtatVide.vue';
import { useAnimaux } from '@/composables/useAnimaux';
import { useAuth } from '@/composables/useAuth';
import { informer, signaler } from '@/utils/ui';

const { utilisateur, deconnecter, renommer } = useAuth();
const router = useIonRouter();
const miens = useAnimaux();
const adoptes = useAnimaux();
const nom = ref('');

const actualiser = () => { miens.lister({ miens: '1' }); adoptes.lister({ adoptes: '1' }); };
onIonViewWillEnter(() => { nom.value = utilisateur.value?.nom ?? ''; actualiser(); });

async function enregistrer() {
  try { await renommer(nom.value); informer('Profil mis à jour.'); } catch (e) { signaler(e); }
}
async function quitter() {
  await deconnecter();
  router.replace('/animaux');
}
</script>
