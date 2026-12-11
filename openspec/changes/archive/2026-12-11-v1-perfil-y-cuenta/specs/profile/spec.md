## Purpose

«Mi perfil» es donde la persona ve y corrige sus datos personales y médicos, sus otras enfermedades y lo que sale en su
tarjeta de urgencias (RF-07, RF-10, CU-03, CU-25).

## ADDED Requirements

### Requirement: Cuatro paneles en orden
La pestaña «Perfil» SHALL mostrar el título «Mi perfil» y cuatro paneles, en este orden: «Sobre mí», «Mi salud», «Para
urgencias» y «App y cuenta».

Cada panel SHALL:
- mostrar sus datos como filas de etiqueta y valor;
- poner «Sin añadir» en el valor que falta;
- apilar el valor bajo su etiqueta cuando no cabe en una línea, también con la letra del sistema al máximo (EQ-05).

Los paneles con datos SHALL llevar «Editar». «Editar» SHALL abrir el editor de ese panel en el mismo lugar, con
«Guardar» y «Cancelar», y solo un panel SHALL poder estar en edición a la vez. «Cancelar» SHALL descartar lo escrito.

#### Scenario: Ve su perfil
- **GIVEN** Ana, con PCT confirmada por prueba bioquímica en 2019 y sin datos para urgencias
- **WHEN** abre «Perfil»
- **THEN** ve «Mi perfil» con «Sobre mí» primero y los otros tres paneles después, en orden; en «Mi salud», «Porfiria
  cutánea tardía (PCT)» con «Bioquímica · 2019»; y en «Para urgencias», «Sin añadir» en el grupo sanguíneo

#### Scenario: Un panel a la vez
- **GIVEN** Ana editando «Sobre mí»
- **WHEN** quiere editar «Para urgencias»
- **THEN** primero tiene que guardar o cancelar «Sobre mí»

#### Scenario: Cancelar descarta
- **GIVEN** Ana cambió su nombre en el editor de «Sobre mí»
- **WHEN** toca «Cancelar»
- **THEN** el panel vuelve a mostrar el nombre anterior y nada se guardó

### Requirement: Sobre mí
«Sobre mí» SHALL mostrar y editar estos datos, con las mismas reglas del alta:
- nombres y apellidos, obligatorios;
- la fecha de nacimiento, que SHALL NOT aceptar la de una persona menor de edad (RF-06). SHALL elegirse en el selector de
  fecha, que abre listo para escribirla con el teclado, igual que en el alta;
- el sexo asignado al nacer, «Femenino» o «Masculino», en dos píldoras del mismo ancho. Un perfil que ya tiene «Prefiero
  no decirlo» SHALL verse sin elegir y SHALL guardarse sin obligar a cambiarlo;
- el país y la dirección por niveles.

Arriba del editor SHALL decir una vez «* Obligatorio». «Guardar» SHALL estar activo solo si algo cambió y todo es válido.
Un campo obligatorio vacío SHALL decir qué falta en el mismo campo, sin guardar. El cambio SHALL guardarse primero en el
celular y verse al instante en el saludo del Inicio.

#### Scenario: Corrige su nombre
- **WHEN** Ana cambia «Ana» por «Ana María» y toca «Guardar»
- **THEN** el panel muestra «Ana María» y el Inicio la saluda con ese nombre

#### Scenario: Un nombre vacío no se guarda
- **WHEN** Ana borra sus nombres
- **THEN** el campo «Nombres» queda marcado y dice «Escribe tus nombres.», TalkBack lo anuncia y «Guardar» queda apagado

#### Scenario: Una fecha de menor de edad
- **WHEN** Ana cambia su fecha de nacimiento por una de hace 15 años
- **THEN** la app no la acepta y dice por qué, como en el alta

### Requirement: Mi salud
«Mi salud» SHALL mostrar estos datos, en orden:
- **la porfiria:** el nombre del tipo o de la familia en negrita y, debajo, cómo se confirmó y el año, o «Sin
  diagnóstico». Su botón de texto «Cambiar» SHALL abrir la hoja «Cambiar tu tipo» que ya existe;
- **«Otras enfermedades»:** cada una con su punto de color;
- **«Historia médica»:** «Cirugías previas» y «Última hospitalización»;
- **«Especialista»:** nombre, especialidad y celular, opcionales.

El editor de «Mi salud» SHALL permitir:
- **la prueba del diagnóstico y el año**, con las reglas del alta. Solo aparece con un tipo confirmado. La prueba SHALL ir
  en dos píldoras de varias opciones, «Bioquímica» y «Genética», con «Puedes elegir las dos.»; SHALL acomodarse en la
  fila y bajar si no caben, sin partir una palabra. El campo «Año del diagnóstico» y la píldora «No lo recuerdo» SHALL
  ir en la misma fila, sin texto de ayuda. Con «No lo recuerdo», el campo SHALL quedar vacío y apagado. El año SHALL
  decir qué está mal (requisito «El año dice qué está mal»);
