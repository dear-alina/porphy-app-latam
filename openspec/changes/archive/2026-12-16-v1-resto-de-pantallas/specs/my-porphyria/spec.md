## Purpose

«Mi porfiria» muestra solo la información aprobada para el tipo de la persona, con su fuente y su fecha, los vídeos de
su tipo y el camino a porfiria.lat, sin enviar ningún dato suyo (RF-11, RF-33, RF-44, HU03, HU04, HU05, CU-15).

## ADDED Requirements

### Requirement: Solo lo de su tipo
«Mi porfiria» SHALL empezar con la cabecera del prototipo: la familia en versalitas («Aguda hepática», «Cutánea» o «Aguda
y cutánea»), el nombre del tipo como título, una píldora con la sigla y el gen («VP · gen PPOX») y una descripción corta
del contenido. Debajo SHALL ir «Desencadenantes conocidos», una cuadrícula de dos columnas de chips con el ícono de lo que
representa cada uno (por ejemplo, «Muchos fármacos», «Ayuno», «Ciclo hormonal», «Alcohol», «Estrés», «Fumar» o «Sol»),
tomados del contenido del tipo. Después, los textos del contenido.

SHALL mostrar solo los textos y desencadenantes que declaran el tipo de la persona. Sin diagnóstico, SHALL titularse
«Sobre la porfiria hepática» o «Sobre la porfiria cutánea», sin píldora de sigla, y mostrar los textos de la familia,
rotulados «Información general de la familia». Cambiar el tipo en Perfil SHALL cambiar lo que se muestra.

#### Scenario: Persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** abre «Mi porfiria»
- **THEN** ve «Cutánea», «Protoporfiria eritropoyética» con la píldora «EPP · gen FECH», sus desencadenantes y solo
  textos que declaran EPP

#### Scenario: Sin diagnóstico
- **GIVEN** una persona de la familia cutánea sin diagnóstico
- **WHEN** abre «Mi porfiria»
- **THEN** ve «Sobre la porfiria cutánea» con «Información general de la familia», y ningún texto de un tipo concreto

### Requirement: Fuente y fecha en cada texto
Cada texto SHALL ir en su tarjeta, con su título, su fuente, «Revisado el <fecha>» y «Más en porfiria.lat ›», que abre la página de su tipo en porfiria.lat (o la de
su familia sin diagnóstico). La fuente SHALL nombrar a la filial por su nombre: «Porfirias Unidas Latinoamérica». Al final,
la pantalla SHALL decir en texto pequeño la versión del contenido que mostró. La pantalla SHALL NOT llevar rótulos de
contenido de muestra.

#### Scenario: Ve la fuente
- **WHEN** abre un texto de «Mi porfiria»
- **THEN** ve «Porfirias Unidas Latinoamérica · porfiria.lat», «Revisado el 15 de noviembre de 2026» y «Más en porfiria.lat»

### Requirement: Vídeos del tipo
Si el contenido tiene vídeos para el tipo, «Mi porfiria» SHALL mostrarlos en tarjetas con su imagen, el botón de
reproducir, su título y duración, y reproducirlos dentro
de la app, con subtítulos. SHALL avisar «Necesita conexión.»; sin conexión, el vídeo SHALL decir «Sin conexión. Prueba
cuando tengas internet.» en lugar de reproducirse. La dirección del vídeo SHALL NOT llevar ningún dato de la persona.
Sin vídeos para el tipo, la sección SHALL NOT aparecer.

#### Scenario: Ve el vídeo
- **GIVEN** una persona con AIP y conexión
- **WHEN** toca el vídeo de su tipo
- **THEN** se reproduce dentro de la app

#### Scenario: Sin conexión
- **GIVEN** una persona en modo avión
- **WHEN** toca el vídeo
- **THEN** ve «Sin conexión. Prueba cuando tengas internet.»

### Requirement: Biblioteca y especialistas
«Mi porfiria» y «Comunidad» SHALL tener «Biblioteca» y «Especialistas», que abren su página de porfiria.lat (`https://www.porfiria.lat/porfiria` y `https://www.porfiria.lat/app`) dentro de la
app. La dirección SHALL ser fija, del contenido, y SHALL NOT llevar ningún dato de la persona.

#### Scenario: Abre la biblioteca
- **WHEN** toca «Biblioteca»
- **THEN** se abre la biblioteca de porfiria.lat dentro de la app, con una dirección sin datos de la persona
