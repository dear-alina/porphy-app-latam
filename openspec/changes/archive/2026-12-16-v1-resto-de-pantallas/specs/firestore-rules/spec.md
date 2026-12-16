## MODIFIED Requirements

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

## ADDED Requirements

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