- **las cirugías previas:** cada una con su nombre, de hasta 60 caracteres, y «Mes (opcional)» y año. SHALL NOT aceptar
  un mes sin año. «+ Añadir una cirugía» suma una, y cada una va en su recuadro con un botón «Quitar» de papelera;
- **el especialista:** SHALL empezar con «+ Añadir especialista», igual que las cirugías, e ir en un recuadro con el
  título «Especialista» y su papelera «Quitar especialista» en la misma fila. SHALL tener «Nombre», «Especialidad
  (opcional)» y «Celular», y guardarse con el nombre o el celular. El celular SHALL llevar el código de país, con el
  largo de ese país (requisito «Teléfono con código de país»).

Con «Guardar» apagado por un dato que falta, junto a los botones SHALL leerse «Revisa lo marcado arriba.».

«Última hospitalización» SHALL ser de solo lectura: la fecha del último día marcado «Me quedé en el hospital» en el
registro, o «Sin añadir», alineada como las otras filas. Debajo SHALL leerse siempre, como ayuda con el ícono «i» al
lado, «Sale de tu registro, cuando marcas que te quedaste en el hospital.».

#### Scenario: Las dos pruebas
- **GIVEN** Ana con PCT confirmada por prueba bioquímica y genética
- **WHEN** edita «Mi salud»
- **THEN** «Bioquímica» y «Genética» están marcadas, cada una en su píldora entera, y TalkBack dice que las dos están
  elegidas

#### Scenario: Especialista con especialidad
- **WHEN** Ana añade a «Alan Ríos», «Hematología» y el celular «987 654 321» con +51, y toca «Guardar»
- **THEN** el panel muestra «Alan Ríos», «Hematología» y «+51 987 654 321»

#### Scenario: La hospitalización sale del registro
- **GIVEN** Ana marcó «Me quedé en el hospital» el 12 de noviembre y nunca después
- **WHEN** abre «Mi salud»
- **THEN** «Última hospitalización» dice «12 nov 2026» y no tiene botón para editarla

#### Scenario: Cirugía sin mes
- **WHEN** Ana añade «Colecistectomía» con el año 2018 y sin mes
- **THEN** la cirugía se guarda y se lee «Colecistectomía · 2018»

#### Scenario: Mes sin año
- **WHEN** Ana elige el mes «marzo» sin año
- **THEN** el campo del año dice «Falta: el año de la cirugía» y la app no guarda la cirugía

#### Scenario: No recuerda el año
- **WHEN** Ana toca «No lo recuerdo» junto al año del diagnóstico
- **THEN** la píldora queda elegida, el campo del año queda vacío y apagado en la misma fila, y no se lee ningún error

### Requirement: Otras enfermedades en el perfil
La lista de «Otras enfermedades» SHALL ser la misma que usa el registro (RF-07, CU-03), y un cambio en un lugar SHALL
verse en el otro.

Cada enfermedad SHALL mostrarse con su nombre y su punto de color. Tocarla SHALL abrir la hoja «Editar enfermedad», y su
botón «Más opciones» SHALL ofrecer «Archivar». La hoja SHALL tener:
- el nombre, con «Se guarda como …» antes de guardar;
- uno de los seis colores («Durazno», «Miel», «Menta», «Cielo», «Rosa» y «Arena»), en seis círculos en una fila. El
  elegido SHALL llevar un anillo y un ✓, su nombre SHALL leerse arriba («Color: Menta»), y cada círculo SHALL anunciarse
  con su nombre;
- «Guardar», activo solo si algo cambió, y «Cancelar».

Archivar SHALL sacar la enfermedad del registro sin borrar lo anotado. Las archivadas SHALL ir plegadas bajo la fila
«Archivadas (n)», que SHALL NOT aparecer sin archivadas. Al abrirla, cada archivada SHALL verse con su nombre y su punto
de color atenuado, y su «Más opciones» SHALL ofrecer «Restaurar». «Añadir una enfermedad» SHALL sumar una nueva. Un nombre que ya existe SHALL NOT duplicarse:
si está archivada, se ofrece restaurarla, y si no, se avisa.

#### Scenario: Cambia el color
- **GIVEN** Ana tiene «Diabetes» en menta
- **WHEN** la edita, elige cielo y toca «Guardar»
- **THEN** «Diabetes» se ve en cielo en el perfil y en su tarjeta del registro

#### Scenario: Archiva sin perder lo anotado
- **GIVEN** Ana anotó síntomas de «Asma» en varios días
- **WHEN** toca «Archivar» en «Más opciones» de «Asma»
- **THEN** «Asma» pasa a «Archivadas (1)», plegada, ya no sale en el registro, y los días anotados conservan sus valores

#### Scenario: Restaura desde las archivadas
- **GIVEN** «Asma» archivada
- **WHEN** Ana abre «Archivadas (1)» y toca «Restaurar» en «Más opciones» de «Asma»
- **THEN** «Asma» vuelve a la lista con su color y la fila «Archivadas» desaparece

