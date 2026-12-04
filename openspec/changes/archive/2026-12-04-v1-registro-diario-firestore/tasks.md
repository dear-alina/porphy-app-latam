## 1. Base de datos (Alina, en la consola)

- [x] 1.1 Crear Firestore `(default)`, edición Standard, en `southamerica-west1`, en modo de producción, y pegar la regla provisional de solo dueño (plan del 03-12). Verificar en la consola que la base existe en esa región.
  Revisado el 03-12: `(default)`, Estándar, `southamerica-west1`, nativa, con la regla de solo dueño publicada a las 6:53.

## 2. Estado del guardado

- [x] 2.1 `save-status.ts`: estado `phone-only` cuando la copia en la nube está apagada. Verificar con tests de la regla en los seis estados (`daily-entry.test.ts` o uno nuevo).
- [x] 2.2 `use-daily-log.ts`: pasar `cloudSync.isEnabled()` a `saveStatus`. Verificar con tests del ViewModel con el doble: sin la copia, «Guardado en el celular» aunque `goOnline()`; con la copia y sin red, «… · se sube con conexión»; al subir, «Subido».
- [x] 2.3 `save-bar.tsx`: los textos nuevos (decisión 2) y el botón «Intentar otra vez». Verificar con `log-screen.test.tsx`.
- [x] 2.4 Test de que activar la copia sube los días guardados antes (doble de `LocalDb` con `setNetworkEnabled`). `npm run verify` en verde.

## 3. Carpeta de Firebase y reglas

- [x] 3.1 Renombrar `tecnologia/hosting` a `tecnologia/firebase`. Agregar `firestore` a `firebase.json` y crear `firestore.indexes.json` vacío. Verificar con `firebase deploy --only hosting --dry-run` desde la carpeta nueva, sin publicar.
- [x] 3.2 `firestore.rules` según la decisión 4.
- [x] 3.3 `tecnologia/firebase/package.json` con `firebase-tools` y `@firebase/rules-unit-testing` (instalar con npm en esa carpeta), Jest en Node y los tests de la spec `firestore-rules`. Verificar con `npm test` en local: todos pasan y se rechaza el 100 % de lo ajeno. Si el emulador pide Java 21, avisar a Alina antes de seguir.
  03-12: tests escritos (`firestore.rules.test.js`) y reglas compiladas sin errores con `deploy --only firestore:rules --dry-run`; con Java 21 (Temurin), `npm test` pasa 17 de 17 en el emulador.
- [x] 3.4 CI: job de reglas con `setup-java` (decisión 6) y el pre-push para `tecnologia/firebase/**`. Verificar con `act` o con el primer push de Alina.
  03-12: `.github/workflows/firestore-rules.yml` (temurin 21) y `.githooks/pre-push` con `check_firebase`. 04-12: verde en GitHub Actions (17 de 17 en el emulador).
- [x] 3.5 Alina publica las reglas: `npx firebase-tools deploy --only firestore:rules`, desde `tecnologia/firebase`. Verificar que en la consola las reglas coinciden con el archivo.
  04-12: Alina las publicó (`released rules firestore.rules to cloud.firestore`).

## 4. Letras dentro de la APK

- [x] 4.1 Plugin `expo-font` con los 6 archivos en `app.config.ts` y sin `useFonts` en `_layout.tsx`. Verificar con `npx expo prebuild --platform android` que las letras quedan en `android/app/src/main/assets/fonts`, y `npm run verify` en verde.

## 5. Prueba en el celular

- [x] 5.1 Con el permiso de Alina, una APK nueva con el workflow de EAS.
  04-12: no hizo falta APK; el workflow `preview.yml` encontró una compatible y publicó un update OTA.
- [x] 5.2 Prueba con `adb logcat`:
  - sin la copia, guardar un día con conexión: la barra dice «Guardado en el celular» y en Firestore no aparece nada;
  - activar la copia: el día sube y la barra pasa a «Subido»;
  - en modo avión, guardar en menos de 1 s (EQ-04) y ver «… · se sube con conexión»; al volver la red, «Subido».
  Anotar el resultado.
  04-12: Alina lo probó en el celular; funciona con y sin la copia en la nube.
