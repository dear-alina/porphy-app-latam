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
- **Proveedor:** Open-Meteo (`api.open-meteo.com/v1/forecast`), el mismo del prototipo, sin clave. Da `daily=uv_index_max`
  y, por hora, `uv_index`, `uv_index_clear_sky`, `cloud_cover`, `temperature_2m` e `is_day`, con `timezone=auto`. El plan
  gratis es para uso no comercial, con 10 000 consultas al día.
- **Maquetas aprobadas para la Luz del día y la tarjeta del tipo:** lienzo «Propuestas: tipo en Perfil y Luz del día»
  (claude.ai/artifact/DLKKfJmM9cHx39ZDR8xUqz).

## Goals / Non-Goals

**Goals:**
- Un Inicio que se abre al instante y sin red (ADR-001). Solo la luz depende de internet, y nunca bloquea.
- La luz sin exponer la posición exacta ni la IP del celular al proveedor (ADR-005, RNF de privacidad).
- El primer servicio REST con contrato, caché y proveedor intercambiable, listo para la prueba de carga.

**Non-Goals:**
- La tarjeta de urgencias en el Inicio (G6), lo próximo de Cuidados (G8) y la edición del perfil (G5), salvo el tipo.
- El amanecer y el atardecer, los avisos de UV, Swagger UI y k6 (R2).
- Una caché compartida entre instancias de Cloud Run.

## Decisions

1. **Pestañas con Expo Router.**
   - `src/app/(app)/_layout.tsx` pasa a `Tabs`, con `home` (Inicio), `log`, `care` y `profile`. La pestaña Inicio se llama
     `home` y no `index`, porque `(app)/index` y el `index.tsx` raíz chocaban en `/`.
   - `light` va como pantalla del `Stack` raíz, protegida igual que las pestañas, para abrirse encima con «Volver».
   - `index.tsx` raíz redirige a `/home` en lugar de `/log`.
   - La barra copia `.tab-bar` con los tokens de `theme.ts` y los íconos Feather (`home`, `bar-chart-2`, `heart` y `user`),
     y suma `tabBarStyle` y `tabBarLabelStyle` a `type.caption`.
   - La pestaña activa cambia de color, pone la etiqueta en negrita y muestra una barra corta sobre el ícono, para no
     depender solo del color. Feather no permite cambiar el grosor del ícono.
   - *Alternativa:* una barra propia. Se descarta: Expo Router ya da la accesibilidad (`role=tab`) y el estado.
