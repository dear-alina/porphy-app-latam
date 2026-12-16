## Purpose

La pantalla «Registro»: anotar cómo estuvo un día, hoy o uno pasado, con los campos del tipo de porfiria y los propios, y
ver los días en un calendario de colores, seguir las lesiones de la piel con sus fotos y anotar las otras enfermedades,
sin que la app interprete nada ni dé por sin síntomas un día que la persona no marcó así (RF-07 en parte, RF-14 a RF-19,
RF-22, RF-23, HU07 a HU10, CU-04 y CU-05).

## Requirements

### Requirement: Bloques del registro
La pantalla «Registro» SHALL mostrar, en este orden, como el prototipo:
1. el título «Registro» y el botón del mes: solo el ícono del calendario, sin texto, con la etiqueta accesible «Ver el
   mes»;
2. sobre el título, en mayúsculas pequeñas, el día de la semana y la fecha para hoy y ayer («VIERNES · 4 DIC»), o solo
   el día de la semana para los demás días («MIÉRCOLES»);
3. el título del día elegido: «Hoy», «Ayer» o la fecha («20 nov», con el año si no es el actual), y «Volver a hoy»
   cuando no es hoy;
4. la tira de la semana;
5. las marcas del día;
6. «¿Cómo te sientes?»;
7. «Luz de hoy», solo para CEP, PCT, HEP, EPP, XLP y la familia cutánea sin diagnóstico;
8. la tarjeta de la porfiria: «¿Tuviste síntomas hoy?» (o «¿Tuviste síntomas ese día?» en un día pasado), las lesiones
   abiertas y, con «Sí, algunos», las secciones de síntomas;
9. una tarjeta por cada otra enfermedad y «Añadir una enfermedad»;
10. la barra de guardado.

Al abrir la pestaña, el día elegido SHALL ser hoy.

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP
- **WHEN** abre «Registro»
- **THEN** ve «Registro», la fecha de hoy, «Hoy», la tira de la semana, las marcas, «¿Cómo te sientes?», «¿Tuviste
  síntomas hoy?», «Añadir una enfermedad» y la barra de guardado, y no ve «Luz de hoy» ni lesiones

#### Scenario: Persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** abre «Registro»
- **THEN** ve «Luz de hoy» entre «¿Cómo te sientes?» y «¿Tuviste síntomas hoy?»

#### Scenario: Ayer
- **GIVEN** hoy es viernes 4 de diciembre
- **WHEN** la persona elige el jueves 3
- **THEN** el título dice «Ayer», la fecha dice «JUEVES · 3 DIC» y aparece «Volver a hoy»

#### Scenario: Los once perfiles
- **GIVEN** cada uno de los once perfiles (AIP, ADP, VP, HCP, EPP, XLP, CEP, HEP, PCT y las dos familias sin
  diagnóstico)
- **WHEN** abre «Registro»
- **THEN** ve los bloques en el orden de arriba, con los campos, la luz, las lesiones y las sugerencias de su tipo

### Requirement: Pregunta por los síntomas
El bloque de síntomas SHALL preguntar si hubo síntomas, con dos respuestas: «Sin síntomas» y «Sí, algunos». Los campos de
síntomas SHALL mostrarse solo con «Sí, algunos». La respuesta SHALL guardarse con «Guardar», junto con el resto del día.
Anotar un valor en un campo de síntomas SHALL contar como «Sí, algunos». Al cambiar a «Sin síntomas», lo anotado SHALL
conservarse oculto, por si la persona cambia de idea, y el día SHALL leerse como sin síntomas. Ningún día SHALL darse por
sin síntomas si la persona no eligió «Sin síntomas» (RF-19).

#### Scenario: Responde que tuvo síntomas
- **WHEN** la persona toca «Sí, algunos»
- **THEN** aparecen los campos de su tipo, sus campos propios y «Añadir un síntoma», y la barra dice «Sin guardar»

#### Scenario: Responde sin síntomas
- **WHEN** la persona toca «Sin síntomas» y luego «Guardar»
- **THEN** los campos de síntomas no se muestran y el día queda guardado como sin síntomas

#### Scenario: Cambia de idea
- **GIVEN** un día con «Dolor abdominal» en 4
- **WHEN** la persona toca «Sin síntomas» y después «Sí, algunos»
- **THEN** «Dolor abdominal» sigue en 4

#### Scenario: No respondió
- **GIVEN** un día guardado solo con el ánimo
- **WHEN** la persona mira ese día en el calendario
- **THEN** el día no sale como «Sin síntomas»

### Requirement: Campos según el tipo
Con «Sí, algunos», el registro SHALL mostrar los campos del tipo de la persona (RF-16), seguidos de sus campos propios:
- AIP, ADP, VP, HCP y la familia hepática sin diagnóstico: «Dolor abdominal» de 0 a 10, «Color de la orina» y
  «Cansancio» (sí o no);
- EPP y XLP, en la sección «Piel»: «Cuánto ardor» de 0 a 10 y «Tiempo hasta el hormigueo», el tiempo en la luz antes del
  hormigueo, el ardor o el picor, con las opciones «Menos de 5 min», «5 a 15 min», «15 a 30 min» y «Más de 30 min»;
- CEP, PCT, HEP y la familia cutánea sin diagnóstico, en la sección «Piel»: «Dolor en la piel» de 0 a 10.

