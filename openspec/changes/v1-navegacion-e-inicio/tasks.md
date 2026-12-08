## 1. Servicio de luz (`tecnologia/servicios`)

- [x] 1.1 Crear `tecnologia/servicios`: `package.json` (Node 24, TypeScript, Express 5, `firebase-admin`; dev: Jest, `ts-jest`, `supertest`), `tsconfig.json`, `jest.config.js`, `.gitignore`, y los scripts `build`, `typecheck`, `test` y `start`. Instalar con npm en esa carpeta. Verificar que `npm run typecheck` pasa.
- [x] 1.2 `src/light/cell.ts`: validar `lat` y `lon` y redondear a 0,1°. Verificar con tests: dos puntos cercanos dan la misma celda y lo que está fuera de rango da error.
- [x] 1.3 `src/light/provider.ts`, `fake-provider.ts` y `open-meteo.ts`: la lectura del día (máximo, nivel, 24 horas, tramo alto, zona horaria, fuente y `fetchedAt`), con un tiempo máximo de 5 s. Verificar con tests de `open-meteo.ts` que usan una respuesta grabada de Open-Meteo, sin red.
- [x] 1.4 `src/light/cache.ts`: caché por `celda|fecha` con TTL de 1 h, que comparte la promesa en curso. Verificar con un test: 1 000 pedidos simultáneos de la misma celda hacen una sola consulta al proveedor.
- [x] 1.5 `src/auth.ts` (`verifyIdToken` de `firebase-admin`), `src/light/route.ts`, `src/app.ts` y `src/server.ts`: 401 sin token o con uno inválido, 400 con coordenadas inválidas, 503 si el proveedor falla y 200 con `Cache-Control`. Verificar con tests de `supertest` para los cuatro casos, que cubren los escenarios de la spec `light-service`.
- [x] 1.6 `openapi.yaml` (OpenAPI 3.1) con `GET /v1/luz`, el esquema de la respuesta, los errores y el esquema `bearerAuth`. Verificar que `npx @redocly/cli lint openapi.yaml` no da errores.
- [x] 1.7 `Dockerfile` multietapa (`node:24-slim`) y el script `deploy` con `gcloud run deploy luz --source . --region southamerica-west1`. Verificar con `docker build` si hay Docker local; si no, con el primer despliegue.
- [x] 1.8 CI: `.github/workflows/servicios.yml` (`npm ci`, `typecheck` y `test --coverage`, con la cobertura como artefacto) y `check_servicios` en `.githooks/pre-push`. Verificar con `sh -n` y con el primer push de Alina.

## 2. Contratos de la plataforma (`tecnologia/app/src/platform`)

- [x] 2.1 `Session.idToken()`: `getIdToken()` en `session.firebase.ts` y un token sintético en `session.memory.ts`. Verificar con un test del doble y `npm run verify`.
- [x] 2.2 `shared/domain/light.ts`: el tipo `LightReading`, `LIGHT_TYPES`, `roundToCell` y la escala de niveles. Verificar con tests de la escala (2 → bajo, 3 → moderado, 6 → alto) y del redondeo.
- [x] 2.3 Contrato `Location`, adaptador `location.expo.ts` (precisión `Lowest`, solo ubicación aproximada, `reverseGeocodeAsync` sobre la celda) y doble `location.memory.ts` (Lima, `denied` y `off`). Instalar con `npx expo install expo-location` y agregar su plugin a `app.config.ts` con el texto del permiso y sin `ACCESS_FINE_LOCATION`. Verificar con `npx expo prebuild --platform android` que el manifiesto solo pide `ACCESS_COARSE_LOCATION`.
- [x] 2.4 Contrato `LightSource`, adaptador `light-source.http.ts` (token, tiempo máximo de 8 s) y doble `light-source.memory.ts` (lectura fija, `low` y `fails`). Agregar `extra.servicesUrl` (`PORPHY_SERVICES_URL`) a `app.config.ts` y registrar los servicios en `services.tsx` y `services.memory.ts`. Verificar con un test del adaptador con `fetch` simulado (200, 401 y tiempo agotado) y `npm run verify`.

## 3. Pestañas y pantallas mínimas

- [x] 3.1 `src/app/(app)/_layout.tsx` con `Tabs` (Inicio, Registro, Cuidados y Perfil), con el aspecto de `.tab-bar` del prototipo usando los tokens de `theme.ts`. Mover el registro a la pestaña y hacer que `src/app/index.tsx` redirija a `/(app)`. Actualizar `root-navigation.test.tsx` y `app-shell.test.tsx`: con sesión y alta hechas se ve el Inicio y la barra con las cuatro pestañas.
- [x] 3.2 Pestaña Cuidados (`features/care`, pantalla mínima) y pestaña Perfil (`features/profile`: nombre, tipo o familia y «Cerrar sesión»). Verificar con tests de pantalla: el nombre y el tipo se ven, y «Cerrar sesión» lleva al acceso.

