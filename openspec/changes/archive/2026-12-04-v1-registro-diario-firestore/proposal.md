## Why

El registro diario ya guarda cada día en la caché de Firestore (`patients/{uid}/days/{fecha}`), pero nunca se probó contra
una base real. Hasta el 03-12 `porphyapp-latam` no tenía Firestore, y no hay reglas versionadas que impidan leer o escribir
datos ajenos (EQ-02). Además, sin la copia en la nube el registro dice «se subirá al volver la conexión» para siempre,
aunque no se va a subir. Son los puntos 2 y 3 del orden de trabajo del sprint 2 (`entregables/plan-sprint-2-y-3.md`).

## What Changes

- **Registro diario conectado a Firestore (RF-16, RF-17, RF-19, ADR-001):**
  - El día se guarda primero en el celular, sin esperar la red, y sube cuando hay conexión y la persona autorizó la copia
    en la nube.
  - El estado del guardado dice la verdad en los tres casos:
    - «Guardado en el celular», sin copia en la nube;
    - «Guardado en el celular · se sube con conexión», con copia y sin red;
    - «Subido».
  - Si el servidor rechaza un día, se avisa con calma («No se pudo subir. Toca para intentar otra vez.»).
- **Reglas de Firestore versionadas (EQ-02):**
  - `firestore.rules`: solo la persona dueña lee y escribe `patients/{uid}` y sus días; todo lo demás se rechaza.
  - Se valida la forma mínima de un día: la fecha coincide con el id, más `updatedAt` y `deviceId`.
  - Tests con el emulador de Firebase en el CI: el 100 % de lo ajeno se rechaza.
- **Una sola carpeta para Firebase:** `tecnologia/hosting` pasa a `tecnologia/firebase`, con `firebase.json` para Hosting y
  Firestore (reglas e índices). Alina publica las reglas con `firebase deploy --only firestore:rules`.
- **Letras dentro de la APK:** Inter y Josefin Sans se embeben con el plugin `expo-font`. Desaparece el instante de letra del
  sistema que dejó el arreglo del enlace (decisión 13 de `v1-acceso-y-alta`).
- **Textos del registro** con la regla de textos simples («celular» en vez de «teléfono» y frases cortas).

## Capabilities

### New Capabilities
- `daily-log-sync`: cómo se guarda y se sube cada día, y qué estado se le muestra a la persona, con y sin la copia en la nube.
- `firestore-rules`: quién puede leer y escribir cada documento del paciente en Firestore, y cómo se prueba.

### Modified Capabilities
<!-- openspec/specs/ todavía no tiene specs archivadas: v1-acceso-y-alta sigue abierto. -->

## Impact

- **Código (`tecnologia/app`):**
  - `src/features/daily-log/`: el estado del guardado y los textos de la barra.
  - `src/platform/`: la copia en la nube se consulta desde el registro.
  - `app.config.ts`: el plugin `expo-font` con los archivos de las letras.
  - `src/app/_layout.tsx`: se quita `useFonts`.
- **Firebase (`tecnologia/firebase`, nuevo nombre de `tecnologia/hosting`):** `firebase.json`, `firestore.rules`,
  `firestore.indexes.json` y los tests de reglas, con su propio `package.json` para no mezclar Jest de React Native con el
  emulador.
- **CI (`.github/workflows/`):** un job que corre los tests de reglas con el emulador (necesita Java).
- **Dependencias:** `firebase-tools` y `@firebase/rules-unit-testing`, solo en `tecnologia/firebase`.
- **Una APK nueva**, por las letras embebidas. Con el permiso de Alina, por el workflow de EAS.
- **Datos:** la base `(default)` en `southamerica-west1`, creada por Alina en modo de producción.

## Fuera de este change

- La luz de hoy (RF-13, RF-24) y borrar la cuenta (RF-08), otros changes del sprint 2.
- El aspecto del prototipo en la pantalla del registro: va en su propio change, como las demás pantallas.
- La prueba de carga con k6 (EQ-08), del sprint 3.
- Resolver conflictos entre dos celulares más allá de «gana el último» (RNF-14, ya implementado).
