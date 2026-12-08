## Why

Hoy la app entra directo al registro del día: no tiene inicio ni pestañas, y no muestra la luz, que es el dato que más
piden quienes tienen una porfiria cutánea (HU06). Es el grupo G3 del Sprint 2 del plan de entrega
(`entregables/plan-sprint-2-y-3.md`). Este grupo trae además el primer servicio REST propio, `GET /v1/luz`, que la rúbrica
pide con OpenAPI y caché.

## What Changes

- **Pestañas Inicio · Registro · Cuidados · Perfil**, con el aspecto de la barra del prototipo. Al entrar, la app abre el
  Inicio y ya no el registro.
  - **Cuidados** muestra por ahora solo su título y para qué sirve. Sus tratamientos llegan con el grupo G8.
  - **Perfil** muestra el nombre, la tarjeta «Tu tipo de porfiria» con «Cambiar» y «Cerrar sesión». Cambiar el tipo
    ajusta el Inicio, el Registro y la Luz sin borrar los días registrados, y permite probar la app con varios tipos. El
    resto de la edición llega con el grupo G5.
- **Inicio (RF-12):**
  - el saludo con el nombre y la fecha de hoy;
  - la tarjeta «Hoy», con el dato útil del día según la familia;
  - Porphy, con el total de días registrados (nunca días sin síntomas), y los botones «Registrar» y «Sin síntomas», con
    «Deshacer»;
  - para los tipos sensibles a la luz, un acceso rápido a la Luz del día.
- **Luz del día (RF-24, RF-13, CU-08):**
  - Para CEP, PCT, HEP, VP, HCP y la familia cutánea sin diagnóstico: el índice UV máximo de hoy con su nivel, su hora y
    el tramo alto, el lugar aproximado, la fuente y hace cuánto se obtuvo, con «Actualizar» cada 15 minutos.
  - **Por hora:** la franja de las 24 horas, que se desliza o se recorre con botones, y el detalle de cada hora: índice UV,
    índice con cielo despejado, nubes y temperatura.
  - **Niveles de hoy:** Bajo, Moderado y Alto, con las horas en que hubo cada uno y, para Alto, el máximo.
  - Para EPP y XLP: sin índice UV ni nivel, y la pantalla dice por qué.
  - Sin conexión: el último dato, con su hora y un aviso de que puede haber cambiado.
  - Nunca dice que sea seguro salir.
- **Ubicación aproximada:** el celular pide la ubicación aproximada. Antes de enviarla la redondea a una celda de unos
  10 km, así que nunca envía la posición exacta. Si la persona no da permiso, la pantalla lo dice y ofrece activarla.
- **Servicio REST nuevo, `tecnologia/servicios` (ADR-005):**
  - `GET /v1/luz?lat=&lon=` en Cloud Run (`southamerica-west1`), que exige el token de Identity Platform;
  - el proveedor (Open-Meteo) va detrás de un adaptador, con un doble que se elige por variable de entorno;
  - caché por celda y por día durante 15 minutos, así que muchas personas de la misma zona hacen una sola consulta al
    proveedor;
  - además del índice por hora, el índice con cielo despejado, las nubes, la temperatura y si es de día, sumados sin
    romper la respuesta que lee la APK anterior;
  - `openapi.yaml`, tests con cobertura, y su CI y su pre-push.
- **Una APK nueva**, por el módulo nativo de ubicación (`expo-location`).

## Capabilities

### New Capabilities
- `home`: las pestañas de la app, el Inicio con la tarjeta «Hoy», Porphy y el registro rápido, y las pantallas mínimas de
  Cuidados y Perfil.
- `todays-light`: la Luz del día en la app según el tipo, con el lugar aproximado, la fuente, la hora y el último dato sin
  conexión.
- `light-service`: el servicio `GET /v1/luz`: quién puede llamarlo, qué devuelve, la caché por celda y el proveedor
  intercambiable.

### Modified Capabilities
- `sign-in`: al reabrir la app con sesión y alta hechas, se ve el Inicio, no el registro.
- `onboarding`: al terminar el alta se abre el Inicio, no el registro.

## Impact

- **App (`tecnologia/app`):**
  - rutas nuevas en `src/app/(app)/` con pestañas (`_layout.tsx`, `home`, `log`, `care` y `profile`);
  - funcionalidades nuevas `src/features/home`, `src/features/light`, `src/features/care` y `src/features/profile`;
  - el total de días registrados en `src/features/daily-log` (`day-store.ts` y su `index.ts`).
- **Plataforma (`src/platform`):** contratos nuevos `LightSource` y `Location`, con su adaptador HTTP o de Expo y sus
  dobles en memoria. `Session` gana `idToken()`.
- **Dependencias y configuración:**
  - `expo-location` y su plugin en `app.config.ts`, con el permiso de ubicación aproximada;
  - la URL del servicio como variable de EAS.
- **Servicios:** carpeta nueva `tecnologia/servicios` (Node 24 y TypeScript), con su `package.json`, `Dockerfile`,
  `openapi.yaml` y tests. Despliegue en Cloud Run con el permiso de Alina.
- **CI:** un workflow `servicios.yml` y el `pre-push` para `tecnologia/servicios/**`.
- **Requisitos:** RF-12, RF-13, RF-24, HU06, CU-04 (1a), CU-08, ADR-001, ADR-005 y ADR-006. Grupo G3, Sprint 2.

## Fuera de este change

- La tarjeta de urgencias en el Inicio y su subida al primer lugar con dolor 6–10, urgencias u hospital: llega con el
  grupo G6, junto con la tarjeta.
- Lo próximo de Cuidados en la tarjeta «Hoy» de las porfirias agudas: llega con el grupo G8. Hasta entonces, su tarjeta
  ofrece el registro.
- Los accesos rápidos a pantallas de otros grupos: fármacos, Mi porfiria, comunidad y tarjeta de urgencias.
- El amanecer y el atardecer, y los avisos de UV (HU06 los deja para después).
- Swagger UI en Hosting y la prueba de carga con k6: van en el cierre de la rúbrica (R2).
- `POST /v1/cuenta/borrado`, que llega con el grupo G5.
