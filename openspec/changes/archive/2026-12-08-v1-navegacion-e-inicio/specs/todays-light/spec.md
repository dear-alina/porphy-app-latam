## Purpose

La Luz del día muestra cómo está la luz hoy según el tipo de porfiria: el máximo, cómo cambia hora por hora y por qué
cada nivel es así ese día, con su fuente, su hora y el lugar aproximado. Nunca la presenta como un veredicto de que sea
seguro salir (RF-24, RF-13, CU-08, HU06).

## ADDED Requirements

### Requirement: La luz según el tipo
Para CEP, PCT, HEP, VP, HCP y la familia cutánea sin diagnóstico, la pantalla SHALL empezar con una tarjeta, teñida con
el color suave del nivel del máximo, que muestra en un solo bloque:
- «Índice UV máximo de hoy»;
- el índice UV máximo del día, en grande;
- el lugar, «Hoy · cerca de {ciudad}» (o «Hoy · tu zona»);
- el nivel del máximo en una píldora de color con su nombre. La escala es Bajo de 0 a 2, Moderado de 3 a 5 y Alto de 6
  o más.

Debajo de la tarjeta, una línea SHALL decir el tramo del nivel más alto y la hora del pico, por ejemplo «Alto de 10 a. m.
a 3 p. m. · pico al mediodía», o «Bajo de 6 a. m. a 7 p. m. · pico a la 1 p. m.».

Las horas SHALL escribirse con a. m. y p. m., sin minutos: «10 a. m.», «4 p. m.», «12 a. m.» para la medianoche y «12 del
mediodía» (o «al mediodía») para las 12. Si los dos extremos de un tramo son de la misma mitad del día, el primero va sin
sufijo: «de 9 a 10 a. m.».

Debajo de «Por hora», la pantalla SHALL mostrar siempre, con un ícono de sol, «Con índice bajo tu piel también puede
reaccionar a la luz.». La pantalla SHALL NOT decir que sea seguro salir ni dar una hora «sin riesgo». El color del
nivel SHALL ir siempre con su nombre en texto.

#### Scenario: Día alto
- **GIVEN** una persona con CEP en Lima y un pronóstico con máximo 7 a las 12, alto de 10 a 15
- **WHEN** abre la Luz del día
- **THEN** ve, en una tarjeta, «Índice UV máximo de hoy», el 7, «Hoy · cerca de Lima» y «Alto»
- **AND** debajo, «Alto de 10 a. m. a 3 p. m. · pico al mediodía»

#### Scenario: Día bajo
- **GIVEN** una persona con VP y un pronóstico con máximo 2 a las 13
- **WHEN** abre la Luz del día
- **THEN** ve el 2 con «Bajo», la línea del tramo bajo con «pico a la 1 p. m.» y «Con índice bajo tu piel también puede
  reaccionar a la luz.»

### Requirement: Detalle por hora
La sección «Por hora» SHALL mostrar:
- la franja de las 24 horas con el color de cada nivel;
- la marca de la hora actual;
- la escala «12 a. m.», «6 a. m.», «12 m.», «6 p. m.», «12 a. m.».

La franja SHALL ser el control para elegir una hora, deslizando o tocando:
- mientras se desliza, la marca SHALL seguir al dedo sin saltos;
- sobre la marca SHALL aparecer una burbuja con la hora («10 a. m.»);
- al soltar, la marca SHALL acomodarse en el centro de la hora elegida.

Al lado del detalle SHALL haber dos botones, «Hora anterior» y «Hora siguiente», que mueven de a una hora, para quien no
puede arrastrar. Al abrir la pantalla, la hora elegida SHALL ser la actual.

Para la hora elegida, el detalle SHALL mostrar:
- la hora, con «· ahora» si es la actual;
- el nivel en una píldora, o «De noche»;
- el índice UV en grande, en un recuadro teñido con el color suave de su nivel, con el título «Índice UV a esta hora»;
- una línea con las nubes y su efecto. Si el índice con cielo despejado es mayor: «Nubes 35 % · sin nubes sería 8». Si
  no: «Nubes 35 % · casi no cambian el índice». De noche: «De noche el índice UV es 0.».

