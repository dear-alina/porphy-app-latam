# Escenarios de atributos de calidad de PorphyApp

## EQ-01. Disponibilidad: la app sin conexión

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Disponibilidad (AC01) |
| **Fuente** | Paciente |
| **Estímulo** | Registra su día, abre su tarjeta de urgencias o marca la toma de un tratamiento. |
| **Condición** | El celular no tiene cobertura, o el servicio de PorphyApp no responde. |
| **Respuesta esperada** | La app funciona con lo que guarda el celular y, con la copia en la nube activa, sincroniza sola cuando vuelve la red, sin perder ni duplicar nada. |
| **Medida** | Con la copia en la nube activa, todo lo anotado sin conexión llega al servidor al volver la red, sin duplicados, y el estado del guardado nunca dice «Subido» antes de que el servidor lo acepte. La meta de disponibilidad del servicio (99,5 % del mes) y la recuperación ante un desastre son de una versión posterior. |
| **Verificación** | Jest, con el almacén en memoria, simula escrituras pendientes, aceptadas y rechazadas (`day-store.test.ts`, `save-status.ts`). En un celular real, el flujo `registrar-dia` de Maestro guarda un día en modo avión, comprueba que la barra dice «Guardado en el celular · se sube con conexión» y, al volver la red, «Subido» ([resultados](../05-validacion/resultados-de-las-pruebas.md)). |
| **Estado** | Cumplido en la primera versión. |

## EQ-02. Seguridad: datos que no salen sin permiso

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Seguridad (AC02) |
| **Fuente** | Paciente, o alguien que intenta acceder a datos ajenos |
| **Estímulo** | La persona se apunta a un evento de la comunidad, o alguien intenta leer los datos de otra persona. |
| **Condición** | Uso normal de la app y pruebas sobre las reglas de acceso y el servicio. |
| **Respuesta esperada** | Antes de enviar nada, la app muestra qué datos se envían: el nombre y el correo, nunca el tipo. Ningún intento de leer o escribir datos ajenos tiene éxito. |
| **Medida** | La copia en la nube requiere una autorización previa registrada; sin ella, la red de Firestore está apagada. Subir fotos exige su consentimiento propio, y se suben cifradas. Se rechaza el 100 % de los accesos a datos de otra persona incluidos en las pruebas, en Firestore, en Storage y en el servicio. |
| **Verificación** | Los tests de reglas de Firestore y de Storage en el emulador (`tecnologia/firebase`) y los del servicio con `supertest` (`tecnologia/servicios`) corren antes de cada push y en GitHub Actions. |
| **Estado** | Cumplido en la primera versión. La revisión legal del consentimiento en el primer país se hace antes del lanzamiento público. |

## EQ-03. Protección frente a daños: corregir un texto clínico

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Protección frente a daños (AC03) |
| **Fuente** | Equipo de UPA Latinoamérica y equipo técnico |
| **Estímulo** | Se detecta un error en un texto del contenido y se corrige. |
| **Condición** | Los celulares están conectados. |
| **Respuesta esperada** | El texto corregido llega a todos los celulares sin APK nueva, y quien tiene ese tipo ve qué cambió. |
| **Medida** | La corrección llega con una actualización que la app descarga al abrirse, y el aviso «Corregimos información de tu porfiria» sale al abrir la app, también con los avisos apagados. |
| **Verificación** | Jest comprueba que el aviso sale solo al tipo o la familia afectados y una sola vez por celular. En el celular de prueba se comprobó que una actualización publicada con EAS Update llega al reabrir la app. El paquete firmado, con la aprobación registrada del comité, es de una versión posterior (ADR-004). |
| **Estado** | Cumplido con el contenido sintético de la primera versión. |

## EQ-04. Rendimiento: la tarjeta en una emergencia

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Rendimiento (AC04) |
| **Fuente** | Personal sanitario |
| **Estímulo** | Necesita la tarjeta de una persona que llega sin poder hablar; la tarjeta se abre desde su acceso rápido, con el celular desbloqueado. |
| **Condición** | El celular no tiene cobertura. |
| **Respuesta esperada** | Se abre la tarjeta completa con lo que guarda el celular, sin esperar a la red. |
| **Medida** | La meta es que la tarjeta aparezca en 1,5 segundos o menos y que abrir y guardar el registro del día tarde menos de un segundo. |
| **Verificación** | La tarjeta se arma con una función pura sobre los datos del celular (`card-rows.ts`). En un celular real, el flujo `tarjeta-urgencias` de Maestro abre la tarjeta en modo avión ([resultados](../05-validacion/resultados-de-las-pruebas.md)); los tiempos se revisan a mano. Medir los tiempos con una herramienta en un celular de gama baja de referencia es de una versión posterior. |
| **Estado** | La tarjeta abre sin conexión, comprobado con Maestro; los tiempos, revisados a mano en el celular de prueba. |

