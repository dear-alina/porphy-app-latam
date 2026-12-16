# Requisitos no funcionales

## Cuadro de requisitos no funcionales

| ID | Nombre |
|---|---|
| RNF-01 | Qué datos se guardan y por qué |
| RNF-02 | Los datos viajan y se guardan cifrados |
| RNF-03 | Entrar en la app y mantener la sesión |
| RNF-04 | Registro de quién hizo qué |
| RNF-05 | Nada del paciente sale hacia terceros |
| RNF-06 | Proveedores, brechas y entrega forzosa |
| RNF-07 | La frontera de lo regulado |
| RNF-08 | Los datos del paciente y el contenido clínico nunca juntos |
| RNF-09 | Un registro que dura años |
| RNF-10 | Dónde viven los datos, y entornos separados |
| RNF-11 | Fuentes externas sustituibles y funciones apagables |
| RNF-12 | El servicio |
| RNF-13 | La app funciona sin conexión |
| RNF-14 | No se pierde nada |
| RNF-15 | El espacio que ocupa |
| RNF-16 | Rapidez |
| RNF-17 | El contenido es dato, no páginas |
| RNF-18 | Cómo se construye y se entrega la app |
| RNF-19 | Accesibilidad mínima de esta versión |
| RNF-20 | Ningún mensaje juzga al paciente |

## Especificación

#### RNF-01 · Qué datos se guardan y por qué

| Campo | Contenido |
|---|---|
| **ID** | RNF-01 |
| **Descripción** | El sistema debe guardar solo los datos que necesita lo que la persona pidió, clasificados según lo sensibles que sean, y tratar los de salud como datos sensibles según la ley de datos de cada país. |
| **Criterio de aceptación** | Existe una lista de todos los datos que el sistema guarda, con su clasificación; ningún dato de salud se trata como uno corriente; no se guarda nada que no sostenga una función aprobada; antes de guardar un dato de salud, la persona ha dado su consentimiento expreso y aparte del resto de los términos, y queda constancia de cuándo lo dio. |

> **Ejemplo: Perú.** Rige la Ley N.º 29733 con su reglamento, el DS 016-2024-JUS, vigente desde el
> 31-03-2025 [1]. Los datos de salud son sensibles, y su tratamiento requiere consentimiento por
> escrito, que puede ser una firma electrónica u otro medio que deje constancia [2].

#### RNF-02 · Los datos viajan y se guardan cifrados

| Campo | Contenido |
|---|---|
| **ID** | RNF-02 |
| **Descripción** | El sistema debe cifrar los datos de la persona cuando viajan por la red, cuando están en el servidor y cuando están en el celular, con claves que no dependan solo de una contraseña. |
| **Criterio de aceptación** | Ninguna comunicación viaja sin cifrar: la app habla con Firebase y con el servicio de PorphyApp por HTTPS, y Google guarda cifrados los datos en el servidor. Ni un servidor ni un celular en manos de otra persona revelan el contenido; las alergias y el especialista quedan legibles para la tarjeta de urgencias; las fotos se cifran en el celular con AES-256-GCM antes de subirlas (RF-47). **Riesgos aceptados en la primera versión:** la copia local la protege el cifrado del sistema operativo, no una clave de la app; y los textos escritos a mano no se cifran en el celular con una clave propia de la persona, sino que los protegen el cifrado en tránsito, el del servidor y las reglas de seguridad. |

#### RNF-03 · Entrar en la app y mantener la sesión

| Campo | Contenido |
|---|---|
| **ID** | RNF-03 |
| **Descripción** | El sistema debe permitir entrar con una cuenta de Google o con un enlace enviado al correo, sin pedir nunca un código ni una contraseña, no exigir la huella o el rostro como única forma de entrar y cerrar la sesión de forma segura cuando corresponda. El acceso con Apple es de una versión posterior. |
| **Criterio de aceptación** | Una persona entra con Google o con el enlace que recibe en su correo, y nunca se le pide un código ni una contraseña; la app no pide biometría para entrar; el servicio de PorphyApp rechaza un pedido sin el token de una sesión válida; la persona puede cerrar la sesión de otro celular desde «Celulares» (RF-09). |

