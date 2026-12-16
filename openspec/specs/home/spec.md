## Purpose

Lo primero que ve la persona al abrir la app: las pestañas para moverse y un Inicio con un dato útil del día, sin
contarle nunca días sin síntomas (RF-12, RNF-20).

## Requirements

### Requirement: Pestañas de la app
La app SHALL mostrar una barra inferior con cuatro pestañas, en este orden: «Inicio», «Registro», «Cuidados» y «Perfil»,
cada una con su ícono y su nombre en texto. La pestaña activa SHALL distinguirse por algo más que el color: SHALL llevar
una píldora detrás de su ícono y su nombre en negrita. Cada pestaña SHALL medir al menos 48 dp de alto. Al abrir la app
con sesión y alta hechas, SHALL mostrarse «Inicio».

#### Scenario: Abre la app
- **GIVEN** una persona con sesión y alta hechas
- **WHEN** abre la app
- **THEN** ve el Inicio, con la barra «Inicio · Registro · Cuidados · Perfil» y «Inicio» marcada con la píldora detrás de
  su ícono

#### Scenario: Cambia de pestaña
- **WHEN** toca «Registro»
- **THEN** ve el registro de hoy, y la barra sigue visible

### Requirement: Saludo y tarjeta «Hoy»
El Inicio SHALL saludar con el primer nombre de la persona según la hora («Buenos días», «Buenas tardes» o «Buenas
noches») y mostrar la fecha de hoy. Debajo, la tarjeta índigo «Hoy» SHALL dar un solo dato útil según la familia, sin
recomendaciones ni veredictos de seguridad:
- para CEP, PCT, HEP y la familia cutánea sin diagnóstico: el índice UV máximo de hoy y su nivel («Índice UV 7 · alto»),
  con el lugar y la hora de la lectura debajo («Lima · 9:12»);
- para EPP y XLP: «Luz de hoy», sin índice ni nivel;
- para VP y HCP: el índice UV como en los cutáneos; si el nivel de hoy es bajo y tiene un tratamiento con recordatorio,
  el próximo tratamiento, como en los agudos;
- para AIP, ADP y la familia hepática sin diagnóstico: con la etiqueta «Próximo», el próximo tratamiento con
  «Recordarme» encendido («Givlaari el viernes»), o «Añade un tratamiento» si no tiene ninguno.

Tocar el dato de la luz SHALL abrir la Luz del día; tocar el del tratamiento SHALL abrir «Cuidados». El día de la toma, el
dato SHALL decir «<nombre> hoy» y, debajo, un botón con la respuesta afirmativa de su clase («Sí, lo tomé», «Sí, hecho» o
«Sí»), que guarda la misma toma que «Cuidados». Respondida, SHALL quedar una línea con «Tomado hoy», «Hecho hoy» o «Usado
hoy» y «Cambiar».

#### Scenario: Persona con PCT
- **GIVEN** una persona con PCT y la luz de hoy con índice UV máximo 7
- **WHEN** abre el Inicio a las 9:00
- **THEN** ve «Buenos días, Ana.», la fecha de hoy y la tarjeta «Hoy» con «Índice UV 7 · alto»

#### Scenario: Persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Luz de hoy», sin número ni nivel, y lleva a la Luz del día

#### Scenario: Persona con AIP y un tratamiento
- **GIVEN** una persona con AIP y «Givlaari» cada mes, con «Recordarme» encendido y la próxima toma el viernes
- **WHEN** abre el Inicio el miércoles
- **THEN** la tarjeta «Hoy» dice «Próximo» y «Givlaari el viernes», y al tocarla abre «Cuidados»

#### Scenario: El día de la toma
- **GIVEN** la misma persona el viernes
- **WHEN** toca «Sí, lo tomé» en la tarjeta «Hoy»
- **THEN** la toma queda guardada, «Cuidados» la muestra y la tarjeta dice «Tomado hoy» con «Cambiar»

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP sin tratamientos
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Próximo» y «Añade un tratamiento», no nombra ningún tratamiento ni la luz, y abre
  «Cuidados»

#### Scenario: Luz sin conseguir
- **GIVEN** una persona con PCT, sin conexión y sin ningún dato de luz guardado
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Luz de hoy» sin número, y el Inicio funciona igual

### Requirement: Porphy y el registro rápido
Dentro de la tarjeta «Hoy», debajo del dato, Porphy SHALL estar en su escenario, como en el Inicio del prototipo:
- de 6:00 a 17:59, cielo crema con un sol suave; de 18:00 a 5:59, o con la app en modo oscuro, cielo índigo con
  estrellas y luna;
