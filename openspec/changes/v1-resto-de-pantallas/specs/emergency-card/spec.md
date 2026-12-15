## Purpose

La tarjeta de urgencias habla por la persona cuando no puede explicarse: muestra sin conexión lo que necesita quien la
atiende, pide ayuda solo con su confirmación y se comparte en PDF o por correo (RF-27, RF-29, RF-46).

## ADDED Requirements

### Requirement: Filas de la tarjeta
La tarjeta SHALL seguir el orden y el aspecto de la tarjeta del prototipo, adaptados a Perú. Es una pantalla para
mostrar: SHALL abrirse sin las pestañas de abajo, con la flecha de volver arriba. De arriba abajo:
1. la tarjeta blanca para quien atiende, primero en la pantalla:
   - el nombre y la fecha de nacimiento en una línea («Ana Pérez Ríos · nació el 14/03/1996»);
   - el nombre de la porfiria (o de la familia) como título grande y, debajo, el año del diagnóstico («Diagnóstico en
     2005»);
   - en los tipos y la familia de la spec `drug-lookup`, el aviso ámbar «Consulta cualquier fármaco en la Porphyria Drug
     List antes de darlo.» con «Abre la lista guardada en el celular», que abre la consulta de fármacos;
   - la fila «Guía para urgencias · Preparación de la hemina» (requisito «Guía de la hemina»);
   - «Alergias» y «Grupo sanguíneo» destacados, uno al lado del otro, en recuadros lila;
   - las demás filas, cada una con su nombre arriba y su dato debajo;
2. debajo de la tarjeta, centrados, los enlaces «Editar mis datos» (el mismo editor de «Para urgencias» en Perfil, que
   dice «+ Añadir contacto» sin contactos y «+ Añadir otro contacto» desde el primero), «Descargar PDF» y «Enviar por
   correo» (requisito «Compartir la tarjeta»);
3. fijo abajo, el bloque de ayuda (requisito «Botón de emergencia»).

Las filas SHALL ser las mismas en los nueve tipos y las dos familias, en este orden:
- los datos: «Nombre», «Fecha de nacimiento», «Tipo de porfiria», «Diagnóstico», «Grupo sanguíneo», «Alergias»;
- «Historial médico»: «Otras enfermedades», «Cirugías» y «Última hospitalización», que es el último día marcado con «Me
  quedé en el hospital»;
- «De su registro»: «Lo último registrado» (el último día con algo guardado, con su fecha y sus síntomas, sin ánimo,
  notas ni periodo) y «Última toma» de cada tratamiento activo, que nunca es un «No lo tomé»;
- «Especialista» y «Contactos».

Una fila sin dato SHALL decir «Aún no añadido», en gris y no en rojo. «Otras enfermedades», «Cirugías» y «Especialista»
se llenan en Perfil: vacías, SHALL ofrecer «Añadir en Perfil ›»; con datos, la sección SHALL ofrecer «Cambiar en Perfil
›». Los dos SHALL abrir Perfil con «Tu porfiria» ya en modo editar. La tarjeta SHALL abrirse y mostrarse completa sin
conexión, con lo que guarda el celular.

#### Scenario: Persona con todo completo
- **GIVEN** Ana, con PCT, grupo O+, alergia a la penicilina, un contacto y una hospitalización el 2 de diciembre
- **WHEN** abre la tarjeta
- **THEN** ve primero su nombre, «Porfiria cutánea tardía» de título, «Penicilina» y «O+» destacados y, en
  «Última hospitalización», «2 de diciembre de 2026», y abajo el bloque de ayuda fijo

#### Scenario: Falta un dato
- **GIVEN** una persona sin especialista
- **WHEN** abre la tarjeta
- **THEN** la fila «Especialista» dice «Aún no añadido» con «Añadir en Perfil ›», que abre «Tu porfiria» editando

#### Scenario: Lo último registrado no muestra lo íntimo
- **GIVEN** una persona que ayer anotó dolor abdominal 7, ánimo «Mal», una nota y periodo
- **WHEN** abre la tarjeta
- **THEN** «Lo último registrado» dice la fecha de ayer y «Dolor abdominal 7», sin el ánimo, la nota ni el periodo

#### Scenario: Última toma
- **GIVEN** un tratamiento con «Sí, lo tomé» el lunes y «No lo tomé» el martes
- **WHEN** abre la tarjeta
- **THEN** la fila de ese tratamiento dice la toma del lunes

#### Scenario: Aviso de fármacos
- **GIVEN** una persona con VP
- **WHEN** toca el aviso ámbar de la Porphyria Drug List
- **THEN** se abre la consulta de fármacos, también sin conexión

#### Scenario: Sin conexión
- **GIVEN** una persona en modo avión
- **WHEN** abre la tarjeta
- **THEN** ve la tarjeta completa, igual que con conexión

### Requirement: Guía de la hemina
La tarjeta SHALL incluir la fila «Guía para urgencias · Preparación de la hemina», que abre una hoja con la guía tomada
del contenido y «Cerrar», solo cuando la persona tiene AIP, VP, HCP o ADP con diagnóstico confirmado. SHALL NOT incluirla
en los tipos cutáneos ni en las familias sin diagnóstico. La tarjeta SHALL NOT tener la sección «Referencia».

#### Scenario: Aguda confirmada
- **GIVEN** una persona con AIP confirmada
- **WHEN** toca «Guía para urgencias»
- **THEN** ve la hoja con la preparación de la hemina

