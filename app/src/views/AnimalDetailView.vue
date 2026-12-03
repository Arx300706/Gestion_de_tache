<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/animaux" text="" /></ion-buttons>
        <ion-title>{{ animal?.nom ?? 'Fiche animal' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="page-large">
        <etat-vide v-if="!animal" message="Animal introuvable." :erreur="erreur" :chargement="chargement" @reessayer="actualiser" />
        <template v-else>
          <div class="fiche">
            <img v-if="animal.image_url" :src="animal.image_url" :alt="animal.nom" class="grande" />
            <div v-else class="grande photo-vide">🐾</div>
            <div class="detail">
              <h1>{{ animal.nom }}</h1>
              <div class="badges">
                <statut-badge :statut="animal.type_annonce" />
                <statut-badge v-if="animal.type_annonce === 'Adoption'" :statut="animal.statut" />
              </div>
              <dl>
                <div><dt>Espèce</dt><dd>{{ animal.espece }}</dd></div>
                <div><dt>Race</dt><dd>{{ animal.race || 'Non précisée' }}</dd></div>
                <div><dt>Sexe</dt><dd>{{ animal.sexe || 'Inconnu' }}</dd></div>
                <div><dt>Âge</dt><dd>{{ animal.age === null ? 'Inconnu' : `${animal.age} an(s)` }}</dd></div>
              </dl>
              <div v-if="ententes.length" class="ententes"><span v-for="c in ententes" :key="c.cle">{{ c.icone }} Ok {{ c.libelle.toLowerCase() }}</span></div>
              <p>📍 {{ animal.localisation }} · 🏠 {{ animal.proprietaire_nom }}</p>
              <p v-if="animal.ma_demande">Ma demande : <statut-badge :statut="animal.ma_demande" /></p>
              <ion-button v-if="peutAdopter" expand="block" color="secondary" :router-link="`/animaux/${animal.id}/adopter`">💌 Rencontrer cet animal</ion-button>
              <ion-button v-if="animal.ma_demande" expand="block" fill="outline" router-link="/demandes">Voir la réponse</ion-button>
              <ion-button v-if="animal.est_proprietaire || animal.est_adoptant" expand="block" :router-link="`/animaux/${animal.id}/suivi`">📋 Suivi</ion-button>
              <template v-if="animal.est_proprietaire">
                <ion-button expand="block" router-link="/demandes" fill="outline">Voir les demandes</ion-button>
                <ion-button expand="block" fill="outline" :router-link="`/animaux/${animal.id}/modifier`">Modifier</ion-button>
                <ion-button expand="block" fill="clear" color="danger" @click="supprimer">Supprimer</ion-button>
              </template>
            </div>
          </div>
          <section class="histoire">
            <h2>En savoir plus sur {{ animal.nom }}</h2>
            <p class="texte">{{ animal.description || 'Pas encore de description.' }}</p>
          </section>
          <template v-if="autres.length">
            <h2 class="titre-autres">Ils cherchent aussi un foyer</h2>
            <div class="grille"><animal-card v-for="a in autres" :key="a.id" :animal="a" /></div>
          </template>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar, onIonViewWillEnter, useIonRouter } from '@ionic/vue';
import AnimalCard from '@/components/AnimalCard.vue';
import EtatVide from '@/components/EtatVide.vue';
import StatutBadge from '@/components/StatutBadge.vue';
import { supprimerAnimal, useAnimal, useAnimaux } from '@/composables/useAnimaux';
import { COMPATIBILITES } from '@/types';
import { confirmer, informer, signaler } from '@/utils/ui';

const id = String(useRoute().params.id);
const router = useIonRouter();
const { animal, chargement, erreur, lire } = useAnimal();
const liste = useAnimaux();
const actualiser = () => { lire(id); liste.lister({ type_annonce: 'Adoption' }); };
onIonViewWillEnter(actualiser);

const autres = computed(() => liste.animaux.value.filter((a) => String(a.id) !== id && a.statut !== 'Adopté').slice(0, 4));
const ententes = computed(() => COMPATIBILITES.filter((c) => animal.value?.[c.cle]));
const peutAdopter = computed(() => {
  const a = animal.value!;
  return !a.est_proprietaire && a.type_annonce === 'Adoption' && a.statut !== 'Adopté' && a.ma_demande !== 'En attente';
});

async function supprimer() {
  if (!(await confirmer('Supprimer l’annonce ?', 'Les demandes et le suivi seront aussi supprimés.', 'Supprimer'))) return;
  try {
    await supprimerAnimal(animal.value!.id);
    informer('Annonce supprimée.');
    router.replace('/animaux');
  } catch (e) { signaler(e); }
}
</script>

<style scoped>
.fiche { display: grid; gap: 0; }
.grande { width: 100%; aspect-ratio: 1; max-height: 70vh; object-fit: cover; display: block; }
.detail { padding: 18px; }
h1 { margin: 0; font-size: 34px; font-weight: 800; text-transform: uppercase; color: var(--ion-color-primary); }
h2 { font-size: 19px; font-weight: 800; }
dl { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 18px 0; }
dl div { padding: 12px; background: #fff; border-radius: 14px; box-shadow: 0 2px 10px rgba(20, 40, 36, 0.07); }
dt { font-size: 11px; text-transform: uppercase; color: #7a817f; }
dd { margin: 4px 0 0; font-weight: 700; }
.ententes { display: flex; flex-wrap: wrap; gap: 8px; }
.ententes span { padding: 7px 12px; border-radius: 999px; background: rgba(var(--ion-color-primary-rgb), 0.11); font-size: 13px; font-weight: 700; }
.histoire { padding: 0 18px; }
.titre-autres { margin: 28px 16px 0; }
@media (min-width: 820px) {
  .fiche { grid-template-columns: 1.1fr 1fr; padding: 18px; align-items: start; }
  .grande { border-radius: 22px; }
}
</style>
