## Purpose

La pestaña «Cuidados» lleva los tratamientos que la persona dice seguir, a su manera, y sus tomas, para que sepa si ya
tomó su dosis y cuándo toca la siguiente (RF-25, HU16, HU17, CU-09). La app no recomienda ni juzga ningún tratamiento.

## ADDED Requirements

### Requirement: Lista de tratamientos
«Cuidados» SHALL seguir la pantalla de tratamientos del prototipo:
- arriba, el título «Cuidados» con el botón «+» (añadir tratamiento) y la nota «No se sincroniza con tu historia
  clínica.»;
- la cabecera «Mi registro de tratamientos · <sigla del tipo>», cuántos hay sin contar los detenidos («3 activos») y,
  si hay un recordatorio programado, una píldora con el próximo («Recordatorio · 9 ene · Givlaari»);
- una tarjeta blanca por tratamiento, con el nombre, una línea con la clase, la pauta y la vía («Medicamento · Cada mes ·
  bajo la piel»), el chip de su estado a la derecha («Activo», «En conversación» o «Detenido») y sus filas de nombre y
  dato: «Desde», «Próximo recordatorio», «Dosis», «Última vez», «Nota» (las indicaciones) o «Dejé el», solo las que
  tienen dato;
- la toma de hoy, cuando toca, en una franja lila al pie de su tarjeta (requisito «Anotar una toma según la clase»).

Los tratamientos SHALL ir en una sola lista ordenada por estado: activos, en conversación y detenidos al final. SHALL
verse cinco y el resto SHALL plegarse en «Ver N más». Si la persona tiene otras enfermedades activas, la lista SHALL
agruparse por «Para»: primero su porfiria, abierta, y luego cada enfermedad, plegada, cada grupo con el punto de su color,
su nombre, «N activos» (o «Sin tratamientos todavía») y un «+» que abre la hoja con ese «Para». Sin tratamientos, SHALL
decir «Aún no tienes tratamientos.» con «Añadir tratamiento». La pantalla SHALL NOT mostrar totales de tomas, porcentajes
ni rachas.

#### Scenario: Sin tratamientos
- **GIVEN** una persona sin tratamientos
- **WHEN** abre «Cuidados»
- **THEN** ve «Aún no tienes tratamientos.» y «Añadir tratamiento»

#### Scenario: Ordenados por estado
- **GIVEN** una persona con un tratamiento detenido añadido primero y uno activo después
- **WHEN** abre «Cuidados»
- **THEN** ve el activo arriba con el chip «Activo», el detenido al final con «Detenido», y la cabecera dice «1 activo»

#### Scenario: Más de cinco
- **GIVEN** una persona con siete tratamientos
- **WHEN** abre «Cuidados»
- **THEN** ve cinco y «Ver 2 más»

#### Scenario: Con otra enfermedad
- **GIVEN** una persona con VP e hipotiroidismo, con un tratamiento para cada una
- **WHEN** abre «Cuidados»
- **THEN** ve el grupo de su porfiria abierto y el de hipotiroidismo plegado, con su punto de color y «1 activo»

### Requirement: Añadir y editar un tratamiento
«Añadir tratamiento» SHALL seguir la hoja del prototipo, en dos partes. A la vista:
- «Nombre» (obligatorio, con la regla de nombre corto: hasta 40 caracteres);
- «Para»: la porfiria o una de las otras enfermedades activas;
- «¿Cuándo lo tienes?»: «Regularmente», «Según necesidad» o «Continuo» (algo que se tiene siempre, como un implante, sin
  tomas). «Regularmente» SHALL abrir las cuatro pautas: «Varias veces al día» (con sus horas), «Cada…» (cada cuántos
  días, semanas o meses), «Ciertos días» (los días de la semana) y «Por unos días» (desde y hasta), con «Última vez»
  para calcular la próxima y «Recordarme», encendido por defecto;
- «Dosis (opcional)»: la cantidad (un número, con decimales) y la unidad, de una lista: «mg», «mg/kg», «mL», «unidad»,
  «tableta», «cápsula», «inhalación», «gota», «aplicación» u «otra».

Plegado en «Más detalles»:
- «Empecé el», con hoy por defecto;
- «Clase»: «Medicamento», «Procedimiento» (infusión, flebotomía) u «Otro cuidado»;
- «Vía (opcional)», de una lista: «No sé», «Por boca», «Por la vena», «Bajo la piel», «En el músculo», «En la piel»,
  «Inhalada» u «Otra»;
- «Indicaciones (opcional)», con la regla de nota.

El estado SHALL pedirse solo al editar. La ficha de un tratamiento SHALL mostrar su pauta, su próxima toma y «Tomas», el
historial con las últimas y «Ver todas».

El estado inicial SHALL ser «Activo». Editar SHALL usar el mismo formulario. Cambiar el estado a «Detenido» SHALL pedir
«Dejé el», con hoy por defecto, y apagar sus recordatorios; volver a «Activo» SHALL borrar «Dejé el». Un tratamiento
SHALL poder borrarse con confirmación, junto con sus tomas.

