<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>{{ demande.animal_nom }}</ion-card-title>
      <ion-card-subtitle><template v-if="recue">{{ demande.demandeur_nom }} · </template>{{ formaterDate(demande.date_demande) }}</ion-card-subtitle>
      <div class="badges"><statut-badge :statut="demande.statut" /></div>
    </ion-card-header>
    <ion-card-content>
      <p class="bulle texte">{{ demande.message }}</p>
      <p v-if="recue && demande.telephone"><a :href="`tel:${demande.telephone}`">📞 {{ demande.telephone }}</a></p>
      <div v-if="demande.reponse" class="bulle reponse">
        <strong>{{ demande.reponse_auto ? '🤖 Réponse automatique' : recue ? '↩️ Votre réponse' : '↩️ Réponse du refuge' }}</strong>
        <p class="texte">{{ demande.reponse }}</p>
      </div>
      <template v-if="recue && demande.statut === 'En attente'">
        <ion-textarea v-model="texte" fill="outline" label="Votre réponse" label-placement="floating" :auto-grow="true" :rows="3" :maxlength="1000" />
        <ion-button :disabled="!texte.trim()" @click="envoyer()">Envoyer le message</ion-button>
        <ion-button color="success" @click="envoyer('Acceptée')">Accepter</ion-button>
        <ion-button color="danger" fill="outline" @click="envoyer('Refusée')">Refuser</ion-button>
      </template>
      <ion-button fill="clear" :router-link="`/animaux/${demande.animal_id}`">Voir l’animal</ion-button>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonTextarea } from '@ionic/vue';
import StatutBadge from './StatutBadge.vue';
import { formaterDate } from '@/utils/date';
import type { DemandeAdoption } from '@/types';

defineProps<{ demande: DemandeAdoption; recue?: boolean }>();
const emit = defineEmits<{ repondre: [texte: string, statut: 'Acceptée' | 'Refusée' | undefined, fini: () => void] }>();
const texte = ref('');
const envoyer = (statut?: 'Acceptée' | 'Refusée') => emit('repondre', texte.value.trim(), statut, () => { texte.value = ''; });
</script>

<style scoped>
.bulle { margin: 0 0 10px; padding: 12px 14px; border-radius: 14px; background: #f1f3f2; color: #26302e; }
.reponse { background: rgba(var(--ion-color-primary-rgb), 0.12); margin-left: 20px; }
.reponse p { margin: 4px 0 0; }
ion-textarea { margin: 12px 0; }
</style>
