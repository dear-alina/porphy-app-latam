## Purpose

El modo claro u oscuro de toda la app: sigue el ajuste del teléfono o el que la persona fija, para que sea fácil de usar
en un mal día (RF-37, HU27, CU-22).

## ADDED Requirements

### Requirement: Elegir claro u oscuro
En «App y cuenta», la fila «Apariencia» SHALL ofrecer tres opciones en botones conectados, en una sola fila: «Sistema»,
«Claro» y «Oscuro». La elegida SHALL llevar ✓. «Sistema» SHALL estar marcada la primera vez.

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
- tener un contraste de al menos 4,5:1 en el texto y de 3:1 en los bordes de los controles;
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

En toda la app:
- nada que se pueda tocar SHALL medir menos de 48 × 48 dp;
- ningún estado (elegido, encendido, activo, con error) SHALL comunicarse solo con el color: SHALL llevar además ✓, un
  ícono, un borde o el texto en negrita;
- cada campo SHALL tener su etiqueta, que SHALL NOT ser solo un texto de ejemplo dentro del campo;
- un error de un campo SHALL aparecer en ese mismo campo y anunciarse en TalkBack. Siguiendo la regla del alta, sin rojo:
  con un borde índigo más grueso y un ícono;
- cada interruptor, chip, opción y color SHALL anunciarse con su nombre y su estado;
- un interruptor SHALL cambiar en el momento, sin «Guardar». Si pide confirmación, SHALL quedar como estaba hasta que se
  confirme;
- la fecha de nacimiento SHALL elegirse igual en el alta y en Perfil, en un selector que abre listo para escribirla con
  el teclado;
- los avisos breves SHALL irse solos, encima de la barra de pestañas, y llevar una acción cuando se pueda hacer algo.

Los seis colores de las otras enfermedades («Durazno», «Miel», «Menta», «Cielo», «Rosa» y «Arena») SHALL tener un
contraste de al menos 3:1 en los dos modos, y SHALL elegirse con su nombre a la vista.

#### Scenario: Un chip elegido sin depender del color
- **GIVEN** la persona elige «O+» en el grupo sanguíneo
- **WHEN** lo mira o lo recorre con TalkBack
- **THEN** «O+» lleva ✓ y TalkBack dice que está elegido

#### Scenario: Un botón de texto pequeño
- **WHEN** la persona toca cerca del borde de «Editar» en un panel
- **THEN** el toque cuenta, porque el área del botón mide al menos 48 dp de alto

#### Scenario: El mismo selector de fecha
- **WHEN** la persona pone su fecha de nacimiento en el alta y después la corrige en «Sobre mí»
- **THEN** en los dos lugares se abre el mismo selector, listo para escribir con el teclado
