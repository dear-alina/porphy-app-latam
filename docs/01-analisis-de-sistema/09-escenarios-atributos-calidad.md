# Escenarios de atributos de calidad de PorphyApp

## EQ-01. Disponibilidad: la app sin conexión

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Disponibilidad (AC01) |
| **Fuente** | Paciente |
| **Estímulo** | Registra su día, abre su tarjeta de urgencias o marca la toma de un tratamiento. |
| **Condición** | El teléfono no tiene cobertura, o el servicio central no responde. |
| **Respuesta esperada** | La app funciona con lo que guarda el teléfono y, con la copia en la nube activa, sincroniza sola cuando vuelve la red, sin perder ni duplicar nada. |
| **Medida** | **Propuesta por validar:** con la copia en la nube activa, el 100 % de lo anotado sin conexión llega al servidor al volver la red, sin duplicados; el servicio está disponible el 99,5 % del mes y, ante un desastre, se recupera en 24 horas con una pérdida máxima de una hora de datos. |
| **Verificación** | Registrar en modo avión, restaurar la red y comparar lo guardado; revisar los registros de monitoreo y ensayar una restauración dos veces al año. |
| **Estado** | Pendiente de confirmar la meta de disponibilidad con la infraestructura de la región. |

## EQ-02. Seguridad: datos que no salen sin permiso

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Seguridad (AC02) |
| **Fuente** | Paciente, o alguien que intenta acceder a datos ajenos |
| **Estímulo** | La persona se apunta a un evento de la comunidad, o alguien intenta leer los datos de otra persona. |
| **Condición** | Uso normal de la app y pruebas sobre las reglas de acceso. |
| **Respuesta esperada** | Antes de enviar nada, la app muestra qué datos se envían. En los eventos de un tipo concreto, apuntarse deja ver ese tipo; lo demás no viaja. Ningún intento de leer datos ajenos tiene éxito. |
| **Medida** | La sincronización automática requiere una autorización previa registrada. Compartir información requiere confirmación y subir fotos exige su consentimiento específico. Se rechaza el 100 % de los accesos a datos de otra persona incluidos en las pruebas. |
| **Verificación** | Capturar el tráfico de red durante la inscripción y probar las reglas de seguridad con el emulador de Firestore (`tecnologia/firebase`), en local antes de cada push y en GitHub Actions cuando cambian. |
| **Estado** | Las pruebas de las reglas de Firestore rechazan los accesos a datos de otra persona. Pendiente de la revisión de la ley de datos del primer país. |

## EQ-03. Protección frente a daños: corregir un texto clínico

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Protección frente a daños (AC03) |
| **Fuente** | Equipo de UPA Latinoamérica y equipo técnico |
| **Estímulo** | Se detecta un error en un texto clínico publicado y se corrige. |
| **Condición** | El comité de especialistas aprueba la corrección, el equipo técnico publica un paquete nuevo y los teléfonos están conectados. |
| **Respuesta esperada** | La corrección sustituye la versión anterior en todos los teléfonos y se avisa a quien le afecta; ningún texto llega sin aprobación. |
| **Medida** | **Propuesta por validar:** la corrección llega a un teléfono conectado en menos de una hora, sin publicar una versión nueva de la app. |
| **Verificación** | Publicar una corrección de prueba y medir cuándo llega; intentar publicar un texto sin aprobación registrada y comprobar que la herramienta de publicación lo rechaza; dar a la app un paquete con la firma alterada y comprobar que sigue con el anterior. |
| **Estado** | Pendiente de definir el comité de especialistas de la región. |

## EQ-04. Rendimiento: la tarjeta en una emergencia

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Rendimiento (AC04) |
| **Fuente** | Personal sanitario |
| **Estímulo** | Necesita la tarjeta de una persona que llega sin poder hablar; la tarjeta se abre desde su acceso rápido, con el teléfono desbloqueado. |
| **Condición** | El teléfono es de gama baja y no tiene cobertura. |
| **Respuesta esperada** | Se abre la tarjeta completa con lo que guarda el teléfono, sin esperar a la red. |
| **Medida** | **Propuesta por validar:** la tarjeta aparece en 1,5 segundos o menos; abrir y guardar el registro del día tarda menos de un segundo. |
| **Verificación** | Medir en el teléfono de gama baja de referencia, en modo avión. |
| **Estado** | Pendiente de elegir el teléfono de referencia de la región. |