VP, HCP, EPP, XLP, CEP, HEP, PCT y la familia cutánea SHALL tener además, al final de la sección «Piel», el enlace para
anotar una lesión nueva. VP y HCP SHALL tener la sección «Piel» solo con ese enlace. AIP, ADP y la familia hepática sin
diagnóstico SHALL NOT tener sección «Piel» ni lesiones.

En los tipos con sección «Piel», el resto de los síntomas SHALL ir en la sección «Otros síntomas».

Una fila de 0 a 10 SHALL mostrar el valor como «N/10» y abrirse en once botones, con «Nada» en el 0 y «Lo peor» en el
10. Un campo propio SHALL llevar la etiqueta «Mío», «Solo hoy» o «Solo ese día».

Si la persona cambió su tipo desde Perfil, el registro SHALL mostrar los campos del tipo nuevo, también en los días
pasados. Lo anotado en campos del tipo anterior SHALL conservarse, sin mostrarse, también al volver a guardar ese día.

«Color de la orina» SHALL elegirse entre cinco familias («Amarillo claro», «Ámbar», «Ámbar oscuro», «Marrón rojizo» y
«Vino»), cada una con cuatro tonos, y cada tono SHALL tener su nombre en texto, no solo el color. Tocar otra vez el valor
elegido SHALL borrarlo.

#### Scenario: Campos de AIP
- **GIVEN** una persona con AIP que respondió «Sí, algunos»
- **THEN** ve «Dolor abdominal» de 0 a 10, «Color de la orina» y «Cansancio»

#### Scenario: Ardor en EPP
- **GIVEN** una persona con EPP que respondió «Sí, algunos»
- **THEN** ve la sección «Piel» con «Cuánto ardor» y «Tiempo hasta el hormigueo», y «Tiempo hasta el hormigueo» ofrece «Menos de
  5 min»

#### Scenario: Elige el color de la orina
- **WHEN** la persona elige la familia «Ámbar oscuro» y el segundo tono
- **THEN** el campo dice «Ámbar oscuro · medio»

#### Scenario: Borra un valor
- **GIVEN** «Dolor abdominal» en 4
- **WHEN** la persona vuelve a tocar el 4
- **THEN** «Dolor abdominal» queda sin valor

#### Scenario: Cambió de tipo
- **GIVEN** el 2 de diciembre guardado con «Dolor abdominal» en 6, y la persona pasó de AIP a EPP
- **WHEN** elige el 2 de diciembre, pone «Cuánto ardor» en 3 y toca «Guardar»
- **THEN** ve la sección «Piel» de EPP, y el día guardado tiene «Cuánto ardor» en 3 y sigue con «Dolor
  abdominal» en 6

### Requirement: Luz de hoy
Para CEP, PCT, HEP, EPP, XLP y la familia cutánea sin diagnóstico, el bloque «Luz de hoy» SHALL preguntar el tiempo en la
luz, con las opciones «Nada», «15 min», «30 min», «1 h», «2 h» y «Otro», que pide los minutos. Debajo SHALL estar
«¿Te protegiste?» (sí o no). Para EPP y XLP SHALL añadir «¿Dónde fue la luz?», con «Directa», «Por un vidrio» y «Las dos», y la
línea «Las ventanas dejan pasar la luz» (HU11). El bloque SHALL responderse aunque la persona no haya respondido la
pregunta por los síntomas, y SHALL NOT decir si el tiempo fue mucho o poco.

#### Scenario: EPP anota la luz
- **GIVEN** una persona con EPP
- **WHEN** elige «30 min», «¿Te protegiste?» sí y «Por un vidrio», y toca «Guardar»
- **THEN** el día queda guardado con esos tres valores

#### Scenario: Pocos minutos
- **GIVEN** una persona con XLP que reacciona en segundos
- **WHEN** elige «Otro» y escribe 3
- **THEN** el tiempo en la luz queda en 3 minutos

#### Scenario: PCT no ve el vidrio
- **GIVEN** una persona con PCT
- **THEN** «Luz de hoy» muestra el tiempo y «¿Te protegiste?», y no muestra «¿Dónde fue la luz?»

### Requirement: Ánimo
El bloque «¿Cómo te sientes?» SHALL mostrar cinco caras con su nombre en texto: «Muy mal», «Mal», «Normal», «Bien» y
«Muy bien». Tocar la cara elegida SHALL quitarla. Debajo, siempre a la vista, SHALL estar «Ansiedad» de 0 a 10, los
sentimientos propios y «Añadir un sentimiento», que crea un campo propio del ánimo (RF-17).

#### Scenario: Elige cómo se siente
- **WHEN** la persona toca «Bien»
- **THEN** «Bien» queda marcada y la barra dice «Sin guardar»

#### Scenario: Añade un sentimiento
- **WHEN** toca «Añadir un sentimiento», escribe «Irritable» y toca «Añadir»
- **THEN** «Irritable» aparece en el ánimo y no entre los síntomas

### Requirement: Marcas del día
Arriba del ánimo SHALL estar la marca de emergencia u hospital: el ícono arriba y el texto corto «Emergencia» debajo, en
dos columnas iguales con «Periodo», para que el texto nunca se parta en dos líneas; el lector de pantalla la lee
«Emergencia u hospital». «Emergencia» es la palabra que se usa en Perú. Al tocarla SHALL abrir dos opciones, «Fui a emergencia» y
«Me quedé en el hospital», y solo una puede estar elegida. Una vez elegida, la marca SHALL decir «Emergencia» u «Hospital».
Tocar otra vez la opción elegida SHALL quitarla. Ninguna de las dos SHALL cambiar el color del día ni responder la pregunta
por los síntomas (RF-14).

