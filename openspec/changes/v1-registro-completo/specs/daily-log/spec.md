## Purpose

La pantalla «Registro»: anotar cómo estuvo un día, hoy o uno pasado, con los campos del tipo de porfiria y los propios, y
ver los días en un calendario de colores, sin que la app interprete nada ni dé por sin síntomas un día que la persona no
marcó así (RF-14 a RF-19, HU07, HU08, HU09).

## ADDED Requirements

### Requirement: Bloques del registro
La pantalla «Registro» SHALL mostrar, en este orden:
1. la tira de la semana y el botón «Mes»;
2. el título del día elegido: «Hoy», o el día de la semana y la fecha («Miércoles 3 de diciembre»);
3. las marcas del día;
4. «¿Cómo te sientes?»;
5. «Luz de hoy», solo para CEP, PCT, HEP, EPP, XLP y la familia cutánea sin diagnóstico;
6. «¿Tuviste síntomas hoy?», o «¿Tuviste síntomas ese día?» en un día pasado;
7. la barra de guardado.

Al abrir la pestaña, el día elegido SHALL ser hoy.

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP
- **WHEN** abre «Registro»
- **THEN** ve la tira de la semana, «Hoy», las marcas, «¿Cómo te sientes?», «¿Tuviste síntomas hoy?» y la barra de
  guardado, y no ve «Luz de hoy»

#### Scenario: Persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** abre «Registro»
- **THEN** ve «Luz de hoy» entre «¿Cómo te sientes?» y «¿Tuviste síntomas hoy?»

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
- EPP y XLP, en la sección «Piel»: «Intensidad del ardor» de 0 a 10 y «Señales de aviso», el tiempo en la luz antes del
  hormigueo, el ardor o el picor, con las opciones «Menos de 5 min», «5 a 15 min», «15 a 30 min» y «Más de 30 min»;
- CEP, PCT, HEP y la familia cutánea sin diagnóstico, en la sección «Piel»: «Dolor en la piel» de 0 a 10.

En los tipos cutáneos, el resto de los síntomas SHALL ir en la sección «Otros síntomas».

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
- **THEN** ve la sección «Piel» con «Intensidad del ardor» y «Señales de aviso», y «Señales de aviso» ofrece «Menos de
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
- **WHEN** elige el 2 de diciembre, pone «Intensidad del ardor» en 3 y toca «Guardar»
- **THEN** ve la sección «Piel» de EPP, y el día guardado tiene «Intensidad del ardor» en 3 y sigue con «Dolor
  abdominal» en 6

### Requirement: Luz de hoy
Para CEP, PCT, HEP, EPP, XLP y la familia cutánea sin diagnóstico, el bloque «Luz de hoy» SHALL preguntar el tiempo en la
luz, con las opciones «Nada», «15 min», «30 min», «1 h», «2 h» y «Otro», que pide los minutos. Debajo SHALL estar
«Protección» (sí o no). Para EPP y XLP SHALL añadir «¿Dónde fue la luz?», con «Directa», «Por un vidrio» y «Las dos», y la
línea «Las ventanas dejan pasar la luz» (HU11). El bloque SHALL responderse aunque la persona no haya respondido la
pregunta por los síntomas, y SHALL NOT decir si el tiempo fue mucho o poco.

#### Scenario: EPP anota la luz
- **GIVEN** una persona con EPP
- **WHEN** elige «30 min», «Protección» sí y «Por un vidrio», y toca «Guardar»
- **THEN** el día queda guardado con esos tres valores

#### Scenario: Pocos minutos
- **GIVEN** una persona con XLP que reacciona en segundos
- **WHEN** elige «Otro» y escribe 3
- **THEN** el tiempo en la luz queda en 3 minutos

#### Scenario: PCT no ve el vidrio
- **GIVEN** una persona con PCT
- **THEN** «Luz de hoy» muestra el tiempo y «Protección», y no muestra «¿Dónde fue la luz?»

