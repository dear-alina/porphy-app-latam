## ADDED Requirements

### Requirement: Tarjeta de urgencias en el Inicio
El Inicio SHALL mostrar siempre la fila «Tarjeta de urgencias», que abre la tarjeta. Normalmente SHALL ir en su propia
fila debajo de «Hoy», como en el prototipo: fondo rosado, el ícono de la tarjeta en crimson sobre un cuadro blanco,
«Tarjeta de urgencias», «Úsala en una emergencia» y una flecha. Si hoy la persona registró un dolor de 6 a 10 en un campo
de dolor del contenido, «Fui a emergencia» o «Me quedé en el hospital», la fila SHALL subir al primer lugar, encima de
«Hoy», llena de crimson con el texto en blanco, con «Registraste emergencia hoy.», «Registraste hospital hoy.» o
«Registraste dolor 7 de 10 hoy.», y «Muéstrala a quien te atienda.». SHALL distinguirse por algo más que el color (ícono y
posición). Al día siguiente SHALL volver a su lugar.

#### Scenario: Día normal
- **GIVEN** una persona que hoy registró dolor abdominal 3
- **WHEN** abre el Inicio
- **THEN** ve la fila «Tarjeta de urgencias» en rosado, debajo de «Hoy», con «Úsala en una emergencia»

#### Scenario: Después de una crisis
- **GIVEN** una persona que hoy registró dolor abdominal 7
- **WHEN** abre el Inicio
- **THEN** la fila está arriba de todo, en crimson, con «Registraste dolor 7 de 10 hoy.» y «Muéstrala a quien te atienda.»

#### Scenario: Fue a emergencia
- **GIVEN** una persona que hoy marcó «Fui a emergencia»
- **WHEN** abre el Inicio
- **THEN** la fila está arriba de todo, con «Registraste emergencia hoy.»

## MODIFIED Requirements

### Requirement: Saludo y tarjeta «Hoy»
El Inicio SHALL saludar con el primer nombre de la persona según la hora («Buenos días», «Buenas tardes» o «Buenas
noches») y mostrar la fecha de hoy. Debajo, la tarjeta índigo «Hoy» SHALL dar un solo dato útil según la familia, sin
recomendaciones ni veredictos de seguridad:
- para CEP, PCT, HEP y la familia cutánea sin diagnóstico: el índice UV máximo de hoy y su nivel («Índice UV 7 · alto»),
  con el lugar y la hora de la lectura debajo («Lima · 9:12»);
- para EPP y XLP: «Luz de hoy», sin índice ni nivel;
- para VP y HCP: el índice UV como en los cutáneos; si el nivel de hoy es bajo y tiene un tratamiento con recordatorio,
  el próximo tratamiento, como en los agudos;
- para AIP, ADP y la familia hepática sin diagnóstico: con la etiqueta «Próximo», el próximo tratamiento con
  «Recordarme» encendido («Givlaari el viernes»), o «Añade un tratamiento» si no tiene ninguno.

Tocar el dato de la luz SHALL abrir la Luz del día; tocar el del tratamiento SHALL abrir «Cuidados». El día de la toma, el
dato SHALL decir «<nombre> hoy» y, debajo, un botón con la respuesta afirmativa de su clase («Sí, lo tomé», «Sí, hecho» o
«Sí»), que guarda la misma toma que «Cuidados». Respondida, SHALL quedar una línea con «Tomado hoy», «Hecho hoy» o «Usado
hoy» y «Cambiar».

#### Scenario: Persona con PCT
- **GIVEN** una persona con PCT y la luz de hoy con índice UV máximo 7
- **WHEN** abre el Inicio a las 9:00
- **THEN** ve «Buenos días, Ana.», la fecha de hoy y la tarjeta «Hoy» con «Índice UV 7 · alto»

#### Scenario: Persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Luz de hoy», sin número ni nivel, y lleva a la Luz del día

#### Scenario: Persona con AIP y un tratamiento
- **GIVEN** una persona con AIP y «Givlaari» cada mes, con «Recordarme» encendido y la próxima toma el viernes
- **WHEN** abre el Inicio el miércoles
- **THEN** la tarjeta «Hoy» dice «Próximo» y «Givlaari el viernes», y al tocarla abre «Cuidados»

