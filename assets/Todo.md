# Todo — Application mobile de gestion de tâches de projet

**But final : un APK installé sur un téléphone, qui crée des projets, y rattache des tâches et affiche leur avancement automatiquement.**

**Stack** : API Node sans dépendance (`api/`) · Ionic + Vue + TypeScript + Vite (`app/`) · Capacitor pour l’APK Android.

**Comment suivre ce Todo** : faire les étapes dans l’ordre. Ne passer à l’étape suivante que lorsque la ligne **✅ Terminé quand** est vraie.

```
Étape 0  Préparer l’environnement
Étape 1  Fixer les règles
Étape 2  API (api/)
Étape 3  Base de l’application (app/)
Étape 4  Données et logique de l’application
Étape 5  Écrans et composants
Étape 6  Connecter l’application à l’API
Étape 7  Générer l’APK
Étape 8  Vérifications et livraison
```

---

## Étape 0 — Préparer l’environnement

- [ ] Installer Node.js ≥ 22.12 (`node -v`).
- [ ] Installer Android Studio (SDK Android et émulateur) et un JDK.
- [ ] Activer le débogage USB sur le téléphone (ou créer un émulateur).
- [ ] Noter l’IP locale du PC sur le Wi-Fi (`ip a`), par exemple `192.168.x.x`.
- [ ] Initialiser Git et ignorer `node_modules/`, `dist/`, `android/`, `.env`, `api/data.json`.

✅ **Terminé quand** : `node -v` affiche 22.12 ou plus et Android Studio s’ouvre.

---

## Étape 1 — Fixer les règles (cadrage)

- **Projet** : nom, description, dates (facultatives), statut calculé.
- **Tâche** : titre, description, échéance (facultative), priorité (basse, moyenne, haute), statut.
- **Statuts d’une tâche** : À faire, En cours, Terminée.
- **Statuts d’un projet (calculés, jamais saisis)** :
  - **À planifier** : aucune tâche.
  - **À faire** : des tâches existent, aucune n’a commencé.
  - **En cours** : au moins une tâche « En cours ».
  - **Terminé** : toutes les tâches sont terminées.
- **Avancement** : pourcentage de tâches terminées.
- **Tâche en retard** : signalée seulement, son statut ne change pas.
- **Une tâche appartient toujours à un projet.**

- [ ] Relire ces règles et confirmer qu’elles ne changent plus.

✅ **Terminé quand** : les règles ci-dessus sont validées.

---

## Étape 2 — API (`api/`)

**Routes à obtenir** :

| Méthode | Route | Rôle |
|---|---|---|
| GET, POST | `/api/projets` | lister (avec statut et avancement) / créer |
| GET, PUT, DELETE | `/api/projets/:id` | détail / modifier / supprimer avec ses tâches |
| GET, POST | `/api/projets/:id/taches` | lister (filtre par statut) / créer |
| PUT, PATCH, DELETE | `/api/taches/:id` | modifier / changer le statut / supprimer |

**À faire, dans cet ordre** :

- [ ] `package.json` : script `start` → `node server.js`.
- [ ] `http.js` : envoi JSON, lecture du corps (taille limitée), CORS, réponses d’erreur.
- [ ] `store.js` : lire et écrire `data.json`, supprimer un projet avec ses tâches.
- [ ] `rules.js` : `calculerStatutProjet()` et `calculerAvancement()`.
- [ ] `validation.js` : `validerProjet()` et `validerTache()` (erreur 422 `{ message, erreurs }`).
- [ ] `handlers.js` : une fonction par route, refuser une tâche sans projet existant.
- [ ] `router.js` : associer méthode et chemin à chaque fonction, 404 sinon.
- [ ] `server.js` : lancer le serveur sur `0.0.0.0`, port configurable (3000 par défaut).

**Tests de l’API** (avec `curl` ou un client HTTP) :

- [ ] Créer, lire, modifier, supprimer un projet.
- [ ] Créer, lire, modifier, supprimer une tâche.
- [ ] Créer une tâche sans projet → erreur 422.
- [ ] Projet sans tâche → « À planifier », avancement 0 %.
- [ ] Tâches à faire → « À faire ». Une tâche en cours → « En cours ».
- [ ] Toutes les tâches terminées → « Terminé », 100 %.
- [ ] Supprimer un projet supprime ses tâches.
- [ ] Redémarrer l’API : les données sont toujours là.

✅ **Terminé quand** : toutes les routes répondent correctement et les statuts sont justes.

---

## Étape 3 — Base de l’application (`app/`)

