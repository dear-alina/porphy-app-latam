# Requisitos funcionales

PorphyApp tiene cuarenta y ocho requisitos funcionales: treinta y dos de prioridad Alta, quince de prioridad Media y uno de prioridad Baja. RF-38 y RF-43 se retiraron con la consola de contenido; sus números no se reutilizan.

## Cuadro de requisitos funcionales

| ID | Nombre | Prioridad | Actor |
|---|---|---|---|
| RF-01 | Iniciar sesión | Alta | Paciente |
| RF-02 | Indicar el tipo de porfiria | Alta | Paciente |
| RF-03 | Indicar que no tiene diagnóstico | Alta | Paciente |
| RF-04 | Corregir el tipo de porfiria | Alta | Paciente |
| RF-05 | Indicar si es paciente o cuidador | Media | Paciente |
| RF-06 | Registrar los datos personales | Alta | Paciente |
| RF-07 | Registrar los datos médicos | Alta | Paciente |
| RF-08 | Borrar la cuenta | Alta | Paciente |
| RF-09 | Recuperar la cuenta en un celular nuevo | Alta | Paciente |
| RF-10 | Editar mis datos | Alta | Paciente |
| RF-11 | Ver de dónde viene la información | Alta | Paciente |
| RF-12 | Cifras del inicio, sin cuentas de días sin síntomas | Alta | Paciente |
| RF-13 | Datos que vienen de internet | Alta | Paciente |
| RF-14 | Registrar un episodio | Alta | Paciente |
| RF-15 | Registrar días pasados y corregir | Alta | Paciente |
| RF-16 | Campos de registro según el tipo | Alta | Paciente |
| RF-17 | Añadir campos propios | Alta | Paciente |
| RF-18 | Consultar y compartir los campos propios | Alta | Paciente |
| RF-19 | Calendario con color según los síntomas | Media | Paciente |
| RF-20 | Crear un aviso sobre sus propios registros | Media | Paciente |
| RF-21 | Los avisos informan, no interpretan | Alta | Paciente |
| RF-22 | Fotografiar la piel | Alta | Paciente |
| RF-23 | Cómo se describe la piel | Alta | Paciente |
| RF-24 | La luz según el tipo | Alta | Paciente |
| RF-25 | Recordatorios de tratamiento | Media | Paciente |
| RF-26 | La tarjeta sin desbloquear (versión posterior) | Alta | Paciente |
| RF-27 | El botón de emergencia | Alta | Paciente |
| RF-28 | Llevarse todo el registro | Alta | Paciente |
| RF-29 | Qué muestra la tarjeta de urgencias | Alta | Paciente |
| RF-30 | Consultar si un fármaco es seguro | Alta | Paciente |
| RF-31 | Ver los eventos de la comunidad | Media | Paciente |
| RF-32 | Apuntarse a un evento | Media | Paciente |
| RF-33 | Llegar a la información de UPA Latinoamérica | Media | Paciente |
| RF-34 | Opinar sobre la app | Baja | Paciente |
| RF-35 | Elegir qué avisos recibe | Media | Paciente |
| RF-36 | Ver lo que está programado | Media | Paciente |
| RF-37 | Claro y oscuro | Media | Paciente |
| RF-39 | Nada se publica sin aprobación clínica | Alta | Comité de especialistas, equipo técnico |
| RF-40 | Cada texto dice a qué tipos se aplica | Alta | Equipo técnico |
| RF-41 | Corregir el contenido clínico | Alta | Equipo técnico |
| RF-42 | Avisar al paciente de una corrección | Alta | Paciente |
| RF-44 | Vídeos explicativos | Media | Paciente |
| RF-45 | Actualización obligatoria por seguridad | Media | Paciente |
| RF-46 | Compartir la tarjeta de urgencias | Media | Paciente |
| RF-47 | Consentimiento para guardar fotos en la nube | Alta | Paciente |
| RF-48 | Aceptar la política de privacidad y los términos | Alta | Paciente |
| RF-49 | Ver mis patrones (versión posterior) | Media | Paciente |
| RF-50 | Widget del registro diario | Media | Paciente |

## Especificación

#### RF-01 · Iniciar sesión

| Campo | Contenido |
|---|---|
| **ID** | RF-01 |
| **Descripción** | El sistema debe permitir al paciente iniciar sesión con su cuenta de Google o con un enlace enviado a su correo, sin código ni contraseña. El acceso con Apple y volver a entrar con la huella o el rostro son de una versión posterior. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente entra con «Continuar con Google» o con «Enviarme el enlace» y el enlace que le llega al correo, nunca con código ni contraseña. A Google solo se le pide el correo, y bajo su botón una línea dice «Solo utilizamos tu correo electrónico de Google.». Desde esta pantalla se pueden leer la política de privacidad y los términos sin aceptarlos. |

#### RF-02 · Indicar el tipo de porfiria

