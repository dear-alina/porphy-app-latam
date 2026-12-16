# Casos de uso

PorphyApp tiene veinticinco casos de uso: veintitrés del paciente y dos del equipo técnico con el comité de especialistas.

## Catálogo

| ID | Caso de uso | Actor | Requisitos |
|---|---|---|---|
| CU-01 | Crear la cuenta y completar el perfil | Paciente | RF-01, RF-02, RF-03, RF-05, RF-06, RF-07, RF-48 |
| CU-02 | Corregir el tipo de porfiria | Paciente | RF-02, RF-03, RF-04 |
| CU-03 | Añadir otra enfermedad | Paciente | RF-07, RF-17, RF-25, RF-29 |
| CU-04 | Registrar el día | Paciente | RF-12, RF-14, RF-15, RF-16, RF-17, RF-19 |
| CU-05 | Registrar una lesión de piel | Paciente | RF-14, RF-22, RF-23, RF-47 |
| CU-06 | Ver mis patrones (versión posterior) | Paciente | RF-21, RF-49 |
| CU-07 | Crear un aviso sobre mis registros | Paciente | RF-20, RF-21 |
| CU-08 | Consultar la luz del día | Paciente | RF-13, RF-24 |
| CU-09 | Registrar un tratamiento y anotar las tomas | Paciente | RF-25, RF-35 |
| CU-10 | Mostrar la tarjeta de urgencias | Paciente, personal sanitario | RF-29 |
| CU-11 | Pedir ayuda de emergencia | Paciente | RF-27 |
| CU-12 | Compartir la tarjeta o llevarse el registro | Paciente | RF-18, RF-28, RF-46 |
| CU-13 | Comprobar si un medicamento es seguro | Paciente | RF-30 |
| CU-14 | Apuntarse a un evento | Paciente | RF-13, RF-31, RF-32 |
| CU-15 | Consultar la información de mi tipo | Paciente | RF-03, RF-11, RF-33, RF-40, RF-44 |
| CU-16 | Configurar los avisos | Paciente | RF-35, RF-36, RF-42 |
| CU-17 | Entrar desde un celular nuevo | Paciente | RF-01, RF-09, RF-47 |
| CU-18 | Borrar la cuenta | Paciente | RF-08, RF-28 |
| CU-19 | Publicar contenido clínico (versión posterior) | Equipo técnico, comité de especialistas | RF-39, RF-40 |
| CU-20 | Corregir contenido publicado | Equipo técnico, comité de especialistas | RF-41, RF-42 |
| CU-21 | Opinar sobre la app | Paciente | RF-34 |
| CU-22 | Elegir claro u oscuro | Paciente | RF-37 |
| CU-23 | Actualizar la app por seguridad | Paciente | RF-45 |
| CU-24 | Abrir el registro desde el widget | Paciente | RF-50 |
| CU-25 | Editar mis datos | Paciente | RF-06, RF-10 |
## Especificación

#### CU-01 · Crear la cuenta y completar el perfil

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | La persona tiene la app instalada y aún no tiene cuenta. |
| **Postcondición** | La cuenta existe, con los datos personales, el diagnóstico o la familia sospechada y las otras enfermedades; quedan guardadas la versión de la política y los términos que aceptó y, si la dio, la autorización de la copia en la nube. |
| **Requisitos** | RF-01, RF-02, RF-03, RF-05, RF-06, RF-07, RF-48 |

**Flujo principal**

1. El paciente entra con su cuenta de Google o con un enlace que recibe en su correo, sin código ni contraseña. El acceso con Apple es de una versión posterior.
2. Indica que usa la app como paciente.
3. Registra sus datos personales, con la dirección según la división territorial de su país.
4. Registra su diagnóstico (el tipo, el año si lo recuerda y cómo se confirmó) y, si quiere, sus otras enfermedades.
5. Acepta la política de privacidad y los términos de uso. La copia en la nube y los demás consentimientos van aparte y sin marcar.
6. El sistema guarda el perfil y abre la app adaptada a su tipo. El grupo sanguíneo, las alergias y las cirugías se piden después, en la tarjeta de urgencias.