Junto a ella SHALL estar «Periodo», que con un toque marca que ese día hubo menstruación y con otro lo quita. «Periodo»
SHALL NOT mostrarse si en el alta se eligió el sexo masculino. No hay seguimiento del ciclo.

Cada marca SHALL decir si está puesta con algo más que el color.

#### Scenario: Fue a emergencia
- **GIVEN** un día con «Dolor abdominal» en 4
- **WHEN** la persona toca «Emergencia u hospital», elige «Fui a emergencia» y guarda
- **THEN** la marca dice «Emergencia», el día sigue en «Pocos» y lleva el ícono de emergencia

#### Scenario: Se quedó en el hospital
- **GIVEN** un día con «Fui a emergencia»
- **WHEN** la persona elige «Me quedé en el hospital»
- **THEN** la marca dice «Hospital» y «Fui a emergencia» deja de estar elegida

#### Scenario: Marca el periodo
- **GIVEN** una persona que en el alta eligió el sexo femenino
- **WHEN** toca «Periodo» y guarda
- **THEN** el día queda guardado con el periodo marcado

#### Scenario: Sexo masculino
- **GIVEN** una persona que en el alta eligió el sexo masculino
- **WHEN** abre «Registro»
- **THEN** no ve «Periodo»

### Requirement: Color del día
Cada día SHALL tener uno de estos niveles, con el mismo cálculo y la misma leyenda en los once perfiles (RF-19), según
cuántos síntomas anotó la persona ese día (opción H-a del lienzo, decidida por Alina el 09-12-2026). Cuenta cada campo de
síntomas con algo anotado: un valor de 1 a 10 en una escala, «Sí» en un campo de sí o no, o un color o una opción
elegidos; cuentan los campos del tipo, aunque sean de un tipo anterior de la persona, y sus síntomas propios. No cuentan la
luz, el ánimo, las marcas ni lo anotado para otras enfermedades:
- sin color: no hay nada guardado, o no se respondió la pregunta por los síntomas;
- «Sin síntomas»: la persona eligió «Sin síntomas»;
- «Otros síntomas»: «Sí, algunos» sin ningún síntoma contado (por ejemplo, solo una lesión);
- «Pocos»: 1 o 2 síntomas;
- «Algunos»: de 3 a 4 síntomas;
- «Muchos»: 5 síntomas o más, en rojo.

Un día con emergencia u hospital SHALL llevar además su ícono, distinto por la forma. El nivel SHALL decirse también en
texto para los lectores de pantalla (RNF-19): la fecha, la cantidad («1 síntoma», «3 síntomas», «sin síntomas», «otros
síntomas» o «sin registrar») y «emergencia» u «hospital» si corresponde.

Lo anotado para otras enfermedades SHALL NOT dar color al día: un día con solo otra enfermedad anotada queda sin color.
Guardar o seguir una lesión SHALL contar el día como registrado; si no tiene otra respuesta, el día sale como «Otros
síntomas».

#### Scenario: Muchos síntomas
- **GIVEN** un día guardado con «Dolor abdominal» en 7, «Color de la orina», «Cansancio» en sí, «Dolor de cabeza» en 4 y
  «Mareo» (suyo) en sí
- **THEN** el día sale en el nivel «Muchos», en rojo

#### Scenario: Pocos síntomas
- **GIVEN** un día guardado con «Sí, algunos» y solo «Cansancio» en sí
- **THEN** el día sale en el nivel «Pocos»

#### Scenario: Una escala en 0 no cuenta
- **GIVEN** un día con «Sí, algunos», «Dolor abdominal» en 0 y nada más
- **THEN** el día sale como «Otros síntomas»

#### Scenario: Mismo cálculo en EPP
- **GIVEN** una persona con EPP y un día con «Cuánto ardor» en 3, «Tiempo hasta el hormigueo» y «Picazón» en sí
- **THEN** el día sale en el nivel «Algunos»; la luz anotada ese día no cuenta

#### Scenario: Después de cambiar el tipo
- **GIVEN** un día guardado con «Dolor abdominal» en 7 y «Cansancio» en sí, y la persona pasó de AIP a EPP
- **THEN** el día sigue en el nivel «Pocos», y el lector de pantalla dice «2 síntomas»

#### Scenario: Lector de pantalla
- **WHEN** un lector de pantalla pasa por el 3 de diciembre, guardado con 3 síntomas y «Fui a emergencia»
- **THEN** dice la fecha, «3 síntomas» y «emergencia»

#### Scenario: Solo otra enfermedad
- **GIVEN** una persona con «Diabetes» que el 3 de diciembre solo anotó «Sí, algunos» en esa enfermedad
- **THEN** el 3 de diciembre sale sin color

### Requirement: Tira de la semana
La tira SHALL mostrar siete días seguidos, cada uno con la inicial del día, el número y su nivel. La última página SHALL
terminar hoy, así que la tira nunca muestra días futuros. SHALL deslizarse por páginas de siete días hasta 53 páginas
atrás, y también moverse con las flechas «Semana anterior» y «Semana siguiente». Tocar un día SHALL elegirlo. Al elegir un
día que está en otra página, la tira SHALL moverse a esa página.

La tira SHALL tener las medidas del prototipo para que los días no se vean juntos: círculos de 30 px con el número en
13 px, la inicial del día en 12 px, flechas angostas con un área táctil de al menos 44 px, y el día elegido marcado con
un anillo por fuera del círculo que no ocupa lugar.