#### Scenario: Sin diagnóstico
- **GIVEN** una persona de la familia hepática sin diagnóstico
- **WHEN** abre la tarjeta
- **THEN** no ve «Guía para urgencias»

### Requirement: Formulario de la primera vez
La primera vez que la persona abre la tarjeta sin grupo sanguíneo ni alergias respondidas, la app SHALL mostrar «Prepara
tu tarjeta» con el grupo sanguíneo, las alergias y los contactos, con el mismo editor y las mismas reglas de «Para
urgencias» en Perfil. «Guardar» SHALL guardar en el perfil y mostrar la tarjeta. «Ver mi tarjeta igual» SHALL mostrar la
tarjeta sin guardar y no volver a pedir el formulario automáticamente; la tarjeta SHALL ofrecer «Completar mi tarjeta»
mientras falten esos datos.

#### Scenario: Completa la tarjeta
- **GIVEN** una persona sin grupo sanguíneo ni alergias que abre la tarjeta por primera vez
- **WHEN** elige «O+», responde «No» a alergias y toca «Guardar»
- **THEN** ve la tarjeta con «O+» y, en Perfil, «Para urgencias» muestra los mismos datos

#### Scenario: Lo deja para después
- **GIVEN** el formulario de la primera vez abierto
- **WHEN** toca «Ver mi tarjeta igual»
- **THEN** ve la tarjeta con «Aún no añadido» en esas filas y «Completar mi tarjeta», y la próxima vez abre la tarjeta
  directamente

### Requirement: Botón de emergencia
El bloque de ayuda SHALL quedar fijo abajo de la pantalla, sobre la tarjeta y siempre a un toque, como el dock del
prototipo: un fondo blanco con una línea arriba, el botón crimson «Llamar al 106 y avisar a Rosa» a todo el ancho, con el
ícono del teléfono y al menos 56 dp de alto, y debajo los enlaces «Solo llamar al 106», uno por contacto («Solo escribir a
Rosa») y «Otros números». El botón SHALL nombrar a quién avisa: un contacto por su nombre, dos como «Rosa y Luis», tres
como «tus 3 contactos»; sin contactos, SHALL decir solo «Llamar al 106». «Otros números» SHALL abrir los otros números del
país (en Perú, «Bomberos · 116» y «Policía · 105»).

El botón SHALL abrir una confirmación encima de él, dentro del mismo bloque y sin tapar la tarjeta: el número grande
(«106» y «Emergencias médicas»), a quién le llega el mensaje («Mensaje para Rosa Salas») y el texto «Esto abre la llamada
al 106 y un mensaje para Rosa. No sale nada hasta que lo confirmes.», con «Cancelar» y «Llamar y avisar». Con la
confirmación, SHALL abrir la llamada al número de emergencias médicas del país de la cuenta y un mensaje listo para los
contactos, que la persona envía. Cada enlace SHALL tener su propia confirmación. Ninguna llamada ni mensaje SHALL salir
sin confirmar. Los números SHALL venir del perfil del país, nunca del código.

#### Scenario: Confirma
- **GIVEN** una persona en Perú con un contacto, Rosa
- **WHEN** toca «Llamar al 106 y avisar a Rosa», ve el 106 y a Rosa en la confirmación, y toca «Llamar y avisar»
- **THEN** se abre la llamada al 106 y un mensaje para Rosa, listo para enviar

#### Scenario: Cancela
- **GIVEN** la confirmación abierta
- **WHEN** toca «Cancelar»
- **THEN** no se abre ninguna llamada ni ningún mensaje, y la tarjeta sigue a la vista

#### Scenario: Sin contactos
- **GIVEN** una persona sin contactos
- **WHEN** abre la tarjeta
- **THEN** el botón dice «Llamar al 106» y no hay enlace para escribir a nadie

#### Scenario: Otro número
- **WHEN** toca «Otros números» y luego «Bomberos · 116»
- **THEN** ve «Esto abre la llamada al 116.» con «Cancelar» y «Llamar», y nada pasa hasta confirmar

### Requirement: Compartir la tarjeta
«Descargar PDF» y «Enviar por correo», debajo de la tarjeta, SHALL mostrar primero una vista previa con exactamente las
filas de la tarjeta, más la guía de la hemina cuando corresponde, con su botón para seguir. Ambos SHALL generarse en el
celular y sin conexión. «Enviar por correo» SHALL abrir la app de correo con el PDF adjunto y el resumen en el cuerpo; el correo
sale solo si la persona lo envía. El asunto SHALL ser «Tarjeta de urgencias · <nombre>» y SHALL añadir el tipo solo con
diagnóstico confirmado.

#### Scenario: Descarga el PDF
- **GIVEN** una persona sin conexión
- **WHEN** toca «Descargar PDF» debajo de la tarjeta, revisa la vista previa y la confirma
- **THEN** se genera el PDF con las filas de la vista previa y puede guardarlo o compartirlo

#### Scenario: Correo sin diagnóstico
- **GIVEN** Ana, de la familia cutánea sin diagnóstico
- **WHEN** toca «Enviar por correo»
- **THEN** la app de correo abre con el asunto «Tarjeta de urgencias · Ana Pérez», sin un tipo, y nada se envía hasta que
  lo envía Ana

#### Scenario: Correo con diagnóstico agudo
- **GIVEN** una persona con VP confirmada
- **WHEN** toca «Enviar por correo»
- **THEN** el asunto nombra «VP» y el PDF incluye la guía de la hemina
