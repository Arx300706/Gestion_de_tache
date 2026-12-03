<template>
  <page-simple titre="Demandes">
    <ion-segment v-model="onglet">
      <ion-segment-button value="recues">Reçues ({{ demandes.recues.length }})</ion-segment-button>
      <ion-segment-button value="envoyees">Envoyées ({{ demandes.envoyees.length }})</ion-segment-button>
    </ion-segment>
    <etat-vide v-if="erreur || !demandes[onglet].length" message="Aucune demande." :erreur="erreur" :chargement="chargement" @reessayer="lister" />
    <demande-item v-for="d in demandes[onglet]" :key="d.id" :demande="d" :recue="onglet === 'recues'" @repondre="(texte, statut, fini) => repondre(d, texte, statut, fini)" />
  </page-simple>
</template>

<script setup lang="ts">
import { onUnmounted, ref } from 'vue';
import { IonSegment, IonSegmentButton, onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import PageSimple from '@/components/PageSimple.vue';
import EtatVide from '@/components/EtatVide.vue';
import DemandeItem from '@/components/DemandeItem.vue';
import { repondreDemande, useDemandes } from '@/composables/useDemandes';
import type { DemandeAdoption } from '@/types';
import { confirmer, informer, signaler } from '@/utils/ui';

const { demandes, chargement, erreur, lister } = useDemandes();
const onglet = ref<'recues' | 'envoyees'>('recues');
let minuterie: number | undefined;
const arreter = () => window.clearInterval(minuterie);

// La liste se met à jour seule : les nouvelles demandes et réponses apparaissent sans recharger.
onIonViewWillEnter(async () => {
  arreter();
  minuterie = window.setInterval(lister, 8000);
  await lister();
  if (!demandes.value.recues.length && demandes.value.envoyees.length) onglet.value = 'envoyees';
});
onIonViewWillLeave(arreter);
onUnmounted(arreter);

async function repondre(d: DemandeAdoption, texte: string, statut: 'Acceptée' | 'Refusée' | undefined, fini: () => void) {
  if (statut) {
    const accepter = statut === 'Acceptée';
    const detail = accepter ? 'L’animal sera marqué « Adopté » et les autres demandes refusées.' : 'Cette réponse est définitive.';
    if (!(await confirmer(accepter ? 'Accepter la demande ?' : 'Refuser la demande ?', detail))) return;
  }
  try {
    await repondreDemande(d.id, texte, statut);
    fini();
    informer('Réponse envoyée.');
  } catch (e) { signaler(e); }
  await lister();
}
</script>
