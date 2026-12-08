## Purpose

La Luz del día muestra cómo está la luz hoy según el tipo de porfiria: el máximo, cómo cambia hora por hora y por qué
cada nivel es así ese día, con su fuente, su hora y el lugar aproximado. Nunca la presenta como un veredicto de que sea
seguro salir (RF-24, RF-13, CU-08, HU06).

## ADDED Requirements

### Requirement: La luz según el tipo
Para CEP, PCT, HEP, VP, HCP y la familia cutánea sin diagnóstico, la pantalla SHALL empezar con un bloque que muestra:
- la etiqueta «Hoy · cerca de {ciudad}» (o «Hoy · tu zona»);
- el índice UV máximo del día, en grande, con su nivel en texto y en color. La escala es Bajo de 0 a 2, Moderado de 3 a 5
  y Alto de 6 o más;
- una línea con la hora del máximo y el tramo del nivel más alto, por ejemplo «Más alto a las 12:00 · alto de 10:00 a
  15:00», o «Bajo todo el día».

Al final de la pantalla SHALL decir «Fuente: Open-Meteo». Cuando el máximo es bajo, la línea SHALL agregar «Un índice UV
bajo no es lo mismo que no reaccionar.». La pantalla SHALL NOT decir que sea seguro salir ni dar una hora «sin riesgo».
El color del nivel SHALL ir siempre con su nombre en texto.

#### Scenario: Día alto
- **GIVEN** una persona con CEP en Lima y un pronóstico con máximo 7 a las 12:00, alto de 10:00 a 15:00
- **WHEN** abre la Luz del día
- **THEN** ve «Hoy · cerca de Lima», el 7 con «Alto», «Más alto a las 12:00 · alto de 10:00 a 15:00» y «Fuente: Open-Meteo»

#### Scenario: Día bajo
- **GIVEN** una persona con VP y un pronóstico con máximo 2
- **WHEN** abre la Luz del día
- **THEN** ve el 2 con «Bajo», «Bajo todo el día» y «Un índice UV bajo no es lo mismo que no reaccionar.»

### Requirement: Detalle por hora
Debajo del bloque, la sección «Por hora» SHALL mostrar la franja de las 24 horas con el color de cada nivel, la marca de
la hora actual y un control para elegir una hora deslizando sobre ella. Al lado del detalle SHALL haber dos botones,
«Hora anterior» y «Hora siguiente», que mueven de a una hora, para quien no puede arrastrar. Al abrir la pantalla, la
hora elegida SHALL ser la actual.

Para la hora elegida, el detalle SHALL mostrar:
- la hora, con «· ahora» si es la actual;
- el nivel, en texto y color, o «De noche»;
- el índice UV;
- el índice UV con cielo despejado;
- las nubes, en %;
- la temperatura, en °C.

Debajo SHALL ir una sola nota: «Las nubes lo bajaron N puntos.» si el índice con cielo despejado es mayor, «Las nubes casi
no lo cambian.» si no, y «De noche el índice UV es 0.» de noche. El detalle SHALL NOT decir que una hora sea segura.

#### Scenario: Desliza hasta el mediodía
- **GIVEN** una persona con PCT en Lima a las 11:20, con un pronóstico de máximo 7 a las 12:00, 8 con cielo despejado y 35 % de nubes
- **WHEN** desliza el control hasta las 12:00
- **THEN** ve «12:00», «Alto», índice 7, con cielo despejado 8, nubes 35 %, la temperatura y «Las nubes lo bajaron 1 punto.»

#### Scenario: Usa los botones
- **GIVEN** la pantalla con las 11:00 elegidas
- **WHEN** toca «Hora siguiente» dos veces
- **THEN** el detalle muestra las 13:00 y la marca de la franja se mueve a esa hora

#### Scenario: De noche
- **WHEN** la persona elige las 22:00
- **THEN** ve «De noche», índice 0 y «De noche el índice UV es 0.», sin decir que sea seguro