#### Scenario: Elige un día de la semana
- **GIVEN** hoy es viernes 4 de diciembre
- **WHEN** la persona toca el miércoles 2
- **THEN** sobre el título dice «MIÉRCOLES», el título dice «2 dic» y el registro muestra lo guardado ese día

#### Scenario: Semana anterior
- **WHEN** la persona toca «Semana anterior»
- **THEN** la tira muestra la semana anterior y el día elegido no cambia

#### Scenario: Termina hoy
- **GIVEN** hoy es viernes 4 de diciembre
- **WHEN** la persona abre «Registro»
- **THEN** la tira va del sábado 28 de noviembre al viernes 4 de diciembre, y «Semana siguiente» está deshabilitado

### Requirement: Calendario del mes
El botón del mes SHALL abrir una hoja con el mes del día elegido, la línea «Toca un día para anotarlo o corregirlo», un
círculo por día con su nivel, las flechas «Mes anterior» y «Mes siguiente» (hasta 11 meses atrás y nunca después del mes
actual), la leyenda y «Cerrar». La leyenda SHALL empezar con el título «El color indica cuántos síntomas registraste»
(opción H-a del lienzo) y SHALL tener «Pocos», «Algunos», «Muchos», «Otros síntomas», «Sin síntomas», «Emergencia» y
«Hospital», dibujados igual que los días. Tocar un día pasado o de hoy SHALL cerrar la hoja y elegir ese
día. Los días futuros SHALL verse deshabilitados.

#### Scenario: Abre un día del mes pasado
- **GIVEN** hoy es 4 de diciembre
- **WHEN** la persona toca «Ver el mes», luego «Mes anterior» y el 12 de noviembre
- **THEN** la hoja se cierra, el título dice «12 nov» y la tira muestra esa semana

#### Scenario: No va al futuro
- **WHEN** la hoja muestra el mes actual
- **THEN** «Mes siguiente» está deshabilitado

### Requirement: Registrar y corregir días pasados
La persona SHALL poder registrar un día pasado o corregir uno guardado eligiéndolo en la tira o en el calendario
(RF-15, CU-04 3b). Un día pasado SHALL guardarse igual que el de hoy y con la misma barra. Cuando el día elegido no es hoy,
SHALL mostrarse «Volver a hoy». Lo escrito y sin guardar en un día SHALL conservarse al cambiar de día.

#### Scenario: Registra un día olvidado
- **GIVEN** el 1 de diciembre sin registro
- **WHEN** la persona lo elige, responde «Sí, algunos», pone «Dolor abdominal» en 5 y toca «Guardar»
- **THEN** el 1 de diciembre queda guardado y sale en el nivel «Pocos»

#### Scenario: Corrige un día
- **GIVEN** el 2 de diciembre guardado con «Dolor abdominal» en 8
- **WHEN** la persona lo elige, cambia el dolor a 3 y toca «Guardar»
- **THEN** existe un solo 2 de diciembre, con dolor 3

#### Scenario: Vuelve a hoy
- **GIVEN** el día elegido es el 2 de diciembre
- **WHEN** la persona toca «Volver a hoy»
- **THEN** el título dice «Hoy» y la tira muestra la semana actual

#### Scenario: Cambia de día sin guardar
- **GIVEN** la persona puso «Dolor abdominal» en 4 hoy sin guardar
- **WHEN** elige el 2 de diciembre y vuelve a hoy
- **THEN** «Dolor abdominal» sigue en 4 y la barra dice «Sin guardar»

### Requirement: Añadir un síntoma
Al final de los síntomas, «Añadir un síntoma» SHALL abrir una hoja con:
- la línea «Ponle el nombre que le dirías a tu médico.»;
- «Sugeridos», con los síntomas frecuentes del tipo que la persona todavía no tiene;
- un campo para el nombre propio;
- cómo anotarlo: «Del 0 al 10» o «Sí o no»;
- «Que salga todos los días», marcado al abrir;
- la línea «Después no se puede cambiar cómo se anota.»;
- «Añadir» y «Cancelar».

Las sugerencias SHALL ser (RF-16):
- VP y HCP: «Dolor de espalda, brazos o piernas» y «Dolor de cabeza», de 0 a 10;
- EPP y XLP: «Picazón» (sí o no);
- CEP, PCT, HEP y la familia cutánea sin diagnóstico: «Color de la orina», «Picazón o ardor» (sí o no) y «Cansancio»
  (sí o no);
- AIP, ADP y la familia hepática sin diagnóstico: ninguna, y la hoja no muestra «Sugeridos».

Tocar una sugerencia SHALL añadirla al momento. «Añadir» SHALL estar deshabilitado mientras el nombre esté vacío. Al
añadir, SHALL avisar «Cansancio añadido. Va a estar aquí mañana.», o «Cansancio añadido solo para hoy.» si se desmarcó
«Que salga todos los días».

#### Scenario: Crea un campo propio
- **GIVEN** una persona con VP
- **WHEN** toca «Añadir un síntoma», escribe «Dolor en el pecho», elige «Del 0 al 10» y toca «Añadir»
- **THEN** «Dolor en el pecho» aparece entre sus síntomas, marcado como suyo, y la app dice «Dolor en el pecho añadido. Va
  a estar aquí mañana.»

#### Scenario: Elige una sugerencia
- **GIVEN** una persona con VP
- **WHEN** toca «Añadir un síntoma» y luego «Dolor de cabeza»
- **THEN** «Dolor de cabeza» aparece entre sus síntomas y deja de salir en «Sugeridos»

