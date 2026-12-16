## Purpose

El modo claro u oscuro de toda la app: sigue el ajuste del teléfono o el que la persona fija, para que sea fácil de usar
en un mal día (RF-37, HU27, CU-22).

## Requirements

### Requirement: Elegir claro u oscuro
En «App y cuenta», la fila «Apariencia» SHALL ofrecer tres opciones en tres píldoras del mismo ancho, en una sola fila:
«Sistema», «Claro» y «Oscuro». La elegida SHALL llevar el borde marcado y el texto en negrita. «Sistema» SHALL estar
marcada la primera vez.

- Con «Sistema», la app SHALL cambiar en cuanto cambia el ajuste del teléfono, sin reiniciarse.
- Con «Claro» u «Oscuro», esa elección SHALL mandar sobre el teléfono.
- La elección SHALL guardarse en el celular y seguir al volver a abrir la app.

#### Scenario: Sigue al teléfono
- **GIVEN** la apariencia en «Sistema»
- **WHEN** el teléfono pasa a modo oscuro
- **THEN** la app se ve oscura sin cerrarla

#### Scenario: La elección manda
- **GIVEN** la persona eligió «Claro»
- **WHEN** el teléfono pasa a modo oscuro y la app se vuelve a abrir
- **THEN** la app sigue clara

### Requirement: Toda la app con el mismo modo
El modo elegido SHALL aplicarse a todas las pantallas, hojas, diálogos y avisos, a la barra de pestañas y a la barra de
estado.

La paleta oscura SHALL:
- conservar la identidad índigo y violeta del prototipo;
- tener un contraste de al menos 4,5:1 en el texto y de 3:1 en los bordes de los campos, de los interruptores y de la
  píldora elegida;
- mantener los significados de color del calendario, de la luz y de las alertas, con los mismos textos y bordes, para no
  depender solo del color.

El visor de fotos SHALL seguir con fondo oscuro en los dos modos.

#### Scenario: El registro en oscuro
- **GIVEN** la app en modo oscuro
- **WHEN** la persona abre el registro y el calendario del mes
- **THEN** el fondo es oscuro, el texto se lee con contraste suficiente y cada nivel del día sigue con su color y su
  borde

#### Scenario: Antes de la primera pantalla
- **GIVEN** la app en modo oscuro
- **WHEN** se abre en frío
- **THEN** la primera pantalla ya sale oscura, sin un destello claro

### Requirement: Controles iguales y accesibles en toda la app
Todas las pantallas (el acceso, el alta, el Inicio, el Registro, la Luz, Cuidados y Perfil) SHALL usar los mismos
controles, con el aspecto de Material 3, la paleta índigo y las letras de la app. Las esquinas SHALL ser las de la app: 12
en campos y botones, 16 en tarjetas, 28 en hojas y diálogos, y de píldora en los chips.

Toda opción que se elige SHALL usar la misma píldora, la de «Lesión nueva»: 48 dp de alto y sin ✓. La elegida SHALL
llevar un borde más grueso y el texto en negrita. Con pocas opciones cortas, las píldoras SHALL ir en columnas del mismo
ancho, para llenar la fila. El texto de una píldora SHALL caber en una línea.

En toda la app:
- nada que se pueda tocar SHALL medir menos de 48 × 48 dp;
- un botón de texto («Editar», «Leer», «Cambiar», «Cerrar sesión» de un celular) al final de una fila SHALL terminar su
  palabra en el mismo borde que los valores de las filas, sin perder sus 48 dp de toque;
- ningún estado (elegido, encendido, activo, con error) SHALL comunicarse solo con el color: SHALL llevar además ✓, un
  ícono, un borde más grueso o el texto en negrita;
- ningún campo SHALL repetir su nombre en un texto encima de su etiqueta;
- el espacio SHALL salir de los valores del tema: 16 dp entre un texto y un campo con contorno debajo (también el primer
  campo de una hoja), 12 entre campos y entre un campo y una píldora en la misma fila, 8 entre píldoras, 16 arriba de
  cada pantalla y 24 entre secciones. En los pasos del alta, la barra de pasos SHALL llevar debajo «Paso 1 de 2» en texto
  chico y 16 dp antes del título;
- la hora SHALL escribirse de 1 a 12 con las píldoras «a. m.» y «p. m.» al lado, y mostrarse en toda la app como
  «9:00 a. m.» o «9:00 p. m.» («12:00 p. m.» al mediodía, «12:00 a. m.» a medianoche);
