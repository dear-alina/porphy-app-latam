## Purpose

La persona se lleva todo lo que registró, sin pedir ayuda a nadie: un archivo armado en su celular que puede guardar o
mandar a su médico (RF-18, RF-28, HU24 en parte).

## ADDED Requirements

### Requirement: Qué lleva la exportación
«Llevarme mi registro», en «App y cuenta» de Perfil, SHALL generar en el celular un archivo `.zip` con:
- `registro.csv`: un día por fila con su fecha, sus síntomas y valores, sus campos propios, sus marcas (urgencias,
  hospital, periodo), el ánimo y las notas;
- `datos.json`: lo mismo que el CSV, más los campos propios con su historial, las lesiones, las otras enfermedades
  (también las archivadas) con sus campos propios, y los tratamientos con su «Para», sus fechas de inicio y fin y todas
  sus tomas;
- `fotos/`: las fotos de las lesiones que están en el celular, descifradas.

Los nombres de las columnas y de los campos SHALL estar en español y sin códigos internos.

#### Scenario: Campo propio en la exportación
- **GIVEN** una persona que anotó su campo propio «Hormigueo en las manos» durante cinco días
- **WHEN** exporta
- **THEN** `registro.csv` tiene la columna «Hormigueo en las manos» con los cinco valores, y `datos.json` su historial

#### Scenario: Enfermedad archivada y tratamiento
- **GIVEN** una persona con «Migraña» archivada y un tratamiento «Para: Migraña» con tres tomas y detenido
- **WHEN** exporta
- **THEN** `datos.json` incluye «Migraña» como archivada y el tratamiento con sus tres tomas, «Empecé el» y «Dejé el»

### Requirement: Se genera en el celular y lo comparte la persona
La exportación SHALL generarse sin conexión y sin pasar por ningún servidor. Antes de generarla, la app SHALL decir
«Quien tenga el archivo puede leer todo tu registro.» con «Cancelar» y «Crear archivo». Al terminar, SHALL abrir las
opciones del celular para guardarlo o compartirlo; nada sale sin que la persona lo elija. Mientras se arma, SHALL mostrar
el progreso y SHALL poder cancelarse.

#### Scenario: Sin conexión
- **GIVEN** una persona en modo avión con 200 días registrados
- **WHEN** toca «Llevarme mi registro» y luego «Crear archivo»
- **THEN** ve el progreso y luego las opciones del celular para guardar o compartir el archivo

#### Scenario: Cancela antes
- **WHEN** toca «Cancelar» en el aviso
- **THEN** no se crea ningún archivo