#### Scenario: Un nombre repetido
- **GIVEN** Ana tiene «Asma» archivada
- **WHEN** añade «asma»
- **THEN** la app le ofrece restaurar «Asma» en vez de crear otra

### Requirement: Para urgencias
«Para urgencias» SHALL mostrar estos datos, todos opcionales en esta versión:
- el grupo sanguíneo, en una cuadrícula de cuatro columnas (A+ A− B+ B− / AB+ AB− O+ O−), con «No lo sé» a lo ancho
  debajo;
- las alergias: «No» o «Sí», en dos píldoras del mismo ancho, con la lista de alergias. Cada alergia SHALL tener su
  botón «Quitar {alergia}». Con «Sí» y ninguna alergia, SHALL mostrar el campo «Añadir alergia». Con al menos una, el
  campo SHALL cerrarse, y debajo SHALL leerse «¿Tienes otra?» con «+ Añadir otra alergia», que abre el campo «Añadir
  otra alergia»;
- la talla en cm y el peso en kg;
- hasta tres contactos de confianza, cada uno con nombre, apellido y celular. El celular SHALL llevar el código de país
  (requisito «Teléfono con código de país»).

Arriba SHALL decir, como ayuda, «Salen en tu tarjeta de urgencias. Todo es opcional.», en vez de «opcional» bajo cada
dato.

El editor SHALL rechazar:
- una talla fuera de 40–250 cm;
- un peso fuera de 2–300 kg;
- un contacto sin nombre o sin celular.

Con alergias «Sí», SHALL pedir al menos una. Lo guardado SHALL quedarse en el celular aunque no haya red, y subir con la
copia en la nube si está activa.

#### Scenario: Agrega una alergia
- **WHEN** Ana elige alergias «Sí», añade «Penicilina» y toca «Guardar»
- **THEN** el panel muestra «Alergias · Penicilina»

#### Scenario: Una segunda alergia
- **GIVEN** Ana eligió alergias «Sí» y añadió «Penicilina»
- **WHEN** toca «+ Añadir otra alergia», escribe «Látex» y toca «Añadir»
- **THEN** ve «Penicilina» y «Látex», el campo se cierra y vuelve a leerse «¿Tienes otra?» con «+ Añadir otra alergia»

#### Scenario: Un cuarto contacto
- **GIVEN** Ana ya tiene tres contactos
- **WHEN** edita «Para urgencias»
- **THEN** ya no ve «+ Añadir otro contacto»

#### Scenario: Una talla imposible
- **WHEN** Ana escribe 400 en la talla
- **THEN** el campo de la talla dice «La talla va de 40 a 250 cm.» y la app no la guarda

### Requirement: El año dice qué está mal
El año del diagnóstico y el año de una cirugía, en el alta y en «Mi salud», SHALL decir bajo su campo, al salir del
campo o al intentar seguir:
- vacío: «Falta: el año» («Falta: el año de la cirugía» en una cirugía con mes);
- con menos de 4 números: «Escribe el año con 4 números.»;
- después de este año: «Ese año todavía no llega. Escribe {año actual} o antes.»;
- antes del año de nacimiento: «Escribe {año de nacimiento} o después: el año en que naciste.».

Mientras se escribe, SHALL NOT mostrar el error.

#### Scenario: Un año que no llega
- **GIVEN** el 11 de diciembre de 2026
- **WHEN** Ana escribe 2100 en «Año del diagnóstico» y sale del campo
- **THEN** el campo dice «Ese año todavía no llega. Escribe 2026 o antes.» y la app no guarda

#### Scenario: Antes de nacer
- **GIVEN** Ana nació en 1988
- **WHEN** escribe 1975 en «Año del diagnóstico» y sale del campo
- **THEN** el campo dice «Escribe 1988 o después: el año en que naciste.»

### Requirement: Teléfono con código de país
El celular del especialista y el de cada contacto de urgencia SHALL llevar el código de país dentro del campo,
con su bandera. SHALL empezar con el país del perfil. Al tocar el código, SHALL abrirse la hoja «Código de país» con los
19 países de Latinoamérica, el del perfil primero.

El campo SHALL aceptar como máximo los números del país elegido. Con menos, al guardar SHALL decir «En {país} son {n}
números.» (por ejemplo, «En Perú son 8 o 9 números.») y no guardar. El número SHALL guardarse con su código. Un número
guardado antes sin código SHALL leerse como del país del perfil.

#### Scenario: No deja escribir de más
- **GIVEN** el celular del especialista con el código +51
- **WHEN** Ana escribe 12 números
- **THEN** el campo se queda con los 9 primeros

#### Scenario: Faltan números
- **WHEN** Ana escribe «98765» con el código +51 y toca «Guardar»
- **THEN** el campo dice «En Perú son 8 o 9 números.» y la app no guarda

#### Scenario: Otro país
- **WHEN** Ana elige «Bolivia» en «Código de país» para el celular de un contacto
- **THEN** el campo muestra +591 y acepta hasta 8 números
