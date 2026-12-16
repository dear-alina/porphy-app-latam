## Purpose

El alta de PorphyApp: después de entrar, la persona dice quién usará la app, registra sus datos personales y su
porfiria (o la familia que sospecha), acepta la política y los términos, y decide si guarda una copia en la nube
(RF-02, RF-03, RF-05, RF-06, RF-48, CU-01, EQ-02, HU01, HU02, HU26).

## Requirements

### Requirement: Alta en dos pasos con progreso
El sistema SHALL presentar el alta en dos pasos, «Sobre ti» y «Tu porfiria», cada uno en su pantalla, con una barra de
progreso de un tramo por paso (y el número de paso solo para lectores de pantalla). Cada paso SHALL tener título y
subtítulo, y un pie fijo con «Continuar»; en el segundo paso, además, «Atrás». «Continuar» SHALL estar desactivado
mientras falte un dato obligatorio del paso, y encima SHALL mostrarse una línea «Falta: …» con ⓘ que lleva al primer
campo pendiente, sin color de error. Lo respondido SHALL guardarse en el teléfono a medida que se escribe.

El aspecto SHALL ser el de la pantalla `details` del prototipo:
- cada campo lleva su etiqueta dentro, con `*` en los obligatorios y «(opcional)», más chico y en gris, en los opcionales
  (spec `appearance`);
- un año del diagnóstico escrito que no vale SHALL decir qué está mal en el campo (spec `profile`, «El año dice qué está
  mal»), y el pie SHALL decir «Revisa: año del diagnóstico» en vez de «Falta: …»;
- nombres y apellidos van en dos columnas;
- las opciones, de una o de varias, van en la píldora única de la app (la de «Lesión nueva»): la elegida con el borde
  marcado y el texto en negrita, sin ✓; las pocas y cortas, en columnas del mismo ancho;
- las ayudas y los avisos siguen los tres niveles de la spec `appearance`.

#### Scenario: «Falta» corto y que lleva a cualquier campo
- **GIVEN** el paso «Sobre ti» con siete datos pendientes
- **WHEN** la persona mira el pie
- **THEN** se lee «Falta: nombres, apellidos, fecha de nacimiento y 4 más» en una o dos líneas, y al tocarlo la pantalla se desplaza al primer campo pendiente; si es una lista, la abre, y si es un grupo de píldoras, lo deja a la vista

#### Scenario: Sí siempre primero
- **WHEN** se muestra cualquier pregunta de sí o no del alta
- **THEN** la opción «Sí» va a la izquierda

#### Scenario: Pie del segundo paso
- **WHEN** se muestra «Tu porfiria»
- **THEN** el pie fijo tiene «Atrás» y «Continuar» lado a lado, y la barra de progreso marca los dos tramos

#### Scenario: Falta un dato
- **GIVEN** el paso «Sobre ti» sin apellidos
- **WHEN** la persona mira el pie de la pantalla
- **THEN** «Continuar» está desactivado y se lee «Falta: apellidos»; al tocar esa línea, el foco va al campo de apellidos

#### Scenario: Retoma el alta
- **GIVEN** una persona que llenó «Sobre ti» y cerró la app
- **WHEN** la vuelve a abrir
- **THEN** el alta abre en «Tu porfiria» y «Atrás» muestra «Sobre ti» con sus datos

### Requirement: Quién usará la app
El sistema SHALL preguntar «¿Quién usará la app?» con «Yo soy el usuario» y «Alguien que cuido».
Con la segunda opción SHALL avisar de que esa opción llegará en una versión posterior y SHALL impedir continuar (RF-05).
Como en el prototipo, la primera opción SHALL ser una tarjeta seleccionable con ✓ y la segunda una fila de texto
índigo con «›».

#### Scenario: Cuidador
- **WHEN** la persona elige «Alguien que cuido»
- **THEN** se lee que la app es por ahora para pacientes y que la opción para cuidadores llegará más adelante, y no hay «Continuar»

#### Scenario: Paciente
- **WHEN** la persona elige «Yo soy el usuario»
- **THEN** aparecen los datos personales