- la barra de pestañas SHALL usar los íconos del prototipo (casa, barras, estetoscopio y persona) y dejar el mismo aire
  arriba de los íconos que debajo de los rótulos;
- un botón junto a un campo con contorno («Añadir» junto a «Añadir alergia») SHALL medir lo mismo que el campo (56 dp) y
  SHALL verse como los demás «Añadir» de un formulario: la píldora punteada «+ Añadir», con el texto violeta;
- la barra sobre el teclado SHALL quedar pegada al teclado y al pie de la hoja, sin que asome la pantalla de atrás, en
  las hojas y en las pantallas de las pestañas, como Perfil;
- las filas de un síntoma propio («Mío») SHALL alinear su nombre y su valor igual que las demás filas;
- cada campo que se escribe SHALL seguir la regla de su tipo de dato (nombre de persona, correo, nombre corto, nota, año,
  talla, peso, minutos o celular): un largo máximo y solo los caracteres que acepta, sin mostrar error por lo que no
  entra. La nota SHALL mostrar su contador;
- lo opcional SHALL decir «(opcional)» junto a su título, más chico y en gris, nunca debajo del campo; si toda una
  sección es opcional, SHALL decirse una vez arriba;
- cada campo SHALL tener su etiqueta, que SHALL NOT ser solo un texto de ejemplo dentro del campo. Un campo con texto de
  ejemplo («nombre@correo.com») SHALL mostrar su etiqueta fija arriba del borde y el ejemplo desde el inicio, sin moverse
  al tocarlo;
- un error de un campo SHALL aparecer en ese mismo campo y anunciarse en TalkBack. Siguiendo la regla del alta, sin rojo:
  con un borde índigo más grueso y un ícono;
- cada interruptor, chip, opción y color SHALL anunciarse con su nombre y su estado;
- un interruptor SHALL cambiar en el momento, sin «Guardar». Si pide confirmación, SHALL quedar como estaba hasta que se
  confirme;
- la fecha de nacimiento SHALL escribirse igual en el alta y en Perfil, en tres casillas «Día», «Mes» y «Año» con el
  teclado de números, sin abrir un diálogo. Al completar el día SHALL pasar sola al mes, y al completar el mes, al año.
  Debajo SHALL leerse la fecha en palabras («14 de marzo de 1996»). Una fecha que no existe SHALL decir «Esa fecha no
  existe.» en el campo. Las casillas SHALL usar los colores del tema, con el mismo contraste que los demás campos en los
  dos modos;
- los avisos breves SHALL irse solos, encima de la barra de pestañas, y llevar una acción cuando se pueda hacer algo.

Los seis colores de las otras enfermedades («Durazno», «Miel», «Menta», «Cielo», «Rosa» y «Arena») SHALL tener un
contraste de al menos 3:1 en los dos modos. SHALL elegirse en círculos, con el nombre del elegido a la vista y el de
cada uno para TalkBack.

#### Scenario: Un chip elegido sin depender del color
- **GIVEN** la persona elige «O+» en el grupo sanguíneo
- **WHEN** lo mira o lo recorre con TalkBack
- **THEN** «O+» lleva un borde más grueso y el texto en negrita, sin ✓, y TalkBack dice que está elegido

#### Scenario: Un nombre sin números
- **WHEN** la persona escribe «Ma4ría» en «Nombres»
- **THEN** el 4 no entra y el campo dice «María», sin error

#### Scenario: Un peso con decimales
- **WHEN** la persona escribe «72.456» en «Peso (kg)»
- **THEN** el campo queda en «72,45»

#### Scenario: Lo opcional pesa menos
- **WHEN** la persona mira «Distrito» en el alta
- **THEN** la etiqueta dice «Distrito (opcional)», con «(opcional)» más chico y en gris, y TalkBack lee «Distrito,
  opcional»

#### Scenario: Un botón de texto pequeño
- **WHEN** la persona toca cerca del borde de «Editar» en un panel
- **THEN** el toque cuenta, porque el área del botón mide al menos 48 dp de alto

#### Scenario: Editar alineado con los datos
- **WHEN** la persona mira la tarjeta de «Sobre mí» o el botón «Editar» al pie de un panel de Perfil
- **THEN** «Editar» termina en el mismo borde que los valores de las filas

#### Scenario: El mismo selector de fecha
- **WHEN** la persona pone su fecha de nacimiento en el alta y después la corrige en «Sobre mí»
- **THEN** en los dos lugares escribe en las casillas «Día», «Mes» y «Año», y al escribir «14» el foco pasa solo a «Mes»