| Campo | Contenido |
|---|---|
| **ID** | RF-02 |
| **Descripción** | El sistema debe permitir al paciente indicar su tipo de porfiria y adaptar las pantallas, el registro y el contenido a ese tipo, sin mostrarle información de otros tipos. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente elige uno de los nueve tipos y la app muestra el inicio, el registro y el contenido de ese tipo; no puede ver información de otros tipos. |

#### RF-03 · Indicar que no tiene diagnóstico

| Campo | Contenido |
|---|---|
| **ID** | RF-03 |
| **Descripción** | El sistema debe permitir al paciente sin diagnóstico elegir si sospecha una porfiria aguda (hepática) o cutánea, y mostrarle información general de esa familia, rotulada como tal. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | En el alta, el paciente responde «Todavía no» a «¿Tienes un diagnóstico?», elige «Aguda (hepática)» o «Cutánea» y la app muestra información general rotulada como tal, sin afirmar un diagnóstico, un tratamiento ni un protocolo de crisis. La información cutánea general no menciona ampollas. |

#### RF-04 · Corregir el tipo de porfiria

| Campo | Contenido |
|---|---|
| **ID** | RF-04 |
| **Descripción** | El sistema debe permitir al paciente corregir su tipo de porfiria desde «Mi perfil» y decidir si conserva o borra lo que ya registró. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente cambia su tipo en «Perfil» y elige conservar o borrar sus registros; antes de borrar, un aviso dice qué se borra y que no se puede deshacer; borrar se lleva el registro con sus fotos y conserva el perfil, los datos médicos, los contactos y los tratamientos; conservar muestra lo anterior rotulado con su tipo. |

#### RF-05 · Indicar si es paciente o cuidador

| Campo | Contenido |
|---|---|
| **ID** | RF-05 |
| **Descripción** | El sistema debe permitir al usuario indicar si usa la app como paciente o como cuidador y, si elige cuidador, avisarle de que esa opción llegará en una versión posterior. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Al configurar la app, en cualquier tipo, el usuario responde a «¿Quién usará la app?» con «Yo soy el usuario» o «Alguien que cuido»; con «Yo soy el usuario» continúa, y con «Alguien que cuido» ve un aviso de que estará disponible en una versión posterior y no puede continuar como cuidador. |

#### RF-06 · Registrar los datos personales

| Campo | Contenido |
|---|---|
| **ID** | RF-06 |
| **Descripción** | El sistema debe pedir al paciente, después de entrar con su cuenta, sus datos personales reales, con la dirección por partes según la división territorial de su país. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente no continúa sin nombres, apellidos, fecha de nacimiento, sexo asignado al nacer («Femenino» o «Masculino») y los niveles de la división territorial que su país pide como obligatorios; los demás niveles son opcionales. La calle, el celular y de 0 a 3 contactos son opcionales y no se piden en el alta; si la fecha indica que es menor de edad en su país, no puede continuar y la app explica, sin color ni palabras de error, que las cuentas son para adultos. |

> **Ejemplo: Perú.** La dirección se pide por departamento y provincia, que son obligatorios, y distrito, que es opcional; la fecha de nacimiento se escribe en día/mes/año y la cuenta exige 18 años cumplidos.

#### RF-07 · Registrar los datos médicos

| Campo | Contenido |
|---|---|
| **ID** | RF-07 |
| **Descripción** | El sistema debe pedir al paciente sus datos médicos básicos para mostrarlos en su tarjeta de urgencias. El diagnóstico y las otras enfermedades se piden en el alta; el grupo sanguíneo, las alergias y las cirugías, en la tarjeta de urgencias la primera vez que se abre. La última hospitalización la toma del registro de síntomas y es de solo lectura. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | En el alta son obligatorios el tipo y la prueba del diagnóstico (bioquímica, genética o ambas); el año es opcional, se puede marcar «No lo recuerdo» y, si se escribe, está entre el nacimiento y hoy. En el alta, cada otra enfermedad se anota solo con su nombre. Al abrir la tarjeta por primera vez son obligatorios el grupo sanguíneo y las alergias. Cada otra enfermedad lleva uno de seis colores, y se renombra o archiva sin perder lo anotado. Una cirugía lleva mes y año opcionales, nunca mes sin año. Un aviso dice «Salen en tu tarjeta de urgencias.». |

> **Ejemplo: Perú.** El año del diagnóstico se escribe con cuatro cifras, y la fecha de una cirugía en mes/año o solo con el año.

#### RF-08 · Borrar la cuenta

| Campo | Contenido |
|---|---|
| **ID** | RF-08 |
| **Descripción** | El sistema debe permitir al paciente borrar su cuenta y todos sus datos, en la nube y en el celular, desde «Perfil». |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | En «App y cuenta», dentro de «Más opciones de la cuenta», el paciente elige «Borrar mi cuenta» y confirma tras un aviso de que no se puede deshacer. Con conexión, el servicio de PorphyApp borra sus datos de la nube, sus fotos y su cuenta; solo cuando termina, el celular borra lo suyo, cierra la sesión y muestra «Tu cuenta se borró.». Si falla, no se borra nada del celular y puede intentarlo otra vez. El correo al terminar el borrado es de una versión posterior. |

