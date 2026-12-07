# Verificación de calidad de PorphyApp

Estas pruebas comprueban el guardado sin conexión, la privacidad y la recuperación de PorphyApp.
Parten de los
[atributos de calidad](../../01-analisis-de-sistema/05-atributos-de-calidad.md), sus
[escenarios](../../01-analisis-de-sistema/09-escenarios-atributos-calidad.md) y los
[requisitos no funcionales](../../01-analisis-de-sistema/04-requisitos-no-funcionales.md).

## Qué existe

El [proyecto](../../../tecnologia/app/package.json) prueba el diario y el acceso con Jest,
`jest-expo` y React Native Testing Library. TypeScript revisa tipos; ESLint, código y dependencias.

Las [reglas de Firestore](../../../tecnologia/firebase/firestore.rules) se prueban en el emulador con
`@firebase/rules-unit-testing`, usando cuentas de cliente
([pruebas](../../../tecnologia/firebase/firestore.rules.test.js)).

El [flujo de la app](../../../.github/workflows/app.yml) ejecuta `npm run verify` cuando llegan a `main`
cambios en `tecnologia/app`, y el [flujo de las reglas](../../../.github/workflows/firestore-rules.yml)
ejecuta sus pruebas cuando cambia `tecnologia/firebase`. Los dos se pueden iniciar a mano. Antes de
cada push, el hook [`pre-push`](../../../.githooks/pre-push) corre las mismas comprobaciones de la parte
que cambió. Las demás herramientas de este documento son propuestas.

## Principios y patrones que se verifican

Presentation Model y responsabilidad única se comprueban probando el diario sin abrir la pantalla.
Esta se revisa aparte, sin repetir reglas del diario.

Para los stores y Repository, se guarda, consulta y borra un registro. Repetir el guardado no debe
duplicarlo, y un rechazo debe conservar el borrador.

Para Adapter, inyección de dependencias y Liskov, se repiten las mismas pruebas con el servicio real
y con el doble, que lo simula: lectura inicial, datos pendientes, aceptación, rechazo y errores.
El contrato define operaciones y respuestas; compartirlo no demuestra igual comportamiento. Conservar datos al cerrar la app se prueba en un teléfono real.

Para Observer, se comprueba que llegan los cambios y los errores, que se puede dejar de recibirlos
y que cambiar de cuenta no deja suscripciones anteriores. Un cambio remoto no debe borrar lo que
la persona está editando.

Cuando existan las proyecciones, se cambiarán los datos originales y se revisarán la tarjeta y el
widget. Sus copias deben poder reconstruirse y no conservar datos de otra cuenta.

Los contratos ofrecerán solo operaciones necesarias. TypeScript y ESLint revisan tipos e importaciones,
no el funcionamiento. Cambiar contenido o proveedor sin código exige respetar lo que la app admite.

## Matriz de verificación

Las cifras propuestas siguen por validar y no bloquean publicaciones. Si falta una medida de
aceptación, se registra lo observado y la decisión pendiente, sin inventar límites.

Para comprobar **disponibilidad (AC01, EQ-01; RNF-12, RNF-13, RNF-14)**, se guarda sin internet,
se cierra la app y se vuelve a abrir. Al recuperar la conexión, se comparan los registros del
teléfono y del servidor: no debe faltar ni duplicarse ninguno. Se usarán Jest con dobles, pruebas
con Firestore y teléfonos reales. Para vigilar el servicio se propone Cloud Monitoring, que puede
enviar solicitudes de prueba [1]. Se guardarán comparaciones, monitoreo e informe de restauración.

Para comprobar **seguridad (AC02, EQ-02; RNF-01 a RNF-06, RNF-08, RNF-10)**, se intenta leer
información propia y ajena y se retiran permisos y sesiones. Las reglas se prueban con el emulador
y `@firebase/rules-unit-testing` [2], usando cuentas de cliente: una herramienta administrativa
puede saltarse esas reglas. El acceso real se prueba en Android con Google y con el enlace por correo.

