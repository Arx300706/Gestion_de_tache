# Todo — Application mobile de gestion de tâches de projet

**But final : un APK installé sur un téléphone, qui crée des projets, y rattache des tâches et affiche leur avancement automatiquement.**

**Stack** : API Node sans dépendance (`api/`) · Ionic + Vue + TypeScript + Vite (`app/`) · Capacitor pour l’APK Android.

## Équipe et répartition

| Personne | Rôle | Dossiers et fichiers |
|---|---|---|
| **Miora** | API et données | `api/` en entier, `app/src/types`, `app/src/services`, `app/src/composables`, `app/src/utils` |
| **Armando** | Interface et APK | `app/` (config, thème, routeur), `components/`, `views/`, Capacitor et Android |
| **Les deux** | Cadrage, connexion, tests finaux | Étapes 0, 1, 5 et 6 |

**Règles pour travailler à deux sans se gêner** :

- Chacun ne modifie que ses fichiers. Pour toucher un fichier de l’autre, on le lui demande.
- Une branche Git par personne (`miora/api`, `armando/interface`), fusionnée dans `main` à la fin de chaque étape.
- Le contrat de l’étape 1 (routes et types) sert de référence commune : on ne le change qu’à deux.
- Si l’API de Miora n’est pas prête, Armando travaille avec des données factices dans les composables, puis les remplace à l’étape 5.

## Vue d’ensemble

```
Étape 0   Les deux      Préparer l’environnement
Étape 1   Les deux      Fixer les règles et le contrat
Étape 2   Miora         API (api/)                         ┐ en parallèle
Étape 3   Armando       Base de l’application et écrans    ┘
Étape 4   Miora         Données et logique de l’app
Étape 5   Les deux      Brancher l’interface sur les données
Étape 6   Les deux      Connecter le téléphone à l’API
Étape 7   Armando       Générer l’APK
Étape 8   Les deux      Vérifications et livraison
```

Ne passer à l’étape suivante que lorsque la ligne **✅ Terminé quand** est vraie.

---

## Étape 0 — Préparer l’environnement (Miora et Armando, chacun sur son PC)

- [ ] Installer Node.js ≥ 22.12 (`node -v`).
- [ ] Cloner le dépôt et créer sa branche.
- [ ] **Armando** : installer Android Studio (SDK Android, émulateur) et un JDK.
- [ ] **Armando** : activer le débogage USB sur le téléphone (ou créer un émulateur).
- [ ] **Miora** : noter l’IP locale du PC qui fera tourner l’API (`ip a`), par exemple `192.168.x.x`.
- [ ] **Miora** : créer `.gitignore` (`node_modules/`, `dist/`, `android/`, `.env`, `api/data.json`).

✅ **Terminé quand** : `node -v` affiche 22.12 ou plus chez les deux, et Android Studio s’ouvre chez Armando.

---

## Étape 1 — Fixer les règles et le contrat (Miora et Armando ensemble)

**Règles** :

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

**Contrat des routes** :

| Méthode | Route | Rôle |
|---|---|---|
| GET, POST | `/api/projets` | lister (avec statut et avancement) / créer |
| GET, PUT, DELETE | `/api/projets/:id` | détail / modifier / supprimer avec ses tâches |
| GET, POST | `/api/projets/:id/taches` | lister (filtre par statut) / créer |
| PUT, PATCH, DELETE | `/api/taches/:id` | modifier / changer le statut / supprimer |

- [ ] Valider les règles ci-dessus.
- [ ] Écrire ensemble la forme des données échangées (champs et noms exacts d’un projet et d’une tâche).
- [ ] Format des erreurs : `{ message, erreurs }` avec le code 422.

✅ **Terminé quand** : Miora et Armando sont d’accord sur les règles, les routes et les noms de champs.

---

## Étape 2 — API (`api/`) — Miora

- [ ] `package.json` : script `start` → `node server.js`.
- [ ] `http.js` : envoi JSON, lecture du corps (taille limitée), CORS, réponses d’erreur.
- [ ] `store.js` : lire et écrire `data.json`, supprimer un projet avec ses tâches.
- [ ] `rules.js` : `calculerStatutProjet()` et `calculerAvancement()`.
- [ ] `validation.js` : `validerProjet()` et `validerTache()`.
- [ ] `handlers.js` : une fonction par route, refuser une tâche sans projet existant.
- [ ] `router.js` : associer méthode et chemin à chaque fonction, 404 sinon.
- [ ] `server.js` : lancer le serveur sur `0.0.0.0`, port configurable (3000 par défaut).

**Tests de l’API** (avec `curl` ou un client HTTP) :

- [ ] Créer, lire, modifier, supprimer un projet.
- [ ] Créer, lire, modifier, supprimer une tâche.
- [ ] Créer une tâche sans projet → erreur 422.
- [ ] Projet sans tâche → « À planifier », 0 %. Tâches à faire → « À faire ». Une tâche en cours → « En cours ». Toutes terminées → « Terminé », 100 %.
- [ ] Supprimer un projet supprime ses tâches.
- [ ] Redémarrer l’API : les données sont toujours là.