**Flujos alternativos**

- **1a.** Abre el enlace en otro celular: la app le pide «Escribe el correo donde te llegó el enlace.» y entra al escribirlo.
- **1b.** El enlace caducó o ya se usó: la app dice «Este enlace ya no sirve. Pide uno nuevo.» y le deja reenviarlo o usar otro correo.
- **1c.** No hay conexión: la app dice «No hay conexión. Para entrar por primera vez necesitas internet.»
- **1d.** Cierra la ventana de cuentas de Google: vuelve a la pantalla de entrada, sin mensaje de error.
- **2a.** Elige «Alguien que cuido»: el sistema le avisa de que esa opción llegará en una versión posterior, y no puede continuar como cuidador.
- **3a.** La fecha de nacimiento indica que es menor de edad en su país: no puede continuar, y el sistema le explica, sin tono de error, que las cuentas son para adultos.
- **4a.** No tiene diagnóstico: elige si sospecha una porfiria aguda o cutánea, y ve información general de esa familia, sin que la app afirme un diagnóstico ni un tratamiento.
- **5a.** No acepta la política o los términos: el alta no termina.
- **5b.** No marca la copia en la nube: el alta termina igual y sus datos se quedan solo en el celular.

#### CU-02 · Corregir el tipo de porfiria

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene cuenta y un tipo o una familia indicados. |
| **Postcondición** | La app se adapta al nuevo tipo; lo registrado antes se conserva rotulado o se borra, según lo que eligió. |
| **Requisitos** | RF-02, RF-03, RF-04 |

**Flujo principal**

1. El paciente cambia su tipo de porfiria en «Perfil».
2. El sistema le pregunta si conserva o borra lo que ya registró.
3. Elige conservarlo: lo anterior queda rotulado con el tipo con que se registró.
4. El sistema adapta el inicio, el registro y el contenido al nuevo tipo.

**Flujos alternativos**

- **3a.** Elige borrarlo: el sistema le dice qué se borra y que no se puede deshacer. Al confirmar, se borran el registro y sus fotos, y se conservan el perfil, los datos médicos, los contactos y los tratamientos.

#### CU-03 · Añadir otra enfermedad

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene cuenta. |
| **Postcondición** | La enfermedad aparece en su perfil, en su registro, en «Cuidados» y en su tarjeta de urgencias. |
| **Requisitos** | RF-07, RF-17, RF-25, RF-29 |

**Flujo principal**

1. El paciente añade otra enfermedad desde «Perfil» o desde el registro, con su nombre y un color.
2. El sistema la muestra en el historial médico de la tarjeta de urgencias.
3. En el registro, la enfermedad tiene su propio bloque, debajo de la pregunta de la porfiria, donde el paciente añade sus síntomas.
4. En «Cuidados», puede unir un tratamiento a esa enfermedad.

**Flujos alternativos**

- **4a.** Ya no tiene la enfermedad: la archiva, y lo que anotó se conserva.

#### CU-04 · Registrar el día

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente ha indicado su tipo o su familia. |
| **Postcondición** | El día queda guardado en el celular, aparece en el calendario y suma al total de días registrados. |
| **Requisitos** | RF-12, RF-14, RF-15, RF-16, RF-17, RF-19 |

**Flujo principal**

1. El paciente abre el registro del día.
2. El sistema muestra los campos de su tipo, sus campos propios y, si los tiene, los bloques de sus otras enfermedades.
3. El sistema pregunta si tuvo síntomas hoy. El paciente responde y anota los que tuvo y su ánimo.
4. El sistema guarda el día, lo pinta en el calendario según el dolor y lo suma al total de días registrados.

**Flujos alternativos**