#### RF-09 · Recuperar la cuenta en un celular nuevo

| Campo | Contenido |
|---|---|
| **ID** | RF-09 |
| **Descripción** | El sistema debe permitir al paciente que pierde o cambia de celular entrar desde uno nuevo, recuperar sus datos y cerrar la sesión del celular anterior. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | En un celular nuevo, el paciente entra con Google o con el enlace de su correo y, si tenía activa la copia en la nube, ve sus datos sin repetir el alta; sin la copia, empieza un alta nueva. En «Celulares», dentro de «App y cuenta», ve dónde tiene la sesión abierta y cierra la del anterior, que deja de mostrar sus datos la próxima vez que se abre con conexión; sin conexión, el celular anterior no puede saber que su sesión se cerró. |

#### RF-10 · Editar mis datos

| Campo | Contenido |
|---|---|
| **ID** | RF-10 |
| **Descripción** | El sistema debe permitir al paciente consultar y corregir en «Mi perfil» los datos personales y médicos que registró. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente modifica un dato en «Mi perfil», por ejemplo agrega una alergia, y lo guarda; el cambio se ve de inmediato en la tarjeta de urgencias, y los campos obligatorios no pueden quedar vacíos. La fecha de nacimiento no puede cambiarse por una de una persona menor de edad: la regla del alta (RF-06) vale también aquí. |

#### RF-11 · Ver de dónde viene la información

| Campo | Contenido |
|---|---|
| **ID** | RF-11 |
| **Descripción** | El sistema debe mostrar al paciente, en la misma pantalla, de dónde viene la información clínica y cuándo se revisó por última vez, con acceso al sitio de UPA Latinoamérica para ampliarla. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Cada texto clínico de «Mi porfiria» muestra su fuente y la fecha de su última revisión, y la pantalla da acceso a porfiria.lat, donde UPA Latinoamérica mantiene la versión actualizada. |

#### RF-12 · Cifras del inicio, sin cuentas de días sin síntomas

| Campo | Contenido |
|---|---|
| **ID** | RF-12 |
| **Descripción** | El sistema debe abrir el inicio con una tarjeta «Hoy» que da un dato útil para el día según la familia del paciente, junto con el registro del día y el total de días registrados, sin contar nunca días sin síntomas. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | «Hoy» da solo el dato: la luz en los cutáneos y lo próximo de «Cuidados» en los agudos, sin nombrar tratamientos sin diagnóstico. «Sin síntomas» guarda el día, con «Deshacer». El total de días registrados incluye los de solo otra enfermedad y baja solo al borrar registros (RF-04). La tarjeta de urgencias sube con urgencias, hospital o dolor 6–10. |

#### RF-13 · Datos que vienen de internet

| Campo | Contenido |
|---|---|
| **ID** | RF-13 |
| **Descripción** | El sistema debe mostrar, junto a la información que obtiene de internet, como la luz de hoy, cuándo se obtuvo, y avisar cuando no ha podido actualizarla. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Sin conexión, la pantalla sigue mostrando el último dato con su hora y un aviso de que puede haber cambiado; nunca aparece como si fuera de ahora. |

#### RF-14 · Registrar un episodio

| Campo | Contenido |
|---|---|
| **ID** | RF-14 |
| **Descripción** | El sistema debe permitir al paciente de un tipo cutáneo registrar una lesión o reacción de la piel que dura varios días y seguirla día a día, y a cualquier paciente marcar que un día fue a urgencias o se quedó en el hospital. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Una reacción de varios días es un episodio con inicio y fin; cada lesión lleva al menos una zona y una causa de inicio, y se corrige o borra con sus seguimientos y fotos. «Visita a urgencias» y «Me quedé en el hospital» son marcas separadas que no cambian el color del día, y solo la segunda llega a la «última hospitalización» (RF-29). |

#### RF-15 · Registrar días pasados y corregir

| Campo | Contenido |
|---|---|
| **ID** | RF-15 |
| **Descripción** | El sistema debe permitir al paciente registrar un día anterior y corregir un registro ya hecho. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente elige una fecha pasada en el calendario y registra, y puede modificar un registro anterior. |

#### RF-16 · Campos de registro según el tipo

| Campo | Contenido |
|---|---|
| **ID** | RF-16 |
| **Descripción** | El sistema debe mostrar al paciente los campos de registro que corresponden a su tipo de porfiria y sugerirle, al añadir un síntoma, los frecuentes en su tipo. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | EPP registra la exposición, los minutos hasta el ardor, la intensidad y si la luz pasó por un vidrio; AIP, dolor de 0 a 10, color de la orina y cansancio. Sugerencias: picor en EPP y XLP; color de la orina, picor o ardor y cansancio en CEP, PCT y HEP; cansancio en la familia cutánea, y dolor de espalda, brazos o piernas y de cabeza en VP y HCP. |

