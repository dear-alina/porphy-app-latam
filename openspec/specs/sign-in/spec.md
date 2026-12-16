## Purpose

Permite que una persona entre a PorphyApp en Android con su cuenta de Google o con un enlace enviado a su correo,
sin códigos ni contraseñas (RF-01, RC03, ADR-006), y que la app solo muestre sus pantallas a quien tiene una sesión.

## Requirements

### Requirement: Pantalla de acceso con el aspecto del prototipo
El sistema SHALL mostrar la pantalla de acceso con el orden y la estética de la pantalla `auth` del prototipo:
- arriba, Porphy (la mascota), «PorphyApp», «de Porfirias Unidas Latinoamérica» y el subtítulo;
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

### Requirement: Entrar con un enlace por correo
El sistema SHALL enviar un enlace de un solo uso al correo que la persona escriba, SHALL recordar en el teléfono a qué
correo lo envió hasta que lo use, y SHALL iniciar la sesión cuando la persona abra ese enlace.

#### Scenario: Pide el enlace
- **GIVEN** una persona sin sesión
- **WHEN** escribe «Ana@Correo.pe » y toca «Enviarme el enlace»
- **THEN** el enlace se envía a «ana@correo.pe» y, en lugar del campo, la pantalla muestra el título «Revisa tu correo» y «Abre el enlace que mandamos a ana@correo.pe.»

#### Scenario: Correo mal escrito
- **WHEN** la persona escribe «ana@correo» y toca «Enviarme el enlace»
- **THEN** no se envía nada y se lee «Escribe un correo válido, por ejemplo nombre@correo.com.»

#### Scenario: Abre el enlace en el mismo teléfono
- **GIVEN** una persona que pidió el enlace en este celular
- **WHEN** abre el enlace del correo
- **THEN** se abre PorphyApp, no el navegador, y la sesión se inicia sin volver a pedir el correo

#### Scenario: El enlace llega entero
- **GIVEN** un enlace del correo de la forma `https://porphyapp-latam.firebaseapp.com/__/auth/links?link=<enlace de acción codificado>`
- **WHEN** abre la app, con la app cerrada o ya abierta
- **THEN** la pantalla que completa el acceso recibe el enlace idéntico, con su `oobCode` y `mode=signIn`, y la sesión se inicia

#### Scenario: Mientras confirma
- **WHEN** el enlace abre la app y Firebase todavía está confirmando
- **THEN** se ven Porphy, «Entrando…», con el aspecto del prototipo y sin botones

#### Scenario: Entra y sigue solo
- **GIVEN** una persona sin alta que abrió un enlace válido
- **WHEN** la sesión se inicia
- **THEN** la app pasa sola, sin tocar ningún botón, al paso «Sobre ti», que muestra «Entraste con ana@correo.pe»

#### Scenario: Dominio del enlace verificado
- **GIVEN** el sitio de Hosting publicado con `/.well-known/assetlinks.json` (el paquete de la app y sus SHA-256)
- **WHEN** se consulta `https://porphyapp-latam.firebaseapp.com/.well-known/assetlinks.json`
- **THEN** responde 200 con JSON, y Android verifica el dominio al instalar la app

#### Scenario: El enlace llega a un navegador
- **WHEN** el enlace se abre en un navegador, en una computadora o en un teléfono sin la app
- **THEN** la página dice en español que hay que abrirlo en el teléfono donde está PorphyApp, en vez de «Site Not Found»

#### Scenario: Abre el enlace en otro teléfono
- **GIVEN** un teléfono que no sabe a qué correo se envió el enlace
- **WHEN** la persona abre el enlace en él
- **THEN** la app pide «Escribe el correo donde te llegó el enlace.» y, con ese correo, inicia la sesión

#### Scenario: Enlace vencido o ya usado
- **WHEN** la persona abre un enlace vencido o que ya usó
- **THEN** se lee «Este enlace ya no sirve. Pide uno nuevo.» y un botón lleva a pedir otro

#### Scenario: Reenviar o cambiar de correo
- **GIVEN** una persona que ya pidió un enlace
- **WHEN** toca «Reenviar el enlace» o «Usar otro correo»
- **THEN** recibe un enlace nuevo con el aviso «Te mandamos un enlace nuevo.», o vuelve al campo del correo

#### Scenario: La app se cierra mientras espera el enlace
- **GIVEN** una persona que pidió un enlace y cerró la app
- **WHEN** vuelve a abrirla
- **THEN** la pantalla sigue en «Abre el enlace que mandamos a …», con el mismo correo

### Requirement: Errores de acceso sin códigos
El sistema SHALL explicar cada fallo del acceso con calma, sin códigos técnicos y diciendo qué hacer (RNF-20).

#### Scenario: Sin conexión
- **WHEN** la persona intenta entrar por primera vez sin conexión
- **THEN** se lee «No hay conexión. Para entrar por primera vez necesitas internet.»

#### Scenario: Demasiados enlaces seguidos
- **WHEN** el servicio rechaza el envío por exceso de intentos
- **THEN** se lee «Pediste varios enlaces seguidos. Espera unos minutos e inténtalo otra vez.»

### Requirement: Política y términos visibles en el acceso
El sistema SHALL mostrar en la pantalla de acceso «Al continuar aceptas la política de privacidad y los términos», con
los dos textos abribles solo para leer. La aceptación que se guarda ocurre en el alta.

#### Scenario: Leer la política antes de entrar
- **WHEN** la persona toca «política de privacidad» en la pantalla de acceso
- **THEN** se abre la hoja «Política de privacidad y términos» en modo lectura, con un solo botón «Cerrar»; al cerrarla, vuelve al acceso sin haber aceptado nada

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
