## Context

- **Rutas de hoy:** solo `src/app/(app)/log.tsx` está detrás de la sesión, y `src/app/index.tsx` redirige a `/log`. No hay
  pestañas.
- **Registro (`features/daily-log`):**
  - `useDailyLog(date)` ya tiene `noSymptoms()` y `undoNoSymptoms()` (RF-12) y el estado del guardado;
  - `createDayStore` lee un día con `observeDoc`;
  - `LocalDb` ya ofrece `observeCollection`, que sirve para contar los días.
- **Perfil:**
  - `useProfile()` da el tipo;
  - `useProfileState(uid)` da el `PatientProfile` (nombres, `porphyria`, `country`, `divisions`);
  - `Session.signOut()` existe;
  - `Session` todavía no da el token de Identity Platform.
- **Contratos en `platform/`:** `LocalDb`, `KeyValue`, `ContentSource`, `Session`, `Clock` y `CloudSync`, con sus dobles en
  `services.memory.ts`. El linter impide que una funcionalidad importe un adaptador.
- **Prototipo:**
  - `home` (`.home-hero`, `.status-card.hm-card` con `.porphy-card`, la lista de accesos `.hm-row`);
  - `light` (`paintLight()`, D189: título, pastillas de nivel y lugar, franja de 24 horas con los tokens `--uv-low`
    `#8FAE7E`, `--uv-mid` `#E2B33C` y `--uv-high` `#B8442F`, y la marca de «ahora»);
  - `.tab-bar` (78 px, borde superior `line`, ícono de 22 px, etiqueta en el rol `caption`, activa en `link` `#63499F`);
  - `docs/pantallas/02-home.md` y `05-luz.md` del repositorio del prototipo.
- **Requisitos que mandan sobre el prototipo:** HU06 deja el amanecer y el atardecer para después, así que la franja de luz
  de EPP y XLP («Daylight by hour») no entra.
- **Proveedor:** Open-Meteo (`api.open-meteo.com/v1/forecast`), el mismo del prototipo. Da `hourly=uv_index` y
  `daily=uv_index_max` con `timezone=auto`, sin clave.

## Goals / Non-Goals

**Goals:**
- Un Inicio que se abre al instante y sin red (ADR-001). Solo la luz depende de internet, y nunca bloquea.
- La luz sin exponer la posición exacta ni la IP del celular al proveedor (ADR-005, RNF de privacidad).
- El primer servicio REST con contrato, caché y proveedor intercambiable, listo para la prueba de carga.

**Non-Goals:**
- La tarjeta de urgencias en el Inicio (G6), lo próximo de Cuidados (G8) y la edición del perfil (G5).
- El amanecer y el atardecer, los avisos de UV, Swagger UI y k6 (R2).
- Una caché compartida entre instancias de Cloud Run.

## Decisions

1. **Pestañas con Expo Router.**
   - `src/app/(app)/_layout.tsx` pasa a `Tabs`, con `index` (Inicio), `log`, `care` y `profile`.
   - `light` va como pantalla del `Stack` raíz, protegida igual que las pestañas, para abrirse encima con «Volver».
   - `index.tsx` raíz redirige a `/(app)` en lugar de `/log`.
   - La barra copia `.tab-bar` con los tokens de `theme.ts` y los íconos Feather (`home`, `bar-chart-2`, `heart` y `user`),
     y suma `tabBarStyle` y `tabBarLabelStyle` a `type.caption`.
   - La pestaña activa cambia de color y de grosor del ícono, para no depender solo del color.
   - *Alternativa:* una barra propia. Se descarta: Expo Router ya da la accesibilidad (`role=tab`) y el estado.