#### Scenario: Una fecha que no existe
- **WHEN** la persona escribe 31, 02 y 1996
- **THEN** el campo dice «Esa fecha no existe.» y la fecha no se acepta

#### Scenario: La fecha se lee en oscuro
- **GIVEN** la app en modo oscuro
- **WHEN** la persona escribe su fecha de nacimiento
- **THEN** el borde, las etiquetas y los números de las casillas se leen con el mismo contraste que los demás campos

### Requirement: Avisos en tres niveles
Los avisos SHALL verse distintos del contenido y distintos entre sí, por su forma y su tamaño, no solo por el color. Ninguno
SHALL usar rojo:
- **ayuda:** lo que explica un campo o una sección SHALL ir en texto pequeño con un ícono «i», sin caja;
- **dato que falta:** SHALL ir pegado bajo su campo o su grupo, con un ícono de alerta y texto pequeño en negrita, y el
  campo con el borde marcado. SHALL irse al corregir el dato;
- **aviso que pide algo para seguir** (sin conexión, un enlace que ya no sirve, términos nuevos): SHALL ir en un banner
  con un ícono en un círculo, la primera frase en negrita y, si hay algo que hacer, su botón. SHALL quedarse hasta que se
  resuelva.

Lo que confirma algo que ya pasó SHALL seguir en el aviso breve de abajo, y lo que no se deshace, en un diálogo.

#### Scenario: Una ayuda no compite con el contenido
- **WHEN** la persona abre «Para urgencias»
- **THEN** «Salen en tu tarjeta de urgencias. Todo es opcional.» se lee en texto pequeño con el ícono «i», sin caja

#### Scenario: Un aviso que pide algo
- **GIVEN** la persona sin conexión en el acceso
- **WHEN** toca «Enviarme el enlace»
- **THEN** aparece un banner con el ícono de sin conexión, «No hay conexión.» en negrita y «Reintentar», y se queda hasta
  que vuelve la conexión o lo intenta de nuevo

### Requirement: Rellenar sin volver atrás
Todo formulario de la app SHALL dejar pasar de un campo al siguiente sin cerrar el teclado ni tocar «atrás». Vale para el
acceso, el alta, los editores de Perfil, las hojas del registro y los formularios de este change. Mientras el teclado
está abierto:
- encima del teclado SHALL ir una barra con «‹» (campo anterior), «›» (campo siguiente) y «Listo» (cierra el teclado),
  igual en Android y en iOS. Cada uno SHALL medir 48 dp y anunciarse en TalkBack como «Campo anterior», «Campo
  siguiente» y «Listo». En el primer campo «‹» SHALL verse apagado, y en el último lo SHALL estar «›»;
- la tecla del teclado SHALL decir «Siguiente» y llevar al campo siguiente. En el último campo SHALL decir «Listo» y
  cerrar el teclado;
- el campo con el foco SHALL quedar a la vista sobre el teclado y la barra, desplazando la pantalla sola.

Lo que no se escribe también SHALL seguir: al elegir una píldora de una sola opción o un valor de una lista, la pantalla
SHALL bajar a la pregunta siguiente si estaba fuera de la vista. Si la pregunta siguiente es un campo de texto, SHALL
quedar con el foco. Una píldora de varias opciones SHALL NOT mover la pantalla, porque se puede elegir más de una.

#### Scenario: Pasa de Nombres a Apellidos
- **GIVEN** la persona escribe «Ana María» en «Nombres» en el alta
- **WHEN** toca «Siguiente» en el teclado
- **THEN** el foco pasa a «Apellidos», el teclado sigue abierto y el campo se ve sobre la barra

#### Scenario: Vuelve un campo
- **GIVEN** la persona está en «Apellidos»
- **WHEN** toca «‹» en la barra del teclado
- **THEN** el foco vuelve a «Nombres», sin cerrar el teclado

#### Scenario: Elige y sigue
- **GIVEN** la persona elige «Femenino» y la pregunta del departamento está debajo, fuera de la vista
- **WHEN** toca la píldora
- **THEN** la pantalla baja hasta «Departamento»

#### Scenario: Último campo
- **GIVEN** la persona está en el último campo de un editor
- **WHEN** toca «Listo» en el teclado
- **THEN** el teclado se cierra y se ven «Guardar» y «Cancelar»