#### RNF-04 · Registro de quién hizo qué

| Campo | Contenido |
|---|---|
| **ID** | RNF-04 |
| **Descripción** | El sistema debe llevar un registro inalterable de los accesos y los cambios sobre los datos de cada persona, sin información clínica en él. Es de una versión posterior. |
| **Criterio de aceptación** | El registro permite reconstruir quién accedió y cuándo, no se puede modificar sin que se note, y leerlo entero no revela qué porfiria tiene nadie. |

#### RNF-05 · Nada del paciente sale hacia terceros

| Campo | Contenido |
|---|---|
| **ID** | RNF-05 |
| **Descripción** | El sistema no debe enviar información de la persona a servicios de terceros: ni analíticas sobre contenido de salud, ni informes de fallos con sus datos, ni enlaces que lleven su tipo de porfiria, ni avisos que digan lo que registró. |
| **Criterio de aceptación** | Ningún dato de salud ni identificador de la persona sale hacia un tercero: la app no lleva analíticas ni informes de fallos; los avisos en la pantalla bloqueada no dicen síntomas, valores ni el nombre de la porfiria; la ubicación para los datos de luz va al servicio de PorphyApp, que la redondea a una celda de unos 10 km y consulta a Open-Meteo sin la IP del celular ni ningún identificador; las direcciones de porfiria.lat y de los vídeos no llevan datos de la persona. La telemetría anónima, limitada a una lista de sucesos publicada, es de una versión posterior. |

#### RNF-06 · Proveedores, brechas y entrega forzosa

| Campo | Contenido |
|---|---|
| **ID** | RNF-06 |
| **Descripción** | El sistema debe trabajar solo con proveedores bajo contrato para cualquier dato de la persona, estar preparado para detectar y notificar una brecha según la ley de cada país, y estar diseñado sabiendo que una autoridad puede exigir la entrega de los datos. |
| **Criterio de aceptación** | Todo proveedor que toca datos de la persona tiene contrato firmado; existe un procedimiento de brecha con plazos; está documentado qué podría entregarse ante una exigencia legal, y es poco porque el servidor guarda poco. |

#### RNF-07 · La frontera de lo regulado

| Campo | Contenido |
|---|---|
| **ID** | RNF-07 |
| **Descripción** | El sistema debe mantener separada, y reconocible en su construcción, la frontera entre lo que es acompañamiento y lo que sería software sanitario regulado. |
| **Criterio de aceptación** | Ninguna función interpreta, diagnostica ni recomienda tratamiento; si alguna vez se cruzara esa línea, se puede identificar qué parte del sistema lo hace. |

#### RNF-08 · Los datos del paciente y el contenido clínico nunca juntos

| Campo | Contenido |
|---|---|
| **ID** | RNF-08 |
| **Descripción** | El sistema debe guardar los datos de las personas aparte de lo que publica el equipo, de modo que quien prepara el contenido o la configuración no pueda llegar a los datos de nadie. |
| **Criterio de aceptación** | En la primera versión, el contenido clínico va dentro de la app y no está en la nube. En Firestore, los datos de cada persona viven en `patients/{uid}`, que las reglas solo abren a su dueño; la configuración y las correcciones están en colecciones que la app solo puede leer, y que el equipo escribe desde la consola de Firebase. Nadie del equipo de UPA Latinoamérica lee datos de una persona: recibe solo las inscripciones a los encuentros y las opiniones. Separar el contenido en un proyecto propio, con una herramienta de publicación sin vía hacia los datos de nadie, es de una versión posterior (ADR-004). |

#### RNF-09 · Un registro que dura años

