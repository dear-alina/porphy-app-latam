# Verificación de calidad de PorphyApp

Esta guía dice cómo se comprueba la calidad de PorphyApp: qué pruebas hay, cómo se ejecutan y qué
cubre cada una. Parte de los
[atributos de calidad](../../01-analisis-de-sistema/05-atributos-de-calidad.md), sus
[escenarios](../../01-analisis-de-sistema/09-escenarios-atributos-calidad.md) y los
[requisitos no funcionales](../../01-analisis-de-sistema/04-requisitos-no-funcionales.md).

## Qué se ejecuta

Hay tres grupos de pruebas, uno por carpeta de `tecnologia/`:

| Carpeta | Comando | Qué ejecuta |
|---|---|---|
| [`app`](../../../tecnologia/app/package.json) | `npm run verify` | TypeScript (`tsc --noEmit`), ESLint (`expo lint`) y Jest con `jest-expo` y React Native Testing Library: 84 archivos de pruebas. |
| [`firebase`](../../../tecnologia/firebase/package.json) | `npm test` | Las reglas de Firestore y de Storage en el emulador, con `@firebase/rules-unit-testing` y cuentas de cliente, en el proyecto `demo-porphyapp` [1] ([Firestore](../../../tecnologia/firebase/firestore.rules.test.js), [Storage](../../../tecnologia/firebase/storage.rules.test.js)). |
| [`servicios`](../../../tecnologia/servicios/package.json) | `npm run typecheck` y `npm test` | Los tipos y las pruebas del servicio de PorphyApp con Jest y `supertest`, con el proveedor de luz falso y `verifyIdToken` sustituido. |

Se ejecutan en dos momentos:

- **Antes de cada push**, el gancho [`pre-push`](../../../.githooks/pre-push) corre el grupo de cada
  carpeta que cambió y cancela el push si algo falla. Se activa una vez por clon con
  `git config core.hooksPath .githooks`.
- **En GitHub Actions**, cada flujo corre su grupo cuando llegan a `main` cambios en su carpeta, y
  también se puede iniciar a mano: [App](../../../.github/workflows/app.yml) (`npm run verify` y, como
  aviso, `npx expo-doctor`), [Reglas de Firebase](../../../.github/workflows/firestore-rules.yml) y
  [Servicios](../../../.github/workflows/servicios.yml). Los tres guardan el informe de cobertura.

Después, el flujo [`preview`](../../../tecnologia/app/.eas/workflows/preview.yml) de EAS calcula el
fingerprint nativo: si ya hay una APK con ese fingerprint, publica una actualización; si no, compila
una APK nueva. Lo que cambia la app se prueba después en el celular de prueba.

Dos pruebas más se corren a mano, porque necesitan un celular real o gastan recursos de Google Cloud:

- **Maestro** recorre la APK preview en un celular Android conectado por USB, como lo haría una persona: toca,
  escribe, activa el modo avión y lee la pantalla [2]. Los flujos están en
  [`tecnologia/app/.maestro/`](../../../tecnologia/app/.maestro/).
- **k6** simula 2 000 personas que sincronizan su día y piden la luz a la vez, contra Firestore y una copia del
  servicio con el proveedor de luz falso, con umbrales de fallos y de tiempo [3]. El script y los pasos, de crear
  las cuentas de prueba a borrarlas, están en [`tecnologia/carga/`](../../../tecnologia/carga/).

Las cifras de la última medición, la cobertura incluida, están en
[resultados de las pruebas](../../05-validacion/resultados-de-las-pruebas.md).

## Principios y patrones que se verifican

- **Presentation Model y responsabilidad única.** Los ViewModels se prueban sin abrir la pantalla,
  con `renderHook` (por ejemplo, `use-daily-log.test.tsx`), y las reglas puras, como funciones
  (`calendar.test.ts`, `save-progress.test.ts`, `card-rows.test.ts`).
- **Repository.** Las pruebas de cada store guardan, leen y borran sobre el doble en memoria
  (`day-store.test.ts`, `lesion-store.test.ts`, `condition-store.test.ts`): guardar dos veces un día
  no lo duplica, y un rechazo del servidor deja el estado en «No se pudo subir».
- **Adapter e inyección de dependencias.** Las pruebas de `platform/` comprueban cada adaptador
  propio contra su contrato, con el SDK sustituido (`light-source.test.ts`, `team-db.test.ts`,
  `account-service.test.ts`, `photo-backup.test.ts`, `cloud-sync.test.ts`). Las demás pruebas
  reciben los dobles por `services.memory.ts`.
- **Observer.** El doble de `LocalDb` avisa a quien observa en cada cambio; `goOnline()` simula la
  vuelta de la red y `rejectNext()`, un rechazo de las reglas.

Que Firestore sincronice al volver la red no lo prueba un doble: lo comprueba Maestro en el celular. Que la app
conserve los datos al cerrarse se revisó en el celular de prueba.

## Qué cubre cada atributo

**Disponibilidad (AC01, EQ-01; RNF-13, RNF-14).** Jest simula escrituras pendientes, aceptadas y
rechazadas, y comprueba los seis estados del guardado y el borrador del día
(`day-store.test.ts`, `use-daily-log.test.tsx`). En el celular, el flujo `registrar-dia` de Maestro guarda un día
en modo avión y comprueba que la barra dice «Guardado en el celular · se sube con conexión» y, al volver la red, «Subido».