- Porphy a la izquierda, un globo blanco a su lado y, debajo, los botones sobre una loma amarilla.

Sin registro hoy, el globo SHALL decir «¿Registramos tu día?», con «REGISTRAR ›», que abre el registro de hoy, y «Sin
síntomas», que guarda el día sin abrir el registro. Con el día registrado, el globo SHALL decir «Registrado hoy.», lo
anotado (los síntomas por su nombre, separados por comas, o «Sin síntomas») y el total de días registrados («13 días
registrados»), que cuenta los días con algo guardado y SHALL NOT contar ni mencionar días sin síntomas, rachas ni días
sin crisis. Debajo:
- en un día sin síntomas, «Añadir síntomas ›», y «Deshacer» justo después de tocar «Sin síntomas», que deja el día como
  estaba;
- en un día con síntomas, «Editar el registro de hoy ›».

Porphy SHALL cambiar de pose: señala feliz de día sin registro, curioso de noche sin registro o en un día con síntomas, y
abraza feliz en un día sin síntomas. De noche, el botón principal SHALL ser amarillo con texto índigo. Al registrar, el
globo SHALL aparecer y Porphy SHALL dar un salto corto, solo en ese momento y nunca con la opción del celular de reducir el
movimiento.

#### Scenario: Marca sin síntomas
- **GIVEN** una persona que no registró nada hoy y tiene 11 días registrados
- **WHEN** toca «Sin síntomas»
- **THEN** el día queda guardado sin abrir el registro, Porphy abraza, el globo dice «Registrado hoy.», «Sin síntomas» y
  «12 días registrados», con «Deshacer» y «Añadir síntomas»

#### Scenario: Deshace
- **GIVEN** una persona que acaba de tocar «Sin síntomas» en un día sin registro
- **WHEN** toca «Deshacer»
- **THEN** el día vuelve a estar sin registrar, el globo vuelve a «¿Registramos tu día?» y el total vuelve a 11

#### Scenario: Nunca cuenta días sin síntomas
- **GIVEN** una persona con 30 días registrados, 20 de ellos sin síntomas
- **WHEN** abre el Inicio con el día registrado
- **THEN** ve «30 días registrados» y ninguna cifra de días sin síntomas ni racha

#### Scenario: Ya registró hoy
- **GIVEN** una persona que ya guardó el día desde el registro con dolor abdominal 7
- **WHEN** abre el Inicio
- **THEN** Porphy está curioso, el globo dice «Registrado hoy.» y «Dolor abdominal 7», y «Editar el registro de hoy» abre
  el registro

#### Scenario: De noche
- **GIVEN** una persona sin registro hoy
- **WHEN** abre el Inicio a las 20:00
- **THEN** ve el cielo índigo con estrellas y luna, a Porphy curioso y «REGISTRAR» en amarillo

### Requirement: Accesos rápidos
Debajo de la fila de la tarjeta de urgencias, el Inicio SHALL mostrar «Accesos rápidos» como en el prototipo: una sola
tarjeta blanca con una fila por acceso, separadas por una línea. Cada fila SHALL tener el ícono de lo que representa en un
cuadro de 36 dp con el color de su destino, el título, una línea corta y una flecha. «Registro» y «Cuidados» SHALL NOT
estar, porque ya están en las pestañas. En este orden, SHALL ir solo las pantallas que existen para el tipo y que están
encendidas en la configuración remota:
- «Consultar un fármaco» · «Busca en la Porphyria Drug List», con el ícono de la pastilla en violeta, para AIP, VP, HCP,
  ADP y la familia hepática sin diagnóstico;
- «Luz del día» · «La luz de hoy en tu zona», con el ícono del sol en azafrán, para CEP, PCT, HEP, EPP, XLP, VP, HCP y la
  familia cutánea sin diagnóstico. Para AIP, ADP y la familia hepática sin diagnóstico SHALL NOT incluirse, porque la luz
  no les afecta;
- «Comunidad» · «Eventos, especialistas y artículos», con el ícono de personas en turquesa, para todos;
- «Mi porfiria» · «Qué es y qué la desencadena», con el ícono del corazón en amarillo, para todos.

Cada acceso SHALL abrir su pantalla, y al volver SHALL regresar al Inicio.