### Requirement: Niveles de hoy
La sección «Niveles de hoy» SHALL tener un selector con «Bajo», «Moderado» y «Alto», cada uno con su color. Al abrir la
pantalla SHALL estar elegido el nivel de la hora actual. Para el nivel elegido SHALL mostrar su escala y las horas de hoy
en que estuvo en ese nivel, por ejemplo «Alto: 6 o más» y «De 10:00 a 15:00.». Para «Alto» SHALL agregar el máximo, su
hora y el índice con cielo despejado («Máximo 7 a las 12:00; con cielo despejado, 8.»). Para «Bajo» SHALL agregar «Un
índice UV bajo no es lo mismo que no reaccionar.». Si un nivel no ocurrió hoy, SHALL decir «Hoy no llegó a este nivel.».

#### Scenario: Toca Moderado
- **GIVEN** un día moderado de 9:00 a 10:00 y de 15:00 a 17:00
- **WHEN** la persona toca «Moderado»
- **THEN** ve «Moderado: de 3 a 5» y «De 9:00 a 10:00 y de 15:00 a 17:00.»

#### Scenario: Un nivel que no ocurrió
- **GIVEN** un día con máximo 2
- **WHEN** la persona toca «Alto»
- **THEN** ve «Alto: 6 o más» y «Hoy no llegó a este nivel.»

### Requirement: EPP y XLP sin índice ni nivel
Para EPP y XLP, la pantalla SHALL NOT mostrar el índice UV, el nivel, la franja, el detalle por hora, los niveles de hoy
ni una hora sin riesgo. SHALL decir «Ningún pronóstico mide la luz visible que afecta en la EPP y la XLP, así que aquí no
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
La pantalla SHALL mostrar hace cuánto se obtuvo el dato («Actualizado hace 18 min») junto a un botón «Actualizar» que
vuelve a pedir la luz. El botón SHALL quedar desactivado hasta que pasen 15 minutos desde que se obtuvo el dato, y
mientras tanto SHALL decir cuánto falta («Actualizar en 11 min»). No hay un límite de veces por día.

Si no puede actualizar el dato (sin conexión o con el servicio caído), SHALL mostrar la última lectura guardada con
«Última lectura · cerca de {ciudad}» y «Sin conexión. Actualizado {día}, {hora} · puede haber cambiado.», en color de
precaución, con el botón «Intentar otra vez» y sin la franja, el detalle ni los niveles. Una lectura de otro día SHALL
NOT presentarse nunca como la de hoy. Sin ninguna lectura guardada, SHALL decir «No pudimos traer la luz de hoy.» con
«Intentar otra vez».

#### Scenario: Actualiza
- **GIVEN** un dato obtenido hace 18 minutos
- **WHEN** la persona toca «Actualizar»
- **THEN** la app vuelve a pedir la luz, la pantalla dice «Actualizado hace un momento» y el botón dice «Actualizar en 15 min», desactivado

#### Scenario: Todavía no puede actualizar
- **GIVEN** un dato obtenido hace 4 minutos
- **WHEN** la persona mira el botón
- **THEN** está desactivado y dice «Actualizar en 11 min»

#### Scenario: Sin conexión con una lectura de ayer
- **GIVEN** una persona con PCT, en modo avión, con la lectura de ayer a las 9:12 guardada
- **WHEN** abre la Luz del día
- **THEN** ve «Última lectura · cerca de Lima», el 7 con «Alto» y «Sin conexión. Actualizado ayer, 9:12 · puede haber cambiado.», sin franja

#### Scenario: Vuelve la conexión
- **GIVEN** la pantalla mostrando la última lectura sin conexión
- **WHEN** vuelve la red y la persona toca «Intentar otra vez»
- **THEN** ve la luz de hoy con «Actualizado hace un momento»

### Requirement: Solo para tipos sensibles a la luz
La Luz del día SHALL existir solo para CEP, PCT, HEP, EPP, XLP, VP, HCP y la familia cutánea sin diagnóstico. Para AIP, ADP
y la familia hepática sin diagnóstico, la app SHALL NOT pedir la ubicación ni consultar la luz.

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP
- **WHEN** usa la app
- **THEN** nunca ve la Luz del día y la app nunca le pide la ubicación
