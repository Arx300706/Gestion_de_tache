<template>
  <div class="ion-padding-vertical">
    <img v-if="modelValue" :src="modelValue" alt="Photo choisie" class="photo" />
    <input ref="champ" type="file" accept="image/*" hidden @change="choisir" />
    <ion-button expand="block" fill="outline" :disabled="envoi" @click="champ?.click()">
      <ion-spinner v-if="envoi" />
      <template v-else>📷 {{ modelValue ? 'Changer la photo' : 'Ajouter une photo' }}</template>
    </ion-button>
    <ion-button v-if="modelValue" expand="block" fill="clear" color="danger" @click="$emit('update:modelValue', '')">Retirer</ion-button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { IonButton, IonSpinner } from '@ionic/vue';
import { envoyerPhoto } from '@/services/firebase';
import { signaler } from '@/utils/ui';

defineProps<{ modelValue: string }>();
const emit = defineEmits<{ 'update:modelValue': [url: string]; occupe: [valeur: boolean] }>();
const champ = ref<HTMLInputElement>();
const envoi = ref(false);

async function choisir() {
  const fichier = champ.value?.files?.[0];
  if (!fichier) return;
  envoi.value = true;
  emit('occupe', true);
  try {
    emit('update:modelValue', await envoyerPhoto(fichier));
  } catch (e) {
    signaler(e);
  } finally {
    envoi.value = false;
    emit('occupe', false);
    champ.value!.value = '';
  }
}
</script>
