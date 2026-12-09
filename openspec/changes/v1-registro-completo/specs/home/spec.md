## MODIFIED Requirements

### Requirement: Cambiar el tipo desde Perfil
La tarjeta «Tu tipo de porfiria» SHALL mostrar el tipo o la familia actual y un botón «Cambiar». «Cambiar» SHALL abrir una
hoja «Cambiar tu tipo» que cabe en una pantalla, como en el prototipo (opción I2 del lienzo de propuestas), con los
tipos como chips de filtro de Material 3: «Agudas» (AIP, VP, HCP, ADP), «Cutáneas» (PCT, CEP, HEP, EPP, XLP) y «Sin
diagnóstico» («Aguda», «Cutánea»), con el actual marcado. Cada chip SHALL medir 32 dp de alto con un área táctil de al
menos 48 dp, tener esquinas de 8 dp y, al elegirlo, el relleno tonal y una marca de verificación al inicio; su etiqueta
accesible SHALL ser el nombre completo («VP · Porfiria variegata»). Debajo de los chips SHALL decir el nombre completo del
tipo elegido.

En la misma pantalla, sin desplazar, SHALL preguntar «¿Qué hacemos con lo que ya anotaste?», con tres opciones, cada una
con su explicación (opción F2-b del lienzo de propuestas):
- «Conservar todo», marcada al abrir: «Sigue en tu calendario y en tus lesiones.»;
- «Borrar solo lo del tipo anterior»: «Se borra lo anotado en los campos de tu tipo anterior. El ánimo, las marcas, tus
  síntomas propios y tus lesiones se quedan.»;
- «Borrar todo»: «Días, lesiones con sus fotos y lo anotado en tus síntomas propios. No se puede deshacer.», en rojo.

Al pie SHALL estar «Cancelar», que cierra la hoja sin cambios, y «Confirmar», activo solo si se eligió otro tipo.

Al confirmar, la app SHALL:
- guardar el nuevo tipo en el perfil de la persona;
- ajustar al nuevo tipo el Inicio, el Registro y la Luz del día;
- con «Conservar todo», conservar los días, las lesiones y sus fotos;
- con «Borrar solo lo del tipo anterior», quitar de cada día guardado los valores de los campos del tipo anterior que
  no son campos del tipo nuevo; el resto del día, su respuesta a la pregunta, los campos propios, las otras enfermedades
  y las lesiones se quedan;
- con «Borrar todo», borrar los días guardados y sus borradores, y las lesiones con sus fotos; los campos propios
  (vacíos), las otras enfermedades y los datos del perfil se quedan;
- avisar con un aviso que se va solo: «Tipo cambiado · lo anotado se queda», «Tipo cambiado · se borró lo del tipo
  anterior» o «Tipo cambiado · se borró lo anotado», sin explicar qué cambia en la Luz del día.

La tarjeta SHALL NOT quedarse con un mensaje fijo: al volver a Perfil solo se ve el tipo.

El resto de la edición del perfil llega con el grupo G5.

#### Scenario: Pasa a PCT
- **GIVEN** Ana, con porfiria cutánea sin diagnóstico y 12 días registrados
- **WHEN** toca «Cambiar», elige «PCT · Porfiria cutánea tarda», deja «Conservar todo» y toca «Confirmar»
- **THEN** la tarjeta dice «PCT · Porfiria cutánea tarda», aparece el aviso «Tipo cambiado · lo anotado se queda», y el
  Inicio sigue mostrando «Luz del día» y «12 días registrados»

#### Scenario: Pasa a AIP
- **GIVEN** una persona con PCT
- **WHEN** cambia su tipo a AIP
- **THEN** en el Inicio ya no aparece la Luz del día y la app no vuelve a pedir la ubicación

#### Scenario: Borra solo lo del tipo anterior
- **GIVEN** una persona con EPP y un día guardado con «Cuánto ardor» en 5, el ánimo «Bien» y «Dolor en el pecho» (suyo)
  en 3
- **WHEN** cambia a AIP con «Borrar solo lo del tipo anterior»
- **THEN** el día sigue guardado con el ánimo «Bien» y «Dolor en el pecho» en 3, y ya no tiene «Cuánto ardor»

#### Scenario: Borra todo
- **GIVEN** una persona con CEP, 12 días registrados y una lesión con 2 fotos
- **WHEN** cambia a HEP con «Borrar todo»
- **THEN** aparece «Tipo cambiado · se borró lo anotado», el Inicio dice «0 días registrados», no quedan lesiones ni sus
  fotos, y sus síntomas propios siguen en el Registro, vacíos

#### Scenario: El aviso no se queda
- **GIVEN** una persona que acaba de cambiar su tipo
- **WHEN** va a otra pestaña y vuelve a Perfil
- **THEN** la tarjeta muestra el tipo y ningún mensaje

#### Scenario: La pregunta se ve al elegir el tipo
- **GIVEN** la hoja abierta en un celular de 360 × 720 dp
- **WHEN** la persona toca el chip «VP»
- **THEN** ve debajo «VP · Porfiria variegata» y, sin desplazar, «¿Qué hacemos con lo que ya anotaste?» con sus tres
  opciones y «Confirmar»

#### Scenario: No cambia nada
- **GIVEN** la hoja abierta con el tipo actual marcado
- **WHEN** la persona no elige otro
- **THEN** «Confirmar» está desactivado, y «Cancelar» cierra la hoja sin cambios
