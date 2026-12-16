## Purpose

«Comunidad» reúne los encuentros de Porfirias Unidas Latinoamérica (UPA) a los que la persona puede ir y un canal para opinar sobre la app,
sin un foro y sin enviar nada que no haya visto antes (RF-31, RF-32, RF-34, HU25 en parte, CU-14, CU-21).

## ADDED Requirements

### Requirement: Eventos que puede ver
«Comunidad» SHALL empezar como en el prototipo: «Tu comunidad» en versalitas, el título «Eventos y grupos» y la píldora
«Próximas sesiones · apúntate aquí». SHALL listar los próximos eventos, cada uno en su tarjeta con el ícono de calendario
sobre un fondo de color, su nombre, su fecha y hora en la zona del celular, si es en línea, si es «Abierto a todos» o
«Grupo de <tipo>», y el botón lleno «APUNTARME». Debajo SHALL ir una lista con íconos: «Buscar un especialista · En
porfiria.lat», «Biblioteca UPA · Artículos para tu tipo» y «Ayúdanos a mejorar la app · Envía tu opinión a UPA». SHALL mostrar los abiertos a todos y los del grupo del tipo de la persona (o de su familia sin
diagnóstico), y SHALL NOT mostrar los grupos de otros tipos. Sin eventos, SHALL decir «No hay eventos por ahora.».

#### Scenario: Persona con AIP
- **GIVEN** un evento abierto a todos, uno del grupo AIP y uno del grupo EPP
- **WHEN** una persona con AIP abre «Comunidad»
- **THEN** ve el abierto y el del grupo AIP, y no el de EPP

### Requirement: Apuntarse con vista previa
«Apuntarme» SHALL mostrar antes «Esto le llega a UPA para apuntarte:» con el nombre y el correo de la cuenta. En un
evento de grupo SHALL ofrecer, sin marcar, «Compartir mi tipo de porfiria con este evento». Con «Apuntarme» SHALL guardar
la inscripción con su fecha; con «Cancelar» SHALL NOT enviar nada. Después, el evento SHALL decir «Apuntado» y ofrecer
«Añadir a mi calendario», que comparte un archivo de calendario con el título y la hora del evento; ni el título ni el
archivo SHALL nombrar el tipo de porfiria. Sin conexión, la inscripción SHALL guardarse y subir al volver la conexión,
con «Se envía cuando tengas conexión.». Si «Eventos a los que me apunté» está encendido, SHALL programarse un aviso una
hora antes.

#### Scenario: Se apunta
- **GIVEN** una persona con conexión ante «Encuentro abierto de diciembre»
- **WHEN** toca «Apuntarme», ve su nombre y su correo y confirma
- **THEN** la inscripción queda guardada con su fecha y el evento dice «Apuntado» con «Añadir a mi calendario»

#### Scenario: No confirma
- **WHEN** toca «Apuntarme» y luego «Cancelar»
- **THEN** no se envía nada

#### Scenario: Calendario sin el tipo
- **GIVEN** una persona apuntada al «Grupo de AIP»
- **WHEN** toca «Añadir a mi calendario»
- **THEN** el evento del calendario se titula «Encuentro UPA», sin «AIP»

### Requirement: Opinar sobre la app
«Ayúdanos a mejorar la app» SHALL abrir la pantalla del prototipo: «Tu opinión» en versalitas, el título «Cuéntale a UPA
qué falta.», «Tus respuestas van directo al equipo de UPA.», la pregunta «¿Qué funcionó y qué falta?» con los chips «Me
gustó una pantalla», «Algo no se entiende», «Me falta algo» y «Es demasiado» (las píldoras de toda la app), el campo «En
tus palabras (opcional)» con la regla de nota (hasta 500 caracteres, con su contador), el botón «ENVIAR OPINIÓN» y, sin
marcar, «Enviar mi tipo de porfiria
(<tipo>)»; sin diagnóstico, «Enviar mi familia (<familia>), no un tipo confirmado». «ENVIAR OPINIÓN» SHALL habilitarse con un
chip o algo escrito. La opinión SHALL enviarse sin el nombre, el correo ni el identificador de la persona, y la app SHALL
confirmar con «Gracias. Le llegó a UPA.».

#### Scenario: Envía sin su tipo
- **GIVEN** una persona con PCT
- **WHEN** elige «Me falta algo», escribe «Un modo para la noche», deja sin marcar su tipo y toca «ENVIAR OPINIÓN»
- **THEN** ve «Gracias. Le llegó a UPA.» y la opinión llega sin su tipo ni su nombre