- **1a.** Desde el inicio, marca «Sin síntomas»: el día queda guardado sin abrir el registro, y puede deshacerlo.
- **2a.** Quiere anotar algo que no está: lo elige entre las sugerencias de su tipo o crea un campo propio.
- **3a.** Fue a urgencias o se quedó en el hospital: lo marca. La marca no cambia el color del día, y solo la estancia en el hospital pasa a la tarjeta como última hospitalización.
- **3b.** Quiere registrar un día pasado o corregir uno: lo elige en el calendario y registra sobre él.
- **4a.** No hay conexión y la copia en la nube está activa: el día se guarda igual, la app dice «Guardado en el celular · se sube con conexión» y se sincroniza cuando vuelve la red.
- **4d.** La copia en la nube no está activa: el día se guarda en el celular, la app dice «Guardado en el celular» y no se sube.
- **4c.** El servidor no acepta el día al sincronizar: la app dice «No se pudo subir», conserva lo anotado y el botón pasa a «Intentar otra vez».
- **4b.** Anotó un dolor de 6 a 10 o una visita a urgencias: la tarjeta de urgencias sube al primer lugar del inicio.

#### CU-05 · Registrar una lesión de piel

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene un tipo cutáneo o eligió la familia cutánea. |
| **Postcondición** | La lesión queda guardada con su inicio, su zona, sus seguimientos y sus fotos y, al cerrarla, con su fin. |
| **Requisitos** | RF-14, RF-22, RF-23, RF-47 |

**Flujo principal**

1. Desde el registro, el paciente abre una lesión o reacción nueva.
2. Indica cuándo empezó, al menos una zona y cómo empezó.
3. La describe con las palabras de su tipo, sin puntuar la gravedad, y le toma una foto desde la app.
4. El sistema guarda la foto dentro de la app, fuera de la galería del celular, y deja la lesión abierta.
5. Los días siguientes, el paciente añade su seguimiento hasta cerrarla.

**Flujos alternativos**

- **3a.** El paciente tiene EPP o XLP: las palabras no incluyen «Ampollas nuevas». En la familia cutánea sin diagnóstico no se mencionan ampollas.
- **4a.** El paciente dio su consentimiento para guardar las fotos en la nube: se guarda también una copia allí. Sin ese consentimiento, la foto no sale del celular, y el sistema avisa de que se pierde al cambiar de celular.
- **5a.** Se equivocó: corrige o borra la lesión, con sus seguimientos y sus fotos.

#### CU-06 · Ver mis patrones

Queda para una versión posterior, como RF-49.

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene días registrados. |
| **Postcondición** | El paciente ve cómo cambió lo que registró; no se guarda nada nuevo salvo lo que él añada. |
| **Requisitos** | RF-21, RF-49 |

**Flujo principal**

1. El paciente abre «Mis patrones».
2. Elige un síntoma y un periodo: una semana, un mes, tres meses o un año.
3. El sistema calcula en el celular en cuántos de sus días registrados tuvo el síntoma, y lo muestra en un gráfico junto a sus visitas a urgencias, sus hospitalizaciones y sus tratamientos.
4. El paciente revisa los tramos de días seguidos con el síntoma y las coincidencias con otros datos que registró, descritas sin decir que algo cause, empeore o mejore nada.

**Flujos alternativos**

- **3a.** Prefiere una lista: cambia el gráfico por la lista y ve lo mismo.
- **4a.** Una coincidencia se da en menos de tres días: el sistema no la muestra.
- **4b.** Quiere seguir algo más: lo añade desde «Ver más patrones» y decide si se le pregunta en su registro diario; si no lo elige, no se le pregunta.

#### CU-07 · Crear un aviso sobre mis registros

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene cuenta. |
| **Postcondición** | El aviso queda guardado y vigila los registros del paciente. |
| **Requisitos** | RF-20, RF-21 |

**Flujo principal**

1. El paciente crea un aviso con un síntoma, un valor y un número de días; por ejemplo, cuatro días con dolor 5 o más.
2. El sistema guarda el aviso.
3. Cuando sus registros cumplen la condición, el sistema le avisa con lo que pasó en sus datos, sin interpretarlo ni recomendar nada.

**Flujos alternativos**

- Ninguno.

#### CU-08 · Consultar la luz del día

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El tipo del paciente es sensible a la luz. |
| **Postcondición** | El paciente conoce la luz de hoy según su tipo, con su fuente y su hora. |
| **Requisitos** | RF-13, RF-24 |

**Flujo principal**