- [ ] `package.json` : dépendances Ionic, Vue, Vue Router, Capacitor ; scripts `dev` et `build`.
- [ ] `tsconfig.json`, `vite.config.js`, `index.html`.
- [ ] `.env` : `VITE_API_URL=http://<IP du PC>:3000/api`.
- [ ] `capacitor.config.json` : `appId`, `appName`, `webDir: "dist"`.
- [ ] `src/env.d.ts` : type de `VITE_API_URL`.
- [ ] `src/theme/variables.css` : couleurs de l’application.
- [ ] `src/main.ts` : activer Ionic et le routeur, importer les CSS Ionic et le thème.
- [ ] `src/App.vue` : `<ion-app>` et `<ion-router-outlet>`.
- [ ] `npm install`, puis `npm run dev`.

✅ **Terminé quand** : l’application s’ouvre dans le navigateur sans erreur (page vide acceptée).

---

## Étape 4 — Données et logique de l’application

- [ ] `src/types/index.ts` : `Projet`, `Tache`, `StatutTache`, `StatutProjet`, `Priorite`.
- [ ] `src/services/api.ts` : appels à l’API, chargement, absence de réseau, erreurs lisibles.
- [ ] `src/utils/date.ts` : `estEnRetard()` et formatage des dates.
- [ ] `src/composables/useProjets.ts` : lister, créer, modifier, supprimer un projet.
- [ ] `src/composables/useTaches.ts` : lister, créer, modifier, supprimer une tâche, changer son statut.
- [ ] `src/router/index.ts` : `/projets`, `/projets/:id`, formulaires projet et tâche.

✅ **Terminé quand** : les composables récupèrent les projets de l’API et les affichent dans la console du navigateur.

---

## Étape 5 — Écrans et composants

**Composants (d’abord)** :

- [ ] `StatutBadge.vue` : statut d’une tâche ou d’un projet.
- [ ] `BarreProgression.vue` : pourcentage d’avancement.
- [ ] `EtatVide.vue` : aucun projet, aucune tâche, message d’erreur compréhensible.
- [ ] `ProjetCard.vue` : nom, statut, avancement.
- [ ] `TacheItem.vue` : priorité, signal de retard, changement rapide de statut.

**Écrans (ensuite)** :

- [ ] `ProjetsView.vue` : accueil, liste des projets, filtres (en cours, terminés).
- [ ] `ProjetDetailView.vue` : tâches du projet, filtre par statut, progression.
- [ ] `ProjetFormView.vue` : créer et modifier un projet.
- [ ] `TacheFormView.vue` : créer et modifier une tâche dans un projet.
- [ ] Alerte de confirmation avant chaque suppression importante.
- [ ] Indicateur de chargement et message d’erreur quand l’API est injoignable.

✅ **Terminé quand** : dans le navigateur, on peut faire tout le parcours (créer un projet, ajouter des tâches, changer leurs statuts, voir l’avancement évoluer, supprimer).

---

## Étape 6 — Connecter l’application à l’API (sur le réseau local)

- [ ] Lancer l’API (`npm start` dans `api/`).
- [ ] Mettre l’IP du PC dans `app/.env` (jamais `localhost` pour le téléphone).
- [ ] Ouvrir le port de l’API dans le pare-feu du PC.
- [ ] Vérifier depuis le navigateur du téléphone : `http://<IP du PC>:3000/api/projets` renvoie du JSON.
- [ ] Vérifier les réponses et les erreurs de connexion depuis l’application.

✅ **Terminé quand** : le téléphone, sur le même Wi-Fi, reçoit la liste des projets de l’API.

---

## Étape 7 — Générer l’APK avec Capacitor

- [ ] `npm run build` dans `app/` (crée `dist/`).
- [ ] `npx cap add android` (une seule fois).
- [ ] `npx cap sync` (à refaire après chaque build).
- [ ] Autoriser le trafic HTTP non sécurisé vers l’API (config Capacitor et Android) et vérifier la permission Internet.
- [ ] `npx cap open android` pour ouvrir Android Studio.
- [ ] Lancer l’application sur l’émulateur ou le téléphone branché.
- [ ] *Build → Build APK(s)* pour produire l’APK de test.
- [ ] Installer l’APK sur un téléphone.

✅ **Terminé quand** : l’APK s’installe, s’ouvre et affiche les projets venant de l’API.

---

## Étape 8 — Vérifications et livraison

- [ ] Parcours complet : créer un projet, ajouter des tâches, les faire avancer, terminer le projet.
- [ ] Règles de statut : projet sans tâche, avec tâches à faire, en cours, toutes terminées.
- [ ] Modifier et supprimer projets et tâches ; la suppression d’un projet supprime ses tâches.
- [ ] Tâche en retard signalée sans changement de statut.
- [ ] Tester avec l’API arrêtée, puis relancée.
- [ ] Vérifier sur un émulateur Android et sur un téléphone réel, et sur plusieurs tailles d’écran.
- [ ] Corriger les problèmes d’affichage et les erreurs rencontrées.
- [ ] `README.md` : installation, lancement de l’API, configuration de l’adresse de l’API, génération de l’APK.

✅ **Terminé quand** : un autre téléphone peut installer l’APK et suivre le `README.md` sans aide.