### Requirement: Ánimo
El bloque «¿Cómo te sientes?» SHALL mostrar cinco caras con su nombre en texto: «Muy mal», «Mal», «Normal», «Bien» y
«Muy bien». Tocar la cara elegida SHALL quitarla. Debajo, «Más» SHALL abrir «Ansiedad» de 0 a 10, los sentimientos propios
y «Añadir un sentimiento», que crea un campo propio del ánimo (RF-17).

#### Scenario: Elige cómo se siente
- **WHEN** la persona toca «Bien»
- **THEN** «Bien» queda marcada y la barra dice «Sin guardar»

#### Scenario: Añade un sentimiento
- **WHEN** abre «Más», toca «Añadir un sentimiento», escribe «Irritable» y toca «Añadir»
- **THEN** «Irritable» aparece en el ánimo y no entre los síntomas

### Requirement: Marcas del día
Arriba del ánimo SHALL estar la marca «Urgencias u hospital». Al tocarla SHALL abrir dos opciones, «Fui a urgencias» y
«Me quedé en el hospital», y solo una puede estar elegida. Una vez elegida, la marca SHALL decir «Urgencias» u «Hospital».
Tocar otra vez la opción elegida SHALL quitarla. Ninguna de las dos SHALL cambiar el color del día ni responder la pregunta
por los síntomas (RF-14).

Junto a ella SHALL estar «Periodo», que con un toque marca que ese día hubo menstruación y con otro lo quita. «Periodo»
SHALL NOT mostrarse si en el alta se eligió el sexo masculino. No hay seguimiento del ciclo.

Cada marca SHALL decir si está puesta con algo más que el color.

#### Scenario: Fue a urgencias
- **GIVEN** un día con «Dolor abdominal» en 4
- **WHEN** la persona toca «Urgencias u hospital», elige «Fui a urgencias» y guarda
- **THEN** la marca dice «Urgencias», el día sigue con el color de 4 y lleva el ícono de urgencias

#### Scenario: Se quedó en el hospital
- **GIVEN** un día con «Fui a urgencias»
- **WHEN** la persona elige «Me quedé en el hospital»
- **THEN** la marca dice «Hospital» y «Fui a urgencias» deja de estar elegida

#### Scenario: Marca el periodo
- **GIVEN** una persona que en el alta eligió el sexo femenino
- **WHEN** toca «Periodo» y guarda
- **THEN** el día queda guardado con el periodo marcado

#### Scenario: Sexo masculino
- **GIVEN** una persona que en el alta eligió el sexo masculino
- **WHEN** abre «Registro»
- **THEN** no ve «Periodo»

### Requirement: Color del día
Cada día SHALL tener uno de estos niveles, con el mismo cálculo y la misma leyenda en los once perfiles (RF-19), según el
campo de dolor guardado ese día («Dolor abdominal», «Intensidad del ardor» o «Dolor en la piel»), aunque sea de un tipo
anterior de la persona; si el día tiene más de uno, SHALL contar el más alto:
- sin color: no hay nada guardado, o no se respondió la pregunta por los síntomas;
- «Sin síntomas»: la persona eligió «Sin síntomas»;
- «Otros síntomas»: «Sí, algunos» sin dolor, o con dolor 0;
- «Bajo»: dolor 1 o 2;
- «Medio»: dolor de 3 a 5;
- «Alto»: dolor de 6 a 10, en rojo.

Un día con urgencias u hospital SHALL llevar además su ícono, distinto por la forma. El nivel SHALL decirse también en
texto para los lectores de pantalla (RNF-19), y el día elegido SHALL mostrar su valor debajo de la tira («Dolor abdominal 4
de 10», «Sin síntomas» o los nombres de los síntomas anotados, y «· Urgencias» u «· Hospital» si corresponde).

#### Scenario: Dolor alto
- **GIVEN** un día guardado con «Dolor abdominal» en 7
- **THEN** el día sale en el nivel «Alto», en rojo, y debajo de la tira dice «Dolor abdominal 7 de 10»

#### Scenario: Solo otros síntomas
- **GIVEN** un día guardado con «Sí, algunos» y solo «Cansancio» en sí
- **THEN** el día sale como «Otros síntomas» y debajo de la tira dice «Cansancio»