1. El paciente abre la luz del día.
2. El sistema muestra la lectura de hoy según su tipo, con su fuente y la hora en que se obtuvo.
3. El paciente la lee. Ningún dato se presenta como un veredicto de seguridad.

**Flujos alternativos**

- **2a.** El paciente tiene EPP o XLP: no se muestran el índice UV ni una hora sin riesgo, y la pantalla explica que ningún pronóstico mide la luz que les quema.
- **2b.** No hay conexión: el sistema muestra el último dato con su hora y avisa de que puede haber cambiado.

#### CU-09 · Registrar un tratamiento y anotar las tomas

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene cuenta. |
| **Postcondición** | El tratamiento queda guardado con sus tomas, y sus recordatorios quedan programados en el celular. |
| **Requisitos** | RF-25, RF-35 |

**Flujo principal**

1. En «Cuidados», el paciente añade un tratamiento con su clase, su dosis, su vía, su pauta, la fecha en que empezó y para qué es: su porfiria u otra de sus enfermedades.
2. El sistema programa los recordatorios en el celular. Llegan también sin conexión y no nombran la enfermedad.
3. El día que toca, el sistema pregunta si lo tomó, con respuestas que dependen de la clase de tratamiento.
4. El paciente responde, y la respuesta queda en el historial del tratamiento, sin totales ni porcentajes.

**Flujos alternativos**

- **3a.** El tratamiento es según necesidad: el sistema no pregunta, y el paciente anota cada dosis con su hora.
- **4a.** Cambia el estado del tratamiento a activo, en conversación con su médico o detenido. Si lo detiene, se guarda la fecha en que lo dejó y ya no se le pregunta.
- **4b.** Pasan 30 días sin ninguna toma anotada: el sistema le pregunta una vez si lo sigue tomando, sin reproche. El paciente puede apagar esa pregunta.

#### CU-10 · Mostrar la tarjeta de urgencias

| Campo | Contenido |
|---|---|
| **Actor** | Paciente, personal sanitario |
| **Precondición** | El paciente completó sus datos médicos. |
| **Postcondición** | Quien atiende sabe qué tiene la persona, a qué es alérgica y a quién llamar. |
| **Requisitos** | RF-29 |

**Flujo principal**

1. El paciente, o alguien con su celular desbloqueado, abre la tarjeta desde la app o desde su acceso rápido.
2. El sistema muestra la tarjeta completa: los datos del paciente, su historial médico, lo último que registró, la última toma de cada tratamiento y sus contactos.
3. Quien atiende la lee.

**Flujos alternativos**

- **1a.** No hay conexión: la tarjeta se muestra igual, con lo que guarda el celular.
- **1b.** El celular está bloqueado y nadie puede desbloquearlo: en esta versión la tarjeta no se puede ver. Mostrar lo esencial con el celular bloqueado queda para una versión posterior (RF-26).
- **2a.** Falta un dato: su fila dice «Aún no añadido».
- **2b.** El paciente tiene una porfiria aguda con diagnóstico confirmado: la tarjeta incluye la guía de preparación de la hemina.

#### CU-11 · Pedir ayuda de emergencia

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene la cuenta configurada en un país. |
| **Postcondición** | La llamada y el aviso a los contactos salen solo si el paciente los confirmó. |
| **Requisitos** | RF-27 |

**Flujo principal**

1. El paciente pulsa el botón de emergencia.
2. El sistema le explica qué va a hacer: llamar al número de emergencias médicas de su país y avisar a sus contactos.
3. El paciente confirma.
4. El sistema hace la llamada y avisa a los contactos.

**Flujos alternativos**

- **3a.** El paciente cancela: no sale ninguna llamada ni ningún mensaje.

#### CU-12 · Compartir la tarjeta o llevarse el registro

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene su tarjeta de urgencias o datos registrados. |
| **Postcondición** | El paciente tiene la tarjeta en PDF, la ha enviado por correo o se ha llevado todo su registro; nada sale sin que él lo envíe. |
| **Requisitos** | RF-18, RF-28, RF-46 |

**Flujo principal**