#### Scenario: El día de la toma
- **GIVEN** la misma persona el viernes
- **WHEN** toca «Sí, lo tomé» en la tarjeta «Hoy»
- **THEN** la toma queda guardada, «Cuidados» la muestra y la tarjeta dice «Tomado hoy» con «Cambiar»

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP sin tratamientos
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Próximo» y «Añade un tratamiento», no nombra ningún tratamiento ni la luz, y abre
  «Cuidados»

#### Scenario: Luz sin conseguir
- **GIVEN** una persona con PCT, sin conexión y sin ningún dato de luz guardado
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Luz de hoy» sin número, y el Inicio funciona igual

### Requirement: Porphy y el registro rápido
Dentro de la tarjeta «Hoy», debajo del dato, Porphy SHALL estar en su escenario, como en el Inicio del prototipo:
- de 6:00 a 17:59, cielo crema con un sol suave; de 18:00 a 5:59, o con la app en modo oscuro, cielo índigo con
  estrellas y luna;
- Porphy a la izquierda, un globo blanco a su lado y, debajo, los botones sobre una loma amarilla.

Sin registro hoy, el globo SHALL decir «¿Registramos tu día?», con «REGISTRAR ›», que abre el registro de hoy, y «Sin
síntomas», que guarda el día sin abrir el registro. Con el día registrado, el globo SHALL decir «Registrado hoy.», lo
anotado (los síntomas por su nombre, separados por comas, o «Sin síntomas») y el total de días registrados («13 días
registrados»), que cuenta los días con algo guardado y SHALL NOT contar ni mencionar días sin síntomas, rachas ni días
sin crisis. Debajo:
- en un día sin síntomas, «Añadir síntomas ›», y «Deshacer» justo después de tocar «Sin síntomas», que deja el día como
  estaba;
- en un día con síntomas, «Editar el registro de hoy ›».

Porphy SHALL cambiar de pose: señala feliz de día sin registro, curioso de noche sin registro o en un día con síntomas, y
abraza feliz en un día sin síntomas. De noche, el botón principal SHALL ser amarillo con texto índigo. Al registrar, el
globo SHALL aparecer y Porphy SHALL dar un salto corto, solo en ese momento y nunca con la opción del celular de reducir el
movimiento.

#### Scenario: Marca sin síntomas
- **GIVEN** una persona que no registró nada hoy y tiene 11 días registrados
- **WHEN** toca «Sin síntomas»
- **THEN** el día queda guardado sin abrir el registro, Porphy abraza, el globo dice «Registrado hoy.», «Sin síntomas» y
  «12 días registrados», con «Deshacer» y «Añadir síntomas»

#### Scenario: Deshace
- **GIVEN** una persona que acaba de tocar «Sin síntomas» en un día sin registro
- **WHEN** toca «Deshacer»
- **THEN** el día vuelve a estar sin registrar, el globo vuelve a «¿Registramos tu día?» y el total vuelve a 11

#### Scenario: Nunca cuenta días sin síntomas
- **GIVEN** una persona con 30 días registrados, 20 de ellos sin síntomas
- **WHEN** abre el Inicio con el día registrado
- **THEN** ve «30 días registrados» y ninguna cifra de días sin síntomas ni racha

#### Scenario: Ya registró hoy
- **GIVEN** una persona que ya guardó el día desde el registro con dolor abdominal 7
- **WHEN** abre el Inicio
- **THEN** Porphy está curioso, el globo dice «Registrado hoy.» y «Dolor abdominal 7», y «Editar el registro de hoy» abre
  el registro

#### Scenario: De noche
- **GIVEN** una persona sin registro hoy
- **WHEN** abre el Inicio a las 20:00
- **THEN** ve el cielo índigo con estrellas y luna, a Porphy curioso y «REGISTRAR» en amarillo

