## Purpose

La persona decide qué avisos recibe y ve lo que está programado. Los avisos los programa el celular, llegan sin conexión
y solo dicen lo que la persona pidió vigilar, sin interpretar ni juzgar (RF-20, RF-21, RF-35, RF-36, RF-42, RNF-20).

## ADDED Requirements

### Requirement: Mis avisos
«Mis avisos» SHALL abrirse desde el grupo «Avisos» de «App y cuenta» en Perfil. Como en el prototipo, bajo el título de
sección «Recordatorios» SHALL ir una tarjeta agrupada, con los interruptores separados por líneas, cada uno con su título
y un subtítulo, y estos valores al empezar:
- «Recordatorios de tratamiento» · «Las tomas y los recordatorios que pones tú», encendido;
- «Preguntarme si sigo con un tratamiento» · «Una vez, si pasa un mes sin tomas», encendido;
- «Recordarme registrar el día» · «A la hora que elijas», apagado, con su hora (20:00 por defecto);
- «Eventos a los que me apunté» · «Antes de un evento al que te apuntaste», encendido.

Lo que se apaga SHALL dejar de llegar desde ese momento. Debajo de la tarjeta SHALL decir «Máximo 3 avisos al día. Las
correcciones de información no cuentan.» y «Ningún aviso dice lo que registraste ni nombra tu porfiria.». La pantalla
SHALL usar el margen de pantalla y el relleno de tarjeta del tema (20 y 16 dp), sin nada pegado a los bordes.

#### Scenario: Apaga los recordatorios de tratamiento
- **GIVEN** una persona con un recordatorio de tratamiento mañana a las 9:00
- **WHEN** apaga «Recordatorios de tratamiento»
- **THEN** ese recordatorio desaparece de lo programado y no llega

### Requirement: Permiso de notificaciones
La app SHALL pedir el permiso de notificaciones del celular la primera vez que algo necesita un aviso (encender un
interruptor, crear un tratamiento con «Recordarme» o crear un aviso sobre el registro), nunca al abrir la app. Sin el
permiso, «Mis avisos» SHALL decir «Tu celular no deja que la app te avise.» con «Abrir ajustes», y los interruptores
SHALL guardar la elección.

#### Scenario: Niega el permiso
- **GIVEN** una persona que negó el permiso
- **WHEN** abre «Mis avisos»
- **THEN** ve «Tu celular no deja que la app te avise.» con «Abrir ajustes»

### Requirement: Lo programado
Bajo el título «Lo programado», «Mis avisos» SHALL mostrar una tarjeta resumen: «Próximos 7 días», cuántos avisos hay y
«Ver todo», que abre la lista de todo lo programado para los próximos 7 días, por día y hora, con su tipo. En un mismo día SHALL
programarse como máximo 3 avisos; si hay más, SHALL quedarse con los primeros según este orden: tratamiento, eventos,
pregunta de si sigue, registro del día. Las correcciones SHALL NOT contar para el máximo. Lo que el máximo deja fuera
SHALL NOT aparecer en la lista.

#### Scenario: Cuatro avisos el mismo día
- **GIVEN** tres tomas a horas fijas el viernes y el recordatorio de registrar el día encendido
- **WHEN** mira lo programado
- **THEN** el viernes tiene las tres tomas y no el recordatorio del registro

### Requirement: Textos de los recordatorios
Ningún recordatorio SHALL nombrar la enfermedad, el tratamiento, un síntoma ni un valor registrado. Los textos SHALL ser:
- tratamiento: «Toca tu tratamiento de las 9:00.»;
- pregunta de si sigue: «¿Sigues con uno de tus tratamientos? Revísalo en Cuidados.»;
- registro del día: «¿Registras tu día?»;
- evento: «Tu evento empieza en 1 hora.».

Al tocarlo, SHALL abrir la pantalla correspondiente. Ningún aviso SHALL reprochar un día sin registro (RNF-20).

#### Scenario: Llega un recordatorio sin conexión
- **GIVEN** «Givlaari» a las 9:00 y el celular en modo avión
- **WHEN** son las 9:00
- **THEN** llega «Toca tu tratamiento de las 9:00.», sin el nombre del medicamento, y al tocarlo se abre «Cuidados»

### Requirement: Avisos sobre mis registros
En «Mis avisos», «Avisos sobre mi registro» SHALL permitir crear un aviso con un síntoma de escala del registro (también
los propios), un valor de 1 a 10 y un número de días seguidos de 2 a 14: «Avísame si llevo 4 días con dolor abdominal 5 o
más». Cada aviso SHALL poder apagarse y borrarse. El celular SHALL revisarlos al guardar un día; cuando se cumplen,
SHALL avisar una vez por racha con «Llevas 4 días con dolor abdominal 5 o más.», sin decir qué significa ni qué hacer.
SHALL NOT existir ningún aviso que combine datos para concluir algo que la persona no pidió vigilar.

#### Scenario: Se cumple la condición
- **GIVEN** el aviso «4 días con dolor abdominal 5 o más» y tres días seguidos con 6, 5 y 7
- **WHEN** guarda hoy dolor abdominal 5
- **THEN** recibe «Llevas 4 días con dolor abdominal 5 o más.» y nada más

#### Scenario: No se repite
- **GIVEN** el mismo aviso ya enviado en esta racha
- **WHEN** al día siguiente guarda dolor 6
- **THEN** no recibe otro aviso hasta que la racha se corte y vuelva a cumplirse

### Requirement: Aviso de corrección
Cuando se corrige un contenido clínico, la app SHALL mostrarlo al abrirse si ese contenido se aplica al tipo o la
familia de la persona, aunque tenga todos los avisos apagados o no haya dado el permiso. SHALL mostrar «Corregimos
información de tu porfiria» con qué cambió y la fecha, y «Entendido». Cada corrección SHALL mostrarse una sola vez por
celular. La app SHALL leer todas las correcciones y filtrarlas en el celular; el servidor SHALL NOT saber cuál leyó
cada persona.

#### Scenario: Con todo apagado
- **GIVEN** una persona con PCT y todos los avisos apagados, y una corrección nueva para PCT
- **WHEN** abre la app
- **THEN** ve la corrección con qué cambió y, tras «Entendido», no vuelve a verla

#### Scenario: De otro tipo
- **GIVEN** una persona con EPP y una corrección solo para AIP
- **WHEN** abre la app
- **THEN** no ve la corrección
