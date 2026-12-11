## Purpose

Los servicios REST de la cuenta: borrar la cuenta con todos sus datos y cerrar la sesión de otros celulares. Lo hacen con
permisos que el celular no tiene, para que un celular perdido no pueda deshacerlo (RF-08, RF-09).

## ADDED Requirements

### Requirement: Solo con una sesión válida
`POST /v1/cuenta/borrado` y `POST /v1/sesiones/cerrar-anteriores` SHALL exigir el token de Identity Platform en
`Authorization: Bearer`. Sin token, o con uno inválido, SHALL responder 401 sin cambiar nada. Cada servicio SHALL actuar
solo sobre la cuenta del token, nunca sobre un uid recibido en el pedido. Los errores SHALL responder
`{ error, message }`, con el mensaje en español.

#### Scenario: Sin token
- **WHEN** alguien llama a `POST /v1/cuenta/borrado` sin `Authorization`
- **THEN** recibe 401 y ningún dato se borra

### Requirement: Borrar la cuenta
`POST /v1/cuenta/borrado` SHALL borrar, en este orden:
1. todo lo que hay bajo `patients/{uid}` en Firestore, con sus subcolecciones;
2. todos los archivos de `photos/{uid}/` en Cloud Storage;
3. la cuenta de Identity Platform.

SHALL responder 200 con `{ deleted: true }` solo cuando las tres cosas terminaron. Si una falla, SHALL responder 503 y
SHALL poder llamarse otra vez hasta terminar, sin error por lo que ya se borró. SHALL NOT guardar registros con datos de
la persona.

#### Scenario: Borra todo
- **GIVEN** una cuenta con perfil, días, lesiones, celulares y fotos
- **WHEN** llama a `POST /v1/cuenta/borrado` con su token
- **THEN** recibe 200, no queda ningún documento bajo `patients/{uid}` ni ningún archivo bajo `photos/{uid}/`, y la cuenta
  ya no existe

#### Scenario: Se repite tras una falla
- **GIVEN** un borrado que respondió 503 después de borrar Firestore
- **WHEN** se llama otra vez
- **THEN** borra lo que quedaba y responde 200

### Requirement: Cerrar la sesión de otros celulares
`POST /v1/sesiones/cerrar-anteriores` SHALL recibir `{ deviceId }` del celular que llama y, de forma opcional,
`{ target }` con un celular en particular.

- SHALL marcar como cerrados, con la fecha, los documentos `patients/{uid}/devices/{id}` de los otros celulares, o solo
  `target`.
- SHALL NOT cerrar nunca el celular que llama.
- SHALL responder 200 con la lista de los celulares cerrados.
- SHALL responder 400 si `deviceId` falta o si `target` es el mismo celular.

#### Scenario: Cierra uno
- **GIVEN** una cuenta con tres celulares, A (el que llama), B y C
- **WHEN** A llama con `target` B
- **THEN** recibe 200 con `["B"]`, B queda cerrado y C no cambia

#### Scenario: No se cierra a sí mismo
- **WHEN** A llama con `target` A
- **THEN** recibe 400 y nada cambia

### Requirement: Contrato descrito
Las dos rutas SHALL estar descritas en `openapi.yaml`, con sus cuerpos, sus respuestas, sus errores y el esquema
`bearerAuth`, y el archivo SHALL pasar el lint sin errores.

#### Scenario: Lint del contrato
- **WHEN** se corre el lint de `openapi.yaml`
- **THEN** no reporta errores y las rutas `/v1/cuenta/borrado` y `/v1/sesiones/cerrar-anteriores` están descritas