#### Scenario: Sin sugerencias
- **GIVEN** una persona con AIP
- **WHEN** toca «Añadir un síntoma»
- **THEN** la hoja no muestra «Sugeridos»

#### Scenario: Solo para un día
- **WHEN** la persona desmarca «Que salga todos los días» y añade «Mareo»
- **THEN** «Mareo» sale solo en el día elegido y no al día siguiente

### Requirement: Campos propios que se quedan
Un campo propio SHALL guardarse con la cuenta, no con un día: SHALL volver en los días siguientes, incluso sin conexión, y
en otro celular con la misma cuenta y la copia en la nube activa (RF-17). Sin la copia en la nube, los campos propios
SHALL quedarse en el celular, igual que los días (EQ-02). Un campo propio SHALL mostrarse con la etiqueta «Mío».

#### Scenario: Vuelve al día siguiente
- **GIVEN** la persona creó «Dolor en el pecho» el 3 de diciembre
- **WHEN** abre el registro el 4 de diciembre, sin conexión
- **THEN** «Dolor en el pecho» está entre sus síntomas, vacío

#### Scenario: Otro celular
- **GIVEN** una persona con la copia en la nube y el campo «Dolor en el pecho»
- **WHEN** entra con su cuenta en otro celular
- **THEN** ve «Dolor en el pecho» en su registro y lo que anotó antes

### Requirement: Hoja del campo propio
Tocar el nombre de un campo propio, o «Nota, quitar o borrar» dentro de su fila abierta, SHALL abrir su hoja, con:
- el nombre y «Cambiar nombre»;
- cómo se anota («Se anota del 0 al 10» o «Se anota con sí o no») y «Para anotarlo de otra forma, añade uno nuevo.»;
- el control del campo para el día elegido, con el título «Hoy» (o la fecha), y «Nota de hoy · opcional», un texto que
  se guarda con ese día;
- el historial: los días en que se anotó, del más nuevo al más viejo, con la fecha y el valor (RF-18), o «Todavía no lo
  anotaste.»;
- «Quitar del registro diario», con la línea «Lo que anotaste se queda en el historial.»;
- «Borrar con todo su historial».

«Cambiar nombre» SHALL cambiar solo el nombre: lo anotado sigue con el campo, y la app dice «Nombre cambiado. Lo anotado
se queda.». «Quitar del registro diario» SHALL dejar de mostrarlo en los días siguientes y conservar lo anotado en los días
guardados. «Borrar con todo su historial» SHALL pedir confirmación («Se borra Dolor en el pecho y todo lo que anotaste.
No se puede deshacer.», con «Dejarlo» y «Borrar») y, al confirmar, SHALL quitar el campo y su valor de todos los días.

#### Scenario: Ve el historial
- **GIVEN** «Dolor en el pecho» anotado el 1 de diciembre con 6 y el 3 de diciembre con 2
- **WHEN** la persona abre su hoja
- **THEN** ve «3 de diciembre · 2» y debajo «1 de diciembre · 6»

#### Scenario: Cambia el nombre
- **GIVEN** «Dolor en el pecho» con tres días anotados
- **WHEN** lo cambia a «Dolor en el costado»
- **THEN** el campo se llama «Dolor en el costado» y su historial sigue con los tres días

#### Scenario: Lo quita del registro diario
- **GIVEN** «Dolor en el pecho» anotado el 3 de diciembre
- **WHEN** toca «Quitar del registro diario» el 4 de diciembre
- **THEN** el 4 de diciembre ya no lo muestra, y el 3 de diciembre sigue con su valor

#### Scenario: Lo borra con su historial
- **GIVEN** «Dolor en el pecho» anotado en tres días
- **WHEN** toca «Borrar con todo su historial» y confirma con «Borrar»
- **THEN** el campo desaparece y ninguno de los tres días conserva su valor

#### Scenario: Anota una nota
- **GIVEN** «Dolor en el pecho» en 6 hoy
- **WHEN** abre su hoja, escribe «Empezó después del almuerzo» en «Nota de hoy · opcional» y guarda el día
- **THEN** el día guardado tiene esa nota para «Dolor en el pecho»

#### Scenario: Se arrepiente de borrar
- **WHEN** toca «Borrar con todo su historial» y luego «Dejarlo»
- **THEN** el campo y su historial siguen igual

### Requirement: Lesiones de la piel
Para VP, HCP, CEP, HEP, PCT, EPP, XLP y la familia cutánea sin diagnóstico, el registro SHALL permitir anotar una lesión o
reacción de la piel que dura varios días y seguirla día a día (RF-14, HU10, CU-05). Su nombre SHALL ser «lesión» en VP,
HCP, CEP, HEP y PCT, «reacción de ardor» en EPP y XLP, y «reacción de la piel» en la familia cutánea.

El enlace «+ Anotar una lesión nueva» (o «una reacción de ardor nueva», «una reacción de la piel nueva») SHALL estar al
final de la sección «Piel» y abrir una hoja con:
- el título «Lesión nueva» y «Empieza hoy» (o «Empieza el 20 nov» en un día pasado);
- las fotos, primero: una línea «Fotos · 2» con «Solo en este celular», las fotos tomadas como miniaturas, cada una con
  «×» para quitarla (borra su archivo) y que abre el visor al tocarla, y al final un cuadro «+ Foto» con la cámara dentro
  de la app;
