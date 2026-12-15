## ADDED Requirements

### Requirement: Tomas de hoy en el registro
Si la persona tiene tratamientos activos, el registro de hoy SHALL mostrar el bloque «Tratamientos de hoy» después de los
síntomas, con las tomas que tocan hoy de los tratamientos con «Recordarme» encendido y los tratamientos según necesidad,
con las mismas preguntas y respuestas de la spec `care`. Los tratamientos «Continuo» SHALL NOT aparecer. Una
toma anotada aquí SHALL ser la misma que se ve en «Cuidados» y SHALL guardarse al momento, sin esperar a «Guardar hoy».
Para no alargar el registro, cada tratamiento SHALL ocupar una sola fila: uno «Según necesidad» SHALL mostrar solo su última toma
del día, con «Cambiar», y cuántas van en su título («Diclofenaco · según necesidad · 2 hoy»); uno con horario SHALL
mostrar la primera toma sin responder hasta ahora o, si no hay, la última respondida. «Cuidados» SHALL seguir mostrando
todas. Las tomas SHALL NOT contar como respuestas del anillo ni cambiar el color del día. En un día pasado, el bloque SHALL
mostrar las tomas anotadas ese día y permitir anotarlas. Sin tratamientos activos, el bloque SHALL NOT aparecer.

#### Scenario: Anota desde el registro
- **GIVEN** «Givlaari» con una toma hoy a las 9:00
- **WHEN** toca «Sí, lo tomé» en «Tratamientos de hoy»
- **THEN** la toma queda guardada y «Cuidados» muestra «Tomado hoy»

#### Scenario: Una fila por tratamiento
- **GIVEN** «Diclofenaco», según necesidad, con tomas hoy a las 9:28 y a las 14:00
- **WHEN** abre el registro de hoy
- **THEN** ve «Diclofenaco · según necesidad · 2 hoy» con una sola fila, la de las 14:00

#### Scenario: Sin tratamientos
- **GIVEN** una persona sin tratamientos activos
- **WHEN** abre el registro
- **THEN** no ve «Tratamientos de hoy»

#### Scenario: La toma no colorea el día
- **GIVEN** un día sin síntomas anotados
- **WHEN** anota una toma
- **THEN** el día sigue sin color y el botón de guardar sigue deshabilitado

### Requirement: La tarjeta desde la hoja de guardado
En la hoja que se abre al guardar un día con emergencia u hospital, la fila «Tarjeta de urgencias · Para quien te
atienda» SHALL abrir la tarjeta de urgencias.

#### Scenario: Abre la tarjeta
- **GIVEN** la hoja «Guardado. Cuídate hoy.» abierta
- **WHEN** toca «Tarjeta de urgencias»
- **THEN** ve su tarjeta de urgencias