1. El paciente elige compartir su tarjeta de urgencias.
2. El sistema genera en el celular una vista previa con las mismas filas de la tarjeta.
3. El paciente la descarga en PDF o la envía por correo desde su celular.

**Flujos alternativos**

- **1a.** Quiere todo su registro: lo exporta desde el celular, con sus registros, sus campos propios, sus fotos, sus otras enfermedades y sus tratamientos con sus tomas.
- **2a.** El paciente tiene una porfiria aguda con diagnóstico confirmado: el PDF y el correo incluyen la guía de preparación de la hemina.
- **3a.** No tiene un diagnóstico confirmado: el asunto del correo no nombra un tipo de porfiria.

#### CU-13 · Comprobar si un medicamento es seguro

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene un tipo agudo de porfiria. |
| **Postcondición** | El paciente conoce la clasificación del medicamento según la Porphyria Drug List; nada de lo que buscó sale del celular. |
| **Requisitos** | RF-30 |

**Flujo principal**

1. El paciente abre la consulta de fármacos.
2. La primera vez, marca las tres frases de aviso antes de buscar.
3. Busca un medicamento.
4. El sistema muestra su clasificación tal como la publica la Porphyria Drug List, con su versión, sin dar una respuesta propia.

**Flujos alternativos**

- **2a.** Las frases o la versión de la lista cambiaron: el sistema le pide marcarlas de nuevo.
- **3a.** No hay conexión: la búsqueda funciona igual.

#### CU-14 · Apuntarse a un evento

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | Hay eventos publicados abiertos a todos o al grupo de su tipo. |
| **Postcondición** | La inscripción queda registrada con su fecha, y el paciente tiene la invitación en su correo. |
| **Requisitos** | RF-13, RF-31, RF-32 |

**Flujo principal**

1. El paciente ve los eventos abiertos a todos y los del grupo de su tipo, con su fecha y su hora.
2. Elige uno y pide apuntarse.
3. El sistema le muestra qué datos suyos se van a enviar.
4. El paciente confirma, y el sistema envía la inscripción.
5. El evento dice «Apuntado», y con «Añadir a mi calendario» el paciente guarda la invitación en su calendario, con el título «Encuentro UPA», que no nombra su tipo de porfiria.

**Flujos alternativos**

- **1a.** No hay conexión: la lista se ve igual, porque viaja en el contenido; la inscripción se guarda con «Se envía cuando tengas conexión.» y sale al volver la red.
- **3a.** El paciente no confirma: no se envía nada.

#### CU-15 · Consultar la información de mi tipo

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente ha indicado su tipo o su familia. |
| **Postcondición** | El paciente conoce la información de su tipo, con su fuente y su fecha. |
| **Requisitos** | RF-03, RF-11, RF-33, RF-40, RF-44 |

**Flujo principal**

1. El paciente abre la información de su tipo.
2. El sistema muestra solo los textos que declaran su tipo, cada uno con su fuente y la fecha de su última revisión.
3. El paciente ve los vídeos de su tipo dentro de la app.
4. Para ampliar, abre porfiria.lat dentro de la app, sin que viaje ningún dato suyo.

**Flujos alternativos**

- **2a.** El paciente no tiene diagnóstico: ve la información general de su familia, rotulada como tal.
- **3a.** No hay conexión: el sistema advierte de que el vídeo la necesita.
- **4a.** Busca la biblioteca de artículos o un especialista: abre esa página de porfiria.lat.

#### CU-16 · Configurar los avisos

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene cuenta. |
| **Postcondición** | El paciente recibe solo los avisos que dejó encendidos. |
| **Requisitos** | RF-35, RF-36, RF-42 |

**Flujo principal**

1. El paciente abre sus avisos.
2. Enciende o apaga cada tipo por separado: los recordatorios de tratamiento, la pregunta de si sigue con un tratamiento, el recordatorio de registrar el día y los de los eventos.
3. Revisa la lista de lo que está programado para los próximos días.

**Flujos alternativos**

- **2a.** Apaga todos los avisos: sigue recibiendo los de corrección de información clínica.
- **3a.** Un día tiene más de 3 avisos: recibe solo los 3 primeros según su orden; las correcciones no cuentan para el máximo.

