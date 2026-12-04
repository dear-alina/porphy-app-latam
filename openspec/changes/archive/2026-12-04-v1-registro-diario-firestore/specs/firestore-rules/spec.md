## Purpose

Las reglas de Firestore deciden quién puede leer y escribir los datos de cada paciente. Solo la persona dueña de la cuenta
puede leer y escribir sus datos; todo lo demás se rechaza. Las reglas viven en el repo y se prueban en cada push (EQ-02).

## ADDED Requirements

### Requirement: Solo la persona dueña accede a sus datos
El servidor SHALL permitir leer y escribir `patients/{uid}` y los documentos debajo de él (sus días) solo a la sesión
cuyo uid es `{uid}`. SHALL rechazar a cualquier otra sesión y a quien no tiene sesión. Todo documento fuera de
`patients/{uid}` SHALL rechazarse.

#### Scenario: Lee y escribe lo suyo
- **GIVEN** la sesión de la paciente A
- **WHEN** escribe y lee `patients/A/days/2026-12-03`
- **THEN** las dos operaciones se aceptan

#### Scenario: Intenta leer o escribir lo de otra persona
- **GIVEN** la sesión de la paciente A
- **WHEN** intenta leer o escribir `patients/B` o `patients/B/days/2026-12-03`
- **THEN** el servidor rechaza todas las operaciones

#### Scenario: Sin sesión
- **WHEN** alguien sin sesión intenta leer o escribir cualquier documento
- **THEN** el servidor rechaza la operación

#### Scenario: Fuera de patients
- **GIVEN** cualquier sesión
- **WHEN** intenta leer o escribir un documento fuera de `patients/{uid}`
- **THEN** el servidor rechaza la operación

### Requirement: Forma mínima de un día
El servidor SHALL aceptar un día solo si su fecha (`entryDate`) es igual al id del documento y trae `updatedAt` (número) y
`deviceId` (texto). Así, un día mal formado no pisa uno bueno.

#### Scenario: Fecha distinta del id
- **GIVEN** la sesión de la paciente A
- **WHEN** escribe en `patients/A/days/2026-12-03` un día con `entryDate` «2026-12-04»
- **THEN** el servidor rechaza la escritura

### Requirement: Reglas versionadas y probadas
Las reglas SHALL vivir en el repositorio, en la carpeta de Firebase, y SHALL probarse con el emulador de Firebase en el CI
de cada push. Si una prueba falla, el push no pasa. El 100 % de las operaciones ajenas probadas SHALL rechazarse.

#### Scenario: Una regla se abre por error
- **WHEN** alguien cambia las reglas de forma que A puede leer los días de B
- **THEN** el test de reglas falla y el CI lo marca en rojo
