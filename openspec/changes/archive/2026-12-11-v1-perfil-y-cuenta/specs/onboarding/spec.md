## MODIFIED Requirements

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

### Requirement: Datos personales con la dirección del país
El sistema SHALL pedir como obligatorios nombres, apellidos, fecha de nacimiento, sexo asignado al nacer («Femenino» o
«Masculino», en dos píldoras del mismo ancho) y los dos primeros niveles de la división territorial del país. En Perú, la
división SHALL ser departamento y provincia (obligatorios) y distrito (opcional, decisión de Alina del 03-12), con listas
encadenadas tomadas del catálogo oficial de ubigeo. La edad mínima SHALL salir de la configuración del país (18 en Perú).
Los nombres y los apellidos SHALL ir cada uno en su fila, para que quepan los nombres compuestos.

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