Se propone mitmproxy para ver qué datos envía una versión de prueba [3]. La captura no demuestra
cómo se cifran los datos guardados ni cubre comunicaciones que no pasen por ella. Por eso se
revisarán también almacenamiento, claves, permisos de acceso (IAM) y registros de auditoría.
Los informes no contendrán datos personales. Contratos de proveedores, respuesta a brechas y
residencia de datos requieren además revisión documental.

Para comprobar **protección frente a daños (AC03, EQ-03; RNF-07, RNF-17)**, se intentará publicar
contenido sin aprobación y cargar paquetes con una firma inválida o un formato incompatible.
La app debe conservar el paquete anterior. Cuando existan el publicador y el lector, se probarán
con Jest y juntos; en teléfonos conectados se medirá cuánto tarda en llegar una corrección.
Se guardarán aprobación, versión y tiempos. El comité revisa que el contenido sea correcto y
que la app no interprete ni prescriba: las pruebas automáticas no sustituyen esa revisión.

Para comprobar **rendimiento (AC04, EQ-04, EQ-08; RNF-09, RNF-15, RNF-16)**, se medirá cuánto
tardan la tarjeta, el registro y el historial en estar listos. Se revisarán espacio, batería,
tráfico y que retirar fotos no dañe el registro. Se propone Android Studio Profiler/Perfetto [4]
y Xcode Instruments para medir en el teléfono, y k6 para probar muchos usuarios a la vez [5].
Se guardarán tiempos, errores, consumo y los archivos que registran la ejecución.

Se usará una versión de producción y se anotarán teléfono, sistema, volumen de datos y conexión.
Abrir por primera vez y volver a abrir se medirán por separado. También se distinguirá guardar
en el teléfono de recibir la aceptación del servidor. Los tiempos de Jest no miden la rapidez
de la app. Las metas se miden en el teléfono de referencia.

Para comprobar **capacidad de interacción (AC05, EQ-05; RNF-19, RNF-20)**, se recorrerán las
pantallas con letra máxima, sin distinguir colores y con TalkBack o VoiceOver. Se revisarán la
confirmación y cancelación de llamadas y que los mensajes no culpabilicen a la persona.
React Native Testing Library comprobará acciones, estados y propiedades accesibles; los recorridos
reales y las pruebas con pacientes mostrarán qué se entiende y qué cuesta usar. Se anotará el
resultado por pantalla y perfil. En las pruebas se impedirá que la llamada llegue a emergencias.

Para comprobar **flexibilidad (AC06, EQ-06; RNF-10, RNF-11)**, se cargarán dos configuraciones
de país sin cambiar código, se sustituirá una fuente compatible y se apagará una función.
La navegación debe seguir funcionando. Se usará Jest para configuración y contratos, y dobles
con React Native Testing Library para estados y navegación. Se guardarán las pruebas y la
comparación de cambios en configuración y contenido. La Porphyria Drug List sigue siendo la misma
fuente en todas las regiones.

Para comprobar **mantenibilidad (AC07, EQ-07; RNF-09, RNF-17, RNF-18)**, se probarán los perfiles,
los cambios de datos entre versiones y la compatibilidad del contenido. TypeScript, ESLint, Jest,
`jest-expo` y React Native Testing Library se ejecutan mediante GitHub Actions, igual que las pruebas
de las reglas en el emulador. Se conservarán los informes, la revisión de
dependencias, la versión del contenido, la compilación y el ensayo de vuelta a una versión anterior.

## Concurrencia y recuperación

Que dos teléfonos cambien el mismo registro es distinto de que muchas personas usen el servicio.

Para RNF-14, se editará el mismo día en dos teléfonos con datos ficticios. Se reconectarán en ambos
órdenes, se repetirán envíos y se provocará un rechazo mientras se escribe algo nuevo.
Se compararán servidor, copia local, borrador y estado del guardado. Se incluirán el retiro del
acceso del teléfono anterior, cambios de huso horario y relojes desajustados. Cuando dos teléfonos
cambian el mismo día, gana la última escritura: la prueba comprueba que el resultado es el último
cambio y que ningún día se duplica ni se pierde.