**Seguridad (AC02, EQ-02; RNF-02, RNF-03, RNF-05, RNF-08).** El emulador intenta leer y escribir
`patients/{uid}` y `photos/{uid}/` con otra cuenta o sin sesión, escribir `app-config` o
`corrections`, leer una inscripción, crear una a nombre de otra persona y escribir `closedAt` desde
la app, y comprueba que las reglas lo rechazan. Las pruebas del servicio comprueban que sin token o con uno inválido responde
401 y que solo borra o cierra lo de la cuenta del token (`account/route.test.ts`, `app.test.ts`).
`photo-backup.test.ts` comprueba que lo que se sube no es la foto original. El acceso con Google y
con el enlace por correo se prueba en el celular.

**Protección frente a daños (AC03, EQ-03; RNF-07, RNF-17).** Jest comprueba que los avisos
programados no nombran la porfiria ni el tratamiento (`notices-screen.test.tsx`), que la consulta de
fármacos muestra la clase de la lista sin una respuesta propia (`drugs.test.tsx`), que la guía de la
hemina sale solo en las agudas confirmadas (`card-rows.test.ts`) y que una corrección se muestra solo
al tipo o la familia afectados, una vez por celular (`app-update.test.tsx`). Que una actualización llega al reabrir la app se
comprobó en el celular de prueba. Que el contenido clínico sea correcto lo revisa el comité de
especialistas, con el paquete de contenido, en una versión posterior.

**Rendimiento (AC04, EQ-04, EQ-08; RNF-16).** El flujo `tarjeta-urgencias` de Maestro abre la tarjeta en
modo avión. En la primera versión los tiempos se revisan a mano en el celular de prueba; los de Jest no miden la
rapidez de la app. La capacidad la mide k6: con 2 000 usuarios a la vez, 0 % de fallos y un percentil 95 de 20,6 ms.

**Capacidad de interacción (AC05, EQ-05; RNF-19, RNF-20).** React Native Testing Library prueba
confirmar y cancelar la llamada de emergencia (`emergency-card-screen.test.tsx`); en las pruebas, el
contrato `Phone` es un doble y ninguna llamada sale. `contrast.test.ts` comprueba el contraste de los
colores del tema en claro y en oscuro. Las pruebas del Inicio y del registro comprueban que la única
cuenta es la de días registrados (`home-screen.test.tsx`, `use-logged-count.test.tsx`). La letra al máximo se revisó a mano en el celular de prueba.

**Flexibilidad (AC06, EQ-06; RNF-11).** Las pantallas leen el país de `ContentSource.country()`.
Las pruebas de Comunidad, Mi porfiria, el Inicio y el widget apagan su función en la configuración
remota y comprueban que no queda ningún acceso a ella (`community.test.tsx`, `my-porphyria.test.tsx`,
`home-screen.test.tsx`, `widget.test.tsx`). El servicio prueba la luz con el proveedor falso
(`fake-provider.ts`) y con Open-Meteo sustituido (`open-meteo.test.ts`).

**Mantenibilidad (AC07, EQ-07; RNF-17, RNF-18).** Varias pruebas recorren `ALL_PROFILES`, los once
perfiles: las del registro, la tarjeta, el Inicio, el cambio de tipo y el contenido. ESLint comprueba
las reglas de dependencia entre carpetas en cada cambio.

## Concurrencia

Que dos celulares cambien el mismo día es distinto de que muchas personas usen el servicio a la vez.
Cuando dos celulares cambian el mismo día, gana la última escritura: cada día usa su fecha como
identificador, así que no se duplica, y lleva la fecha de cambio y el celular que lo hizo.

El servicio guarda la luz de cada celda 15 minutos y une en una sola consulta los pedidos simultáneos
de una celda (`light/cache.test.ts`).

## Versión posterior

Estas comprobaciones no están en la primera versión:

- medir los tiempos con Android Studio Profiler o Perfetto en un celular de gama baja de referencia [4];
- capturar el tráfico de una versión de prueba con mitmproxy [5];
- vigilar el servicio con Cloud Monitoring, sin datos personales [6];
- recuperar Firestore a un instante anterior (PITR) y ensayar la restauración dos veces al año, sin
  devolver datos que la persona borró ni fotos cuyo permiso retiró [7];
- la revisión con TalkBack y las pruebas con pacientes.

## Fuentes técnicas

1. Firebase. [Pruebas de reglas de Firestore](https://firebase.google.com/docs/firestore/security/test-rules-emulator).
2. Maestro. [Documentación de Maestro](https://docs.maestro.dev/).
3. Grafana. [Umbrales de k6](https://grafana.com/docs/k6/latest/using-k6/thresholds/).
4. Android Developers. [Trazas y herramientas de rendimiento](https://developer.android.com/topic/performance/tracing).
5. mitmproxy. [Captura e inspección de tráfico](https://docs.mitmproxy.org/stable/).
6. Google Cloud. [Monitoreo sintético](https://docs.cloud.google.com/monitoring/uptime-checks/introduction).
7. Firebase. [Recuperación a un instante anterior](https://firebase.google.com/docs/firestore/pitr).
