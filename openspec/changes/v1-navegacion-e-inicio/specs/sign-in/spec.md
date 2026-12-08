## MODIFIED Requirements

### Requirement: Pantallas protegidas por la sesión
El sistema SHALL mostrar solo las pantallas de acceso a quien no tiene sesión, SHALL llevar al alta a quien tiene sesión
pero no terminó el alta, y SHALL mostrar la app solo a quien completó las dos cosas. Al reabrir la app con una sesión
guardada, SHALL entrar sin pedir red.

#### Scenario: Reabre la app con sesión y alta hechas
- **GIVEN** una persona que ya entró y terminó el alta
- **WHEN** abre la app en modo avión
- **THEN** ve el Inicio sin pasar por el acceso

#### Scenario: Sesión sin alta
- **GIVEN** una persona que entró pero cerró la app antes de terminar el alta
- **WHEN** la vuelve a abrir
- **THEN** ve el alta en el paso donde se quedó, con lo que ya había respondido

#### Scenario: Sin sesión
- **WHEN** alguien sin sesión abre la app
- **THEN** solo puede ver la pantalla de acceso

### Requirement: Pantalla de acceso con el aspecto del prototipo
El sistema SHALL mostrar la pantalla de acceso con el orden y la estética de la pantalla `auth` del prototipo:
- arriba, Porphy (la mascota), «PorphyApp», «de UPA Latinoamérica» y el subtítulo;
- después, el campo «Correo electrónico», con la ayuda «Te enviaremos un enlace para acceder a tu cuenta.» y
  «Enviarme el enlace». El nombre accesible del campo SHALL ser el mismo texto visible, «Correo electrónico»;
- luego, el divisor «o continúa con» y «Continuar con Google», un botón blanco con borde y la «G» de Google;
- al pie, el aviso de la política y los términos.

SHALL usar los colores, las letras y los tamaños del tema del prototipo, sin desactivar el tamaño de letra del
sistema.

#### Scenario: Orden de la pantalla
- **WHEN** se muestra la pantalla de acceso
- **THEN** de arriba abajo se ven Porphy, «PorphyApp», «Correo electrónico», «Enviarme el enlace», «o continúa con», «Continuar con Google» y el aviso de la política

#### Scenario: Letra grande del teléfono
- **GIVEN** un teléfono con la letra del sistema al máximo
- **WHEN** se muestra la pantalla de acceso
- **THEN** los textos crecen y ninguno queda cortado

### Requirement: Entrar con Google
El sistema SHALL permitir entrar con la cuenta de Google del teléfono, pidiendo a Google solo el correo, y SHALL mostrar
bajo el botón, con un ícono de escudo, la línea «Solo utilizamos tu correo electrónico de Google.», que pasa a otra línea
en pantallas angostas sin salirse.

#### Scenario: Entrada con Google
- **GIVEN** una persona sin sesión en la pantalla de acceso
- **WHEN** toca «Continuar con Google» y elige su cuenta
- **THEN** la sesión se inicia y la app continúa al alta, o al registro del día si el alta ya está hecha

#### Scenario: Cierra el selector de cuentas
- **GIVEN** una persona que tocó «Continuar con Google»
- **WHEN** cierra el selector de cuentas sin elegir una
- **THEN** la app vuelve a la pantalla de acceso sin mostrar ningún error

#### Scenario: Aviso a la vista
- **WHEN** se muestra la pantalla de acceso
- **THEN** bajo «Continuar con Google» se lee «Solo utilizamos tu correo electrónico de Google.», con el escudo
