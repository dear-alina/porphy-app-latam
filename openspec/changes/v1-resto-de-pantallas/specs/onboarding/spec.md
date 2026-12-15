## MODIFIED Requirements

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