#### RF-17 · Añadir campos propios

| Campo | Contenido |
|---|---|
| **ID** | RF-17 |
| **Descripción** | El sistema debe permitir al paciente añadir sus propios campos de registro, además de los de su tipo, y mantenerlos disponibles los días siguientes. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente crea un campo propio de 0 a 10 o sí/no, que sigue ahí al día siguiente; lo renombra sin perder datos, lo archiva o lo borra con su historial. Un campo de otra enfermedad (RF-07) sale en el bloque de esa enfermedad, bajo la pregunta de la porfiria; en el ánimo, «Añadir un sentimiento» crea uno propio. |

#### RF-18 · Consultar y compartir los campos propios

| Campo | Contenido |
|---|---|
| **ID** | RF-18 |
| **Descripción** | El sistema debe permitir al paciente consultar el historial de sus campos propios e incluirlos en lo que exporta. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Un campo propio registrado durante varios días aparece en el historial y en la exportación. |

#### RF-19 · Calendario con color según los síntomas

| Campo | Contenido |
|---|---|
| **ID** | RF-19 |
| **Descripción** | El sistema debe mostrar en el calendario del registro cada día con un color según cuántos síntomas registró el paciente ese día, con una leyenda que lo dice. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El calendario tiene el mismo cálculo y la misma leyenda en los nueve tipos, con el título «El color indica cuántos síntomas registraste»: «Pocos» es 1 o 2 síntomas, «Algunos» de 3 a 4 y «Muchos» 5 o más, en rojo. Cuentan los síntomas del tipo, también los de un tipo anterior, y los que agregó el paciente; la luz, el ánimo y otras enfermedades no cuentan. Un día sin registro queda sin color; el día que el paciente marca «Sin síntomas» lleva una marca propia y ningún día se da por sin síntomas sin que él lo diga; un día en que solo anotó otra enfermedad queda sin color. El lector de pantalla dice la fecha y la cantidad, por ejemplo «3 de diciembre, 3 síntomas». |

#### RF-20 · Crear un aviso sobre sus propios registros

| Campo | Contenido |
|---|---|
| **ID** | RF-20 |
| **Descripción** | El sistema debe permitir al paciente crear un aviso sobre sus propios registros. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente crea «Avísame si llevo cuatro días con dolor 5 o más» y el aviso salta cuando eso ocurre. |

#### RF-21 · Los avisos informan, no interpretan

| Campo | Contenido |
|---|---|
| **ID** | RF-21 |
| **Descripción** | El sistema debe decir en cada aviso qué hicieron los datos del paciente, sin interpretarlos ni recomendar nada, y solo debe avisar por algo que el propio paciente pidió o que está en su calendario. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El aviso dice «Llevas cuatro días con dolor 5 o más» y no dice qué significa, qué está pasando ni qué hacer. Ningún aviso nace de combinar varios datos para concluir algo que el paciente no pidió vigilar. |

#### RF-22 · Fotografiar la piel

| Campo | Contenido |
|---|---|
| **ID** | RF-22 |
| **Descripción** | El sistema debe permitir al paciente fotografiar su piel desde la app y guardar la foto dentro de ella, sin que aparezca en la galería del celular. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | La foto tomada en la app se ve en el seguimiento de la lesión, dentro del registro de síntomas, y no aparece en la galería del celular. |

#### RF-23 · Cómo se describe la piel

| Campo | Contenido |
|---|---|
| **ID** | RF-23 |
| **Descripción** | El sistema debe ofrecer, para describir la piel, palabras que el paciente pueda observar y que correspondan a su tipo, sin pedirle que puntúe la gravedad. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | En VP, HCP, CEP, HEP y PCT se elige entre «Ampollas nuevas», «Enrojecimiento», «Piel frágil», «Piel rota» y «Heridas abiertas»; EPP y XLP registran una reacción de ardor con «Enrojecimiento», «Hinchazón» y «Piel tirante», nunca «Ampollas nuevas», y el perfil cutáneo sin diagnóstico no menciona ampollas. Nada pide puntuar la gravedad: en cada seguimiento se puede decir si la lesión está «Mejor», «Igual» o «Peor» que la vez anterior. |

#### RF-24 · La luz según el tipo

| Campo | Contenido |
|---|---|
| **ID** | RF-24 |
| **Descripción** | El sistema debe presentar la información de la luz según el tipo del paciente, y nunca como un veredicto de seguridad. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Para EPP y XLP no se muestra el índice UV ni una hora de «todo despejado», y la pantalla dice que ningún pronóstico mide la luz que les quema; para VP o PCT se muestra la lectura con su fuente. |

#### RF-25 · Recordatorios de tratamiento

