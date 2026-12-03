<template>
  <ion-card button class="carte" :router-link="`/animaux/${animal.id}`">
    <div class="cadre">
      <img v-if="animal.image_url" :src="animal.image_url" :alt="animal.nom" loading="lazy" />
      <div v-else class="photo-vide vide">🐾</div>
      <statut-badge v-if="etiquette" class="etiquette" :statut="etiquette" />
    </div>
    <div class="infos">
      <h3>{{ animal.nom }}</h3>
      <p class="fort">{{ resume }}</p>
      <p>{{ animal.race || animal.espece }}</p>
      <p>📍 {{ animal.localisation }}</p>
    </div>
  </ion-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonCard } from '@ionic/vue';
import StatutBadge from './StatutBadge.vue';
import { resumeAnimal } from '@/utils/animal';
import type { Animal } from '@/types';

const props = defineProps<{ animal: Animal }>();
const resume = computed(() => resumeAnimal(props.animal));
const etiquette = computed(() => {
  const a = props.animal;
  if (a.type_annonce !== 'Adoption') return a.type_annonce;
  return a.statut === 'Disponible' ? '' : a.statut;
});
</script>

<style scoped>
.carte { display: flex; flex-direction: column; text-align: left; }
.cadre { position: relative; aspect-ratio: 4 / 5; overflow: hidden; }
.cadre img, .vide { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.35s; }
.carte:hover img { transform: scale(1.05); }
.etiquette { position: absolute; top: 10px; left: 10px; padding: 6px 10px; border-radius: 999px; }
.infos { padding: 12px 14px 14px; }
h3 { margin: 0 0 4px; font-size: 17px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: var(--ion-color-primary); }
p { margin: 2px 0 0; font-size: 13px; color: #6b716f; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.fort { color: #26302e; font-weight: 600; }
</style>
