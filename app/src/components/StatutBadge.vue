<template><ion-badge :color="couleurs[statut] ?? 'medium'">{{ statut }}</ion-badge></template>

<script setup lang="ts">
import { IonBadge } from '@ionic/vue';

defineProps<{ statut: string }>();
const couleurs: Record<string, string> = {
  Disponible: 'success', Réservé: 'warning', Adopté: 'tertiary',
  'En attente': 'warning', Acceptée: 'success', Refusée: 'danger',
  Perdu: 'danger', Trouvé: 'secondary', Adoption: 'primary',
};
</script>