| Campo | Contenido |
|---|---|
| **ID** | RNF-09 |
| **Descripción** | El sistema debe conservar el registro de la persona mientras tenga cuenta, permitir consultarlo por fechas con rapidez, seguir funcionando cuando el modelo de datos evolucione y no dejar restos incoherentes al borrar. |
| **Criterio de aceptación** | Un registro de varios años se consulta sin degradarse; una versión nueva no obliga a migraciones que rompan lo guardado; al borrar algo, nada queda apuntando a lo borrado. |

#### RNF-10 · Dónde viven los datos, y entornos separados

| Campo | Contenido |
|---|---|
| **ID** | RNF-10 |
| **Descripción** | El sistema debe guardar los datos en el país de residencia que se configure, transferirlos fuera de él solo como lo permita la ley de datos de cada país, y mantener separados los entornos de desarrollo y producción, con datos sintéticos fuera de producción. |
| **Criterio de aceptación** | La región de los datos es un ajuste del proyecto: en la primera versión es `southamerica-west1` (Santiago de Chile), y el país de residencia no está escrito en el código. Ningún dato real aparece en las pruebas: usan los dobles en memoria y el emulador de Firebase con el proyecto `demo-porphyapp`, con datos sintéticos. Los proyectos de desarrollo y producción separados son de una versión posterior. |

> **Ejemplo: Perú.** Antes de lanzar en Perú, se revisa con la Ley N.º 29733 y su reglamento [1] si
> los datos pueden guardarse en otro país y con qué base legal se transfieren.

#### RNF-11 · Fuentes externas sustituibles y funciones apagables

| Campo | Contenido |
|---|---|
| **ID** | RNF-11 |
| **Descripción** | El sistema debe aislar cada fuente externa detrás de su propia interfaz, para cambiarla, añadirla por país o apagarla sin tocar los datos de las personas, y permitir encender y apagar una función sin publicar una versión nueva en la tienda. |
| **Criterio de aceptación** | Sustituir una fuente solo cambia su propia pieza. La configuración remota apaga los vídeos, la Comunidad, el widget o la consulta de fármacos sin publicar una versión nueva; al apagar una función, la app sigue siendo coherente y no queda ningún botón que lleve a ninguna parte. |

#### RNF-12 · El servicio

| Campo | Contenido |
|---|---|
| **ID** | RNF-12 |
| **Descripción** | El sistema debe ofrecer interfaces de servicio versionadas que no dupliquen un envío repetido, vigilarse sin mirar datos de las personas, cumplir un objetivo escrito de disponibilidad y de recuperación, y tener un coste acorde a una población de enfermedad rara. |
| **Criterio de aceptación** | El servicio de PorphyApp publica su contrato versionado (`/v1/`, en `tecnologia/servicios/openapi.yaml`). Enviar dos veces lo mismo no duplica nada: cada día usa su fecha como identificador y cada inscripción, el evento y la cuenta. El servicio escala a cero cuando nadie lo usa y guarda la luz de cada celda 15 minutos. Los objetivos de disponibilidad y de recuperación (abajo), los paneles de vigilancia sin datos de nadie y el ensayo de la restauración de copias de seguridad son de una versión posterior. |

#### RNF-13 · La app funciona sin conexión

| Campo | Contenido |
|---|---|
| **ID** | RNF-13 |
| **Descripción** | El sistema debe guardar en el celular todo lo que la persona necesita (sus registros, su tarjeta de urgencias, sus tratamientos y el contenido de su tipo) y funcionar sin conexión, diciendo con calma qué está al día y qué no. |
| **Criterio de aceptación** | La lista de abajo se cumple; en modo avión la persona registra el día, abre su tarjeta y lee el contenido de su tipo; los recordatorios suenan igual; una caída del servidor no se nota en esos caminos; los avisos de «sin conexión» informan sin alarmar. |

