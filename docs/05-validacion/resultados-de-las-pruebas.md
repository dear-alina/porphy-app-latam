# Resultados de las pruebas de PorphyApp

Este documento reúne lo que se midió para validar PorphyApp: la cobertura de las pruebas automáticas, las pruebas de
punta a punta en un celular y la prueba de carga con 2 000 personas a la vez. Cómo se organizan las pruebas está en la
[verificación de calidad](../03-diseño-de-software/diseño-interno/verificacion-de-calidad.md), y los escenarios que
se comprueban, en los [escenarios de atributos de calidad](../01-analisis-de-sistema/09-escenarios-atributos-calidad.md).

Todo se midió el 16-12-2026, hora de Lima, sobre el proyecto `porphyapp-latam` y con datos de prueba.

## Cobertura de las pruebas automáticas

Cada carpeta de `tecnologia/` mide su cobertura con Jest. En GitHub Actions, los tres flujos la guardan como artefacto
en cada cambio.

| Carpeta | Pruebas | Líneas | Ramas | Funciones |
|---|---|---|---|---|
| `app` | 1 059 en 84 archivos | 93,7 % | 84,5 % | 89,9 % |
| `servicios` | 53 en 6 archivos | 84,1 % | 79,3 % | 68,5 % |
| `firebase` (reglas) | 39 en 2 archivos | — | — | — |

Las cifras salen de `npx jest --coverage` en cada carpeta. La app se midió con `TZ=UTC`, la zona del servidor de
GitHub Actions.

Las reglas no tienen líneas que medir. El emulador de Firestore registra qué condición se evaluó y con qué resultado
[1], y `rules-coverage.js` guarda ese registro en `coverage/firestore-rules.html`. Las pruebas evalúan las 12
condiciones `allow` de [`firestore.rules`](../../tecnologia/firebase/firestore.rules), y 11 de ellas tanto
permitiendo como negando. La que solo se prueba negando es la de las demás colecciones del paciente
(`firestore.rules:50`), como los tratamientos y las enfermedades: las pruebas comprueban que otra cuenta no entra, pero
no que su dueño escribe.

## Pruebas de punta a punta con Maestro

Maestro maneja la APK preview instalada en un celular Android real, conectado por USB, igual que lo haría una persona:
toca, escribe, activa el modo avión y lee la pantalla [2]. Los flujos están en
[`tecnologia/app/.maestro/`](../../tecnologia/app/.maestro/) y usan una cuenta de prueba con datos inventados.

El acceso es por enlace de correo, y Maestro no puede abrir el correo. Por eso la sesión se inicia una vez antes:
se escribe el correo de prueba en la app, el enlace se genera con la API de Identity Platform y se abre en el celular
con `adb`. Después, los flujos siguen con esa sesión.

Los 5 flujos pasaron, en 3 min 47 s:

| Flujo | Qué comprueba | Escenario | Tiempo |
|---|---|---|---|
| `inicio` | El Inicio abre con sus accesos rápidos y las cuatro pestañas. | — | 16 s |
| `registrar-dia` | En modo avión, el día se guarda y la barra dice «Guardado en el celular · se sube con conexión». Al volver la red, dice «Subido». | EQ-01 | 1 min 53 s |
| `tarjeta-urgencias` | En modo avión se abre la tarjeta de urgencias y la guía de la hemina. | EQ-01, EQ-04 | 32 s |
| `consultar-farmaco` | Después de aceptar las tres frases, buscar «ibuprofeno» muestra su clase de la Porphyria Drug List. | EQ-03 | 48 s |
| `cuidados` | Cuidados abre con el aviso de que no se sincroniza con la historia clínica. | — | 18 s |

| Guardado sin conexión | Subido al volver la red | Tarjeta sin conexión |
|---|---|---|
| ![El día guardado en modo avión](../../img/e2e-guardado-sin-conexion.png) | ![El mismo día, subido](../../img/e2e-subido.png) | ![La tarjeta de urgencias en modo avión](../../img/e2e-tarjeta-sin-conexion.png) |

El reporte JUnit está en [`evidencia/maestro-junit.xml`](evidencia/maestro-junit.xml).

## Prueba de carga con k6 (EQ-08)

