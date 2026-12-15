## Purpose

Las personas con una porfiria aguda consultan un medicamento en la Porphyria Drug List sin salir de la app, sin conexión
y sin que la app dé una respuesta propia (RF-30, HU23).

## ADDED Requirements

### Requirement: Solo para los tipos agudos
La consulta de fármacos SHALL ofrecerse a AIP, VP, HCP, ADP y a la familia hepática sin diagnóstico. SHALL NOT aparecer
en ninguna parte para los tipos cutáneos ni la familia cutánea sin diagnóstico.

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP
- **WHEN** abre el Inicio
- **THEN** ve «Consultar un fármaco» en los accesos rápidos

#### Scenario: Persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** recorre la app
- **THEN** no ve la consulta de fármacos en ninguna parte

### Requirement: Las tres frases antes de buscar
Antes de la primera búsqueda, la pantalla «Antes de buscar» SHALL pedir marcar, una por una, cada frase en su recuadro
con su casilla:
- «La app no decide qué es seguro para mí. Las clases vienen de la Porphyria Drug List.»;
- «Que un medicamento no esté en la lista no quiere decir que sea seguro.»;
- «Antes de tomar algo nuevo, lo hablo con mi especialista.».

Encima SHALL ir «Qué significan las clases», plegable, con las clases de la lista y su explicación. Debajo SHALL ir
«Porphyria Drug List · Ver la lista completa ›», que abre la lista oficial dentro de la app sin datos de la persona.
«BUSCAR EN LA LISTA» SHALL quedar apagado, en lavanda, hasta marcar las tres, con «Marca las tres para seguir.». La app SHALL
guardar en el celular la versión de las frases y la versión de la lista aceptadas, y SHALL pedirlas de nuevo si
cualquiera de las dos cambia.

#### Scenario: Primera vez
- **GIVEN** una persona con AIP que nunca buscó
- **WHEN** abre la consulta y marca solo dos frases
- **THEN** «Buscar en la lista» sigue deshabilitado

#### Scenario: Cambió la versión de la lista
- **GIVEN** una persona que aceptó las frases con la versión 2026-10 de la lista
- **WHEN** abre la consulta con la versión 2026-12
- **THEN** ve las tres frases sin marcar otra vez

### Requirement: Búsqueda sin conexión y sin respuesta propia
La búsqueda SHALL funcionar sin conexión, por principio activo o marca, sin distinguir tildes ni mayúsculas, en un campo
lavanda redondeado con la lupa y «×» para borrar. Debajo del campo SHALL leerse, con un punto verde, «Guardada en tu
celular · funciona sin señal · lista del <fecha>», y un recuadro con «i»: «Esta lista es para las porfirias agudas (AIP,
VP, HCP y ADP). No sirve para los tipos cutáneos.».

Cada resultado SHALL ir en una tarjeta teñida con el color de su clase, como en el prototipo, con la insignia de la clase
tal como la publica la lista, el nombre del principio activo en grande, las marcas, el grupo, la explicación de la clase
y la fuente con la versión de la lista. La app SHALL NOT decir por su cuenta si un fármaco es seguro.

Debajo de los resultados SHALL ir siempre, en un recuadro ámbar, «No estar en la lista no es lo mismo que ser seguro. Si
no encuentras un medicamento, búscalo por su principio activo y no por la marca de la caja, y pregúntale a tu
especialista antes de tomarlo.». Sin resultados, SHALL decir «No está en la lista. Eso no quiere decir que sea seguro:
pregúntale a tu especialista.». Lo buscado SHALL NOT salir del celular ni guardarse.

#### Scenario: Busca por marca
- **GIVEN** una persona con las frases aceptadas, en modo avión
- **WHEN** escribe «ibuprofeno»
- **THEN** ve la tarjeta de «Ibuprofeno» con su clase, sus marcas y la versión de la lista, el recuadro ámbar debajo y
  ninguna frase propia de la app

#### Scenario: No está en la lista
- **WHEN** busca un nombre que no está
- **THEN** ve «No está en la lista. Eso no quiere decir que sea seguro: pregúntale a tu especialista.»
