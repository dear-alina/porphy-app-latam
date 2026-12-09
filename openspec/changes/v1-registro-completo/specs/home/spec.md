## MODIFIED Requirements

### Requirement: Cambiar el tipo desde Perfil
La tarjeta «Tu tipo de porfiria» SHALL mostrar el tipo o la familia actual y un botón «Cambiar». «Cambiar» SHALL abrir la
hoja «Cambiar tu tipo» en dos pasos, con el aspecto de Material 3 que diseñó Alina en el lienzo de propuestas (tablero
«I2 · Cambiar el tipo, ajustado a Material 3»). Tocar fuera de la hoja SHALL NOT cerrarla.

**Paso 1 de 2 · Elige el nuevo tipo.** La hoja SHALL abrirse casi completa, con la lista de los nueve tipos con
diagnóstico, agrupados en «Con diagnóstico · agudas» y «Con diagnóstico · cutáneas», y las dos familias de «Sin
diagnóstico». Cada opción SHALL ser una fila de al menos 48 dp con un botón de radio y el nombre completo, que pasa a dos
líneas si es largo, y el actual SHALL estar marcado. El grupo siguiente SHALL asomar bajo el borde para que se note que la
lista sigue. Al pie SHALL estar «Cancelar», que cierra la hoja sin cambios, y «Continuar», activo solo si se eligió otro
tipo.

**Paso 2 de 2.** Arriba SHALL mostrar «Nuevo tipo» con el nombre del elegido y un botón de texto «Cambiar» (área táctil
de 48 dp) que vuelve al paso 1. Debajo SHALL preguntar «¿Qué hacemos con lo que ya anotaste?», con tres opciones, cada una
con su explicación:
- «Conservar todo», marcada al llegar: «Tus días, síntomas y lesiones quedan como están.»;
- «Borrar solo lo de tu tipo anterior»: «Se borran los síntomas de ese tipo. Tu ánimo, las marcas, los síntomas que
  agregaste tú y tus lesiones se quedan.»;
- «Borrar todo y empezar de cero», en rojo: «Tus días, tus lesiones con sus fotos y los síntomas que agregaste tú. No se
  puede deshacer.».

Al pie SHALL estar «Atrás», que vuelve al paso 1, y el botón principal «Cambiar tipo». Con «Borrar todo y empezar de cero»
elegida, la opción SHALL verse con borde y fondo rojos, y el botón principal SHALL pasar a rojo y decir «Borrar todo».
Tocarlo SHALL abrir un diálogo de Material: «¿Borrar todo?», «Se borrarán tus días, tus lesiones con sus fotos y los
síntomas que agregaste tú. No se puede deshacer.», y los botones de texto «Cancelar», que vuelve al paso 2, y «Borrar
todo».

Al confirmar, la app SHALL:
- guardar el nuevo tipo en el perfil de la persona;
- ajustar al nuevo tipo el Inicio, el Registro y la Luz del día;
- con «Conservar todo», conservar los días, las lesiones y sus fotos;
- con «Borrar solo lo de tu tipo anterior», quitar de cada día guardado los valores de los campos del tipo anterior que
  no son campos del tipo nuevo; el resto del día, su respuesta a la pregunta, los síntomas propios, las otras
  enfermedades y las lesiones se quedan;
- con «Borrar todo», borrar los días guardados y sus borradores, las lesiones con sus fotos, y los síntomas y sentimientos
  propios con todo lo anotado; las otras enfermedades y los datos del perfil se quedan;
- avisar con un aviso que se va solo: «Tipo cambiado · lo anotado se queda», «Tipo cambiado · se borró lo del tipo
  anterior» o «Tipo cambiado · se borró lo anotado», sin explicar qué cambia en la Luz del día.

La tarjeta SHALL NOT quedarse con un mensaje fijo: al volver a Perfil solo se ve el tipo.

El resto de la edición del perfil llega con el grupo G5.

#### Scenario: Pasa a PCT
- **GIVEN** Ana, con porfiria cutánea sin diagnóstico y 12 días registrados
- **WHEN** toca «Cambiar», elige «PCT · Porfiria cutánea tarda», toca «Continuar», deja «Conservar todo» y toca
  «Cambiar tipo»
- **THEN** la tarjeta dice «PCT · Porfiria cutánea tarda», aparece el aviso «Tipo cambiado · lo anotado se queda», y el
  Inicio sigue mostrando «Luz del día» y «12 días registrados»

#### Scenario: Pasa a AIP
- **GIVEN** una persona con PCT
- **WHEN** cambia su tipo a AIP
- **THEN** en el Inicio ya no aparece la Luz del día y la app no vuelve a pedir la ubicación

#### Scenario: Borra solo lo del tipo anterior
- **GIVEN** una persona con EPP y un día guardado con «Cuánto ardor» en 5, el ánimo «Bien» y «Dolor en el pecho» (suyo)
  en 3
- **WHEN** cambia a AIP con «Borrar solo lo de tu tipo anterior»
- **THEN** el día sigue guardado con el ánimo «Bien» y «Dolor en el pecho» en 3, y ya no tiene «Cuánto ardor»

#### Scenario: Borra todo
- **GIVEN** una persona con CEP, 12 días registrados, una lesión con 2 fotos y el síntoma propio «Mareo»
- **WHEN** cambia a HEP, elige «Borrar todo y empezar de cero», toca «Borrar todo» y lo confirma en el diálogo
- **THEN** aparece «Tipo cambiado · se borró lo anotado», el Inicio dice «0 días registrados», no quedan lesiones ni sus
  fotos, y «Mareo» ya no está en el Registro

#### Scenario: Se arrepiente de borrar todo
- **GIVEN** el paso 2 con «Borrar todo y empezar de cero» elegida
- **WHEN** toca «Borrar todo» y en el diálogo toca «Cancelar»
- **THEN** vuelve al paso 2 y no se borró ni se cambió nada

#### Scenario: El aviso no se queda
- **GIVEN** una persona que acaba de cambiar su tipo
- **WHEN** va a otra pestaña y vuelve a Perfil
- **THEN** la tarjeta muestra el tipo y ningún mensaje

#### Scenario: La pregunta se ve en su propio paso
- **GIVEN** el paso 1 con «VP · Porfiria variegata» elegido
- **WHEN** la persona toca «Continuar»
- **THEN** ve «Nuevo tipo: VP · Porfiria variegata», «¿Qué hacemos con lo que ya anotaste?» con sus tres opciones y
  «Cambiar tipo», sin desplazar

#### Scenario: No cambia nada
- **GIVEN** la hoja abierta con el tipo actual marcado
- **WHEN** la persona no elige otro
- **THEN** «Continuar» está desactivado, y «Cancelar» cierra la hoja sin cambios