2. **Inicio (`features/home`).**
   - `use-home.ts` reúne cuatro cosas:
     - el saludo (`greeting(clock.now(), givenNames)`, regla pura: 5–11 «Buenos días», 12–18 «Buenas tardes» y el resto
       «Buenas noches»);
     - la fecha en español («viernes, 4 de diciembre»);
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
   - Reglas puras en `light-level.ts`: la escala, el tramo alto, la hora del máximo, si la lectura es de hoy, los tramos
     de cada nivel («De 9:00 a 10:00 y de 15:00 a 17:00.»), la nota de las nubes de cada hora y la espera del botón.
   - **Por hora:** el ViewModel guarda la hora elegida (empieza en la actual). El control para deslizar es la misma
     franja, con las props de gesto de `View` (`onResponderGrant`, `onResponderMove` y `onResponderRelease`):
     - la marca se mueve con un `Animated.Value` de React Native (core, `translateX` con driver nativo), que sigue al
       dedo sin volver a dibujar la pantalla;
     - la hora del ViewModel cambia solo cuando el dedo pasa a otra hora;
     - al soltar, `Animated.spring` lleva la marca al centro de la hora;
     - mientras se arrastra, una burbuja muestra la hora.

     El `Animated.Value` se crea con `useState(() => new Animated.Value(…))`, para que el lint del React Compiler no lo
     tome como un ref leído en el render. No suma módulos nativos (sin Reanimated), así que alcanza con una
     actualización OTA. Para los lectores de pantalla, la franja es `accessibilityRole="adjustable"`, con las acciones
     `increment` y `decrement`. Los botones «Hora anterior» y «Hora siguiente» son la alternativa a arrastrar.
   - **Horas:** `hourText` en `light-level.ts` es el único lugar que escribe una hora: «10 a. m.», «12 del mediodía»,
     «4 p. m.» y «12 a. m.». La escala de la franja usa la forma corta «12 m.».
   - **Niveles de hoy:** una hoja (`Modal` transparente, como la de Perfil) que abre el botón ⓘ de «Por hora». Una fila
     por nivel con sus tramos de 6 a. m. a 7 p. m., más «De noche (0)». `Segmented` conserva el cuadrito de color
     opcional, aunque la Luz ya no lo usa.
   - **Detalle de la hora:** la temperatura sigue llegando del servicio y queda en `LightReading`, pero la pantalla no
     la muestra.
   - **Actualizar:** un `Pressable` de 44×44 con solo el ícono y `accessibilityLabel` «Actualizar», al pie, junto a
     «Fuente: Open-Meteo · actualizado hace N min». El ViewModel lo deja pedir la luz cuando pasaron 15 minutos desde
     `fetchedAt`. Antes de eso, tocarlo solo muestra «Podrás actualizar en N min». Al pedirla, no usa la lectura
     guardada.
   - Una última lectura guardada antes de este cambio, sin los campos por hora nuevos, se sigue mostrando, sin el
     detalle por hora.
   - El Inicio lee la misma lectura sin pedir permiso. Si no hay permiso, la tarjeta dice «Luz de hoy» sin número.
   - Solo los tipos sensibles a la luz consultan: `LIGHT_TYPES` en `shared/domain/light.ts` (CEP, PCT, HEP, EPP, XLP,
     VP, HCP y la familia cutánea sin diagnóstico), junto a la escala y `roundToCell`.
   - `theme.ts` suma `uvLow`, `uvMid`, `uvHigh` y `caution` (`#8A5A00`), el color de precaución de la última lectura.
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
       `porphyapp-latam`. `firebase-admin` se carga con `await import` la primera vez que se verifica un token, porque
       Jest no puede cargar `jose`, que es ESM;
     - `src/light/cell.ts`: el redondeo y la validación;
     - `src/light/provider.ts`: la interfaz `LightProvider`;
     - `src/light/open-meteo.ts` y `src/light/fake-provider.ts`;
     - `src/light/cache.ts`: un mapa en memoria con TTL de 15 min, clave `celda|fecha`, que guarda la promesa en curso
       para que los pedidos simultáneos compartan una sola consulta. Son 15 minutos, igual que la espera del botón
       «Actualizar», porque Open-Meteo renueva su pronóstico más o menos cada hora;
     - `src/light/route.ts`.
   - **Configuración:** `LIGHT_PROVIDER=open-meteo|fake`. La respuesta lleva `Cache-Control: private, max-age=900`.
   - **Respuesta:** `hourly` sigue siendo la lista de 24 índices. Los datos por hora nuevos van en listas paralelas
     (`hourlyClearSky`, `hourlyCloudCover`, `hourlyTemperature` y `hourlyIsDay`), así que la APK instalada antes de
     este cambio sigue funcionando.
   - **Errores:** `{ error, message }` en español. 401 sin token, 400 con coordenadas inválidas y 503 si el proveedor falla
     o tarda más de 5 s.
   - **Contrato:** `openapi.yaml` (OpenAPI 3.1) en la raíz de la carpeta.
   - **Tests:** Jest y `supertest` con el proveedor doble y `verifyIdToken` sustituido, más `--coverage`.
   - **`Dockerfile`:** multietapa, `node:24-slim`.
   - **Despliegue:** `npm run deploy` →
     `gcloud run deploy luz --source . --region southamerica-west1 --project porphyapp-latam --allow-unauthenticated
     --set-env-vars LIGHT_PROVIDER=open-meteo`, con el permiso de Alina. `--allow-unauthenticated` deja pasar los pedidos
     hasta el servicio, que igual exige el token de la sesión. Sin esa opción, Cloud Run rechaza a la app antes.
     URL: `https://luz-85337706571.southamerica-west1.run.app`.
   - *Alternativa:* Cloud Functions. Se descarta: Cloud Run con un contenedor es lo que pide el plan, y escala igual para
     k6.
6. **CI.**
   - `.github/workflows/servicios.yml` (paths `tecnologia/servicios/**`): `npm ci`, `npm run typecheck` y
     `npm test -- --coverage`. Sube el reporte de cobertura como artefacto.
   - `.githooks/pre-push` gana `check_servicios`, igual a `check_firebase`.
   - Jest de la app lleva `workerIdleMemoryLimit: "768MB"`. Con poca memoria libre, un worker se caía.
   - EAS compila solo con cada push a `main` que toque `tecnologia/app/**`: el proyecto tiene conectado el repo de GitHub
     con `tecnologia/app` como directorio base.
7. **Tipo desde Perfil (`features/profile`).**
   - La tarjeta «Tu tipo de porfiria» abre una hoja con los nueve tipos, agrupados como en el alta
     (`features/onboarding/your-porphyria-screen.tsx`), y las dos familias sin diagnóstico.
   - Al guardar:
     - `use-profile-screen.ts` arma el `Porphyria` nuevo. Al cambiar de tipo, el año y las pruebas del diagnóstico
       anterior no valen para el nuevo, así que quedan `null` y `[]`;
     - guarda el `PatientProfile` con `createPatientProfileStore(localDb, uid).save`, que sube a la nube igual que el alta;
     - actualiza `profile.type` (`TYPE_KEY` en `features/access-profile/profile-store.ts`).
   - El Inicio, el Registro y la Luz ya observan el tipo, así que se ajustan sin reiniciar.
   - Los días registrados no se tocan.
   - *Alternativa:* reabrir el alta. Se descarta: pide de nuevo todos los datos y no deja volver.