Funciona sin conexión: registrar y corregir el día y las lesiones de piel, abrir la tarjeta de urgencias
y su botón de emergencia, anotar los tratamientos y sus tomas, recibir los recordatorios, leer el
contenido del propio tipo, consultar la Porphyria Drug List, exportar el
registro y descargar la tarjeta en PDF.

Necesita conexión: entrar por primera vez y en un celular nuevo, borrar la cuenta, cerrar la sesión de
otro celular, la luz de hoy (sin red se ve la última con su hora, RF-13), los vídeos, subir las fotos a la
nube y recibir una corrección del contenido. La inscripción a un evento y la opinión esperan en el
celular y se envían al volver la red.

Al entrar con la copia en la nube activa en un celular nuevo, Firestore baja al celular el perfil, los
tratamientos y los días guardados, y desde entonces quedan disponibles sin conexión. El contenido va
siempre dentro de la app instalada.

#### RNF-14 · No se pierde nada

| Campo | Contenido |
|---|---|
| **ID** | RNF-14 |
| **Descripción** | El sistema no debe perder nada de lo que la persona escribió, aunque se interrumpa, se quede sin batería, cambie de celular o de huso horario. |
| **Criterio de aceptación** | Una interrupción a mitad de un registro no borra lo escrito, porque el borrador del día se guarda en el celular mientras se escribe (`draft-store.ts`) y se ve como «Sin guardar»; lo guardado queda en el celular al instante, sin esperar a la red. La app distingue seis estados del día («Sin registrar», «Sin guardar», «Guardado en el celular», «Guardado en el celular · se sube con conexión», «Subido» y «No se pudo subir»), sin la copia en la nube nunca promete subir nada y nunca muestra como guardado algo que el servidor rechazó; guardar dos veces un día no lo duplica; si dos celulares cambian el mismo día, gana el último cambio; un viaje entre husos horarios no cambia la fecha de un registro. |

#### RNF-15 · El espacio que ocupa

| Campo | Contenido |
|---|---|
| **ID** | RNF-15 |
| **Descripción** | El sistema debe decir cuánto ocupan en el celular los datos y las fotos de la persona, y ofrecerle sacar las fotos más antiguas sin perder el registro escrito. Es de una versión posterior; en la primera versión, la persona puede guardar una copia de sus fotos en la nube (RF-47). |
| **Criterio de aceptación** | La persona ve cuánto ocupa la app; al mover las fotos antiguas, el registro de esos días sigue completo y dice dónde están las fotos. |

#### RNF-16 · Rapidez

| Campo | Contenido |
|---|---|
| **ID** | RNF-16 |
| **Descripción** | El sistema debe responder en los tiempos fijados en los caminos que importan, sin gastar batería ni datos de forma desproporcionada. |
| **Criterio de aceptación** | Las metas son: la tarjeta de urgencias se abre desde su acceso rápido en **1,5 segundos**; abrir el registro del día y guardarlo tarda **menos de 1 segundo**; ver el calendario de un año, **menos de 2 segundos**. La tarjeta se arma con lo que ya está en el celular y el guardado no espera a la red. En la primera versión se revisan a mano en el celular de prueba; medirlas en un celular de gama baja de referencia es de una versión posterior. |

#### RNF-17 · El contenido es dato, no páginas

| Campo | Contenido |
|---|---|
| **ID** | RNF-17 |
| **Descripción** | El sistema debe guardar el contenido clínico como datos con campos declarados, no como páginas maquetadas, con la regla de a quién se muestra viajando junto al contenido, las palabras fuera del código y los nueve tipos definidos en un archivo de datos. |
| **Criterio de aceptación** | Cada texto del contenido declara sus tipos, su fuente y su fecha de revisión; los once perfiles con sus campos son datos del contenido, y cambiar a qué tipos se muestra algo no exige tocar las pantallas; cada corrección dice a qué versión del contenido corresponde; ninguna palabra visible está incrustada en una imagen o un vídeo. Que un contenido sin tipos o sin fecha no se publique lo comprueba la herramienta de publicación, en una versión posterior. |