## 4. Inicio (`features/home`)

- [x] 4.1 `observeLoggedCount()` en `day-store.ts` y `useLoggedCount()` exportado por `daily-log/index.ts`, que exporta también `useDailyLog`. Verificar con tests: cuenta los días guardados, incluidos los sin síntomas, y baja al deshacer.
- [x] 4.2 Reglas puras `greeting.ts` (saludo y fecha en español) y `today-fact.ts` (el dato de la tarjeta por familia). Verificar con tests de las tres franjas de hora y de los once perfiles: PCT con UV, EPP y XLP sin número, AIP con el texto del registro.
- [x] 4.3 `use-home.ts` y `home-screen.tsx`: saludo, tarjeta «Hoy» con Porphy y «N días registrados», «Registrar», «Sin síntomas», «Registrado hoy.» con «Deshacer», y los accesos rápidos según el tipo, copiando `home` del prototipo. Verificar con tests de pantalla que cubren los escenarios de la spec `home`.

## 5. Luz del día (`features/light`)

- [x] 5.1 `light-level.ts`: el tramo alto («Alto de 10:00 a 15:00» o «Bajo todo el día») y si la lectura es de hoy. Verificar con tests.
- [x] 5.2 `use-todays-light.ts`: los estados `needs-permission`, `loading`, `fresh`, `stale` y `unavailable`, con la última lectura en `KeyValue` y sin consultar para los tipos hepáticos. Verificar con tests del ViewModel con los dobles: sin permiso, sin conexión con la lectura de ayer, falla sin lectura guardada y vuelta de la red.
- [x] 5.3 `todays-light-screen.tsx` y la ruta `src/app/light.tsx` (protegida, con «Volver»): título, pastillas de tramo y lugar, franja de 24 horas con la marca de «ahora», nota de fuente, hora del dato, la versión EPP/XLP sin nivel y el aviso de permiso, copiando `light` del prototipo y sumando a `theme.ts` solo los tokens `uvLow`, `uvMid` y `uvHigh`. Verificar con tests de pantalla que cubren los escenarios de la spec `todays-light`, y `npm run verify` en verde.

## 6. Despliegue y prueba en el celular

- [x] 6.1 Con el permiso de Alina, desplegar el servicio en Cloud Run (`southamerica-west1`) y comprobar con `curl` que sin token da 401 y con un token da 200. Guardar la URL como variable `PORPHY_SERVICES_URL` del entorno `preview` de EAS.
- [x] 6.2 Con el permiso de Alina, una APK nueva con el workflow de EAS (cambió el código nativo por `expo-location`). Prueba en el celular con dos cuentas, una cutánea y una aguda:
  - pestañas, saludo y total de días;
  - «Sin síntomas» y «Deshacer»;
  - la luz con y sin permiso, y en modo avión;
  - la persona aguda no ve la luz;
  - revisión con la letra al máximo (EQ-05);
  - después de las secciones 7 y 8, con una actualización OTA del workflow `preview` (no hay cambios nativos): cambiar el
    tipo desde Perfil entre una cutánea, EPP y AIP; deslizar la franja y usar «Hora anterior» y «Hora siguiente»; los
    tres niveles de hoy; y «Actualizar» con su espera.

  Anotar el resultado.

## 7. Tipo desde Perfil (`features/profile`)

- [x] 7.1 Regla pura que arma el `Porphyria` nuevo a partir de un tipo o una familia (año `null` y pruebas `[]`) y dice qué cambia con la Luz del día («aparece», «aparece sin índice» o «ya no aparece»). Verificar con tests de los once perfiles.
- [x] 7.2 `use-profile-screen.ts`: abrir y cerrar la lista, el tipo elegido, `canSave` solo si cambió, y guardar con `createPatientProfileStore(localDb, uid).save` y `profile.type`. Verificar con tests del ViewModel con los dobles: guarda, conserva los días registrados y el Inicio deja de mostrar la Luz al pasar a AIP.
- [x] 7.3 `profile-screen.tsx`: tarjeta «Tu tipo de porfiria» con «Cambiar», hoja con los grupos, aviso, «Guardar» y «Cancelar», y la confirmación, copiando la maqueta aprobada. Verificar con tests de pantalla que cubren los escenarios de «Cambiar el tipo desde Perfil» y `npm run verify` en verde.

## 8. Luz del día detallada