#### Scenario: Añade un medicamento regular
- **GIVEN** una persona con AIP
- **WHEN** añade «Givlaari», «Para: mi porfiria», «Regularmente», «Cada… 1 mes» con «Última vez» el 9 de diciembre a
  las 9:00 y «Recordarme» encendido
- **THEN** lo ve en la lista con el chip «Activo», «Próximo recordatorio» y la píldora del recordatorio en la cabecera

#### Scenario: Lo detiene
- **WHEN** cambia el estado de un tratamiento a «Detenido» y confirma «Dejé el» 10 de diciembre
- **THEN** pasa al final de la lista con el chip «Detenido» y «Dejé el 10 de diciembre», y ya no tiene recordatorios

### Requirement: Anotar una toma según la clase
En un tratamiento regular con «Recordarme» encendido, cada toma de hoy SHALL preguntarse con la pregunta y las respuestas
de su clase:
- «Medicamento»: «¿Lo tomaste?», con «Sí, lo tomé» / «No lo tomé»;
- «Procedimiento»: «¿Te lo hicieron?», con «Sí, hecho» / «Esta vez no»;
- «Otro cuidado»: «¿Lo usaste hoy?», con «Sí» / «Hoy no».

Con «Recordarme» apagado, la app SHALL NOT preguntar: la toma SHALL poder anotarse desde la ficha. Un tratamiento
«Continuo» SHALL NOT pedir tomas.

En uno «Según necesidad», la app SHALL NOT preguntar: SHALL ofrecer «Tomé una dosis» y, tras la primera del día, «Tomé
otra dosis», con la hora actual que se puede cambiar. Cada toma SHALL guardarse con su fecha, su hora y su respuesta, y
SHALL poder cambiarse o borrarse el mismo día. Una toma SHALL poder anotarse sin conexión.

Para que no se anoten tomas de más por error, uno «Según necesidad» SHALL respetar un tiempo entre tomas y un máximo
al día según su vía o su clase: inyección (por la vena, en el músculo o bajo la piel), 4 horas y 2 al día;
«Procedimiento», 1 al día; por boca, 1 hora y 6 al día; en la piel, 1 hora y 8 al día; inhalada, 15 minutos y 12 al día;
otra vía o «No sé», 30 minutos y 8 al día. Al llegar al límite, «Tomé otra dosis» SHALL deshabilitarse y decir por qué,
sin recomendar nada: «Ya anotaste 2 hoy.» o «La siguiente se puede anotar desde las 1:28 p. m.». «Cambiar» la hora SHALL NOT
dejar dos tomas dentro de ese tiempo.

#### Scenario: Responde una toma
- **GIVEN** «Givlaari» con una toma hoy a las 9:00
- **WHEN** toca «Sí, lo tomé»
- **THEN** la toma queda guardada a las 9:00 y la franja de su tarjeta dice «Tomado hoy» con «Cambiar»

#### Scenario: Según necesidad
- **GIVEN** «Hemina», según necesidad
- **WHEN** toca «Tomé una dosis» a las 14:20 y luego «Tomé otra dosis» a las 20:05
- **THEN** quedan dos tomas de hoy con esas horas

#### Scenario: Límite de una inyección
- **GIVEN** «Diclofenaco», según necesidad, en el músculo, con una toma hoy a las 9:28
- **WHEN** vuelve a la tarjeta a las 9:30
- **THEN** «Tomé otra dosis» está deshabilitado y dice «La siguiente se puede anotar desde las 1:28 p. m.»

#### Scenario: Procedimiento
- **GIVEN** «Flebotomía», clase «Procedimiento»
- **WHEN** abre la toma de hoy
- **THEN** ve «Sí, hecho» y «Esta vez no»

### Requirement: ¿Lo sigues tomando?
Si un tratamiento activo que no es «Continuo» pasa 30 días sin ninguna toma anotada, «Cuidados» SHALL preguntar una sola vez, en ese
tratamiento, «¿Lo sigues tomando?» con «Sí, sigo» y «Lo dejé». «Lo dejé» SHALL llevar al cambio a «Detenido». La pregunta
SHALL NOT reprochar ni contar días, y SHALL NOT aparecer si la persona apagó «Preguntarme si sigo con un tratamiento» en
«Mis avisos».

#### Scenario: Pasan 30 días
- **GIVEN** un tratamiento activo sin tomas desde hace 31 días
- **WHEN** abre «Cuidados»
- **THEN** ve «¿Lo sigues tomando?» en ese tratamiento, una sola vez

#### Scenario: Pregunta apagada
- **GIVEN** la misma situación y «Preguntarme si sigo con un tratamiento» apagado
- **WHEN** abre «Cuidados»
- **THEN** no ve la pregunta

### Requirement: Los tratamientos viajan con la cuenta
Los tratamientos y sus tomas SHALL guardarse en la cuenta de la persona, como el registro, y SHALL aparecer en otro
celular al entrar con la misma cuenta.

#### Scenario: Celular nuevo
- **GIVEN** una persona con dos tratamientos y sus tomas, y la copia en la nube encendida
- **WHEN** entra en un celular nuevo
- **THEN** ve los mismos tratamientos con sus tomas