8. **Textos** (regla de textos simples):
   - «Inicio», «Registro», «Cuidados», «Perfil»;
   - «Hoy», «N días registrados», «Registrar», «Sin síntomas», «Registrado hoy.», «Deshacer»;
   - «Accesos rápidos», «Luz del día»;
   - «Índice UV máximo de hoy», «Hoy · cerca de Lima», «Hoy · tu zona», «Alto», «Moderado», «Bajo»;
   - «Alto de 10 a. m. a 3 p. m. · pico al mediodía»;
   - «Con índice bajo tu piel también puede reaccionar a la luz.»;
   - «Por hora», «Ver niveles de hoy», «Hora anterior», «Hora siguiente», «· ahora», «De noche»;
   - «Índice UV a esta hora», «Nubes 35 % · sin nubes sería 8», «Nubes 35 % · casi no cambian el índice», «De noche el
     índice UV es 0.»;
   - «Niveles de hoy», «Índice UV Alto (6 o más):», «Índice UV Moderado (3 a 5):», «Índice UV Bajo (0 a 2):», «De noche
     (0):», «Ahora», «Hoy no llega a este nivel», «Cerrar»;
   - «Fuente: Open-Meteo · actualizado hace 18 min», «actualizado hace un momento», «Actualizar», «Podrás actualizar en
     11 min»;
   - «Última lectura · cerca de Lima», «Sin conexión. Actualizado ayer, 9:12 · puede haber cambiado.»;
   - «Activa la ubicación aproximada para ver la luz de tu zona.», «Activar ubicación»;
   - «No pudimos traer la luz de hoy.», «Intentar otra vez»;
   - «Cuidados» con «Aquí vas a tener tus tratamientos y recordatorios.»;
   - «Tu tipo de porfiria», «Cambiar», «Cambiar tu tipo», «Guardar», «Cancelar», «Listo, actualizamos tu tipo.»;
   - «Cerrar sesión».
   - Las horas de la Luz, con a. m. y p. m. («10 a. m.», «12 del mediodía»). El Inicio y el Registro no muestran horas.
   - En el acceso: «Correo electrónico», «Te enviaremos un enlace para acceder a tu cuenta.», «Solo utilizamos tu
     correo electrónico de Google.».

## Risks / Trade-offs

- **[Caché en memoria por instancia]** Con varias instancias de Cloud Run, cada una consulta una vez por celda y por
  hora. → Aceptado: con unas 50 celdas en el Perú son pocas consultas. Una caché compartida (Firestore o Memorystore)
  queda como mejora si k6 lo muestra.
- **[El geocodificador de Android envía la celda a Google]** → Solo recibe la celda redondeada, nunca la posición exacta. Si
  falla o no hay red, la pantalla dice «Tu zona».
- **[`expo-location` cambia el código nativo]** → Una APK nueva con el workflow de EAS, con el permiso de Alina. La
  actualización OTA sola no basta.
- **[Open-Meteo es gratis para uso no comercial]** → Sirve para el curso. El adaptador permite cambiar de proveedor sin
  tocar la app (ADR-005). Con la caché de 15 minutos, cada celda hace como mucho 96 consultas al día, muy por debajo del
  límite.
- **[El crédito de prueba de Google Cloud vence]** → Cuando termine la prueba gratis, Cloud Run se detiene si la cuenta
  no pasa a cuenta completa, y la luz muestra «No pudimos traer la luz de hoy.». Alina decide si la actualiza.
- **[Cambiar el tipo borra el año y las pruebas del diagnóstico]** → Es lo correcto para otro tipo. La edición completa
  del diagnóstico llega con G5.
- **[Sin URL del servicio en una compilación nativa]** → La luz muestra «No pudimos traer la luz de hoy.» y el resto de la
  app funciona.
- **[Un token vencido]** → `getIdToken()` lo renueva solo. Un 401 se trata como falla de la luz, no de la sesión.

## Migration Plan

- Las rutas cambian de `/log` a `/(app)/log`, y el Inicio está en `/home`. Ningún enlace externo apunta a `/log`, y el enlace por correo va a
  `sign-in-complete`.
- El servicio se despliega antes de la APK nueva. La URL se guarda como variable de EAS (`PORPHY_SERVICES_URL`, visibilidad
  plain text, no es secreta).
- Rollback: volver a la APK anterior. El servicio no guarda datos.
