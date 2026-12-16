## MODIFIED Requirements

### Requirement: Cuatro paneles en orden
La pestaña «Perfil» SHALL mostrar el título «Mi perfil» y cuatro paneles, en este orden: «Sobre mí», «Mi salud», «Para
urgencias» y «App y cuenta».

«Sobre mí» SHALL ir arriba como una tarjeta siempre abierta, con las iniciales de la persona en un círculo, su nombre
completo en negrita y, debajo, en una línea, la edad, el sexo (si lo eligió) y el lugar («30 años · Femenino · Lima,
Lima»), con «Editar».

Los otros tres SHALL ser un acordeón: cada uno plegado muestra su título y un resumen de una línea, y se abre al tocarlo.
Solo uno SHALL estar abierto a la vez: abrir otro cierra el que estaba abierto. Al entrar a «Perfil», «App y cuenta»
SHALL estar abierto y los otros dos plegados (salvo cuando se llega desde la tarjeta a editar «Mi salud»). El resumen SHALL NOT mostrar nombres de alergias, de contactos ni del especialista, solo cuántos hay:
- «Mi salud»: el tipo o la familia, cómo se confirmó, el año y cuántas otras enfermedades («VP · Bioquímica · 2005 · 2
  enfermedades»);
- «Para urgencias»: el grupo sanguíneo, cuántas alergias y cuántos contactos («O+ · Sin alergias · 1 contacto»);
- «App y cuenta»: el modo y la copia en la nube («Oscuro · Copia encendida»).

Un dato que falta SHALL decir «Sin añadir» en el resumen. Cada fila plegada SHALL medir al menos 48 dp, mostrar con una
flecha si está abierta y anunciarse en TalkBack con su título, su resumen y si está abierta o cerrada.

Abierto, cada panel SHALL:
- mostrar sus datos como filas de etiqueta y valor;
- poner «Sin añadir» en el valor que falta, con letra más pequeña y más suave que la de un dato, sin perder el
  contraste para leerse;
- apilar el valor bajo su etiqueta cuando no cabe en una línea, también con la letra del sistema al máximo (EQ-05).

Los paneles con datos SHALL llevar «Editar». En «Mi salud» y en «Para urgencias», «Editar» SHALL ir al pie del panel,
a la derecha, como un botón de píldora con un lápiz, del ancho de su texto. «Editar» SHALL abrir el editor de ese panel en el mismo lugar, con
«Guardar» y «Cancelar», y solo un panel SHALL poder estar en edición a la vez. Mientras uno está en edición, los otros
SHALL NOT abrirse. «Cancelar» SHALL descartar lo escrito.

#### Scenario: Ve su perfil
- **GIVEN** Ana, con PCT confirmada por prueba bioquímica en 2019 y sin datos para urgencias
- **WHEN** abre «Perfil»
- **THEN** ve «Mi perfil» con la tarjeta de «Sobre mí» arriba y los otros tres paneles plegados, en orden; el resumen de
  «Mi salud» dice «PCT · Bioquímica · 2019» y el de «Para urgencias» empieza con «Sin añadir»

#### Scenario: Lo que falta se ve menos
- **GIVEN** Ana con su especialista «Alan Ríos» y sin cirugías
- **WHEN** abre «Mi salud»
- **THEN** «Sin añadir» se lee más pequeño y más suave que «Alan Ríos»

#### Scenario: Editar al pie del panel
- **WHEN** Ana abre «Mi salud» y baja hasta el final
- **THEN** ve el botón «Editar» con un lápiz, a la derecha, y no ocupa todo el ancho

#### Scenario: Uno abierto a la vez
- **GIVEN** Ana con «Mi salud» abierto
- **WHEN** toca «Para urgencias»
- **THEN** «Para urgencias» se abre y «Mi salud» se pliega

#### Scenario: Un panel a la vez
- **GIVEN** Ana editando «Sobre mí»
- **WHEN** quiere abrir o editar «Para urgencias»
- **THEN** primero tiene que guardar o cancelar «Sobre mí»

