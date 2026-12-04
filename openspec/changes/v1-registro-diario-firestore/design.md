## Context

- El registro ya escribe cada día con `createDayStore` (`src/features/daily-log/day-store.ts`) en
  `patients/{uid}/days/{fecha}` sobre `LocalDb`, la caché de Firestore. Guarda un diario en `KeyValue` para saber, tras
  un reinicio, si el servidor aceptó o rechazó lo escrito.
- `saveStatus` (`save-status.ts`) solo distingue `saved-on-phone` y `uploaded` por `pendingUpload` (`hasPendingWrites`). Con
  la red de Firestore apagada (sin la copia en la nube, `CloudSync`), todo queda pendiente para siempre, y la barra
  (`save-bar.tsx`) dice «se subirá al volver la conexión».
- `CloudSync` (`src/platform/cloud-sync.ts`) ya existe: `isEnabled()` es síncrono y `enable()` enciende la red de Firestore,
  que entonces sube lo que estaba en cola.
- La base `(default)` se crea en `southamerica-west1`, en modo de producción. Hasta tener `firestore.rules`, Alina pega una
  regla provisional de solo dueño.
- `tecnologia/hosting/` tiene `firebase.json` (solo Hosting), `.firebaserc` y `public/`.
- En la computadora de Alina hay Java 17. El emulador de Firestore de las versiones recientes de `firebase-tools` puede
  pedir Java 21: hay que comprobarlo al instalar.
- Las letras se cargan hoy con `useFonts` sin bloquear (decisión 13 de `v1-acceso-y-alta`). Los archivos están en
  `node_modules/@expo-google-fonts/<familia>/<peso>/<Familia>_<peso>.ttf`.

## Goals / Non-Goals

**Goals:**
- Que el estado del guardado nunca prometa una subida que no va a ocurrir.
- Que lo ajeno se rechace en el servidor, con pruebas automáticas en cada push.
- Una sola carpeta y un solo comando para publicar todo lo de Firebase.

**Non-Goals:**
- Cambiar el modelo de datos del día o la regla «gana el último» (RNF-14).
- El aspecto del prototipo en la pantalla del registro.
- Desplegar reglas desde el CI: las publica Alina, a mano, con su sesión.

## Decisions

1. **Un estado nuevo, `phone-only`.**
   - `saveStatus` recibe si la copia está activa: sin ella, un día guardado es `phone-only` («Guardado en el celular»),
     aunque `pendingUpload` sea verdadero.
   - Con la copia: `saved-on-phone` («Guardado en el celular · se sube con conexión») o `uploaded` («Subido»).
   - `use-daily-log.ts` lee `cloudSync.isEnabled()` de `useServices()`.
   - *Alternativa:* no escribir en Firestore sin la copia. Se descarta (decisión 3 de `v1-acceso-y-alta`): obliga a dos
     almacenes y a migrar.
2. **Textos de la barra** con la regla de textos simples:
   - «Sin registrar», «Sin guardar», «Guardado en el celular», «Guardado en el celular · se sube con conexión», «Subido»,
     «No se pudo subir»;
   - el botón del rechazo, «Intentar otra vez».
3. **`tecnologia/firebase/` reemplaza a `tecnologia/hosting/`:**
   - `firebase.json` con `hosting` (el mismo `public/`) y `firestore` (`rules: firestore.rules`,
     `indexes: firestore.indexes.json`);
   - `.firebaserc` sin cambios.
   - Un comando publica cada parte: `firebase deploy --only firestore:rules` o `--only hosting`.
   - *Alternativa:* un segundo proyecto de Firebase en otra carpeta. Se descarta: es el mismo proyecto y dos
     `firebase.json` se pisan.
4. **Reglas:**
   - `match /patients/{uid}` y `match /patients/{uid}/{document=**}` con `request.auth != null && request.auth.uid == uid`.
   - En `days/{date}`, la escritura exige `request.resource.data.entryDate == date`, `updatedAt is number` y
     `deviceId is string`.
   - No hay `match` comodín para el resto, así que todo lo demás se rechaza por defecto.
   - *Alternativa:* validar todos los campos del día. Se descarta por ahora: los campos varían por tipo (RF-16) y
     duplicarían el modelo. Basta con proteger la identidad del documento.
5. **Tests de reglas aparte del app:**
   - `tecnologia/firebase/package.json` con `firebase-tools` y `@firebase/rules-unit-testing`, más un test runner de Node
     (Jest con `testEnvironment: node`).
   - `npm test` corre `firebase emulators:exec --only firestore "jest"`.
   - Los casos: dueño lee y escribe; ajeno, sin sesión y fuera de `patients` se rechazan; fecha distinta del id se rechaza.
   - *Alternativa:* dentro del Jest de `tecnologia/app`. Se descarta: el preset de React Native y el emulador no conviven
     bien.
6. **CI:**
   - Un job `firestore-rules` en `.github/workflows/` (o en `app.yml`, con `paths` de `tecnologia/firebase/**`), con
     `actions/setup-java` y `npm ci`, que corre `npm test` en `tecnologia/firebase`.
   - El pre-push también lo corre si el push toca esa carpeta.
7. **Letras embebidas:**
   - `['expo-font', { fonts: [<rutas de los 6 .ttf>] }]` en `app.config.ts`.
   - Se quita `useFonts` del layout: los nombres de familia siguen siendo los del archivo (`Inter_400Regular` y demás), que
     ya usa `theme.ts`.
   - Como cambia el código nativo, hace falta una APK nueva.

## Risks / Trade-offs

- [El emulador pide Java 21 y Alina tiene 17] → Fijar la versión de `firebase-tools` que funcione con 17, o pedir a Alina
  instalar Java 21. En el CI no importa: `setup-java` instala la que haga falta.
- [Una persona activa la copia con muchos días en cola] → Firestore los sube en lote al encender la red. Cada día es un
  documento chico, así que no hace falta un proceso aparte.
- [Reglas publicadas distintas de las del repo] → La regla provisional de la consola se reemplaza al publicar
  `firestore.rules`. La tarea final compara la consola con el archivo.
- [Letras embebidas con otro nombre de familia en Android] → Comprobar en la APK que Josefin e Inter se ven. Si no, volver
  a `useFonts` sin bloquear, que ya funciona.

## Migration Plan

- Renombrar `tecnologia/hosting` a `tecnologia/firebase` no cambia lo publicado. El próximo `deploy --only hosting` sale de
  la carpeta nueva.
- No hay datos reales: la base se estrena con este change.
- Rollback: volver a la regla provisional en la consola y al estado anterior de la barra.

## Open Questions

- Ninguna que cambie lo que se construye. La versión de Java para el emulador se resuelve al instalar (ver Riesgos).