| Campo | Contenido |
|---|---|
| **ID** | RF-25 |
| **Descripción** | El sistema debe permitir al paciente registrar los tratamientos que dice seguir, cada uno con su clase, dosis, vía, pauta, estado («Activo», «En conversación» o «Detenido») y «Para» (su porfiria o una de sus otras enfermedades, RF-07), anotar sus tomas y recibir recordatorios de la próxima dosis o control, que programa el celular y llegan sin conexión. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | La respuesta depende de la clase («Sí, lo tomé»/«No lo tomé», «Sí, hecho»/«Esta vez no», «Sí»/«Hoy no»); según necesidad, «Tomé una dosis» y luego «Tomé otra dosis», con la hora. «Empecé el» va siempre y «Dejé el», solo si está detenido; tras 30 días sin tomas, «¿Lo sigues tomando?», sin reproche. Ningún recordatorio nombra la enfermedad. |

#### RF-26 · La tarjeta sin desbloquear (versión posterior)

| Campo | Contenido |
|---|---|
| **ID** | RF-26 |
| **Descripción** | El sistema debe permitir al paciente activar una tarjeta con lo esencial de su tarjeta de urgencias que se vea con el celular bloqueado y sin conexión, donde el sistema del celular lo permita. Queda para una versión posterior: en la primera versión, la tarjeta se abre desde la app y su acceso rápido (RF-29). |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Con el celular bloqueado y sin conexión, la tarjeta muestra solo nombre, fecha de nacimiento, tipo de porfiria, grupo sanguíneo y alergias; la tarjeta completa se abre tras desbloquear con el método del celular, sin un código propio de la app; donde no se pueda mostrar con el celular bloqueado, se abre desde la app y su acceso rápido. |

#### RF-27 · El botón de emergencia

| Campo | Contenido |
|---|---|
| **ID** | RF-27 |
| **Descripción** | El sistema debe explicar qué va a hacer el botón de emergencia, pedir confirmación antes de llamar al número de emergencias del país o avisar a un contacto, y permitir cancelarlo, sin hacerlo nunca por su cuenta. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Al pulsar el botón, la app dice qué va a ocurrir y pide confirmar; ninguna llamada ni mensaje sale sin esa confirmación, y se puede cancelar. El número al que llama es el de emergencias médicas del país donde está configurada la cuenta. |

> **Ejemplo: Perú.** El botón llama al 106, el número del SAMU para emergencias médicas [1]. La tarjeta de urgencias ofrece también el 116 de los bomberos y el 105 de la policía, siempre con la misma confirmación.

#### RF-28 · Llevarse todo el registro

| Campo | Contenido |
|---|---|
| **ID** | RF-28 |
| **Descripción** | El sistema debe permitir al paciente exportar todo lo que ha registrado, sin pedir ayuda a nadie. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | «Llevarme mi registro», en «App y cuenta», genera en el propio celular un archivo .zip con una tabla de los días y los datos completos, que el paciente comparte donde quiera. Incluye sus registros, sus campos propios y sus fotos; sus otras enfermedades, también las archivadas, con los campos propios de cada una y los tratamientos unidos a ellas, y las tomas de cada tratamiento con sus fechas de inicio y fin. |

#### RF-29 · Qué muestra la tarjeta de urgencias

| Campo | Contenido |
|---|---|
| **ID** | RF-29 |
| **Descripción** | El sistema debe mostrar en la tarjeta de urgencias los datos del paciente que ayudan a quien lo atiende: nombre, fecha de nacimiento, tipo de porfiria, diagnóstico, grupo sanguíneo, alergias, especialista y contactos; en «Historial médico», sus otras enfermedades (RF-07), sus cirugías y su última hospitalización; en «Del registro del paciente», lo último registrado y la última toma de cada tratamiento. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Las filas son iguales en los nueve tipos y las dos familias; una vacía dice «Aún no añadido». La última hospitalización es la marcada con «Me quedé en el hospital». Lo último registrado nunca incluye ánimo, notas ni periodo, y de cada tratamiento activo sale la última toma, nunca «No lo tomé». La guía de la hemina sale solo en AIP, VP, HCP y ADP con diagnóstico confirmado. |

#### RF-30 · Consultar si un fármaco es seguro

| Campo | Contenido |
|---|---|
| **ID** | RF-30 |
| **Descripción** | El sistema debe permitir al paciente de un tipo agudo consultar un medicamento en la Porphyria Drug List, sin conexión y sin que la app dé una respuesta propia. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Sin conexión, el paciente busca un medicamento y ve las clases tal como las publica la Porphyria Drug List, con su versión; la app no afirma por su cuenta si un fármaco es seguro; antes de la primera búsqueda marca las tres frases, que se le vuelven a pedir si cambian ellas o la versión de la lista; nada de lo buscado sale del celular. |

#### RF-31 · Ver los eventos de la comunidad