2. **Inicio (`features/home`).**
   - `use-home.ts` reúne cuatro cosas:
     - el saludo (`greeting(clock.now(), givenNames)`, regla pura: 5–11 «Buenos días», 12–18 «Buenas tardes» y el resto
       «Buenas noches»);
     - la fecha en español («jueves, 4 de diciembre»);
     - el dato de la tarjeta según la familia (`todayFact(type, lightReading)`, regla pura);
     - el registro de hoy, a través de `useDailyLog(todayLocal())`, que `daily-log` exporta por su `index.ts`.
   - El total de días sale de `observeLoggedCount()`, nuevo en `day-store.ts`, que cuenta con `observeCollection` los
     documentos de `patients/{uid}/days` que tienen algo guardado (`isLogged`).
   - La tarjeta usa Porphy (`shared/ui/porphy.tsx`).
3. **Luz en la app (`features/light`).**
   - `use-todays-light.ts`:
     1. pide la celda a `Location`;
     2. pide la lectura a `LightSource`;
     3. guarda la última lectura correcta en `KeyValue` (`light.last`);
     4. devuelve uno de estos estados: `needs-permission`, `loading`, `fresh`, `stale` o `unavailable`.
   - Reglas puras en `light-level.ts`: la escala, el tramo alto y si la lectura es de hoy.
   - El Inicio lee la misma lectura sin pedir permiso. Si no hay permiso, la tarjeta dice «Luz de hoy» sin número.
   - Solo los tipos sensibles a la luz consultan: `LIGHT_TYPES` en `shared/domain/profile.ts`, junto a `CUTANEOUS_TYPES`,
     más VP y HCP.
   - EPP y XLP piden igual la lectura, para el lugar y la hora, pero la pantalla no muestra ningún número.
4. **Contratos nuevos en `platform/`.**
   - **`Location`:**
     - `approximateCell(): Promise<{ status: 'ok'; lat; lon; place: string | null } | { status: 'denied' } | { status: 'off' }>`;
     - `requestPermission()`.
     - El adaptador `location.expo.ts` usa `expo-location` con precisión `Lowest` y el permiso `ACCESS_COARSE_LOCATION`
       (sin `FINE`).
     - Redondea a 0,1° en el celular (`roundToCell`, regla pura en `shared/domain/light-cell.ts`, compartida en espíritu
       con el servicio).
     - Pide la ciudad con `reverseGeocodeAsync` sobre la celda redondeada, nunca sobre la posición exacta.
     - Doble: `location.memory.ts`, con una celda de Lima y modo `denied`.
   - **`LightSource`:**
     - `today(cell): Promise<LightReading>`;
     - el adaptador `light-source.http.ts` llama a `${servicesUrl}/v1/luz` con `session.idToken()` y un tiempo máximo de
       8 s;
     - doble: `light-source.memory.ts`, con una lectura fija y modos `fails` y `low`.
   - **`Session.idToken()`:** `getIdToken()` en `session.firebase.ts` y un token sintético en el doble.
   - **`servicesUrl`:**
     - sale de `extra.servicesUrl` en `app.config.ts`, con la variable `PORPHY_SERVICES_URL` de EAS;
     - sin ella, `services.tsx` usa el doble de la luz;
     - en `mode: 'native'` sin URL, la pantalla dice «No pudimos traer la luz de hoy.».
