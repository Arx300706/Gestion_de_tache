# 🐾 Todo — Application mobile d’adoption et de suivi des animaux

> **But final** : un APK installé sur un téléphone, qui permet de publier des animaux, de demander à les adopter et de suivre leur évolution.

**👥 Équipe** : Miora · Armando

---

## 🧭 Sommaire

| Étape | Titre | Qui | État |
|:---:|---|---|:---:|
| 0 | 🛠️ Préparer l’environnement | Les deux | 🟨 |
| 1 | 📐 Fixer les règles et le contrat | Les deux | ⬜ |
| 2 | 🔥 Configurer Firebase | Armando | ⬜ |
| 3 | ⚙️ Construire l’API REST | Miora | ✅ |
| 4 | 📱 Construire l’interface | Armando | 🟨 |
| 5 | 🔗 Données et logique de l’app | Miora | ✅ |
| 6 | 🤝 Brancher l’interface | Les deux | 🟨 |
| 7 | 🔔 Notifications | Les deux | 🟨 |
| 8 | 📦 Générer l’APK | Armando | 🟨 |
| 9 | ✅ Vérifier et livrer | Les deux | ⬜ |

> Les étapes **3** et **4** se font en parallèle. On passe à la suite seulement quand la ligne **🏁 Terminé quand** est vraie.
> État : ⬜ à faire · 🟨 en cours · ✅ terminé

---

> 🧪 **État au 2 décembre 2026** : l’application tourne en **mode démo** sur l’émulateur. Restent Firebase, les notifications, l’essai sur un vrai téléphone et les vérifications à deux.

---

## 🏗️ Architecture

```
                 ┌──────────────────────────────┐
                 │     📱 Application mobile     │
                 │   Ionic + Vue + TypeScript   │
                 └──────┬────────────────┬──────┘
                        │                │
             ┌──────────▼─────┐   ┌──────▼───────────────┐
             │  ⚙️ API REST    │   │  🔥 Firebase          │
             │  Animaux       │   │  Authentication      │
             │  Annonces      │──▶│  Storage (photos)    │
             │  Demandes      │   │  Cloud Functions     │
             │  Suivis        │   │  Notifications (FCM) │
             └────────────────┘   └──────────────────────┘
                        │
                 ┌──────▼───────────────────────┐
                 │ 🤖 Capacitor + Android Studio │
                 │             → APK            │
                 └──────────────────────────────┘
```

> ⚠️ **Règle d’or** : une donnée n’est enregistrée qu’à un seul endroit.
> L’**API** garde les utilisateurs, animaux, demandes et suivis. **Firebase** gère la connexion, les photos et les notifications.

---

## 👥 Répartition

| Personne | Rôle | Fichiers |
|---|---|---|
| **Miora** | API, données, Cloud Function | `api/`, `functions/`, `app/src/types`, `services`, `composables`, `utils` |
| **Armando** | Firebase, interface, APK | `app/` (config, thème, routeur), `components`, `views`, Android |

**Pour travailler sans se gêner** :

- Chacun modifie seulement ses fichiers.
- Une branche Git par personne (`miora/api`, `armando/interface`), fusionnée dans `main` à la fin de chaque étape.
- Le contrat de l’étape 1 ne se change qu’à deux.
- Tant que l’API n’est pas prête, l’interface utilise des données factices.

---

## 🛠️ Étape 0 — Préparer l’environnement · *Les deux*

- [x] Installer Node.js ≥ 22.12 (`node -v`).
- [ ] Cloner le dépôt et créer sa branche.
- [x] **Armando** : installer Android Studio (SDK, émulateur) et un JDK.
- [ ] **Armando** : activer le débogage USB sur le téléphone.
- [ ] **Miora** : noter l’IP locale du PC qui fera tourner l’API (`ip a`).
- [x] **Miora** : créer `.gitignore` : `node_modules/`, `dist/`, `android/`, `.env`, `api/data.json`, `api/serviceAccountKey.json`.

🏁 **Terminé quand** : les deux PC lancent Node, et Android Studio s’ouvre.

---

## 📐 Étape 1 — Règles et contrat · *Les deux*

### 🗂️ Modèle de données

| 👤 Utilisateur | 🐶 Animal | 💌 DemandeAdoption | 📋 Suivi |
|---|---|---|---|
| `id` | `id` | `id` | `id` |
| `firebase_uid` | `utilisateur_id` | `animal_id` | `animal_id` |
| `nom` | `nom` | `utilisateur_id` | `utilisateur_id` |
| `email` | `espece` | `message` | `type` |
| `fcm_token` | `age` | `statut` | `date` |
| | `description` | `date_demande` | `note` |
| | `type_annonce` | | `image_url` |
| | `statut` | | |
| | `image_url` | | |
| | `localisation` | | |

