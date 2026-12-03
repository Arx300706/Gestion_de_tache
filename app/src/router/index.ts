import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import AnimauxView from '@/views/AnimauxView.vue';

const prive = { prive: true };

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/animaux' },
  { path: '/animaux', component: AnimauxView },
  { path: '/animaux/nouveau', component: () => import('@/views/AnimalFormView.vue'), meta: prive },
  { path: '/animaux/:id(\\d+)', component: () => import('@/views/AnimalDetailView.vue') },
  { path: '/animaux/:id(\\d+)/modifier', component: () => import('@/views/AnimalFormView.vue'), meta: prive },
  { path: '/animaux/:id(\\d+)/adopter', component: () => import('@/views/DemandeFormView.vue'), meta: prive },
  { path: '/animaux/:id(\\d+)/suivi', component: () => import('@/views/SuiviView.vue'), meta: prive },
  { path: '/demandes', component: () => import('@/views/DemandesView.vue'), meta: prive },
  { path: '/profil', component: () => import('@/views/ProfilView.vue'), meta: prive },
  { path: '/connexion', component: () => import('@/views/ConnexionView.vue') },
];

const router = createRouter({ history: createWebHistory(import.meta.env.BASE_URL), routes });

router.beforeEach((to) => {
  if (to.meta.prive && !useAuth().connecte.value) return { path: '/connexion', query: { retour: to.fullPath } };
});

export default router;
