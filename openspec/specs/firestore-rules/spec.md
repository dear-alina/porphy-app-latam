## Purpose

Las reglas de Firestore deciden quién puede leer y escribir los datos de cada paciente. Solo la persona dueña de la cuenta
puede leer y escribir sus datos; todo lo demás se rechaza. Las reglas viven en el repo y se prueban en cada push (EQ-02).

## Requirements

### Requirement: Solo la persona dueña accede a sus datos
El servidor SHALL permitir leer y escribir `patients/{uid}` y los documentos debajo de él (sus días, tratamientos, tomas
y avisos) solo a la sesión cuyo uid es `{uid}`. SHALL rechazar a cualquier otra sesión y a quien no tiene sesión. Fuera
de `patients/{uid}`, SHALL aceptar solo lo que dice el requisito «Colecciones fuera de la persona»; todo otro documento
SHALL rechazarse.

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
- **WHEN** intenta leer o escribir un documento fuera de `patients/{uid}` que no es de una colección permitida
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

### Requirement: Celulares de la cuenta
Cada celular con sesión SHALL tener su documento en `patients/{uid}/devices/{deviceId}`. La persona dueña SHALL poder
leer sus celulares y crear o actualizar el de su propio celular, con su nombre y la última vez activo.

El campo de cierre (`closedAt`) SHALL escribirlo solo el servidor: una escritura desde la app que lo cree, lo cambie o lo
quite SHALL rechazarse. Un día escrito con el `deviceId` de un celular cerrado SHALL rechazarse.

#### Scenario: El celular perdido no se reabre
- **GIVEN** el celular B de la paciente A, cerrado por el servidor
- **WHEN** la sesión de A escribe en `patients/A/devices/B` sin `closedAt`
- **THEN** el servidor rechaza la escritura

#### Scenario: Un celular cerrado no escribe días
- **GIVEN** el celular B de la paciente A, cerrado
- **WHEN** la sesión de A escribe un día con `deviceId` «B»
- **THEN** el servidor rechaza la escritura

#### Scenario: Otra paciente no ve los celulares
- **WHEN** la sesión de la paciente B lee `patients/A/devices`
- **THEN** el servidor la rechaza

### Requirement: Fotos de la persona en Cloud Storage
Las reglas de Cloud Storage SHALL permitir leer, escribir y borrar `photos/{uid}/{archivo}` solo a la sesión cuyo uid es
`{uid}`, con un tamaño máximo de 10 MB por archivo y el tipo `application/octet-stream`, porque las fotos van cifradas.
Cualquier otra ruta SHALL rechazarse. Estas reglas SHALL vivir en la carpeta de Firebase y probarse en el emulador, como
las de Firestore.

#### Scenario: Foto ajena
- **WHEN** la sesión de la paciente B lee `photos/A/foto-1`
- **THEN** Cloud Storage la rechaza

#### Scenario: Un archivo demasiado grande
- **WHEN** la sesión de A sube un archivo de 20 MB a `photos/A/`
- **THEN** Cloud Storage lo rechaza

### Requirement: Colecciones fuera de la persona
El servidor SHALL aceptar, solo con sesión:
- `event-signups/{id}`: crear, si `uid` es el de la sesión y trae `eventId`, `givenNames`, `familyNames`, `email` y
  `signedUpAt` (número), y `type` solo si es texto; nunca leer, cambiar ni borrar desde la app;
- `feedback/{id}`: crear, con `chips` (lista de hasta 4), `text` (hasta 1000 caracteres), `sentAt` (número) y `type` u
  `family` opcionales, y sin ningún campo `uid`, `email` ni nombre; nunca leer, cambiar ni borrar desde la app;
- `app-config/{doc}` y `corrections/{id}`: solo leer.

#### Scenario: Se apunta con otro uid
- **GIVEN** la sesión de la paciente A
- **WHEN** crea en `event-signups` un documento con `uid` B
- **THEN** el servidor rechaza la escritura

#### Scenario: Lee las inscripciones
- **GIVEN** cualquier sesión
- **WHEN** intenta leer `event-signups`
- **THEN** el servidor rechaza la lectura

#### Scenario: Opinión con el uid
- **GIVEN** la sesión de la paciente A
- **WHEN** crea en `feedback` un documento con el campo `uid`
- **THEN** el servidor rechaza la escritura

#### Scenario: Escribe la configuración
- **GIVEN** cualquier sesión
- **WHEN** intenta escribir `app-config/current` o `corrections/c1`
- **THEN** el servidor rechaza la escritura, y su lectura se acepta