#### Scenario: Cancelar descarta
- **GIVEN** Ana cambió su nombre en el editor de «Sobre mí»
- **WHEN** toca «Cancelar»
- **THEN** la tarjeta vuelve a mostrar el nombre anterior y nada se guardó

#### Scenario: El resumen no dice nombres
- **GIVEN** Ana con alergia a la penicilina y a Luis como contacto
- **WHEN** mira «Para urgencias» plegado
- **THEN** lee «1 alergia · 1 contacto» con su grupo sanguíneo, y no lee «penicilina» ni «Luis»

### Requirement: Sobre mí
«Sobre mí» SHALL mostrar y editar estos datos, con las mismas reglas del alta:
- nombres y apellidos, obligatorios;
- la fecha de nacimiento, que SHALL NOT aceptar la de una persona menor de edad (RF-06). SHALL escribirse en las
  casillas «Día», «Mes» y «Año», sin diálogo, igual que en el alta (spec `appearance`);
- el sexo asignado al nacer, «Femenino» o «Masculino», en dos píldoras del mismo ancho. Un perfil que ya tiene «Prefiero
  no decirlo» SHALL verse sin elegir y SHALL guardarse sin obligar a cambiarlo;
- el país y la dirección por niveles.

Arriba del editor SHALL decir una vez «* Obligatorio». «Guardar» SHALL estar activo solo si algo cambió y todo es válido.
Un campo obligatorio vacío SHALL decir qué falta en el mismo campo, sin guardar. El cambio SHALL guardarse primero en el
celular y verse al instante en el saludo del Inicio. El editor SHALL rellenarse de corrido, sin volver atrás (requisito
«Rellenar sin volver atrás» de `appearance`).

#### Scenario: Corrige su nombre
- **WHEN** Ana cambia «Ana» por «Ana María» y toca «Guardar»
- **THEN** la tarjeta muestra «Ana María» y el Inicio la saluda con ese nombre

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
- **«Otras enfermedades»:** cada una con su punto de color. Las que la persona escribió en el alta SHALL estar desde
  la primera vez que entra, sin abrir antes el registro;
- **«Historia médica»:** «Cirugías previas» y «Última hospitalización»;
- **«Especialista»:** nombre, especialidad y celular, opcionales.

El editor de «Mi salud» SHALL permitir:
- **el año y la prueba del diagnóstico**, con las reglas y el orden de «Tu porfiria» en el alta. Solo aparece con un
  tipo confirmado. Primero, el campo «Año del diagnóstico» y la píldora «No recuerdo» en la misma fila, sin texto de
  ayuda; el texto de la píldora SHALL caber en una línea. Con «No recuerdo», el campo SHALL quedar vacío y apagado. El
  año SHALL decir qué está mal (requisito «El año dice qué está mal»). Después, «¿Cómo se confirmó?» con «Puedes elegir
  las dos.» y las píldoras de varias opciones «Bioquímica» y «Genética» en dos columnas del mismo ancho, que llenan la
  fila;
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

#### Scenario: La enfermedad del alta, sin abrir el registro
- **GIVEN** una persona que en el alta escribió «Asma» y todavía no abrió «Registro»
- **WHEN** abre «Mi salud»
- **THEN** ve «Asma» en «Otras enfermedades», y el resumen dice «1 enfermedad»

#### Scenario: Las dos pruebas
- **GIVEN** Ana con PCT confirmada por prueba bioquímica y genética
- **WHEN** edita «Mi salud»
- **THEN** «Bioquímica» y «Genética» están marcadas, en dos píldoras del mismo ancho, y TalkBack dice que las dos están
  elegidas

#### Scenario: Igual que en el alta
- **WHEN** Ana edita «Mi salud» y lo compara con «Tu porfiria» del alta
- **THEN** ve el año con «No recuerdo» en una fila y, debajo, «Bioquímica» y «Genética» del mismo ancho, en el mismo
  orden y con los mismos textos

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
- **WHEN** Ana toca «No recuerdo» junto al año del diagnóstico
- **THEN** la píldora queda elegida con su texto en una línea, el campo del año queda vacío y apagado en la misma fila, y
  no se lee ningún error
