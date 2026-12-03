<template>
  <ion-card>
    <img v-if="suivi.image_url" :src="suivi.image_url" :alt="suivi.type" class="photo" />
    <ion-card-header>
      <ion-card-title>{{ icones[suivi.type] }} {{ suivi.type }}</ion-card-title>
      <ion-card-subtitle>{{ formaterDate(suivi.date) }} · {{ suivi.auteur_nom }}</ion-card-subtitle>
    </ion-card-header>
    <ion-card-content>
      <p class="texte">{{ suivi.note }}</p>
      <template v-if="suivi.est_auteur">
        <ion-button fill="clear" @click="$emit('modifier')">Modifier</ion-button>
        <ion-button fill="clear" color="danger" @click="$emit('supprimer')">Supprimer</ion-button>
      </template>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle } from '@ionic/vue';
import { formaterDate } from '@/utils/date';
import type { Suivi } from '@/types';

defineProps<{ suivi: Suivi }>();
defineEmits<{ modifier: []; supprimer: [] }>();
const icones = { Vaccin: '💉', Visite: '🩺', Santé: '❤️', Nouvelles: '📰' };
</script>