### Requirement: Datos personales con la dirección del país
El sistema SHALL pedir como obligatorios nombres, apellidos, fecha de nacimiento, sexo asignado al nacer («Femenino» o
«Masculino», en dos píldoras del mismo ancho) y los dos primeros niveles de la división territorial del país. En Perú, la
división SHALL ser departamento y provincia (obligatorios) y distrito (opcional, decisión de Alina del 03-12), con listas
encadenadas tomadas del catálogo oficial de ubigeo. La edad mínima SHALL salir de la configuración del país (18 en Perú).
Los nombres y los apellidos SHALL ir cada uno en su fila, para que quepan los nombres compuestos. La fecha de nacimiento
SHALL escribirse en las casillas «Día», «Mes» y «Año», sin diálogo (spec `appearance`). El paso SHALL rellenarse de
corrido, sin volver atrás (requisito «Rellenar sin volver atrás» de `appearance`).

#### Scenario: Distrito opcional
- **GIVEN** la persona eligió departamento y provincia y no eligió distrito
- **WHEN** mira el pie del paso
- **THEN** «Falta: …» no menciona el distrito y «Continuar» está activo; la etiqueta dice «Distrito (opcional)», sin
  texto debajo del campo

#### Scenario: Un año que no llega en el alta
- **WHEN** la persona escribe 2100 en «Año del diagnóstico» y sale del campo
- **THEN** el campo dice «Ese año todavía no llega. Escribe 2026 o antes.», el pie dice «Revisa: año del diagnóstico» y
  «Continuar» queda desactivado

#### Scenario: Listas encadenadas
- **GIVEN** la persona eligió el departamento «Cusco»
- **WHEN** abre la lista de provincias
- **THEN** solo ve las provincias de Cusco, y al cambiar de departamento la provincia y el distrito se vacían

#### Scenario: Menor de edad
- **WHEN** la fecha de nacimiento indica menos de 18 años en Perú
- **THEN** la persona no puede continuar y se lee, sin color ni palabras de error, «Necesitas tener 18 años o más.»

#### Scenario: Con qué cuenta entró
- **WHEN** se muestra el paso «Sobre ti»
- **THEN** arriba se lee, como ayuda en texto pequeño con un ✓ verde y sin caja, «Entraste con {correo}», con el correo de la sesión (del enlace o de Google). Ese correo no se guarda en el perfil.

#### Scenario: Qué muestra la tarjeta
- **WHEN** se muestra el paso «Sobre ti»
- **THEN** una línea dice «Tu nombre y tu fecha de nacimiento salen en tu tarjeta de urgencias.»

#### Scenario: De corrido hasta la fecha
- **GIVEN** la persona escribe sus nombres
- **WHEN** toca «Siguiente» dos veces y escribe 14, 03 y 1996
- **THEN** pasa por «Apellidos» y llega a «Día», y la fecha se completa sin cerrar el teclado ni abrir un diálogo

### Requirement: La porfiria o la familia sin diagnóstico
El sistema SHALL preguntar «¿Tienes un diagnóstico?». Con «Sí» SHALL pedir el tipo (de los nueve, agrupados en
«Agudas (hepáticas)» y «Cutáneas»), el año del diagnóstico o «No recuerdo», y cómo se confirmó (bioquímica, genética o
ambas). El campo del año y la píldora «No recuerdo» SHALL ir en la misma fila, y el texto de la píldora SHALL caber en
una línea. Con «Todavía no» SHALL pedir la familia: «Aguda (hepática)» o «Cutánea». La app SHALL adaptarse al tipo o a
la familia elegida sin afirmar un diagnóstico (RF-02, RF-03).

#### Scenario: Con diagnóstico
- **WHEN** la persona elige «Sí», «AIP», «No recuerdo» y «Bioquímica»
- **THEN** «Continuar» se activa y el perfil queda con el tipo AIP, sin año y confirmado por prueba bioquímica

#### Scenario: Sin diagnóstico
- **WHEN** la persona elige «Todavía no» y «Cutánea»
- **THEN** el perfil queda con la familia cutánea general y la app no nombra ningún tipo ni afirma un diagnóstico

#### Scenario: Año imposible
- **WHEN** la persona escribe un año futuro o anterior a su nacimiento
- **THEN** «Continuar» sigue desactivado y se lee «Falta: año del diagnóstico»

### Requirement: Otras enfermedades opcionales
El sistema SHALL ofrecer «¿Tienes otras enfermedades?» (Sí / No, con «Sí» primero como en todas las preguntas de sí o no). Con «Sí» SHALL permitir escribir el nombre de una o
varias, con «Agregar otra», sin bloquear «Continuar» (HU02). Una línea SHALL decir que se muestran en la tarjeta de
urgencias.

#### Scenario: Agrega dos enfermedades
- **WHEN** la persona elige «Sí», escribe «Hipotiroidismo», toca «Agregar otra» y escribe «Asma»
- **THEN** el perfil guarda las dos y «Continuar» sigue activo