#### CU-17 · Entrar desde un celular nuevo

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene cuenta y cambió o perdió su celular. |
| **Postcondición** | El paciente usa la app en el celular nuevo, y el anterior deja de mostrar sus datos. |
| **Requisitos** | RF-01, RF-09, RF-47 |

**Flujo principal**

1. En el celular nuevo, el paciente entra con la misma cuenta de Google o con el enlace que recibe en su correo.
2. El sistema recupera sus datos de la copia en la nube.
3. En «Celulares», dentro de «App y cuenta», el paciente cierra la sesión del celular anterior.
4. El celular anterior deja de mostrar sus datos la próxima vez que se abre con conexión.

**Flujos alternativos**

- **2a.** El paciente no tenía activa la copia en la nube: sus datos se quedaron en el celular anterior y empieza un alta nueva.
- **2b.** El paciente no dio el consentimiento para guardar las fotos en la nube: las fotos no viajan al celular nuevo.

#### CU-18 · Borrar la cuenta

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene cuenta. |
| **Postcondición** | No queda ningún dato suyo en la nube ni en el celular, y la sesión está cerrada. |
| **Requisitos** | RF-08, RF-28 |

**Flujo principal**

1. En «App y cuenta», dentro de «Más opciones de la cuenta», el paciente elige «Borrar mi cuenta».
2. El sistema le avisa de que se borran su cuenta y todos sus datos, también los de la nube, y de que no se puede deshacer.
3. El paciente confirma con «Borrar cuenta».
4. El servicio de PorphyApp borra sus datos de la nube, sus fotos y su cuenta; cuando termina, el celular borra lo suyo, cierra la sesión y muestra «Tu cuenta se borró.».

**Flujos alternativos**

- **2a.** Quiere conservar su registro: cancela y lo exporta antes con «Llevarme mi registro».
- **3a.** No confirma: no cambia nada.
- **4a.** No hay conexión o el servicio falla: el sistema dice «No pudimos borrar tu cuenta. Intenta otra vez.» y no borra nada del celular.

#### CU-19 · Publicar contenido clínico (versión posterior)

En la primera versión, el contenido es sintético y va dentro de la app; llega con cada actualización de la app (ADR-004, ADR-011). Este caso describe la publicación con el paquete de contenido.

| Campo | Contenido |
|---|---|
| **Actor** | Equipo técnico, comité de especialistas |
| **Precondición** | El equipo de UPA Latinoamérica escribió el texto y el comité de especialistas lo aprobó fuera de la app. |
| **Postcondición** | El texto aprobado llega a los pacientes de los tipos que declara, sin una versión nueva de la app; el paquete deja constancia de quién aprobó cada texto. |
| **Requisitos** | RF-39, RF-40 |

**Flujo principal**

1. El equipo técnico añade el texto aprobado, con los tipos a los que se aplica y la aprobación registrada, a la herramienta de publicación.
2. La herramienta arma el paquete con todo lo aprobado y vigente y lo firma.
3. La herramienta sube el paquete a Cloud Storage.
4. Los celulares descargan el paquete, comprueban la firma y muestran el texto a los pacientes de esos tipos.

**Flujos alternativos**

- **1a.** El texto no declara ningún tipo o no tiene aprobación registrada: la herramienta no lo publica.
- **4a.** El paquete no pasa las comprobaciones en el celular: la app sigue con el anterior.

#### CU-20 · Corregir contenido publicado

| Campo | Contenido |
|---|---|
| **Actor** | Equipo técnico, comité de especialistas |
| **Precondición** | Hay un texto clínico publicado con un error. |
| **Postcondición** | La corrección sustituye al texto anterior en los celulares, y nada en el servidor registra qué leyó cada paciente. |
| **Requisitos** | RF-41, RF-42 |

**Flujo principal**

