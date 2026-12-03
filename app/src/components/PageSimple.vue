<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/animaux" text="" /></ion-buttons>
        <ion-title>{{ titre }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="page"><slot /></div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';

defineProps<{ titre: string }>();
</script>