El detalle SHALL NOT decir que una hora sea segura.

#### Scenario: Desliza hasta el mediodía
- **GIVEN** una persona con PCT en Lima a las 11:20, con un pronóstico de máximo 7 a las 12, 8 con cielo despejado y 35 % de nubes
- **WHEN** desliza la franja hasta las 12
- **THEN** mientras desliza ve la burbuja «12 del mediodía»
- **AND** al soltar ve «12 del mediodía», «Alto», el 7 y «Nubes 35 % · sin nubes sería 8»

#### Scenario: Usa los botones
- **GIVEN** la pantalla con las 11 a. m. elegidas
- **WHEN** toca «Hora siguiente» dos veces
- **THEN** el detalle muestra la 1 p. m. y la marca de la franja se mueve a esa hora

#### Scenario: De noche
- **WHEN** la persona elige las 10 p. m.
- **THEN** ve «10 p. m.», «De noche», el 0 y «De noche el índice UV es 0.», sin decir que sea seguro

### Requirement: Niveles de hoy
Junto al título «Por hora» SHALL haber un botón ⓘ, «Ver niveles de hoy». Al tocarlo, SHALL abrirse una hoja «Niveles de
hoy» con una fila por nivel, con su color, su escala y sus horas exactas de hoy, entre las 6 a. m. y las 7 p. m.:
- «Índice UV Alto (6 o más):» y, por ejemplo, «de 10 a. m. a 3 p. m.»;
- «Índice UV Moderado (3 a 5):» y, por ejemplo, «de 9 a 10 a. m. y de 3 a 5 p. m.»;
- «Índice UV Bajo (0 a 2):» y, por ejemplo, «de 6 a 9 a. m. y de 5 a 7 p. m.»;
- «De noche (0):» y «de 7 p. m. a 6 a. m.».

La fila del nivel de la hora actual SHALL llevar la etiqueta «Ahora». Si un nivel no ocurre hoy, su fila SHALL decir «Hoy
no llega a este nivel». La hoja SHALL cerrarse con «Cerrar» o tocando fuera de ella.

#### Scenario: Abre los niveles
- **GIVEN** un día alto de 10 a 15, moderado de 9 a 10 y de 15 a 17, a las 11:20
- **WHEN** la persona toca ⓘ
- **THEN** ve «Índice UV Alto (6 o más): de 10 a. m. a 3 p. m.» con «Ahora», «Índice UV Moderado (3 a 5): de 9 a 10 a. m. y
  de 3 a 5 p. m.», «Índice UV Bajo (0 a 2): de 6 a 9 a. m. y de 5 a 7 p. m.» y «De noche (0): de 7 p. m. a 6 a. m.»

#### Scenario: Un nivel que no ocurre
- **GIVEN** un día con máximo 2
- **WHEN** la persona abre los niveles de hoy
- **THEN** la fila «Índice UV Alto (6 o más):» dice «Hoy no llega a este nivel»

### Requirement: EPP y XLP sin índice ni nivel
Para EPP y XLP, la pantalla SHALL NOT mostrar el índice UV, el nivel, la franja, el detalle por hora, los niveles de hoy
ni una hora sin riesgo, ni el botón ⓘ de los niveles. SHALL decir «Ningún pronóstico mide la luz visible que afecta en la EPP y la XLP, así que aquí no
le ponemos un nivel.», con el lugar aproximado.

#### Scenario: Persona con XLP
- **GIVEN** una persona con XLP y un pronóstico con máximo 9
- **WHEN** abre la Luz del día
- **THEN** no ve ningún número, nivel, franja ni detalle, y ve la explicación de por qué