#### Scenario: Acceso a la luz
- **GIVEN** una persona con VP
- **WHEN** toca «Luz del día» en los accesos rápidos
- **THEN** ve la Luz del día, y al volver regresa al Inicio

#### Scenario: Sin acceso a la luz
- **GIVEN** una persona con ADP
- **WHEN** abre el Inicio
- **THEN** no ve «Luz del día» en ninguna parte

#### Scenario: Accesos de una persona con VP
- **GIVEN** una persona con VP
- **WHEN** abre el Inicio
- **THEN** ve, en este orden, «Consultar un fármaco», «Luz del día», «Comunidad» y «Mi porfiria»

#### Scenario: Accesos de una persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** abre el Inicio
- **THEN** ve «Luz del día», «Comunidad» y «Mi porfiria», y no «Consultar un fármaco»

### Requirement: Cuidados y Perfil mínimos
La pestaña «Cuidados» SHALL abrir los tratamientos, descritos en la spec `care`. La pestaña «Perfil» SHALL abrir «Mi
perfil», descrito en la spec `profile`, con la tarjeta del tipo y «Cambiar» dentro de «Mi salud». «App y cuenta» SHALL
tener sus grupos en este orden: «Apariencia»; «Avisos», con la fila «Mis avisos» (spec `notifications`); «Copias», con
la copia en la nube y la fila «Llevarme mi registro» (spec `record-export`); «Celulares»; «Privacidad y términos»; la
fila plegable «Más opciones de la cuenta» y, como lo último, «Cerrar sesión» (spec `account`), que cierra la sesión en
este celular y vuelve a la pantalla de acceso. Los datos guardados en el celular SHALL seguir ahí al volver a entrar con
la misma cuenta.

#### Scenario: Cierra sesión
- **GIVEN** una persona con sesión en la pestaña «Perfil»
- **WHEN** toca «Cerrar sesión»
- **THEN** ve la pantalla de acceso y ya no puede volver a las pestañas sin entrar de nuevo

#### Scenario: Ve su perfil
- **GIVEN** Ana, con porfiria cutánea sin diagnóstico
- **WHEN** abre «Perfil»
- **THEN** ve «Mi perfil» y, al abrir «Mi salud», «Porfiria cutánea, sin diagnóstico» con «Cambiar»

#### Scenario: Las filas nuevas en su grupo
- **WHEN** la persona abre «App y cuenta»
- **THEN** ve «Mis avisos» en el grupo «Avisos» y «Llevarme mi registro» en «Copias», y «Cerrar sesión» al final

#### Scenario: Abre Cuidados
- **GIVEN** una persona con un tratamiento
- **WHEN** toca la pestaña «Cuidados»
- **THEN** ve su tratamiento, no la línea «Aquí vas a tener tus tratamientos y recordatorios.»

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

### Requirement: Tarjeta de urgencias en el Inicio
El Inicio SHALL mostrar siempre la fila «Tarjeta de urgencias», que abre la tarjeta. Normalmente SHALL ir en su propia
fila debajo de «Hoy», como en el prototipo: fondo rosado, el ícono de la tarjeta en crimson sobre un cuadro blanco,
«Tarjeta de urgencias», «Úsala en una emergencia» y una flecha. Si hoy la persona registró un dolor de 6 a 10 en un campo
de dolor del contenido, «Fui a emergencia» o «Me quedé en el hospital», la fila SHALL subir al primer lugar, encima de
«Hoy», llena de crimson con el texto en blanco, con «Registraste emergencia hoy.», «Registraste hospital hoy.» o
«Registraste dolor 7 de 10 hoy.», y «Muéstrala a quien te atienda.». SHALL distinguirse por algo más que el color (ícono y
posición). Al día siguiente SHALL volver a su lugar.

#### Scenario: Día normal
- **GIVEN** una persona que hoy registró dolor abdominal 3
- **WHEN** abre el Inicio
- **THEN** ve la fila «Tarjeta de urgencias» en rosado, debajo de «Hoy», con «Úsala en una emergencia»

#### Scenario: Después de una crisis
- **GIVEN** una persona que hoy registró dolor abdominal 7
- **WHEN** abre el Inicio
- **THEN** la fila está arriba de todo, en crimson, con «Registraste dolor 7 de 10 hoy.» y «Muéstrala a quien te atienda.»

#### Scenario: Fue a emergencia
- **GIVEN** una persona que hoy marcó «Fui a emergencia»
- **WHEN** abre el Inicio
- **THEN** la fila está arriba de todo, con «Registraste emergencia hoy.»