#### RNF-18 · Cómo se construye y se entrega la app

| Campo | Contenido |
|---|---|
| **ID** | RNF-18 |
| **Descripción** | El sistema debe construirse con la lógica separada de la interfaz y una navegación sin callejones sin salida, probarse de forma automática en los nueve tipos y en un celular de gama baja definido, y entregarse de forma trazable, por fases y con vuelta atrás. |
| **Criterio de aceptación** | Cada cambio pasa sus pruebas automáticas antes de subir: el gancho `pre-push` y GitHub Actions corren `npm run verify` en la app, los tests de reglas en el emulador y los del servicio; varias pruebas recorren los once perfiles y los estados sin conexión. EAS compila cada APK y cada actualización desde un commit de `main`, así que se sabe qué contiene; la política `fingerprint` impide que una actualización llegue a una APK con otro código nativo. El despliegue por fases, la vuelta atrás y el procedimiento de incidente son de una versión posterior. |

#### RNF-19 · Accesibilidad mínima de esta versión

| Campo | Contenido |
|---|---|
| **ID** | RNF-19 |
| **Descripción** | El sistema debe respetar el tamaño de letra elegido en el celular, usar botones grandes en el botón de emergencia y en el registro del día, no usar nunca el color como única forma de decir algo clínico y escribir siempre en lenguaje observable. |
| **Criterio de aceptación** | Con el tamaño de letra del sistema al máximo, ninguna pantalla pierde información ni corta texto; el calendario de síntomas se entiende sin distinguir colores, porque cada día lleva su número; ningún texto interpreta, solo describe. |

#### RNF-20 · Ningún mensaje juzga al paciente

| Campo | Contenido |
|---|---|
| **ID** | RNF-20 |
| **Descripción** | El sistema no debe, en ninguna pantalla ni aviso, contar los días sin síntomas, calificar el estado de la persona («estable», «inestable») ni reprocharle lo que no hizo («te saltaste un día», «perdiste tu racha»). |
| **Criterio de aceptación** | En ninguna pantalla ni aviso de los nueve tipos y las dos familias aparece una cuenta de días sin síntomas, una calificación del día ni una frase que señale una omisión; la única cuenta es el total de días registrados, que solo baja si la persona borra registros; dejar de registrar no genera aviso ni penalización. |

## Metas

Son las metas del proyecto. Las que se cumplen en la primera versión lo dicen; las demás se miden
desde una versión posterior.

| Qué | Cifra |
|---|---|
| Abrir la tarjeta de urgencias desde su acceso rápido | 1,5 segundos |
| Abrir el registro del día y guardarlo | menos de 1 segundo |
| Historial o calendario de un año | menos de 2 segundos |
| Una corrección de contenido llega a un celular conectado | al abrir la app |
| Disponibilidad del servicio (versión posterior) | 99,5 % mensual |
| Recuperación ante desastre (versión posterior) | 24 horas, con pérdida máxima de 1 hora de datos |
| Borrado de la cuenta | al confirmar, con conexión |
| Borrado por inactividad, con aviso previo (versión posterior) | 2 años sin entrar |
| Máximo de avisos al día, sin contar las correcciones | 3 |

## Fuentes

1. Autoridad Nacional de Protección de Datos Personales (Perú). *Nuevo reglamento de protección de
   datos personales.* [gob.pe](https://www.gob.pe/institucion/anpd/campa%C3%B1as/128319-nuevo-reglamento-de-proteccion-de-datos-personales)
2. Decreto Supremo N.º 016-2024-JUS, Reglamento de la Ley N.º 29733, Ley de Protección de Datos
   Personales. [gob.pe](https://cdn.www.gob.pe/uploads/document/file/7568330/6426760-decreto-supremo-n-016-2024-jus-reglamento-de-la-ley-n-29733-ley-de-proteccion-de-datos-personales-publicado-nov-2024.pdf?v=1738386453)