### Requirement: Accesos rápidos
Debajo de la fila de la tarjeta de urgencias, el Inicio SHALL mostrar «Accesos rápidos» como en el prototipo: una sola
tarjeta blanca con una fila por acceso, separadas por una línea. Cada fila SHALL tener el ícono de lo que representa en un
cuadro de 36 dp con el color de su destino, el título, una línea corta y una flecha. «Registro» y «Cuidados» SHALL NOT
estar, porque ya están en las pestañas. En este orden, SHALL ir solo las pantallas que existen para el tipo y que están
encendidas en la configuración remota:
- «Consultar un fármaco» · «Busca en la Porphyria Drug List», con el ícono de la pastilla en violeta, para AIP, VP, HCP,
  ADP y la familia hepática sin diagnóstico;
- «Luz del día» · «La luz de hoy en tu zona», con el ícono del sol en azafrán, para CEP, PCT, HEP, EPP, XLP, VP, HCP y la
  familia cutánea sin diagnóstico. Para AIP, ADP y la familia hepática sin diagnóstico SHALL NOT incluirse, porque la luz
  no les afecta;
- «Comunidad» · «Eventos, especialistas y artículos», con el ícono de personas en turquesa, para todos;
- «Mi porfiria» · «Qué es y qué la desencadena», con el ícono del corazón en amarillo, para todos.

Cada acceso SHALL abrir su pantalla, y al volver SHALL regresar al Inicio.

#### Scenario: Acceso a la luz
- **GIVEN** una persona con VP
- **WHEN** toca «Luz del día» en los accesos rápidos
- **THEN** ve la Luz del día, y al volver regresa al Inicio

#### Scenario: Sin acceso a la luz
- **GIVEN** una persona con ADP
- **WHEN** abre el Inicio
- **THEN** no ve «Luz del día» en ninguna parte

#### Scenario: Accesos de una persona con VP
- **GIVEN** una persona con VP
- **WHEN** abre el Inicio
- **THEN** ve, en este orden, «Consultar un fármaco», «Luz del día», «Comunidad» y «Mi porfiria»

#### Scenario: Accesos de una persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** abre el Inicio
- **THEN** ve «Luz del día», «Comunidad» y «Mi porfiria», y no «Consultar un fármaco»

### Requirement: Cuidados y Perfil mínimos
La pestaña «Cuidados» SHALL abrir los tratamientos, descritos en la spec `care`. La pestaña «Perfil» SHALL abrir «Mi
perfil», descrito en la spec `profile`, con la tarjeta del tipo y «Cambiar» dentro de «Mi salud». «App y cuenta» SHALL
tener sus grupos en este orden: «Apariencia»; «Avisos», con la fila «Mis avisos» (spec `notifications`); «Copias», con
la copia en la nube y la fila «Llevarme mi registro» (spec `record-export`); «Celulares»; «Privacidad y términos»; la
fila plegable «Más opciones de la cuenta» y, como lo último, «Cerrar sesión» (spec `account`), que cierra la sesión en
este celular y vuelve a la pantalla de acceso. Los datos guardados en el celular SHALL seguir ahí al volver a entrar con
la misma cuenta.

#### Scenario: Cierra sesión
- **GIVEN** una persona con sesión en la pestaña «Perfil»
- **WHEN** toca «Cerrar sesión»
- **THEN** ve la pantalla de acceso y ya no puede volver a las pestañas sin entrar de nuevo

#### Scenario: Ve su perfil
- **GIVEN** Ana, con porfiria cutánea sin diagnóstico
- **WHEN** abre «Perfil»
- **THEN** ve «Mi perfil» y, al abrir «Mi salud», «Porfiria cutánea, sin diagnóstico» con «Cambiar»

#### Scenario: Las filas nuevas en su grupo
- **WHEN** la persona abre «App y cuenta»
- **THEN** ve «Mis avisos» en el grupo «Avisos» y «Llevarme mi registro» en «Copias», y «Cerrar sesión» al final

#### Scenario: Abre Cuidados
- **GIVEN** una persona con un tratamiento
- **WHEN** toca la pestaña «Cuidados»
- **THEN** ve su tratamiento, no la línea «Aquí vas a tener tus tratamientos y recordatorios.»
