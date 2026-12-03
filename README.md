# 🐾 Adopte Animaux

Application mobile d’adoption et de suivi des animaux.
`api/` : API REST Node · `app/` : Ionic + Vue + TypeScript + Capacitor · `functions/` : notifications.

Prérequis : Node.js ≥ 22.12, JDK 21, Android Studio.

## 1. Lancer en mode démo (sans Firebase)

```bash
cd api
npm install
npm run start:demo               # port 3001 (modifiable avec PORT=...)
```

```bash
cd app
npm install
cp .env.example .env
npm run dev                      # http://localhost:8100
```

**Adresse de l’API** : trouvée automatiquement dans le navigateur et sur l’émulateur (`10.0.2.2`).
Sur un vrai téléphone, toucher « ⚙️ Adresse du serveur » (écran de connexion ou message d’erreur) et saisir
l’IP du PC (`ip -4 addr`). Même Wi-Fi obligatoire, et port ouvert : `sudo ufw allow 3001/tcp`.

> ⚠️ En mode démo, les identités ne sont **pas vérifiées** et les photos sont stockées dans `api/data.json`.
> À utiliser seulement sur un réseau de confiance.

Tests de l’API : `cd api && npm test`

## 2. Générer l’APK

```bash
cd app
export JAVA_HOME=$HOME/.sdkman/candidates/java/21.0.13.0+10-amzn   # adapter à votre JDK 21
npm run build
npx cap add android              # une seule fois
npx cap sync android
cd android && ./gradlew assembleDebug
```

APK : `app/android/app/build/outputs/apk/debug/app-debug.apk`

Après `npx cap add android`, ajouter `android:usesCleartextTraffic="true"` à la balise `<application>`
de `android/app/src/main/AndroidManifest.xml` (l’API est en HTTP).

Pour lancer sur l’émulateur depuis Android Studio : ouvrir le dossier `app/android`, choisir l’appareil, puis ▶ Run.

## 3. Passer à Firebase

1. Créer le projet, activer Authentication (e-mail et mot de passe) et Storage (forfait Blaze requis pour Storage et Functions).
2. Remplir les variables `VITE_FIREBASE_*` de `app/.env`.
3. Placer la clé de compte de service dans `api/serviceAccountKey.json` (jamais dans Git), puis `npm start`.
4. Déployer les règles et la fonction :
   ```bash
   cd functions && npm install && cd ..
   npx firebase-tools login
   npx firebase-tools functions:secrets:set NOTIFY_SECRET --project <id>
   npx firebase-tools deploy --only functions,storage --project <id>
   ```
5. Lancer l’API avec `NOTIFY_URL=<adresse de la fonction> NOTIFY_SECRET=<secret> npm start`.
6. Notifications Android : copier `google-services.json` dans `app/android/app/`, mettre
   `VITE_PUSH_ENABLED=true`, puis reconstruire l’APK.

Les comptes et données créés en mode démo ne sont pas repris par Firebase : supprimer `api/data.json` avant de passer en réel.
