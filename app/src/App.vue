<template>
  <ion-app>
    <ion-router-outlet />
  </ion-app>
</template>

<script setup lang="ts">
import { watch } from 'vue';
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import { useAuth } from '@/composables/useAuth';
import { activerNotifications } from '@/utils/notifications';

const { utilisateur } = useAuth();
watch(() => utilisateur.value?.id, (id) => { if (id) activerNotifications().catch(console.error); }, { immediate: true });
</script>
