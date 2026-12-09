## ADDED Requirements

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