#### Scenario: Mismo cálculo en EPP
- **GIVEN** una persona con EPP y un día con «Intensidad del ardor» en 3
- **THEN** el día sale en el nivel «Medio»

#### Scenario: Después de cambiar el tipo
- **GIVEN** un día guardado con «Dolor abdominal» en 7, y la persona pasó de AIP a EPP
- **THEN** el día sigue en el nivel «Alto» y debajo de la tira dice «Dolor abdominal 7 de 10»

#### Scenario: Lector de pantalla
- **WHEN** un lector de pantalla pasa por el 3 de diciembre, guardado con dolor 7 y «Fui a urgencias»
- **THEN** dice la fecha, «dolor 7 de 10» y «urgencias»

### Requirement: Tira de la semana
La tira SHALL mostrar siete días seguidos, cada uno con la inicial del día, el número y su nivel. La última página SHALL
terminar hoy, así que la tira nunca muestra días futuros. SHALL deslizarse por páginas de siete días hasta 53 páginas
atrás, y también moverse con las flechas «Semana anterior» y «Semana siguiente». Tocar un día SHALL elegirlo. Al elegir un
día que está en otra página, la tira SHALL moverse a esa página.

#### Scenario: Elige un día de la semana
- **GIVEN** hoy es viernes 4 de diciembre
- **WHEN** la persona toca el miércoles 2
- **THEN** el título dice «Miércoles 2 de diciembre» y el registro muestra lo guardado ese día

#### Scenario: Semana anterior
- **WHEN** la persona toca «Semana anterior»
- **THEN** la tira muestra la semana anterior y el día elegido no cambia

#### Scenario: Termina hoy
- **GIVEN** hoy es viernes 4 de diciembre
- **WHEN** la persona abre «Registro»
- **THEN** la tira va del sábado 28 de noviembre al viernes 4 de diciembre, y «Semana siguiente» está deshabilitado

### Requirement: Calendario del mes
El botón «Mes» SHALL abrir una hoja con el mes del día elegido, la línea «Toca un día para anotarlo o corregirlo», un
círculo por día con su nivel, las flechas «Mes anterior» y «Mes siguiente» (hasta 11 meses atrás y nunca después del mes
actual), la leyenda y «Cerrar». La leyenda SHALL tener «Bajo», «Medio», «Alto», «Otros síntomas», «Sin síntomas»,
«Urgencias» y «Hospital», dibujados igual que los días. Tocar un día pasado o de hoy SHALL cerrar la hoja y elegir ese
día. Los días futuros SHALL verse deshabilitados.

#### Scenario: Abre un día del mes pasado
- **GIVEN** hoy es 4 de diciembre
- **WHEN** la persona toca «Mes», luego «Mes anterior» y el 12 de noviembre
- **THEN** la hoja se cierra, el título dice «Jueves 12 de noviembre» y la tira muestra esa semana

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
- **THEN** el 1 de diciembre queda guardado y sale en el nivel «Medio»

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
- EPP y XLP: «Picor» (sí o no);
- CEP, PCT, HEP y la familia cutánea sin diagnóstico: «Color de la orina», «Picor o ardor» (sí o no) y «Cansancio»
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
Tocar el nombre de un campo propio SHALL abrir su hoja, con:
- el nombre y «Cambiar nombre»;
- cómo se anota («Se anota del 0 al 10» o «Se anota con sí o no») y «Para anotarlo de otra forma, añade uno nuevo.»;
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

#### Scenario: Se arrepiente de borrar
- **WHEN** toca «Borrar con todo su historial» y luego «Dejarlo»
- **THEN** el campo y su historial siguen igual

### Requirement: El registro no interpreta
Ningún texto del registro SHALL interpretar síntomas, sugerir un diagnóstico, recomendar un tratamiento ni decir si un
valor es bueno o malo (RNF-07, RF-21). Las sugerencias de «Añadir un síntoma» SHALL presentarse solo como «Sugeridos».

#### Scenario: Dolor alto sin consejo
- **GIVEN** un día con «Dolor abdominal» en 9
- **WHEN** la persona lo guarda
- **THEN** el registro no muestra ningún consejo, alerta médica ni interpretación, solo el estado del guardado