## EQ-05. Capacidad de interacción: usar la app en un mal día

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Capacidad de interacción (AC05) |
| **Fuente** | Paciente con las manos afectadas o con niebla mental |
| **Estímulo** | Usa la app con la letra del celular al máximo y pulsa el botón de emergencia. |
| **Condición** | Uso normal, en cualquiera de los nueve tipos. |
| **Respuesta esperada** | Ninguna pantalla pierde información ni corta texto; el botón de emergencia explica qué hará y pide confirmación antes de llamar. |
| **Medida** | Ninguna información clínica depende solo del color; ninguna llamada sale sin confirmación; los colores del tema cumplen el contraste en claro y en oscuro. |
| **Verificación** | React Native Testing Library prueba confirmar y cancelar la llamada (`emergency-card-screen.test.tsx`); `contrast.test.ts` comprueba el contraste. La letra al máximo se revisó a mano en el celular de prueba, sin textos cortados. |
| **Estado** | Cumplido en la primera versión. La prueba con pacientes es de una versión posterior. |

## EQ-06. Flexibilidad: abrir un país nuevo

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Flexibilidad (AC06) |
| **Fuente** | Equipo de UPA Latinoamérica y equipo técnico |
| **Estímulo** | Se decide lanzar la app en un país más. |
| **Condición** | El país tiene sus números de emergencias, su edad mínima, su división territorial y sus textos legales. |
| **Respuesta esperada** | Se crea su configuración en el contenido y llega con una actualización, sin cambiar las pantallas. |
| **Medida** | Ninguna pantalla cambia para añadir el país: los números, la edad y la división salen del perfil de país (`CountryProfile`). |
| **Verificación** | Las pantallas toman los números, la edad y la división de `ContentSource.country()`; el contenido sintético trae el perfil de Perú (`platform/synthetic/country.ts`). |
| **Estado** | Cumplido para Perú en la primera versión. |

## EQ-07. Mantenibilidad: corregir un tipo de porfiria

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Mantenibilidad (AC07) |
| **Fuente** | Equipo de desarrollo |
| **Estímulo** | Hay que cambiar los campos de registro de un tipo de porfiria o una regla de negocio. |
| **Condición** | El código está organizado por funcionalidades, con las reglas separadas de las pantallas, y tiene pruebas automáticas en los once perfiles. |
| **Respuesta esperada** | El cambio de un tipo se hace en el contenido; el de una regla se concentra en las reglas de su funcionalidad o en `shared/`, sin afectar a las demás. |
| **Medida** | Pasan las pruebas de los once perfiles (nueve tipos y dos familias) y las de funcionamiento sin conexión; el linter no encuentra ninguna dependencia prohibida: ninguna pantalla importa más que su ViewModel y los componentes, ninguna funcionalidad entra en otra salvo por su `index.ts`, y solo `platform/` importa los SDK nativos. |
| **Verificación** | Ejecutar las pruebas automáticas y el linter en cada cambio. |
| **Estado** | `npm run verify` (tipos, linter y pruebas) es obligatorio antes de cada push y se repite en GitHub Actions. |

## EQ-08. Rendimiento: 2 000 personas a la vez

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Rendimiento, capacidad (AC04) |
| **Fuente** | 2 000 pacientes con la app abierta al mismo tiempo |
| **Estímulo** | Sincronizan su registro del día y consultan la luz a la vez, por ejemplo al volver la red después de un corte. |
| **Condición** | Servicios desplegados en el proyecto `porphyapp-latam` de Google Cloud, con las reglas de seguridad activas y sin datos reales. |
| **Respuesta esperada** | Firestore acepta cada escritura de su dueño y rechaza las ajenas; el servicio de PorphyApp escala solo y responde la luz desde su caché sin saturar al proveedor. |
| **Medida** | Con una rampa hasta 2 000 usuarios virtuales concurrentes, menos del 1 % de errores y el percentil 95 por debajo de 1 segundo, tanto al guardar el día como al consultar la luz. |
| **Verificación** | Prueba de carga con k6 (`tecnologia/carga/prueba.js`) contra la API REST de Firestore, con 2 000 cuentas de prueba, y contra una copia del servicio con el proveedor de luz falso (`LIGHT_PROVIDER=fake`). Mide Firestore, sus reglas y el servicio, no el SDK de cada celular. |
| **Estado** | Cumplido el 16-12-2026: con 2 000 usuarios a la vez, 0 % de pedidos fallidos, percentil 95 de 20,6 ms y ninguna escritura ajena aceptada ([resultados](../05-validacion/resultados-de-las-pruebas.md)). |

## Resumen de escenarios

| Código | Atributo de calidad | Qué se busca comprobar |
|---|---|---|
| EQ-01 | Disponibilidad | Que la app funcione sin conexión y no pierda nada al sincronizar. |
| EQ-02 | Seguridad | Que ningún dato salga sin permiso y que nadie lea datos ajenos. |
| EQ-03 | Protección frente a daños | Que una corrección llegue sin APK nueva y avise a quien le afecta. |
| EQ-04 | Rendimiento | Que la tarjeta de urgencias aparezca a tiempo sin conexión. |
| EQ-05 | Capacidad de interacción | Que la app se pueda usar con letra grande y sin errores en la emergencia. |
| EQ-06 | Flexibilidad | Que se pueda abrir un país sin tocar las pantallas. |
| EQ-07 | Mantenibilidad | Que los cambios se hagan sin afectar otras partes. |
| EQ-08 | Rendimiento | Que 2 000 personas a la vez guarden su día y consulten la luz sin errores. |