## EQ-05. Capacidad de interacción: usar la app en un mal día

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Capacidad de interacción (AC05) |
| **Fuente** | Paciente con las manos afectadas o con niebla mental |
| **Estímulo** | Usa la app con la letra del teléfono al máximo y pulsa el botón de emergencia. |
| **Condición** | Uso normal, en cualquiera de los nueve tipos. |
| **Respuesta esperada** | Ninguna pantalla pierde información ni corta texto; el botón de emergencia explica qué hará y pide confirmación antes de llamar. |
| **Medida** | Ninguna pantalla corta texto con la letra al máximo; ninguna información clínica depende solo del color; ninguna llamada sale sin confirmación. |
| **Verificación** | Recorrer las pantallas de los nueve tipos con la letra al máximo y revisar el botón de emergencia. |
| **Estado** | Pendiente de probarlo con pacientes. |

## EQ-06. Flexibilidad: abrir un país nuevo

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Flexibilidad (AC06) |
| **Fuente** | Equipo de UPA Latinoamérica y equipo técnico |
| **Estímulo** | Se decide lanzar la app en un país más. |
| **Condición** | El país tiene su propia ley de datos, su número de emergencias, su división territorial y sus fuentes clínicas. |
| **Respuesta esperada** | Se crea su configuración y el equipo técnico la publica con su contenido en el paquete, sin cambiar el código de la app. |
| **Medida** | Ninguna línea de código cambia para añadir el país. |
| **Verificación** | Probar la app con dos configuraciones de país distintas. |
| **Estado** | Pendiente de decidir los países y su orden. |

## EQ-07. Mantenibilidad: corregir un tipo de porfiria

| Elemento | Descripción |
|---|---|
| **Atributo de calidad** | Mantenibilidad (AC07) |
| **Fuente** | Equipo de desarrollo |
| **Estímulo** | Hay que cambiar los campos de registro de un tipo de porfiria o una regla de negocio. |
| **Condición** | El código está organizado por funcionalidades, con las reglas separadas de las pantallas, y tiene pruebas automáticas en los once perfiles. |
| **Respuesta esperada** | El cambio de un tipo se publica como contenido; el de una regla se concentra en las reglas de su funcionalidad o en `shared/`, sin afectar a las demás. |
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
| **Respuesta esperada** | Firestore acepta cada escritura de su dueño y rechaza las ajenas; el intermediario de luz escala solo y responde desde su caché sin saturar al proveedor. |
| **Medida** | **Propuesta por validar:** con una rampa hasta 2 000 usuarios virtuales concurrentes, menos del 1 % de errores y el percentil 95 por debajo de 1 segundo, tanto al guardar el día como al consultar la luz. |
| **Verificación** | Prueba de carga con k6 contra la API de Firestore, con sesiones de prueba reales, y contra el intermediario de luz, con el proveedor sustituido por un doble. |
| **Estado** | Pendiente de ejecutar cuando estén desplegados las reglas y el intermediario de luz. |

## Resumen de escenarios

| Código | Atributo de calidad | Qué se busca comprobar |
|---|---|---|
| EQ-01 | Disponibilidad | Que la app funcione sin conexión y no pierda nada al sincronizar. |
| EQ-02 | Seguridad | Que ningún dato salga sin permiso y que nadie lea datos ajenos. |
| EQ-03 | Protección frente a daños | Que nada clínico llegue sin aprobación y que una corrección llegue rápido. |
| EQ-04 | Rendimiento | Que la tarjeta de urgencias aparezca a tiempo en un teléfono de gama baja. |
| EQ-05 | Capacidad de interacción | Que la app se pueda usar con letra grande y sin errores en la emergencia. |
| EQ-06 | Flexibilidad | Que se pueda abrir un país sin tocar el código. |
| EQ-07 | Mantenibilidad | Que los cambios se hagan sin afectar otras partes. |
| EQ-08 | Rendimiento | Que 2 000 personas a la vez guarden su día y consulten la luz sin errores. |