- [x] 8.1 Servicio: `open-meteo.ts` pide además `uv_index_clear_sky`, `cloud_cover`, `temperature_2m` e `is_day`, y `LightReading` suma `hourlyClearSky`, `hourlyCloudCover`, `hourlyTemperature` y `hourlyIsDay`, sin cambiar `hourly`. Lo mismo en `fake-provider.ts`. Volver a grabar `__fixtures__/open-meteo-lima.json` con esos campos. Verificar con tests: las cuatro listas tienen 24 valores y `hourly` no cambia.
- [x] 8.2 `cache.ts`: TTL de 15 min. Verificar con un test: a los 16 minutos vuelve a consultar al proveedor, y los 1 000 pedidos simultáneos siguen dando una sola consulta.
- [x] 8.3 `openapi.yaml` con los campos nuevos. Verificar con `npx @redocly/cli lint openapi.yaml` sin errores, `npm run typecheck` y `npm test`.
- [x] 8.4 Con el permiso de Alina, volver a desplegar con `npm run deploy` y comprobar con `curl` que sin token sigue dando 401.
- [x] 8.5 App: `LightReading` en `shared/domain/light.ts` suma los campos por hora como opcionales, para que una lectura guardada antes siga sirviendo. Ajustar `light-source.memory.ts` y el test del adaptador HTTP. Verificar con tests.
- [x] 8.6 Reglas puras en `light-level.ts`: la hora del máximo, el bloque principal, los tramos de cada nivel, el texto de cada nivel («Hoy no llegó a este nivel.» incluido), el detalle de una hora con su nota y los minutos de espera de «Actualizar». Verificar con tests de los escenarios de la spec `todays-light`.
- [x] 8.7 `use-todays-light.ts`: hora elegida (empieza en la actual), nivel elegido (empieza en el actual), anterior y siguiente, y `refresh()` que pide la luz sin usar la lectura guardada cuando pasaron 15 minutos. Verificar con tests del ViewModel con los dobles y un reloj falso.
- [x] 8.8 `todays-light-screen.tsx`: bloque principal, «Actualizado hace N min» con «Actualizar», «Por hora» con la franja que se desliza (props de gesto de `View`, `accessibilityRole="adjustable"`) y los botones, el detalle, «Niveles de hoy» con `Segmented`, «Fuente: Open-Meteo», y la última lectura sin franja ni niveles, copiando la maqueta aprobada. Verificar con tests de pantalla y `npm run verify` en verde.

## 9. Ajustes después de la prueba en el celular

- [x] 9.1 `light-level.ts`:
  - `hourText` con a. m. y p. m. («12 a. m.», «10 a. m.», «12 del mediodía», «4 p. m.»; 24 es «12 a. m.»), más la forma corta de la escala («12 m.») y los tramos «de 9 a 10 a. m.»;
  - la línea bajo la tarjeta («Alto de 10 a. m. a 3 p. m. · pico al mediodía»);
  - las filas de los niveles, con tramos de 6 a. m. a 7 p. m., «De noche (0)» y «Hoy no llega a este nivel»;
  - la línea de nubes del detalle («Nubes 35 % · sin nubes sería 8»);
  - el pie «Fuente: Open-Meteo · actualizado hace N min» y «Podrás actualizar en N min»;
  - quitar los textos viejos de los niveles y la nota de bajo.

  Verificar con tests de los escenarios de la spec `todays-light`.
- [x] 9.2 `use-todays-light.ts`: quitar el nivel elegido y sumar la hoja de niveles abierta o cerrada. `refresh` pasa a `{ waiting, waitText, shown }`: tocar antes de los 15 minutos solo muestra el aviso, y después pide la luz. Verificar con tests del ViewModel con el reloj falso.
- [x] 9.3 `todays-light-screen.tsx`, copiando la opción A del lienzo aprobado:
  - la tarjeta teñida con el índice, el lugar y la píldora;
  - la franja con `Animated` (la marca sigue al dedo, la burbuja con la hora y el resorte al soltar);
  - el detalle con el índice en un recuadro teñido;
  - el ⓘ que abre la hoja «Niveles de hoy»;
  - la nota del sol;
  - el pie con la fuente, el tiempo y el ícono de actualizar.

  Verificar con tests de pantalla, uno de `hour-strip.test.tsx` que suelta y deja la marca en el centro de la hora, y `npm run verify` en verde.
- [x] 9.4 Perfil: la confirmación pasa a ser solo «Listo, actualizamos tu tipo.». Quitar `lightEffectOf` y `LIGHT_EFFECT_TEXT` de `change-type.ts`. Verificar con tests de `change-type` y de la pantalla de Perfil.
- [x] 9.5 Acceso (cambios a mano de Alina, revisados): «Correo electrónico» como pregunta y como nombre accesible del campo, la ayuda «Te enviaremos un enlace para acceder a tu cuenta.» y «Solo utilizamos tu correo electrónico de Google.» con el escudo, en una línea que se ajusta sin salirse. Verificado con los tests de `features/sign-in`, el typecheck y el lint.
- [ ] 9.6 Con el permiso de Alina, después de su commit y push, la actualización OTA del workflow `preview`. Probar en el celular: las horas, deslizar la franja, la hoja de niveles, el ícono de actualizar antes y después de los 15 minutos, el cambio de tipo en Perfil y la pantalla de acceso. Marcar solo cuando Alina confirme que todo pasó.

