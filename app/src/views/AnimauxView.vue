<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>🐾 Adopte Animaux</ion-title>
        <ion-buttons slot="end">
          <ion-button v-if="connecte" router-link="/demandes" aria-label="Demandes"><ion-icon slot="icon-only" :icon="mailOutline" /></ion-button>
          <ion-button :router-link="connecte ? '/profil' : '/connexion'" aria-label="Profil"><ion-icon slot="icon-only" :icon="personCircleOutline" /></ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-refresher slot="fixed" @ionRefresh="rafraichir"><ion-refresher-content /></ion-refresher>
      <div class="page-large">
        <section class="accueil">
          <h1>Ils attendent une belle histoire</h1>
          <p>Trouvez votre futur compagnon et envoyez votre demande en quelques secondes.</p>
        </section>

        <section class="filtres">
          <ion-searchbar v-model="filtres.q" placeholder="Nom, race, caractère…" :debounce="300" @ionInput="actualiser" />
          <div class="puces">
            <button v-for="e in ESPECES" :key="e.valeur" type="button" :class="{ actif: filtres.espece === e.valeur }" @click="choisirEspece(e.valeur)">{{ e.libelle }}</button>
          </div>
          <ion-segment v-model="filtres.type_annonce" @ionChange="actualiser">
            <ion-segment-button value="">Tous</ion-segment-button>
            <ion-segment-button v-for="t in TYPES_ANNONCE" :key="t" :value="t">{{ t }}</ion-segment-button>
          </ion-segment>
          <ion-button fill="clear" size="small" @click="plus = !plus">{{ plus ? 'Moins de filtres' : 'Plus de filtres' }}</ion-button>
          <div v-if="plus" class="avances">
            <ion-item>
              <ion-select v-model="filtres.sexe" label="Sexe" interface="popover" @ionChange="actualiser">
                <ion-select-option value="">Indifférent</ion-select-option>
                <ion-select-option value="Femelle">Femelle</ion-select-option>
                <ion-select-option value="Mâle">Mâle</ion-select-option>
              </ion-select>
            </ion-item>
            <ion-item><ion-input v-model="filtres.localisation" label="Lieu" placeholder="Ville, quartier" :debounce="300" @ionInput="actualiser" /></ion-item>
            <ion-item v-for="c in COMPATIBILITES" :key="c.cle">
              <ion-toggle :checked="filtres[c.cle] === '1'" @ionChange="basculer(c.cle, $event.detail.checked)">{{ c.icone }} Ok {{ c.libelle.toLowerCase() }}</ion-toggle>
            </ion-item>
          </div>
        </section>

        <etat-vide v-if="chargement && !animaux.length || erreur || !animaux.length" message="Aucun animal ne correspond à votre recherche." :erreur="erreur" :chargement="chargement" @reessayer="actualiser" />
        <template v-else>
          <h2 class="compteur">{{ animaux.length }} {{ animaux.length > 1 ? 'animaux' : 'animal' }}</h2>
          <div class="grille"><animal-card v-for="a in animaux" :key="a.id" :animal="a" /></div>
        </template>
      </div>
      <ion-fab v-if="connecte" slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button color="secondary" router-link="/animaux/nouveau" aria-label="Publier un animal"><ion-icon :icon="add" /></ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import {
  IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonInput, IonItem, IonPage, IonRefresher,
  IonRefresherContent, IonSearchbar, IonSegment, IonSegmentButton, IonSelect, IonSelectOption, IonTitle, IonToggle, IonToolbar, onIonViewWillEnter,
} from '@ionic/vue';
import { add, mailOutline, personCircleOutline } from 'ionicons/icons';
import AnimalCard from '@/components/AnimalCard.vue';
import EtatVide from '@/components/EtatVide.vue';
import { useAnimaux } from '@/composables/useAnimaux';
import { useAuth } from '@/composables/useAuth';
import { COMPATIBILITES, TYPES_ANNONCE } from '@/types';

const ESPECES = [
  { valeur: '', libelle: '🐾 Tous' },
  { valeur: 'Chien', libelle: '🐶 Chiens' },
  { valeur: 'Chat', libelle: '🐱 Chats' },
  { valeur: 'Lapin', libelle: '🐰 Lapins' },
];

const { connecte } = useAuth();
const { animaux, chargement, erreur, lister } = useAnimaux();
const filtres = reactive({ q: '', type_annonce: '', espece: '', localisation: '', sexe: '', ok_enfants: '', ok_chiens: '', ok_chats: '' });
const plus = ref(false);

const actualiser = () => lister({ ...filtres });
function choisirEspece(valeur: string) { filtres.espece = valeur; actualiser(); }
function basculer(cle: 'ok_enfants' | 'ok_chiens' | 'ok_chats', coche: boolean) { filtres[cle] = coche ? '1' : ''; actualiser(); }
async function rafraichir(e: CustomEvent) {
  await actualiser();
  (e.target as HTMLIonRefresherElement).complete();
}
onIonViewWillEnter(actualiser);
</script>

<style scoped>
.accueil { padding: 56px 22px 64px; color: #fff; background: linear-gradient(100deg, rgba(8, 40, 37, 0.85), rgba(8, 40, 37, 0.15)), url('/accueil.jpg') center 30% / cover; }
.accueil h1 { margin: 0; max-width: 460px; font-size: clamp(28px, 6vw, 46px); font-weight: 800; line-height: 1.1; }
.accueil p { margin: 12px 0 0; max-width: 340px; font-size: 15px; }
.filtres { position: relative; margin: -32px 12px 0; padding: 8px; background: #fff; border-radius: 20px; box-shadow: 0 10px 30px rgba(20, 40, 36, 0.14); text-align: center; }
.puces { display: flex; gap: 8px; overflow-x: auto; padding: 4px 8px 12px; }
.puces button { flex: 1 0 auto; padding: 10px 16px; border: 1.5px solid #dfe5e3; border-radius: 999px; background: #fff; color: #26302e; font-weight: 700; font-size: 14px; }
.puces button.actif { background: var(--ion-color-primary); border-color: var(--ion-color-primary); color: #fff; }
.avances { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); text-align: left; }
.compteur { margin: 22px 16px 0; font-size: 18px; font-weight: 800; }
</style>
