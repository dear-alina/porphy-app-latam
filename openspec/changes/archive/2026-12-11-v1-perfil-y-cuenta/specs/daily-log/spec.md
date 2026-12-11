## MODIFIED Requirements

### Requirement: Fotos dentro de la app
Las fotos de la piel SHALL tomarse con la cámara dentro de la app y guardarse dentro de ella, sin aparecer en la galería
del teléfono (RF-22). Sin el consentimiento de «Fotos en la nube» (spec `photo-backup`), SHALL NOT salir del teléfono,
aunque la copia de los datos esté encendida. En ese caso, la primera vez que la persona añade una foto, la app SHALL
avisar «Las fotos se guardan solo en este celular. Si cambias de celular, no vienen contigo.». Con el consentimiento,
cada foto SHALL subir además cifrada.

Si la persona no da permiso para la cámara, la app SHALL decirlo y la lesión SHALL poder guardarse sin foto. Una foto que
la lesión tiene pero que no está en este celular SHALL:
- bajarse y mostrarse si tiene copia en la nube, con «Cargando foto» mientras tanto;
- mostrarse como «Foto en otro celular» si no tiene copia.

El visor SHALL ocupar toda la pantalla con fondo oscuro, y mostrar «Cerrar», «N de M», la foto, la zona y «día N», y la
foto anterior al lado para comparar («20 nov · antes» y «22 nov · esta»). SHALL pasar de una foto a otra deslizando o con
«Foto anterior» y «Foto siguiente». «Borrar esta foto» SHALL pedir confirmación («¿Borrar esta foto?», con «Borrar» y
«Dejarla») y decir «Foto borrada» con «Deshacer». Borrar una foto SHALL borrar también su copia de la nube. El visor
SHALL NOT ofrecer compartir ni guardar en la galería.

#### Scenario: La foto no va a la galería
- **WHEN** la persona toma una foto de una lesión
- **THEN** la foto se ve en la lesión y no aparece en la galería del teléfono

#### Scenario: Compara dos fotos
- **GIVEN** una lesión con fotos del 20 y del 22 de noviembre
- **WHEN** abre la del 22 en el visor
- **THEN** ve «2 de 2», la del 22 y al lado la del 20 marcada «20 nov · antes»

#### Scenario: Sin permiso de cámara
- **WHEN** la persona no da permiso para la cámara
- **THEN** la app dice que sin permiso no puede tomar fotos, y la lesión se guarda sin foto

#### Scenario: Sin consentimiento de fotos
- **GIVEN** la copia de los datos encendida y sin el consentimiento de las fotos
- **WHEN** la persona toma una foto
- **THEN** la lesión sube y la foto se queda solo en el celular

#### Scenario: Borra una foto con copia
- **GIVEN** una foto con copia en la nube
- **WHEN** la persona la borra y no toca «Deshacer»
- **THEN** la foto se borra del celular y de la nube