✅ **Terminé quand** : toutes les routes répondent selon le contrat et les statuts sont justes.

---

## Étape 3 — Base de l’application et écrans (`app/`) — Armando (en parallèle de l’étape 2)

**Base** :

- [ ] `package.json` : dépendances Ionic, Vue, Vue Router, Capacitor ; scripts `dev` et `build`.
- [ ] `tsconfig.json`, `vite.config.js`, `index.html`.
- [ ] `.env` : `VITE_API_URL=http://<IP du PC de Miora>:3000/api`.
- [ ] `capacitor.config.json` : `appId`, `appName`, `webDir: "dist"`.
- [ ] `src/env.d.ts`, `src/theme/variables.css`, `src/main.ts`, `src/App.vue`.
- [ ] `src/router/index.ts` : `/projets`, `/projets/:id`, formulaires projet et tâche.
- [ ] `npm install`, puis `npm run dev`.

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

✅ **Terminé quand** : l’application s’ouvre dans le navigateur et tous les écrans s’affichent (avec des données factices si besoin).

---

## Étape 4 — Données et logique de l’application (`app/src`) — Miora

- [ ] `types/index.ts` : `Projet`, `Tache`, `StatutTache`, `StatutProjet`, `Priorite` (selon le contrat de l’étape 1).
- [ ] `services/api.ts` : appels à l’API, chargement, absence de réseau, erreurs lisibles.
- [ ] `utils/date.ts` : `estEnRetard()` et formatage des dates.
- [ ] `composables/useProjets.ts` : lister, créer, modifier, supprimer un projet.
- [ ] `composables/useTaches.ts` : lister, créer, modifier, supprimer une tâche, changer son statut.

✅ **Terminé quand** : les composables récupèrent les projets de l’API et les affichent dans la console du navigateur. Armando est prévenu que les fichiers sont fusionnés dans `main`.

---

## Étape 5 — Brancher l’interface sur les données (Miora et Armando ensemble)

- [ ] Armando remplace les données factices des écrans par `useProjets` et `useTaches`.
- [ ] Afficher l’indicateur de chargement et le message d’erreur quand l’API est injoignable.
- [ ] Parcourir tout le scénario dans le navigateur : créer un projet, ajouter des tâches, changer leurs statuts, voir l’avancement évoluer, supprimer.
- [ ] Corriger ensemble les écarts entre l’API et l’interface (noms de champs, formats de dates).

✅ **Terminé quand** : le parcours complet fonctionne dans le navigateur avec l’API réelle.

---

## Étape 6 — Connecter le téléphone à l’API (Miora et Armando ensemble)

- [ ] **Miora** : lancer l’API (`npm start` dans `api/`) et ouvrir le port dans le pare-feu du PC.
- [ ] **Armando** : mettre l’IP du PC de Miora dans `app/.env` (jamais `localhost` pour le téléphone).
- [ ] Vérifier que le téléphone et le PC de Miora sont sur le même Wi-Fi.
- [ ] Vérifier depuis le navigateur du téléphone : `http://<IP>:3000/api/projets` renvoie du JSON.
- [ ] Vérifier les réponses et les erreurs de connexion depuis l’application.

✅ **Terminé quand** : le téléphone reçoit la liste des projets de l’API.

---

## Étape 7 — Générer l’APK avec Capacitor — Armando

- [ ] `npm run build` dans `app/` (crée `dist/`).
- [ ] `npx cap add android` (une seule fois).
- [ ] `npx cap sync` (à refaire après chaque build).
- [ ] Autoriser le trafic HTTP non sécurisé vers l’API (config Capacitor et Android) et vérifier la permission Internet.
- [ ] `npx cap open android` pour ouvrir Android Studio.
- [ ] Lancer l’application sur l’émulateur ou le téléphone branché.
- [ ] *Build → Build APK(s)* pour produire l’APK de test.
- [ ] Envoyer l’APK à Miora pour qu’elle l’installe sur son téléphone.

✅ **Terminé quand** : l’APK s’installe, s’ouvre et affiche les projets venant de l’API.

---

## Étape 8 — Vérifications et livraison (Miora et Armando ensemble)

- [ ] **Miora** teste le parcours complet sur son téléphone : créer un projet, ajouter des tâches, les faire avancer, terminer le projet.
- [ ] **Miora** vérifie les règles de statut et la suppression en cascade.
- [ ] **Armando** vérifie l’affichage sur l’émulateur et sur plusieurs tailles d’écran.
- [ ] Tâche en retard signalée sans changement de statut.
- [ ] Tester avec l’API arrêtée, puis relancée.
- [ ] Corriger les problèmes d’affichage et les erreurs rencontrées (chacun dans ses fichiers).
- [ ] **Miora** écrit le `README.md` : installation, lancement de l’API, configuration de l’adresse de l’API.
- [ ] **Armando** ajoute au `README.md` la génération de l’APK.
- [ ] Fusionner les deux branches dans `main`.

✅ **Terminé quand** : une troisième personne peut installer l’APK et suivre le `README.md` sans aide.