La prueba simula 2 000 personas que usan PorphyApp al mismo tiempo. Cada una, cada unos 10 segundos, sincroniza su día
en Firestore y pide la luz de hoy al servicio de PorphyApp. Una de cada 20, además, intenta escribir el día de otra
cuenta.

Así se preparó:

- 2 000 cuentas de prueba, `carga-0001` a `carga-2000`, creadas con la API de Identity Platform y borradas al
  terminar junto con los 60 000 días que escribieron;
- el día se escribe con la API REST de Firestore y el token de cada cuenta, así que pasa por las mismas reglas que la
  app;
- la luz se pide a una copia del servicio, `luz-carga`, con el proveedor falso (`LIGHT_PROVIDER=fake`), para no
  gastar la cuota de Open-Meteo; la copia se borró al terminar;
- el servicio tiene como máximo 10 instancias, cada una con hasta 80 pedidos a la vez [3];
- k6 corrió en una máquina temporal de Compute Engine (`e2-standard-4`, 16 GB) en la misma región, `southamerica-west1`,
  y se borró al terminar;
- antes de empezar se creó una alerta de presupuesto de S/ 40 para el proyecto.

El script es [`tecnologia/carga/prueba.js`](../../tecnologia/carga/prueba.js). Sube de 0 a 500 usuarios en 2 minutos,
a 2 000 en 5 minutos, se mantiene 5 minutos y baja en 1 minuto. En la cima hay unas 200 escrituras por segundo, por
debajo del ritmo inicial que Firestore recomienda para una colección nueva [4]. Los umbrales están en el mismo
script [5].

| Medida | Resultado | Umbral |
|---|---|---|
| Usuarios a la vez | 2 000 | — |
| Iteraciones completas | 107 241, ninguna interrumpida | — |
| Pedidos | 219 827, unos 278 por segundo de promedio | — |
| Pedidos fallidos | 0 % | menos del 1 % |
| Percentil 95 de la respuesta | 20,6 ms | menos de 1 s |
| Mediana y máximo | 11,1 ms y 1,04 s | — |
| Escrituras en el día de otra cuenta aceptadas | 0 | 0 |

Las escrituras ajenas recibieron todas 403: las reglas de EQ-02 se cumplen también bajo carga.

Con 2 000 usuarios, k6 se quedó detenido al final, después de la bajada, y no escribió su resumen de texto. Las cifras
de la tabla salen del reporte HTML, que k6 sí guardó al terminar la carga: juntan la sincronización y la luz. Por
separado se midieron en la prueba previa con 100 usuarios: un percentil 95 de 21,3 ms al sincronizar y de 12,9 ms al
pedir la luz, con 0 % de fallos.

Los reportes, con sus gráficas, están en [`evidencia/k6-2000-usuarios.html`](evidencia/k6-2000-usuarios.html) y
[`evidencia/k6-100-usuarios.html`](evidencia/k6-100-usuarios.html). Se abren en el navegador.

**Qué mide y qué no.** La app no usa la API REST de Firestore, sino su SDK, que guarda primero en el celular y
sincroniza después. La prueba mide la capacidad de Firestore, de sus reglas y del servicio de PorphyApp, no la del SDK
en cada celular.

## Cómo repetirlas

- **Cobertura:** `npx jest --coverage` en `tecnologia/app` y `tecnologia/servicios`, y `npm run test:coverage` en
  `tecnologia/firebase`.
- **Maestro:** los pasos y los permisos que pide un celular Xiaomi están al inicio de
  [`.maestro/config.yaml`](../../tecnologia/app/.maestro/config.yaml).
- **k6:** los pasos, de crear las cuentas a borrarlas, están en
  [`tecnologia/carga/README.md`](../../tecnologia/carga/README.md).

## Fuentes técnicas

1. Firebase. [Generar informes de cobertura de las reglas](https://firebase.google.com/docs/rules/emulator-reports).
2. Maestro. [Documentación de Maestro](https://docs.maestro.dev/).
3. Google Cloud. [Cantidad máxima de instancias en Cloud Run](https://cloud.google.com/run/docs/configuring/max-instances).
4. Firebase. [Prácticas recomendadas para Cloud Firestore](https://firebase.google.com/docs/firestore/best-practices).
5. Grafana. [Umbrales de k6](https://grafana.com/docs/k6/latest/using-k6/thresholds/).
