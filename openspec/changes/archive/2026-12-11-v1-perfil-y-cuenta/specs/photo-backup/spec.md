## Purpose

La copia en la nube de las fotos de la piel: solo con un consentimiento propio, aparte y revocable, y cifrada en el
celular antes de salir, para que las fotos viajen a un celular nuevo sin que el servidor vea su contenido (RF-47, RNF-02,
CU-05 4a, CU-17 2b).

## ADDED Requirements

### Requirement: Consentimiento aparte para las fotos
«App y cuenta» SHALL mostrar «Fotos en la nube» con un interruptor, separado de la copia en la nube de los datos, y una
línea: «Apagado · tus fotos están solo en este celular. Si cambias de celular, no vienen contigo.».

Tocar el interruptor SHALL abrir una hoja con el texto del consentimiento y «Acepto» y «Ahora no». El interruptor SHALL
encenderse solo con «Acepto», que guarda la versión del texto y la fecha antes de subir nada. Con «Ahora no» o al cerrar
la hoja, SHALL quedar apagado. Toda la fila SHALL poder tocarse, y el interruptor SHALL anunciarse con su nombre y su
estado. El interruptor SHALL estar disponible solo con la copia en la nube de
los datos encendida. Sin ella, SHALL decir «Primero enciende la copia en la nube.».

#### Scenario: Da el consentimiento
- **GIVEN** Ana con la copia en la nube encendida y 3 fotos en el celular
- **WHEN** enciende «Fotos en la nube» y toca «Acepto»
- **THEN** quedan guardadas la versión y la fecha del consentimiento, el interruptor queda encendido y las 3 fotos suben
  cifradas

#### Scenario: Ahora no
- **GIVEN** Ana con la copia en la nube encendida
- **WHEN** toca «Fotos en la nube» y luego «Ahora no»
- **THEN** el interruptor sigue apagado y no se guarda ningún consentimiento

#### Scenario: Sin consentimiento nada sale
- **GIVEN** Ana sin el consentimiento de las fotos
- **WHEN** toma una foto de una lesión con la copia de los datos encendida
- **THEN** la lesión sube y la foto se queda solo en el celular

### Requirement: Fotos cifradas antes de salir
Cada foto SHALL cifrarse en el celular con una clave de la cuenta antes de subir. En la nube SHALL quedar solo el archivo
cifrado, que SHALL NOT abrirse como imagen sin la clave. Solo la persona dueña SHALL poder leer o escribir sus fotos y su
clave.

Una foto que no pudo subir SHALL quedarse en el celular e intentarse otra vez con conexión. Mientras tanto, la lesión SHALL
funcionar igual.

#### Scenario: La nube no ve la foto
- **GIVEN** una foto subida
- **WHEN** alguien descarga el archivo de la nube sin la clave
- **THEN** no puede abrirlo como imagen

#### Scenario: Sin red
- **GIVEN** el consentimiento dado y sin conexión
- **WHEN** Ana toma una foto
- **THEN** la foto se ve en la lesión al momento y sube cuando vuelve la conexión

### Requirement: Las fotos vienen al celular nuevo
En un celular nuevo, con el consentimiento dado, una foto de una lesión que no está en el celular SHALL bajarse,
descifrarse y mostrarse, y quedarse guardada dentro de la app, fuera de la galería. Mientras baja, SHALL verse
«Cargando foto». Sin consentimiento o sin copia, SHALL seguir viéndose «Foto en otro celular».

#### Scenario: Cambia de celular
- **GIVEN** Ana con fotos subidas entra en un celular nuevo con la misma cuenta
- **WHEN** abre una lesión con fotos
- **THEN** ve sus fotos, y no aparecen en la galería

### Requirement: Revocar el consentimiento
Apagar «Fotos en la nube» SHALL pedir confirmación: «¿Borrar las fotos de la nube?», «Se borran las copias de la nube. Las
de este celular se quedan.», con «Borrar de la nube» y «Dejarlas».

Al confirmar, SHALL:
- guardar la revocación con su fecha;
- dejar de subir fotos;
- borrar de la nube todas las fotos de la persona y su clave. Si no hay conexión, lo hace al volver;
- conservar las fotos del celular.

#### Scenario: Revoca
- **GIVEN** Ana con 5 fotos en la nube
- **WHEN** apaga «Fotos en la nube» y confirma
- **THEN** las 5 copias de la nube se borran y las 5 fotos siguen en su celular