### Requirement: Aceptar la política de privacidad y los términos
Al tocar «Continuar» en el segundo paso, el sistema SHALL abrir desde abajo la hoja «Política de privacidad y términos»
con la versión, los textos, la casilla de la copia en la nube y los botones «Ahora no» y «Acepto». «Acepto» SHALL
habilitarse cuando la persona llegue al final del texto, como en el prototipo. Sin aceptar, el alta SHALL no terminar.
Al aceptar, el sistema SHALL guardar la versión de los textos y la fecha, y SHALL volver a pedir la aceptación cuando
cambie la versión (RF-48).

#### Scenario: La casilla de la copia, siempre a la vista
- **WHEN** se abre la hoja, con un texto legal de cualquier largo
- **THEN** la casilla de la copia en la nube está fija sobre «Ahora no» y «Acepto», fuera del texto que se desplaza

#### Scenario: Versión legible
- **WHEN** se muestra la hoja, en el alta o en modo lectura
- **THEN** la versión se lee como «Versión provisional · diciembre de 2026», nunca con su identificador técnico, y el texto legal usa la letra de cuerpo (14 px)

#### Scenario: Falla al guardar
- **GIVEN** la persona marcó la copia en la nube y tocó «Acepto»
- **WHEN** activar la copia falla
- **THEN** el botón muestra «Guardando…» mientras tanto; después, sin haber guardado nada todavía, la hoja sigue abierta y se lee con calma que no se pudo activar la copia y que se puede intentar otra vez o desmarcar la casilla para seguir sin ella; la persona nunca queda con un botón apagado sin salida

#### Scenario: Acepto se habilita al final
- **GIVEN** la hoja recién abierta
- **WHEN** la persona todavía no llegó al final del texto
- **THEN** «Acepto» está desactivado; al llegar al final se lee «Llegaste al final.» y «Acepto» se activa

#### Scenario: Acepta
- **WHEN** la persona llega al final y toca «Acepto»
- **THEN** queda guardada la versión aceptada con su fecha y el alta termina

#### Scenario: No acepta
- **WHEN** la persona toca «Ahora no» o cierra la hoja sin aceptar
- **THEN** sigue en «Tu porfiria», con sus datos, y no puede usar la app

#### Scenario: Texto nuevo
- **GIVEN** una persona que aceptó la versión 1
- **WHEN** la app trae la versión 2 de los términos
- **THEN** al abrir la app se le pide aceptar la versión 2 antes de seguir

### Requirement: Copia en la nube, opcional
En la misma hoja, después del final del texto, el sistema SHALL ofrecer en una fila con borde una casilla aparte y **sin marcar**: «Guardar una copia en la nube para no
perder tus datos si cambias de teléfono». Sin marcarla, el alta SHALL terminar igual y los datos SHALL quedarse solo en el
teléfono, sin enviarse a ningún servidor; la app SHALL avisar, sin alarmar, que al perder el teléfono se pierden. Con la
casilla marcada, el sistema SHALL guardar la autorización con su fecha antes de enviar nada (EQ-02, HU26).

#### Scenario: No autoriza la copia
- **WHEN** la persona acepta los términos sin marcar la casilla
- **THEN** el alta termina, el perfil y los registros se guardan solo en el teléfono y ningún dato sale hacia la nube

#### Scenario: Autoriza la copia
- **WHEN** la persona marca la casilla y toca «Acepto»
- **THEN** queda registrada la autorización con su fecha y desde ese momento los datos se sincronizan al haber conexión

#### Scenario: La casilla no bloquea
- **GIVEN** la persona llegó al final del texto
- **WHEN** no marca la casilla
- **THEN** «Acepto» sigue activo

### Requirement: Fin del alta
Al terminar, el sistema SHALL abrir el Inicio, adaptado al tipo o la familia elegidos. Desde ahí, «Registrar» abre el
registro del día con los campos de ese perfil.

#### Scenario: Entra a su registro
- **GIVEN** una persona que eligió HCP y aceptó los términos
- **WHEN** termina el alta y toca «Registrar» en el Inicio
- **THEN** ve el registro del día con los campos de HCP

#### Scenario: Abre el Inicio
- **GIVEN** una persona que eligió PCT y aceptó los términos
- **WHEN** termina el alta
- **THEN** ve el Inicio con la tarjeta «Hoy» y el acceso a la Luz del día