5. **Servicio `tecnologia/servicios`.**
   - **Stack:** Node 24, TypeScript y Express 5.
   - **Estructura:**
     - `src/app.ts`: rutas y middlewares, sin escuchar en un puerto, para los tests con `supertest`;
     - `src/server.ts`: `listen` en `PORT`;
     - `src/auth.ts`: `verifyIdToken` de `firebase-admin`, con las credenciales por defecto de Cloud Run y `projectId`
       `porphyapp-latam`;
     - `src/light/cell.ts`: el redondeo y la validación;
     - `src/light/provider.ts`: la interfaz `LightProvider`;
     - `src/light/open-meteo.ts` y `src/light/fake-provider.ts`;
     - `src/light/cache.ts`: un mapa en memoria con TTL de 1 h, clave `celda|fecha`, que guarda la promesa en curso para
       que los pedidos simultáneos compartan una sola consulta;
     - `src/light/route.ts`.
   - **Configuración:** `LIGHT_PROVIDER=open-meteo|fake`. La respuesta lleva `Cache-Control: private, max-age=900`.
   - **Errores:** `{ error, message }` en español. 401 sin token, 400 con coordenadas inválidas y 503 si el proveedor falla
     o tarda más de 5 s.
   - **Contrato:** `openapi.yaml` (OpenAPI 3.1) en la raíz de la carpeta.
   - **Tests:** Jest y `supertest` con el proveedor doble y `verifyIdToken` sustituido, más `--coverage`.
   - **`Dockerfile`:** multietapa, `node:24-slim`.
   - **Despliegue:** `npm run deploy` →
     `gcloud run deploy luz --source . --region southamerica-west1 --set-env-vars LIGHT_PROVIDER=open-meteo`, con el
     permiso de Alina.
   - *Alternativa:* Cloud Functions. Se descarta: Cloud Run con un contenedor es lo que pide el plan, y escala igual para
     k6.
6. **CI.**
   - `.github/workflows/servicios.yml` (paths `tecnologia/servicios/**`): `npm ci`, `npm run typecheck` y
     `npm test -- --coverage`. Sube el reporte de cobertura como artefacto.
   - `.githooks/pre-push` gana `check_servicios`, igual a `check_firebase`.
7. **Textos** (regla de textos simples):
   - «Inicio», «Registro», «Cuidados», «Perfil»;
   - «Hoy», «N días registrados», «Registrar», «Sin síntomas», «Registrado hoy.», «Deshacer»;
   - «Accesos rápidos», «Luz del día»;
   - «Índice UV N · Alto hoy», «Alto de 10:00 a 15:00», «Bajo todo el día», «Pronóstico de Open-Meteo.»;
   - «Cerca de Lima», «Tu zona», «Actualizado hoy, 9:12», «puede haber cambiado»;
   - «Activa la ubicación aproximada para ver la luz de tu zona.», «Activar ubicación»;
   - «No pudimos traer la luz de hoy.», «Intentar otra vez»;
   - «Cuidados» con «Aquí vas a tener tus tratamientos y recordatorios.»;
   - «Cerrar sesión».
   - Las horas, en 24 h («15:00»).

## Risks / Trade-offs

- **[Caché en memoria por instancia]** Con varias instancias de Cloud Run, cada una consulta una vez por celda y por
  hora. → Aceptado: con unas 50 celdas en el Perú son pocas consultas. Una caché compartida (Firestore o Memorystore)
  queda como mejora si k6 lo muestra.
- **[El geocodificador de Android envía la celda a Google]** → Solo recibe la celda redondeada, nunca la posición exacta. Si
  falla o no hay red, la pantalla dice «Tu zona».
- **[`expo-location` cambia el código nativo]** → Una APK nueva con el workflow de EAS, con el permiso de Alina. La
  actualización OTA sola no basta.
- **[Open-Meteo es gratis para uso no comercial]** → Sirve para el curso. El adaptador permite cambiar de proveedor sin
  tocar la app (ADR-005).
- **[Sin URL del servicio en una compilación nativa]** → La luz muestra «No pudimos traer la luz de hoy.» y el resto de la
  app funciona.
- **[Un token vencido]** → `getIdToken()` lo renueva solo. Un 401 se trata como falla de la luz, no de la sesión.

## Migration Plan

- Las rutas cambian de `/log` a `/(app)/log`. Ningún enlace externo apunta a `/log`, y el enlace por correo va a
  `sign-in-complete`.
- El servicio se despliega antes de la APK nueva. La URL se guarda como variable de EAS (`PORPHY_SERVICES_URL`, visibilidad
  plain text, no es secreta).
- Rollback: volver a la APK anterior. El servicio no guarda datos.
