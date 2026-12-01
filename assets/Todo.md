# Todo — Application mobile de gestion de tâches de projet

## Objectif

Créer une application mobile qui permet de créer des projets, d’y rattacher des tâches et de suivre automatiquement l’avancement de chaque projet.

## 1. Cadrer le fonctionnement

- [ ] Définir les informations d’un projet : nom, description, dates (facultatives) et statut.
- [ ] Définir les informations d’une tâche : titre, description, échéance (facultative), priorité et statut.
- [ ] Définir les statuts d’une tâche : **À faire**, **En cours**, **Terminée**.
- [ ] Définir les statuts d’un projet calculés à partir de ses tâches :
  - [ ] **À planifier** si le projet ne contient aucune tâche.
  - [ ] **À faire** si des tâches existent, mais qu’aucune n’a commencé.
  - [ ] **En cours** dès qu’au moins une tâche est marquée « En cours ».
  - [ ] **Terminé** lorsque toutes les tâches sont terminées.
- [ ] Décider si une tâche en retard doit être signalée sans changer automatiquement son statut.

## 2. Concevoir les écrans

- [ ] Créer un écran d’accueil avec la liste des projets et leur statut.
- [ ] Ajouter un formulaire pour créer et modifier un projet.
- [ ] Créer une page de détail du projet affichant ses tâches et sa progression.
- [ ] Ajouter un formulaire pour créer et modifier une tâche dans un projet.
- [ ] Permettre de changer rapidement le statut d’une tâche.
- [ ] Ajouter des filtres utiles : projets en cours, projets terminés et tâches par statut.
- [ ] Prévoir des états vides (aucun projet, aucune tâche) et des messages d’erreur compréhensibles.
- [ ] Vérifier que les écrans restent lisibles sur différentes tailles de téléphone.

## 3. Développer les fonctionnalités principales

- [ ] Créer, consulter, modifier et supprimer un projet.
- [ ] Créer, consulter, modifier et supprimer les tâches d’un projet.
- [ ] Empêcher qu’une tâche soit créée sans projet associé.
- [ ] Mettre à jour automatiquement le statut et le pourcentage d’avancement du projet après chaque changement de tâche.
- [ ] Demander une confirmation avant les suppressions importantes.
- [ ] Gérer le chargement, l’absence de réseau et les erreurs de l’API.

## 4. Préparer et connecter l’API

- [ ] Définir les données échangées entre l’application et l’API (projets, tâches et statuts).
- [ ] Implémenter ou vérifier les routes nécessaires pour gérer les projets et leurs tâches.
- [ ] Configurer l’adresse de l’API pour le développement local.
- [ ] Pour tester sur un téléphone, remplacer `localhost` par l’adresse IP locale du PC sur le même réseau Wi-Fi (par exemple `http://192.168.x.x:PORT`).
- [ ] Vérifier que le téléphone et le PC peuvent communiquer sur le réseau local et que le pare-feu autorise le port de l’API.
- [ ] Vérifier les réponses de l’API et les erreurs de connexion depuis l’application.

## 5. Générer l’application Android avec Capacitor

- [ ] Vérifier que Capacitor est installé et configuré dans le projet web.
- [ ] Générer le projet Android une seule fois : `npx cap add android`.
- [ ] Après chaque build de l’application web, synchroniser les fichiers natifs : `npx cap sync`.
- [ ] Ouvrir le projet Android dans Android Studio : `npx cap open android`.
- [ ] Configurer l’adresse IP du PC pour les essais sur téléphone (ne pas utiliser `localhost` sur le téléphone).
- [ ] Lancer l’application depuis Android Studio sur un émulateur ou un téléphone connecté.
- [ ] Vérifier les permissions et les paramètres réseau nécessaires à l’accès à l’API.
- [ ] Produire un APK de test et vérifier l’installation sur un téléphone.

## 6. Vérifications avant livraison

- [ ] Vérifier le parcours complet : créer un projet, ajouter des tâches, faire avancer leurs statuts et terminer le projet.
- [ ] Vérifier les règles de statut avec un projet sans tâche, avec des tâches à faire, en cours et toutes terminées.
- [ ] Vérifier les modifications et suppressions de projets et de tâches.
- [ ] Tester avec l’API indisponible puis rétablie.
- [ ] Vérifier le fonctionnement sur un émulateur Android et un téléphone réel.
- [ ] Corriger les problèmes d’affichage et les erreurs rencontrées.
- [ ] Documenter l’installation, le lancement et la configuration de l’adresse de l’API.