| Campo | Contenido |
|---|---|
| **ID** | RF-31 |
| **Descripción** | El sistema debe mostrar al paciente los eventos de la comunidad a los que puede asistir: los abiertos a todos y los del grupo de su tipo de porfiria. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente ve la lista de eventos con su fecha y hora; ve los abiertos y los de su tipo, y no ve los grupos de otros tipos. |

#### RF-32 · Apuntarse a un evento

| Campo | Contenido |
|---|---|
| **ID** | RF-32 |
| **Descripción** | El sistema debe permitir al paciente apuntarse a un evento, mostrándole antes qué datos suyos se van a enviar, y añadir el evento a su calendario. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Antes de enviar nada, el paciente ve «Esto le llega a UPA para apuntarte:» con su nombre y su correo, y confirma; la inscripción queda guardada con su fecha y el evento dice «Apuntado». «Añadir a mi calendario» comparte un archivo de calendario con el título «Encuentro UPA» y la hora, que no nombra el tipo de porfiria. Sin conexión, la inscripción espera en el celular y se envía al volver la red. El correo de confirmación es de una versión posterior. |

#### RF-33 · Llegar a la información de UPA Latinoamérica

| Campo | Contenido |
|---|---|
| **ID** | RF-33 |
| **Descripción** | El sistema debe llevar al paciente al sitio de UPA Latinoamérica cuando quiera la biblioteca de artículos o buscar un especialista, sin enviar ningún dato suyo. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Las filas «Biblioteca» y «Especialistas», en «Mi porfiria» y en «Comunidad», abren la página correspondiente de porfiria.lat dentro de la app, y la dirección que se abre no lleva ningún dato del paciente. |

#### RF-34 · Opinar sobre la app

| Campo | Contenido |
|---|---|
| **ID** | RF-34 |
| **Descripción** | El sistema debe permitir al paciente enviar su opinión sobre la app al equipo de UPA Latinoamérica y decidir si la acompaña con su tipo de porfiria. |
| **Prioridad** | Baja |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente llega desde «Comunidad», escribe qué le falta o qué no entiende, elige si acompaña su tipo de porfiria y envía; la app confirma el envío. |

#### RF-35 · Elegir qué avisos recibe

| Campo | Contenido |
|---|---|
| **ID** | RF-35 |
| **Descripción** | El sistema debe permitir al paciente activar o desactivar cada tipo de aviso: los recordatorios de tratamiento, «Preguntarme si sigo con un tratamiento», el recordatorio de registrar el día y los de los eventos a los que se apuntó. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente enciende y apaga cada tipo de aviso por separado, y lo que apaga deja de llegarle. |

#### RF-36 · Ver lo que está programado

| Campo | Contenido |
|---|---|
| **ID** | RF-36 |
| **Descripción** | El sistema debe permitir al paciente ver todo lo que la app tiene programado avisarle, sin superar un número máximo de avisos al día. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente ve la lista de todo lo programado para los próximos días; en un mismo día no recibe más de 3 avisos, y si hay más, se quedan los primeros en este orden: tratamiento, eventos, la pregunta de si sigue con un tratamiento y el registro del día. Las correcciones no cuentan para el máximo. |

#### RF-37 · Claro y oscuro

| Campo | Contenido |
|---|---|
| **ID** | RF-37 |
| **Descripción** | El sistema debe seguir el ajuste de modo claro u oscuro del celular y permitir al paciente fijar uno de los dos. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Al cambiar el ajuste del celular, la app cambia con él; si el paciente elige claro u oscuro en la app, esa elección manda y se conserva. |

#### RF-39 · Nada se publica sin aprobación clínica

| Campo | Contenido |
|---|---|
| **ID** | RF-39 |
| **Descripción** | El sistema debe impedir que un contenido clínico llegue al paciente sin la aprobación registrada de un miembro autorizado del Comité de especialistas. El comité aprueba fuera de la app, y el equipo técnico solo incluye en el paquete los textos aprobados. En la primera versión, el contenido es sintético y no se presenta como texto clínico aprobado; la aprobación registrada llega con el paquete de contenido, en una versión posterior. |
| **Prioridad** | Alta |
| **Actor asociado** | Comité de especialistas, equipo técnico |
| **Criterio de aceptación** | La herramienta de publicación rechaza un texto sin la aprobación registrada (quién la dio y cuándo), y cada paquete publicado deja constancia de qué versión de cada texto contiene y quién lo aprobó (versión posterior). |

#### RF-40 · Cada texto dice a qué tipos se aplica

| Campo | Contenido |
|---|---|
| **ID** | RF-40 |
| **Descripción** | El sistema debe exigir que cada contenido clínico declare a qué tipos de porfiria se aplica antes de publicarse, sin dar por hecho que un texto sin declarar vale para todos. |
| **Prioridad** | Alta |
| **Actor asociado** | Equipo técnico |
| **Criterio de aceptación** | Cada texto del contenido declara sus tipos y el paciente solo ve los que declaran el suyo o su familia. Que la herramienta de publicación rechace un texto sin tipos y que la app descarte un paquete que lo traiga es de una versión posterior. |