- «Dónde»: «Manos», «Antebrazos», «Cara», «Cuello» y «+ Añadir» para escribir otra zona, de a una;
- «Cómo empezó», de a una, con las opciones del tipo y «+ Añadir»;
- «Cómo se ve la piel», varias a la vez, con las palabras del tipo y «+ Añadir»;
- al pie, en una fila del ancho de la hoja, «Cancelar» y «Guardar».

Si la luz del día no es «Nada», «Cómo empezó» SHALL venir marcado en «Sol», o en «Por una ventana» para EPP y XLP si la
luz fue «Por un vidrio». Al guardar, la app SHALL decir «Guardado · el día cuenta como registrado» y el día SHALL quedar
guardado sin cambiar lo demás que tenía.

Las lesiones abiertas SHALL mostrarse siempre en la tarjeta de la porfiria, debajo de la pregunta, aunque la respuesta
sea «Sin síntomas» o no haya respuesta. Cada una SHALL ser un botón con la primera foto o el ícono de la cámara, la zona
(o «Zona sin indicar»), «día N · desde 25 nov» y su estado: «Nueva» el día que empezó, «Actualizar» si ese día no tiene
seguimiento, «Mejor», «Igual» o «Peor» si ese día se comparó, o «Actualizada».

#### Scenario: CEP anota una lesión
- **GIVEN** una persona con CEP
- **WHEN** responde «Sí, algunos», toca «+ Anotar una lesión nueva», toma una foto, elige «Manos», «Sol» y «Ampollas
  nuevas», y toca «Guardar»
- **THEN** aparece una lesión abierta «Manos · día 1 · desde 4 dic · Nueva», con la foto, y el día queda guardado

#### Scenario: EPP anota una reacción de ardor
- **GIVEN** una persona con EPP que anotó la luz «Por un vidrio»
- **WHEN** toca «+ Anotar una reacción de ardor nueva»
- **THEN** la hoja se titula «Reacción de ardor nueva» y «Cómo empezó» viene marcado en «Por una ventana»

#### Scenario: VP tiene lesiones sin dolor en la piel
- **GIVEN** una persona con VP que respondió «Sí, algunos»
- **THEN** ve la sección «Piel» solo con «+ Anotar una lesión nueva», y «Dolor abdominal» en «Otros síntomas»

#### Scenario: Las agudas no tienen lesiones
- **GIVEN** una persona con AIP, ADP o la familia hepática sin diagnóstico
- **THEN** el registro no muestra lesiones ni el enlace para anotarlas

#### Scenario: La lesión abierta se ve sin «Sí, algunos»
- **GIVEN** una lesión abierta en «Antebrazos» desde hace 3 días
- **WHEN** la persona abre el registro sin responder la pregunta
- **THEN** ve «Antebrazos · día 4 · desde 1 dic · Actualizar»

### Requirement: Seguimiento y cierre de una lesión
Tocar una lesión abierta SHALL abrir su hoja de seguimiento, titulada con la zona y «Lesión · día N · desde 25 nov», con:
- las fotos por fecha, de la más vieja a la más nueva, las del día marcadas, cada una un botón que abre el visor, y
  «Añadir la foto de hoy» con la cámara;
- «La última vez (2 dic): Ampollas nuevas», si hubo un seguimiento antes;
- «¿Cómo se ve hoy?», con las señales del tipo y «+ Añadir»;
- «¿Cómo está desde la última vez?»: «Mejor», «Igual» o «Peor»;
- «Guardar», que guarda el seguimiento de ese día;
- «Cerrar esta lesión»;
- «Borrar esta lesión».

Al añadir una foto, la app SHALL decir «Foto guardada en la app, no en tu galería». «Cerrar esta lesión» SHALL cerrarla
en el día elegido y decir «Lesión cerrada · 5 días». Si la lesión empezó ese mismo día, SHALL preguntar antes «¿Cuánto
duró?» con «Menos de 1 h», «1 a 6 h» y «6 a 24 h», y decir, por ejemplo, «Lesión cerrada · menos de 1 hora». Una lesión
cerrada SHALL dejar de mostrarse en el registro.

«Borrar esta lesión» SHALL pedir confirmación: «¿Borrar esta lesión?», «Se borran sus 2 fotos y lo que anotaste en 3
días. Tus días registrados se quedan.», con «Borrar lesión» y «Dejar la lesión». Al confirmar, SHALL decir «Lesión
borrada» con «Deshacer» durante 5 segundos; después SHALL borrar la lesión, sus seguimientos y sus fotos.

#### Scenario: Sigue una lesión
- **GIVEN** una lesión en «Manos» abierta desde el 1 de diciembre
- **WHEN** el 4 de diciembre la abre, elige «Heridas abiertas» y «Peor», y toca «Guardar»
- **THEN** la lesión dice «Peor», y al abrirla el 5 de diciembre ve «La última vez (4 dic): Heridas abiertas»

#### Scenario: Cierra una lesión
- **GIVEN** una lesión abierta desde el 30 de noviembre
- **WHEN** el 4 de diciembre toca «Cerrar esta lesión»
- **THEN** la app dice «Lesión cerrada · 5 días» y la lesión deja de verse en el registro

#### Scenario: Una reacción de horas
- **GIVEN** una reacción de ardor que empezó hoy
- **WHEN** toca «Cerrar esta reacción de ardor» y elige «1 a 6 h»
- **THEN** la reacción queda cerrada con esa duración

#### Scenario: Borra y deshace
- **WHEN** toca «Borrar esta lesión», confirma y toca «Deshacer» antes de 5 segundos
- **THEN** la lesión vuelve con sus fotos y sus seguimientos

