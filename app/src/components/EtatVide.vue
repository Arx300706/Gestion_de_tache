<template>
  <div class="ion-text-center ion-padding">
    <ion-spinner v-if="chargement" />
    <template v-else>
      <div style="font-size: 48px">{{ erreur ? '📡' : '🐾' }}</div>
      <p>{{ erreur || message }}</p>
      <ion-button v-if="erreur" fill="outline" @click="$emit('reessayer')">Réessayer</ion-button>
      <ion-button v-if="erreur" fill="clear" @click="regler">⚙️ Adresse du serveur</ion-button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { IonButton, IonSpinner } from '@ionic/vue';
import { reglerServeur } from '@/utils/ui';

defineProps<{ message: string; erreur?: string; chargement?: boolean }>();
const emit = defineEmits<{ reessayer: [] }>();

async function regler() {
  if (await reglerServeur()) emit('reessayer');
}
</script>