#### RF-41 · Corregir el contenido clínico

| Campo | Contenido |
|---|---|
| **ID** | RF-41 |
| **Descripción** | El sistema debe hacer llegar una corrección del contenido clínico a los pacientes sin que tengan que instalar una APK nueva. |
| **Prioridad** | Alta |
| **Actor asociado** | Equipo técnico |
| **Criterio de aceptación** | En la primera versión, el contenido va dentro de la app y una corrección llega con una actualización que se descarga al abrirla, sin APK nueva. El equipo técnico escribe además la corrección en Firestore, para avisar a quien tiene ese tipo (RF-42). Que la corrección llegue como un paquete nuevo, firmado y con una versión mayor, es de una versión posterior. |

#### RF-42 · Avisar al paciente de una corrección

| Campo | Contenido |
|---|---|
| **ID** | RF-42 |
| **Descripción** | El sistema debe avisar al paciente cuando se corrige una información clínica en la que pudo haberse basado, aunque tenga los avisos desactivados. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Al abrir la app, aunque tenga todos los avisos apagados o no haya dado el permiso de notificaciones, el paciente ve «Corregimos información de tu porfiria» con qué cambió y la fecha, y «Entendido». La app lee todas las correcciones y muestra solo las de su tipo o su familia, una sola vez por celular; nada en el servidor registra cuál leyó cada paciente. Una notificación enviada por el servidor es de una versión posterior. |

#### RF-44 · Vídeos explicativos

| Campo | Contenido |
|---|---|
| **ID** | RF-44 |
| **Descripción** | El sistema debe mostrar, para el tipo de porfiria del paciente, los vídeos explicativos publicados por UPA Latinoamérica dentro de la propia app. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente ve los vídeos de su tipo, con su título y duración, y los reproduce sin salir de la app, con subtítulos; la pantalla avisa «Necesita conexión.», el vídeo se sirve desde el sitio web del proyecto de PorphyApp y su dirección no lleva ningún dato del paciente. Sin vídeos para su tipo, la sección no aparece. |

#### RF-45 · Actualización obligatoria por seguridad

| Campo | Contenido |
|---|---|
| **ID** | RF-45 |
| **Descripción** | El sistema debe poder exigir al paciente que actualice la app antes de seguir usándola cuando una versión corrige un fallo de seguridad clínica, explicándole por qué. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Cuando la actualización es obligatoria, la app no deja continuar sin actualizar y dice con claridad qué se corrigió. |

#### RF-46 · Compartir la tarjeta de urgencias

| Campo | Contenido |
|---|---|
| **ID** | RF-46 |
| **Descripción** | El sistema debe permitir al paciente, en los nueve tipos, descargar su tarjeta de urgencias en PDF o enviarla por correo desde su celular. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | El paciente ve una vista previa antes de compartir; el PDF y el correo contienen exactamente las filas de la tarjeta (RF-29), más la guía de la hemina solo en las agudas con diagnóstico confirmado; se generan sin conexión y ningún correo sale sin que el paciente lo envíe; sin diagnóstico confirmado, el asunto no nombra un tipo. |

#### RF-47 · Consentimiento para guardar fotos en la nube

| Campo | Contenido |
|---|---|
| **ID** | RF-47 |
| **Descripción** | El sistema debe guardar las fotos de la piel solo en el celular, salvo que el paciente dé un consentimiento propio, aparte y revocable para guardar una copia en la nube. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Sin consentimiento ninguna foto sale del celular y la app avisa de que sin copia en la nube se pierden al cambiar de celular; al darlo se guarda la fecha y las fotos se cifran en el celular antes de subir. Al revocarlo, tras confirmar «¿Borrar las fotos de la nube?», se borran de la nube las fotos y su clave, o al volver la conexión si no la hay, y las del celular se quedan. |

#### RF-48 · Aceptar la política de privacidad y los términos

| Campo | Contenido |
|---|---|
| **ID** | RF-48 |
| **Descripción** | El sistema debe pedir al paciente, durante el alta, que acepte la política de privacidad y los términos de uso, guardar qué versión aceptó y cuándo, y pedirle aparte si autoriza la copia en la nube. |
| **Prioridad** | Alta |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Sin aceptar la política de privacidad y los términos, el paciente no termina el alta; «Acepto» solo funciona después de leer los textos hasta el final, y «Ahora no» lo deja en el alta. El sistema guarda la versión y la fecha de la última aceptación y la vuelve a pedir si un texto cambia. La copia en la nube es una casilla aparte y sin marcar: sin ella el alta termina igual y nada sale del celular; al marcarla se guarda la fecha de la autorización. |

> **Ejemplo: Perú.** Los datos de salud son datos sensibles, y la Ley N.º 29733 y su reglamento (DS 016-2024-JUS) piden para ellos un consentimiento por escrito [2]. Antes de lanzar en Perú, la asesoría legal confirma qué forma de consentimiento dentro de la app vale como consentimiento por escrito.