> 💡 `Suivi` porte la partie « suivi des animaux ». `fcm_token` sert à envoyer les notifications.

### 🚦 Valeurs autorisées

| Champ | Valeurs |
|---|---|
| `Animal.type_annonce` | Adoption · Perdu · Trouvé |
| `Animal.statut` | 🟢 Disponible · 🟡 Réservé · 🔵 Adopté |
| `DemandeAdoption.statut` | ⏳ En attente · ✅ Acceptée · ❌ Refusée |
| `Suivi.type` | 💉 Vaccin · 🩺 Visite · ❤️ Santé · 📰 Nouvelles |

### 📏 Règles métier

- Il faut être connecté pour publier, demander ou ajouter un suivi.
- Seul le propriétaire d’une annonce peut la modifier, la supprimer et répondre aux demandes.
- On ne peut pas demander à adopter son propre animal.
- Une seule demande en attente par personne et par animal.
- Une demande n’est possible que sur une annonce « Adoption » non adoptée.
- Première demande reçue : l’animal passe à **Réservé**. S’il n’y a plus de demande en attente, il redevient **Disponible**.
- Demande acceptée : l’animal passe à **Adopté** et les autres demandes sont refusées.
- Après l’adoption, l’ancien propriétaire et l’adoptant peuvent consulter et ajouter des suivis.
- Supprimer un animal supprime ses demandes et ses suivis.

### 🛣️ Contrat des routes

| Méthode | Route | Rôle |
|---|---|---|
| POST, GET, PUT | `/api/utilisateurs/moi` | créer, lire, modifier son profil (et `fcm_token`) |
| GET, POST | `/api/animaux` | lister avec filtres / publier |
| GET, PUT, DELETE | `/api/animaux/:id` | détail / modifier / supprimer |
| GET, POST | `/api/animaux/:id/demandes` | demandes reçues / demander l’adoption |
| GET | `/api/demandes/moi` | mes demandes envoyées |
| PATCH | `/api/demandes/:id` | accepter ou refuser |
| GET, POST | `/api/animaux/:id/suivis` | historique / ajouter un suivi |
| PUT, DELETE | `/api/suivis/:id` | modifier / supprimer un suivi |

🔐 Les requêtes protégées envoient `Authorization: Bearer <jeton Firebase>`.
❗ Erreurs : `401` non connecté · `403` interdit · `404` introuvable · `422` `{ message, erreurs }`.

- [ ] Valider le modèle, les valeurs, les règles et les routes.

🏁 **Terminé quand** : Miora et Armando sont d’accord sur chaque nom de champ.

---

## 🔥 Étape 2 — Configurer Firebase · *Armando*

- [ ] Créer le projet Firebase et vérifier le forfait requis pour Storage et Cloud Functions (forfait Blaze, carte bancaire).
- [ ] Activer **Authentication** (e-mail et mot de passe).
- [ ] Activer **Storage** et écrire les règles : envoi réservé aux utilisateurs connectés, images seulement, taille limitée.
- [ ] Ajouter l’application Android et télécharger `google-services.json`.
- [ ] Donner à Miora la clé de compte de service (**jamais dans Git**).
- [ ] Mettre la configuration web dans `app/.env`.

🏁 **Terminé quand** : un compte de test peut être créé et une photo envoyée.

---

## ⚙️ Étape 3 — API REST (`api/`) · *Miora*

- [x] `package.json` : script `start`, dépendance `firebase-admin`.
- [x] `http.js` : réponses JSON, lecture du corps, CORS, erreurs.
- [x] `auth.js` : vérifier le jeton Firebase de chaque requête protégée.
- [x] `store.js` : lire et écrire `data.json`, suppression en cascade.
- [x] `validation.js` : `validerAnimal()`, `validerDemande()`, `validerSuivi()`.
- [x] `rules.js` : droits d’accès et changements de statut.
- [x] `handlers.js` : une fonction par route.
- [x] `router.js` : méthode + chemin → fonction.
- [x] `server.js` : écouter sur `0.0.0.0`, port 3001.

**🧪 Tests**

- [x] Publier, lire, modifier, supprimer un animal.
- [x] Requête sans jeton → `401`. Modifier l’animal d’un autre → `403`.
- [x] Demander son propre animal, ou deux fois le même → refusé.
- [x] Accepter une demande : animal « Adopté », autres demandes refusées.
- [x] Redémarrer l’API : les données sont toujours là.

🏁 **Terminé quand** : toutes les routes respectent le contrat et les règles.

---

## 📱 Étape 4 — Interface (`app/`) · *Armando*

### Base

- [x] `package.json`, `tsconfig.json`, `vite.config.js`, `index.html`, `capacitor.config.json`.
- [ ] `.env` : `VITE_API_URL` et configuration Firebase.
- [x] `src/env.d.ts`, `src/main.ts`, `src/App.vue`, `src/theme/variables.css`.
- [x] `src/router/index.ts` : routes et protection des pages privées.