### Requirement: Lesiones cerradas
Cuando la persona tiene lesiones cerradas, la tarjeta de la porfiria SHALL mostrar, debajo de las lesiones abiertas y
aunque no haya respondido la pregunta, el enlace «Lesiones cerradas (3)» (o «Reacciones de ardor cerradas», «Reacciones
de la piel cerradas»). El enlace SHALL abrir una hoja con la lista, de la más reciente a la más vieja: la primera foto o el
ícono de la cámara, la zona, las fechas y la duración («20 al 25 nov · 6 días», «2 nov · 1 a 6 horas») y cuántas fotos
tiene, y «Cerrar».

Tocar una lesión de la lista SHALL abrir su hoja de solo lectura, como en el prototipo: la zona; «Lesión cerrada · 20 al
25 nov · 6 días»; las fotos con su fecha, que abren el visor, o «Sin fotos.»; «Lo que anotaste», un renglón por día (el
inicio con cómo empezó y sus señales, cada seguimiento con sus señales y su comparación, y el cierre); «Listo»; y «Borrar
esta lesión», con la misma confirmación y el mismo «Deshacer» que una lesión abierta. La hoja SHALL NOT permitir editarla.
No hay mapa del cuerpo.

#### Scenario: Ve una lesión cerrada
- **GIVEN** una lesión en «Antebrazos» del 20 al 25 de noviembre, con 3 fotos y un seguimiento del 22 con «Heridas
  abiertas» y «Peor»
- **WHEN** la persona toca «Lesiones cerradas (1)» y luego «Antebrazos»
- **THEN** ve «Lesión cerrada · 20 al 25 nov · 6 días», las 3 fotos y «22 nov · Heridas abiertas · Peor»

#### Scenario: Sin lesiones cerradas
- **GIVEN** una persona sin lesiones cerradas
- **THEN** la tarjeta de la porfiria no muestra el enlace

#### Scenario: Borra una lesión cerrada
- **WHEN** abre una lesión cerrada, toca «Borrar esta lesión» y confirma
- **THEN** la lesión sale de la lista, y «Deshacer» la devuelve durante 5 segundos

### Requirement: Fotos dentro de la app
Las fotos de la piel SHALL tomarse con la cámara dentro de la app y guardarse dentro de ella, sin aparecer en la galería
del teléfono (RF-22). Sin el consentimiento de «Fotos en la nube» (spec `photo-backup`), SHALL NOT salir del teléfono,
aunque la copia de los datos esté encendida. En ese caso, la primera vez que la persona añade una foto, la app SHALL
avisar «Las fotos se guardan solo en este celular. Si cambias de celular, no vienen contigo.». Con el consentimiento,
cada foto SHALL subir además cifrada.

Si la persona no da permiso para la cámara, la app SHALL decirlo y la lesión SHALL poder guardarse sin foto. Una foto que
la lesión tiene pero que no está en este celular SHALL:
- bajarse y mostrarse si tiene copia en la nube, con «Cargando foto» mientras tanto;
- mostrarse como «Foto en otro celular» si no tiene copia.

El visor SHALL ocupar toda la pantalla con fondo oscuro, y mostrar «Cerrar», «N de M», la foto, la zona y «día N», y la
foto anterior al lado para comparar («20 nov · antes» y «22 nov · esta»). SHALL pasar de una foto a otra deslizando o con
«Foto anterior» y «Foto siguiente». «Borrar esta foto» SHALL pedir confirmación («¿Borrar esta foto?», con «Borrar» y
«Dejarla») y decir «Foto borrada» con «Deshacer». Borrar una foto SHALL borrar también su copia de la nube. El visor
SHALL NOT ofrecer compartir ni guardar en la galería.

#### Scenario: La foto no va a la galería
- **WHEN** la persona toma una foto de una lesión
- **THEN** la foto se ve en la lesión y no aparece en la galería del teléfono

#### Scenario: Compara dos fotos
- **GIVEN** una lesión con fotos del 20 y del 22 de noviembre
- **WHEN** abre la del 22 en el visor
- **THEN** ve «2 de 2», la del 22 y al lado la del 20 marcada «20 nov · antes»

#### Scenario: Sin permiso de cámara
- **WHEN** la persona no da permiso para la cámara
- **THEN** la app dice que sin permiso no puede tomar fotos, y la lesión se guarda sin foto

#### Scenario: Sin consentimiento de fotos
- **GIVEN** la copia de los datos encendida y sin el consentimiento de las fotos
- **WHEN** la persona toma una foto
- **THEN** la lesión sube y la foto se queda solo en el celular

#### Scenario: Borra una foto con copia
- **GIVEN** una foto con copia en la nube
- **WHEN** la persona la borra y no toca «Deshacer»
- **THEN** la foto se borra del celular y de la nube

### Requirement: Palabras de la piel según el tipo
Las señales y las causas SHALL ser palabras que la persona pueda observar, sin puntuar la gravedad (RF-23):
- VP, HCP, CEP, HEP y PCT: señales «Ampollas nuevas», «Enrojecimiento», «Piel frágil», «Piel rota» y «Heridas abiertas»; cómo
  empezó: «Sol», «Roce», «Golpe» y «No sé»;
- EPP y XLP: señales «Enrojecimiento», «Hinchazón» y «Piel tirante»; cómo empezó: «Sol», «Por una ventana», «Luz de interior»
  y «No sé»;