EQ-08 propone aumentar la carga hasta 2 000 usuarios simultáneos, con menos del 1 % de errores
y p95 inferior a 1 segundo: al menos el 95 % de las operaciones debe tardar menos de ese tiempo.
Se medirán por separado guardar el día y consultar la luz. k6 se ejecutará en desarrollo, con
sesiones ficticias de cliente y reglas activas; el proveedor de luz se simulará con un doble.
Para repetir el ensayo se anotarán el aumento de carga, duración, operaciones y cuotas.
Probar en el emulador no demuestra la capacidad del servicio en producción.

Para RNF-12, se propone combinar copias de seguridad con PITR de Firestore, que permite recuperar
datos de un momento anterior [6]. Una copia diaria no basta para demostrar que se perdería como
máximo una hora de datos. PITR tampoco recupera por sí solo fotos, acceso, claves, reglas y
configuración: el procedimiento debe explicar cómo recuperar cada elemento y sus dependencias.

La restauración se ensayará dos veces al año, en un entorno separado con datos ficticios.
Se prepararán datos conocidos, se simulará su pérdida y se restaurarán con Firestore y `gcloud`.
Se comprobarán registros, fotos autorizadas y su descifrado, referencias, permisos y acceso desde
la app. Se medirá cuánto tarda en volver el servicio desde el inicio del incidente y cuál fue el
último dato recuperado frente al último confirmado. Una copia del servidor no recupera datos
que nunca salieron del teléfono.

También se comprobarán RF-08 y RF-47: recuperar una copia antigua no debe devolver datos que debían
borrarse ni fotos cuyo permiso se retiró. La conservación de copias y el procedimiento deben
permitir el borrado en los 30 días documentados. Si falta una clave, una dependencia o una forma
de respetar esos borrados, se registrará la carencia y el ensayo seguirá abierto.

## Ejecución y aceptación

Desarrollo ejecutará las pruebas de tipos, código, reglas y componentes en cada cambio pertinente.
Añadirá las de contratos e integración cuando existan.

Antes de publicar, calidad y desarrollo revisarán en dispositivos guardado, accesibilidad,
tiempos, acceso y privacidad, y registrarán el código de origen de la compilación.
En cada publicación clínica, el comité y el equipo de publicación conservarán la aprobación,
las pruebas del paquete, su versión distribuida y la comprobación de las correcciones.

Ante cambios de capacidad, infraestructura y desarrollo guardarán el informe de k6 con su
configuración, métricas y errores por operación. Infraestructura vigilará el servicio sin datos
personales y conservará los ensayos semestrales, incidentes y pendientes. Más de una persona debe
saber ejecutar la recuperación (RNF-18).

Cada prueba registrará AC, EQ y requisitos relacionados, fecha, commit y compilación, versión del
contenido, entorno, datos ficticios, pasos, resultado esperado, resultado observado y dónde
consultarlo. Quedará «pendiente», «bloqueada», «superada» o «fallida». Solo se dará por superada
con resultados guardados; se distinguirá un fallo de una meta numérica aún por validar.

## Fuentes técnicas

1. Google Cloud. [Monitoreo sintético](https://docs.cloud.google.com/monitoring/uptime-checks/introduction).
2. Firebase. [Pruebas de reglas de Firestore](https://firebase.google.com/docs/firestore/security/test-rules-emulator).
3. mitmproxy. [Captura e inspección de tráfico](https://docs.mitmproxy.org/stable/).
4. Android Developers. [Trazas y herramientas de rendimiento](https://developer.android.com/topic/performance/tracing).
5. Grafana. [Umbrales de k6](https://grafana.com/docs/k6/latest/using-k6/thresholds/).
6. Firebase. [Recuperación a un instante anterior](https://firebase.google.com/docs/firestore/pitr).