### 🧩 Composants

- [x] `AnimalCard.vue` : photo, nom, espèce, statut, lieu.
- [x] `StatutBadge.vue` : statut coloré.
- [x] `DemandeItem.vue` : message, date, boutons accepter et refuser.
- [x] `SuiviItem.vue` : ligne de l’historique.
- [x] `PhotoPicker.vue` : choisir ou prendre une photo.
- [x] `EtatVide.vue` : liste vide, erreur, API injoignable.

### 🖼️ Écrans

- [x] `ConnexionView.vue` : connexion et inscription.
- [x] `AnimauxView.vue` : accueil, liste, recherche et filtres (espèce, type, lieu).
- [x] `AnimalDetailView.vue` : fiche complète et bouton « Adopter ».
- [x] `AnimalFormView.vue` : publier et modifier.
- [x] `DemandeFormView.vue` : message de demande.
- [x] `DemandesView.vue` : demandes reçues et envoyées.
- [x] `SuiviView.vue` : historique et ajout d’un suivi.
- [x] `ProfilView.vue` : mes informations, mes annonces, déconnexion.
- [x] Confirmation avant suppression et avant acceptation.

### 🎨 Style

- [x] Une couleur principale chaleureuse et des couleurs fixes pour les statuts.
- [x] Grandes photos, coins arrondis, boutons faciles à toucher.
- [ ] Mode sombre et lisibilité sur petits écrans.

🏁 **Terminé quand** : tous les écrans s’affichent dans le navigateur avec des données factices.

---

## 🔗 Étape 5 — Données et logique (`app/src`) · *Miora*

- [x] `types/index.ts` : `Utilisateur`, `Animal`, `DemandeAdoption`, `Suivi`.
- [x] `services/firebase.ts` : initialisation, connexion, envoi des photos.
- [x] `services/api.ts` : appels avec le jeton, erreurs lisibles.
- [x] `composables/useAuth.ts`
- [x] `composables/useAnimaux.ts`
- [x] `composables/useDemandes.ts`
- [x] `composables/useSuivis.ts`
- [x] `utils/date.ts` : affichage des dates.

🏁 **Terminé quand** : on peut se connecter et recevoir les animaux de l’API.

---

## 🤝 Étape 6 — Brancher l’interface · *Les deux*

- [x] Remplacer les données factices par les composables.
- [x] Gérer le chargement, l’absence de réseau et les erreurs.
- [ ] Mettre l’IP du PC de Miora dans `app/.env` et ouvrir le port dans le pare-feu.
- [ ] Jouer le scénario : Miora publie → Armando demande → Miora accepte → ajout d’un suivi.

🏁 **Terminé quand** : le scénario complet fonctionne avec deux comptes.

---

## 🔔 Étape 7 — Notifications · *Les deux*

- [ ] **Armando** : installer `@capacitor/push-notifications`, demander la permission, envoyer le `fcm_token` à l’API.
- [x] **Miora** : créer dans `functions/` une Cloud Function HTTPS protégée par un secret, qui envoie la notification.
- [x] **Miora** : l’API appelle cette fonction après une nouvelle demande ou une réponse.
- [ ] Tester sur un vrai téléphone.

🏁 **Terminé quand** : le propriétaire est averti d’une demande, et le demandeur de la réponse.

---

## 📦 Étape 8 — Générer l’APK · *Armando*

- [x] `npm run build`
- [x] `npx cap add android` (une seule fois)
- [ ] Copier `google-services.json` dans `android/app/`.
- [x] `npx cap sync` (après chaque build)
- [x] Autoriser le HTTP vers l’API ; vérifier les permissions Internet, caméra et notifications.
- [ ] `npx cap open android`, puis essayer sur émulateur et téléphone.
- [ ] *Build → Build APK(s)* et envoyer l’APK à Miora.

🏁 **Terminé quand** : l’APK s’installe et le scénario fonctionne sur téléphone.

---

## ✅ Étape 9 — Vérifier et livrer · *Les deux*

- [ ] Inscription, connexion, déconnexion.
- [ ] Publication avec photo, recherche et filtres.
- [ ] Demande, acceptation, refus, changements de statut.
- [ ] Historique de suivi.
- [ ] Notifications reçues.
- [ ] API arrêtée puis relancée.
- [ ] Aucun secret dans Git.
- [ ] `README.md` : **Miora** (API et Cloud Function), **Armando** (Firebase et APK).
- [ ] Fusionner les branches dans `main`.

🏁 **Terminé quand** : une troisième personne installe l’APK et suit le `README.md` sans aide.

---

## 🌱 Idées pour plus tard

- Favoris
- Messagerie entre propriétaire et adoptant
- Carte des animaux proches
- Rappels de vaccins