- familia cutánea sin diagnóstico: señales «Reacción nueva en la piel», «Enrojecimiento», «Piel frágil», «Piel rota» y
  «Heridas abiertas»; cómo empezó: «Sol», «Roce», «Golpe» y «No sé».

Las palabras SHALL venir del contenido de cada tipo (RNF-17).

#### Scenario: EPP nunca ve ampollas
- **GIVEN** una persona con EPP o XLP
- **WHEN** anota o sigue una reacción de ardor
- **THEN** no ve «Ampollas nuevas»

#### Scenario: Sin diagnóstico no se mencionan ampollas
- **GIVEN** una persona de la familia cutánea sin diagnóstico
- **WHEN** anota una reacción de la piel
- **THEN** ninguna palabra menciona ampollas

### Requirement: Otras enfermedades en el registro
Debajo de la tarjeta de la porfiria, el registro SHALL mostrar una tarjeta por cada otra enfermedad de la persona (RF-07,
RF-17), con su punto de color, su nombre, «¿Tuviste síntomas hoy?», «Sin síntomas» y «Sí, algunos», sus síntomas propios
con «Sí, algunos», y «+ Añadir un síntoma», que abre la hoja de «Añadir un síntoma» con la línea «Para Diabetes. Ponle el
nombre que le dirías a tu médico.» y sin «Sugeridos».

Las enfermedades del alta SHALL aparecer sin que la persona haga nada. Al final SHALL estar «+ Añadir una enfermedad»,
que abre una hoja con «Otra enfermedad con la que vives. Se guarda en Mi perfil y sale en tu tarjeta de urgencias.», el
nombre, «Color» con seis colores, «Añadir» y «Cancelar». Al añadir SHALL decir «Enfermedad añadida»; si ya está, «Ya está
en tu lista»; si estaba quitada, «Recuperada · vuelve a tu registro». Las enfermedades SHALL guardarse con la cuenta,
igual que los campos propios.

Con otras enfermedades, la tarjeta de la porfiria SHALL llevar el rótulo «Mi porfiria», o «Porfiria (en estudio)» sin
diagnóstico.

#### Scenario: Enfermedad del alta
- **GIVEN** una persona que en el alta escribió «Diabetes»
- **WHEN** abre «Registro»
- **THEN** ve la tarjeta «Diabetes» debajo de «Mi porfiria»

#### Scenario: Añade una enfermedad
- **WHEN** toca «+ Añadir una enfermedad», escribe «Asma», elige un color y toca «Añadir»
- **THEN** aparece la tarjeta «Asma» y la app dice «Enfermedad añadida»

#### Scenario: Síntoma de otra enfermedad
- **GIVEN** la tarjeta «Diabetes»
- **WHEN** toca «Sí, algunos», luego «+ Añadir un síntoma», escribe «Sed» y lo añade
- **THEN** «Sed» sale en la tarjeta de «Diabetes» y no entre los síntomas de la porfiria

### Requirement: Barra de guardado y hoja de días registrados
El botón de guardar SHALL llevar un anillo que se llena con lo respondido: 4 respuestas en un día con síntomas y 2 en un
día sin síntomas. SHALL decir «Guardar hoy» (o «Guardar 20 nov»), «Actualizar hoy» (o «Actualizar 20 nov») con cambios en un día ya
guardado,
«Guardado · toca para actualizar» o «Listo por hoy», y SHALL estar deshabilitado mientras no haya nada respondido.
Encima, el estado del guardado SHALL seguir la spec `daily-log-sync`, y «Intentar otra vez» SHALL reemplazar el texto
del botón cuando el servidor rechazó el día.

La primera vez que se guarda un día SHALL abrirse una hoja con el número de días registrados («12 días registrados»),
«Guardado por hoy», la próxima insignia («Próxima insignia a los 15 días») y «Listo»; al volver a guardarlo, la app
solo SHALL decir «Actualizado». Los días registrados SHALL contarse igual que en el Inicio. A los 15, 50, 100 y 365 días SHALL mostrar la insignia y
«Llegó tu insignia de 15 días.». Si el día tiene emergencia u hospital, la hoja SHALL decir «Guardado. Cuídate hoy.» y
sumar la fila «Tarjeta de urgencias · Para quien te atienda».

#### Scenario: Guarda el día
- **GIVEN** una persona con 11 días registrados
- **WHEN** guarda hoy
- **THEN** ve «12 días registrados» y «Próxima insignia a los 15 días»

#### Scenario: Insignia
- **GIVEN** una persona con 14 días registrados
- **WHEN** guarda hoy
- **THEN** ve la insignia y «Llegó tu insignia de 15 días.»

#### Scenario: Con emergencia
- **GIVEN** un día con «Fui a emergencia»
- **WHEN** lo guarda
- **THEN** la hoja dice «Guardado. Cuídate hoy.» y muestra «Tarjeta de urgencias»

#### Scenario: Nada respondido
- **WHEN** la persona abre un día sin responder nada
- **THEN** el botón de guardar está deshabilitado

### Requirement: El registro no interpreta
Ningún texto del registro SHALL interpretar síntomas, sugerir un diagnóstico, recomendar un tratamiento ni decir si un
valor es bueno o malo (RNF-07, RF-21). Las sugerencias de «Añadir un síntoma» SHALL presentarse solo como «Sugeridos».

#### Scenario: Dolor alto sin consejo
- **GIVEN** un día con «Dolor abdominal» en 9
- **WHEN** la persona lo guarda
- **THEN** el registro no muestra ningún consejo, alerta médica ni interpretación, solo el estado del guardado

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