1. El equipo de UPA Latinoamérica corrige el texto y el comité de especialistas aprueba la corrección.
2. El equipo técnico publica el contenido corregido con una actualización de la app (EAS Update), sin APK nueva, y escribe la corrección en Firestore, con los tipos a los que afecta y qué cambió.
3. Al abrir la app, los celulares conectados descargan la actualización y leen las correcciones.
4. Los pacientes a quienes afecta ven «Corregimos información de tu porfiria», aunque tengan los avisos apagados, con qué cambió y la fecha.

**Flujos alternativos**

- **2a.** Con el paquete de contenido (versión posterior), la corrección llega como un paquete nuevo, firmado y con una versión mayor.
- **3a.** Un celular está sin conexión: recibe la corrección la próxima vez que abre la app con conexión.
- **4a.** El texto no se aplica al tipo ni a la familia del paciente: su celular no muestra el aviso.
- **4b.** El paciente ya vio esa corrección: no se le vuelve a mostrar en ese celular.

#### CU-21 · Opinar sobre la app

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente usa la app. |
| **Postcondición** | El equipo de UPA Latinoamérica recibe la opinión. |
| **Requisitos** | RF-34 |

**Flujo principal**

1. Desde «Comunidad», el paciente abre la opción de opinar.
2. Escribe qué le falta o qué no entiende.
3. Elige si acompaña su opinión con su tipo de porfiria.
4. La envía, y el sistema confirma el envío.

**Flujos alternativos**

- **3a.** No incluye su tipo: la opinión llega sin él.

#### CU-22 · Elegir claro u oscuro

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente usa la app. |
| **Postcondición** | La app se ve en el modo que eligió el paciente o en el del celular. |
| **Requisitos** | RF-37 |

**Flujo principal**

1. La app sigue el modo claro u oscuro del celular.
2. El paciente elige claro u oscuro en la app.
3. El sistema aplica esa elección y la conserva, aunque cambie el ajuste del celular.

**Flujos alternativos**

- **2a.** Vuelve a elegir el modo del celular: la app sigue de nuevo su ajuste.

#### CU-23 · Actualizar la app por seguridad

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | Hay una versión nueva que corrige un fallo de seguridad clínica, y el equipo técnico fijó en la configuración remota la versión mínima y el motivo. |
| **Postcondición** | El paciente usa la versión corregida. |
| **Requisitos** | RF-45 |

**Flujo principal**

1. Al abrir la app, el sistema lee la configuración remota y ve que la versión instalada es menor que la mínima.
2. Muestra solo «Actualiza la app», con el motivo («Corregimos: …») y «Actualizar».
3. El paciente toca «Actualizar», que abre el enlace de instalación, instala la versión nueva y sigue usándola.

**Flujos alternativos**

- **1a.** No hay conexión: el sistema usa la última configuración guardada; si no hay ninguna, deja pasar.
- **3a.** No actualiza: la app no le deja pasar a ninguna otra pantalla.

#### CU-24 · Abrir el registro desde el widget

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente añadió el widget a la pantalla de inicio de su celular Android. El widget de iPhone es de una versión posterior. |
| **Postcondición** | Se abre el registro del día; el widget no muestra síntomas, valores ni el nombre de la porfiria. |
| **Requisitos** | RF-50 |

**Flujo principal**

1. El paciente mira el widget, que dice si hoy ya registró, sin juzgarlo.
2. Lo toca.
3. El sistema abre el registro del día.

**Flujos alternativos**

- **3a.** No tiene la sesión iniciada: el sistema abre el acceso.

#### CU-25 · Editar mis datos

| Campo | Contenido |
|---|---|
| **Actor** | Paciente |
| **Precondición** | El paciente tiene cuenta. |
| **Postcondición** | Los datos corregidos se ven de inmediato en la tarjeta de urgencias. |
| **Requisitos** | RF-06, RF-10 |

**Flujo principal**

1. En «Perfil», el paciente cambia un dato personal o médico; por ejemplo, añade una alergia.
2. Lo guarda.
3. El sistema muestra el cambio en la tarjeta de urgencias.

**Flujos alternativos**

- **2a.** Deja vacío un campo obligatorio: el sistema no guarda el cambio.
- **2b.** Cambia la fecha de nacimiento por la de una persona menor de edad: el sistema no la acepta.
