## Purpose

La Luz del día muestra cómo está la luz hoy según el tipo de porfiria, con su fuente, su hora y el lugar aproximado, y
nunca como un veredicto de que sea seguro salir (RF-24, RF-13, CU-08, HU06).

## ADDED Requirements

### Requirement: La luz según el tipo
Para CEP, PCT, HEP, VP, HCP y la familia cutánea sin diagnóstico, la pantalla SHALL mostrar:
- el título «Índice UV N · {nivel} hoy», con N el máximo del día y el nivel según la escala: Bajo de 0 a 2, Moderado de 3
  a 5 y Alto de 6 o más;
- el tramo del nivel más alto, por ejemplo «Alto de 10:00 a 15:00», o «Bajo todo el día»;
- la franja «Índice UV por hora», con las 24 horas y su leyenda, que marca la hora actual;
- la nota «Pronóstico de Open-Meteo.».

Cuando el máximo es bajo, la nota SHALL agregar «Un índice UV bajo no es lo mismo que no reaccionar.». La pantalla SHALL
NOT decir que sea seguro salir ni dar una hora «sin riesgo».

#### Scenario: Día alto
- **GIVEN** una persona con CEP y un pronóstico con máximo 7, alto de 10:00 a 15:00
- **WHEN** abre la Luz del día
- **THEN** ve «Índice UV 7 · Alto hoy», «Alto de 10:00 a 15:00», la franja por hora y «Pronóstico de Open-Meteo.»

#### Scenario: Día bajo
- **GIVEN** una persona con VP y un pronóstico con máximo 2
- **WHEN** abre la Luz del día
- **THEN** ve «Índice UV 2 · Bajo hoy», «Bajo todo el día» y «Un índice UV bajo no es lo mismo que no reaccionar.»

### Requirement: EPP y XLP sin índice ni nivel
Para EPP y XLP, la pantalla SHALL NOT mostrar el índice UV, el nivel, la franja ni una hora sin riesgo. SHALL decir
«Ningún pronóstico mide la luz visible que afecta en la EPP y la XLP, así que aquí no le ponemos un nivel.», con el lugar
aproximado.

#### Scenario: Persona con XLP
- **GIVEN** una persona con XLP y un pronóstico con máximo 9
- **WHEN** abre la Luz del día
- **THEN** no ve ningún número, nivel ni franja, y ve la explicación de por qué

### Requirement: Lugar aproximado
La luz SHALL pedirse para la zona de la persona, a partir de la ubicación aproximada del celular, nunca de la exacta. El
celular SHALL redondear la ubicación a una celda de unos 10 km antes de enviarla. La pantalla SHALL mostrar el lugar como
«Cerca de {ciudad}» cuando se conoce, o «Tu zona» si no. Sin permiso de ubicación, SHALL decir «Activa la ubicación
aproximada para ver la luz de tu zona.» con un botón «Activar ubicación», sin bloquear el resto de la app.

#### Scenario: Da permiso
- **GIVEN** una persona en Miraflores, Lima, que da el permiso de ubicación aproximada
- **WHEN** abre la Luz del día
- **THEN** la app envía solo la celda redondeada, nunca la posición exacta, y la pantalla dice «Cerca de Lima»

#### Scenario: No da permiso
- **GIVEN** una persona que no dio el permiso de ubicación
- **WHEN** abre la Luz del día
- **THEN** ve «Activa la ubicación aproximada para ver la luz de tu zona.» y el botón «Activar ubicación», sin ningún dato inventado

### Requirement: Hora del dato y última lectura
La pantalla SHALL mostrar cuándo se obtuvo el dato («Actualizado hoy, 9:12»). Si no puede actualizarlo (sin conexión o con
el servicio caído), SHALL mostrar la última lectura guardada con su fecha y hora, en color de precaución, con «puede haber
cambiado», y sin la franja por hora. Una lectura de otro día SHALL NOT presentarse nunca como la de hoy. Sin ninguna
lectura guardada, SHALL decir «No pudimos traer la luz de hoy.» con «Intentar otra vez».

#### Scenario: Sin conexión con una lectura de ayer
- **GIVEN** una persona con PCT, en modo avión, con la lectura de ayer a las 9:12 guardada
- **WHEN** abre la Luz del día
- **THEN** ve «Sin conexión. Última lectura: Índice UV 7 · Alto.» y «Actualizado ayer, 9:12 · puede haber cambiado», sin franja

#### Scenario: Vuelve la conexión
- **GIVEN** la pantalla mostrando la última lectura sin conexión
- **WHEN** vuelve la red y la persona toca «Intentar otra vez»
- **THEN** ve la luz de hoy con «Actualizado hoy» y la hora

### Requirement: Solo para tipos sensibles a la luz
La Luz del día SHALL existir solo para CEP, PCT, HEP, EPP, XLP, VP, HCP y la familia cutánea sin diagnóstico. Para AIP, ADP
y la familia hepática sin diagnóstico, la app SHALL NOT pedir la ubicación ni consultar la luz.

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP
- **WHEN** usa la app
- **THEN** nunca ve la Luz del día y la app nunca le pide la ubicación