#### RF-49 · Ver mis patrones (versión posterior)

| Campo | Contenido |
|---|---|
| **ID** | RF-49 |
| **Descripción** | El sistema debe mostrar al paciente, en «Mis patrones», cómo cambió en el tiempo lo que registró, junto a sus visitas a urgencias, sus hospitalizaciones y sus tratamientos, describiéndolo sin interpretarlo y calculándolo en el celular. Queda para una versión posterior: en la primera versión, el calendario del registro muestra cada día según cuántos síntomas se registraron (RF-19). |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Se elige un síntoma y un periodo («Semana», «Mes», «3 meses» o «Año») y se ve con «Gráfico · Lista»: «N de M días registrados», los «Días seguidos» y coincidencias de tres días o más, sin decir que algo cause, empeore o mejore nada (RF-21) y sin rojo. «Ver más patrones» abre «Seguir más», con «Preguntarme en mi registro diario» apagado. |

#### RF-50 · Widget del registro diario

| Campo | Contenido |
|---|---|
| **ID** | RF-50 |
| **Descripción** | El sistema debe ofrecer un widget para la pantalla de inicio del celular que abra el registro diario y diga si hoy ya se anotó. La primera versión es para Android; el widget de iPhone es de una versión posterior. |
| **Prioridad** | Media |
| **Actor asociado** | Paciente |
| **Criterio de aceptación** | Al tocar el widget se abre el registro del día; el widget dice si hoy ya hay un registro, sin juzgar al paciente ni contar días sin síntomas (RNF-20), y no muestra síntomas, valores ni el nombre de la porfiria. |

## Lo que cambia según el país

Los requisitos son los mismos en toda la región, pero algunos datos salen de la configuración de cada país, dentro del contenido, y no del código: los números de emergencias que ofrecen el botón y la tarjeta, la mayoría de edad que exige la cuenta y la división territorial con la que se pide la dirección. La política de privacidad y los términos de cada país también vienen del contenido. La lista de fármacos es la misma en toda la región: la Porphyria Drug List. Las unidades son métricas en toda la región. Llevar PorphyApp a un país nuevo consiste en completar esa configuración y hacer revisar sus textos legales, sin tocar los requisitos.

## Relación entre historias y requisitos

| Historia | Requisitos |
|---|---|
| HU01 Entrar y elegir mi tipo | RF-01, RF-02, RF-03, RF-04, RF-48 |
| HU02 Mis otras enfermedades | RF-07, RF-17, RF-25, RF-29 |
| HU03 Información correcta de mi tipo | RF-11, RF-39, RF-40 |
| HU04 Algo que pueda enseñar | RF-33, RF-44 |
| HU05 Consejos de protección | RF-11, RF-39 |
| HU06 Cómo está la luz hoy | RF-12, RF-13, RF-24 |
| HU07 Mis síntomas | RF-16, RF-17, RF-18 |
| HU08 Todo en un solo sitio | RF-15, RF-16, RF-25, RF-50 |
| HU09 Días pasados | RF-15, RF-19 |
| HU10 Mis lesiones de piel | RF-14, RF-22, RF-23 |
| HU11 Mi umbral de luz | RF-16, RF-24 |
| HU12 Registrar por otra persona | RF-05 (versión posterior) |
| HU13 Ver cómo cambio | RF-49 (versión posterior) |
| HU14 Un aviso cuando llevo días mal | RF-20, RF-21 |
| HU15 Mis análisis | Versión posterior |
| HU16 ¿Ya tomé mi dosis? | RF-25 |
| HU17 Mis tratamientos, a mi manera | RF-25 |
| HU18 Una tarjeta que hable por mí | RF-29 |
| HU19 Visible cuando hace falta | RF-26 (versión posterior) |
| HU20 Lo último que me pasó | RF-29, RF-46 |
| HU21 Saber qué hará el botón | RF-27 |
| HU22 La prueba de mi diagnóstico | RF-07, RF-29 (en parte) |
| HU23 ¿Puedo tomar este medicamento? | RF-30 |
| HU24 Llevárselo al médico | RF-28, RF-46 |
| HU25 Encuentros y noticias | RF-31, RF-32 |
| HU26 Mis datos, en mi celular | RF-08, RF-47, RF-48 |
| HU27 Fácil en un mal día | RF-37 |

## Fuentes

1. Gobierno del Perú. *Solicitar atención médica en caso de emergencia (SAMU).* [gob.pe](https://www.gob.pe/1013-solicitar-atencion-medica-en-caso-de-emergencia-samu)
2. Autoridad Nacional de Protección de Datos Personales (Perú). *Nuevo reglamento de protección de datos personales.* [gob.pe](https://www.gob.pe/institucion/anpd/campa%C3%B1as/128319-nuevo-reglamento-de-proteccion-de-datos-personales)