### Requirement: Lugar aproximado
La luz SHALL pedirse para la zona de la persona, a partir de la ubicación aproximada del celular, nunca de la exacta. El
celular SHALL redondear la ubicación a una celda de unos 10 km antes de enviarla. La pantalla SHALL mostrar el lugar como
«cerca de {ciudad}» cuando se conoce, o «tu zona» si no. Sin permiso de ubicación, SHALL decir «Activa la ubicación
aproximada para ver la luz de tu zona.» con un botón «Activar ubicación», sin bloquear el resto de la app.

#### Scenario: Da permiso
- **GIVEN** una persona en Miraflores, Lima, que da el permiso de ubicación aproximada
- **WHEN** abre la Luz del día
- **THEN** la app envía solo la celda redondeada, nunca la posición exacta, y la pantalla dice «Hoy · cerca de Lima»

#### Scenario: No da permiso
- **GIVEN** una persona que no dio el permiso de ubicación
- **WHEN** abre la Luz del día
- **THEN** ve «Activa la ubicación aproximada para ver la luz de tu zona.» y el botón «Activar ubicación», sin ningún dato inventado

### Requirement: Hora del dato, Actualizar y última lectura
Al pie, la pantalla SHALL decir la fuente y hace cuánto se obtuvo el dato, «Fuente: Open-Meteo · actualizado hace 18
min» (o «hace un momento»). Al lado SHALL haber un botón con solo el ícono de actualizar, con el nombre accesible
«Actualizar», que vuelve a pedir la luz. Hasta que pasen 15 minutos desde que se obtuvo el dato, el ícono SHALL verse
apagado. Si se toca entonces, SHALL aparecer debajo, en chico, «Podrás actualizar en N min», sin pedir la luz. No hay un
límite de veces por día.

Si no puede actualizar el dato (sin conexión o con el servicio caído), SHALL mostrar la última lectura guardada con
«Última lectura · cerca de {ciudad}» y «Sin conexión. Actualizado {día}, {hora} · puede haber cambiado.», en color de
precaución, con el botón «Intentar otra vez» y sin la franja ni el detalle. Una lectura de otro día SHALL NOT
presentarse nunca como la de hoy. Sin ninguna lectura guardada, SHALL decir «No pudimos traer la luz de hoy.» con
«Intentar otra vez».

#### Scenario: Actualiza
- **GIVEN** un dato obtenido hace 18 minutos
- **WHEN** la persona toca el ícono de actualizar
- **THEN** la app vuelve a pedir la luz y el pie dice «Fuente: Open-Meteo · actualizado hace un momento»

#### Scenario: Todavía no puede actualizar
- **GIVEN** un dato obtenido hace 4 minutos
- **WHEN** la persona toca el ícono de actualizar
- **THEN** la app no pide la luz y aparece «Podrás actualizar en 11 min»

#### Scenario: Sin conexión con una lectura de ayer
- **GIVEN** una persona con PCT, en modo avión, con la lectura de ayer a las 9:12 guardada
- **WHEN** abre la Luz del día
- **THEN** ve «Última lectura · cerca de Lima», el 7 con «Alto» y «Sin conexión. Actualizado ayer, 9:12 · puede haber cambiado.», sin franja

#### Scenario: Vuelve la conexión
- **GIVEN** la pantalla mostrando la última lectura sin conexión
- **WHEN** vuelve la red y la persona toca «Intentar otra vez»
- **THEN** ve la luz de hoy con «actualizado hace un momento»

### Requirement: Solo para tipos sensibles a la luz
La Luz del día SHALL existir solo para CEP, PCT, HEP, EPP, XLP, VP, HCP y la familia cutánea sin diagnóstico. Para AIP, ADP
y la familia hepática sin diagnóstico, la app SHALL NOT pedir la ubicación ni consultar la luz.

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP
- **WHEN** usa la app
- **THEN** nunca ve la Luz del día y la app nunca le pide la ubicación
