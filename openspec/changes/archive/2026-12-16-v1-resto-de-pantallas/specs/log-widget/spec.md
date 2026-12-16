## Purpose

Un widget en la pantalla del celular Android abre el registro del día y dice si hoy ya se anotó, sin juzgar ni mostrar
nada íntimo (RF-50, HU08, CU-24).

## ADDED Requirements

### Requirement: Qué dice el widget
El widget SHALL tener el aspecto del widget del prototipo: una tarjeta crema con la cifra grande y «días registrados»
(la misma cifra del Inicio), la imagen de Porphy y, abajo, una franja con la onda amarilla que dice «○ Registrar hoy» o
«✓ Registrado hoy». SHALL ofrecerse en dos tamaños: el pequeño (2×2), con la cifra arriba a la izquierda y Porphy volteado abajo a la
derecha, parado sobre la onda con su sombra y señalando la cifra; y el ancho (4×2), con Porphy a la izquierda, sin
voltear, y la cifra y el estado a la derecha. SHALL NOT mostrar síntomas, valores, el nombre de la porfiria, días sin síntomas ni ninguna frase que señale una
omisión. SHALL actualizarse al guardar o deshacer el día, al cambiar de día y al cerrar sesión. Sin sesión, SHALL decir
solo «PorphyApp» y «Entrar».

#### Scenario: Ya registró
- **GIVEN** una persona que guardó su día y tiene 12 días registrados
- **WHEN** mira el widget
- **THEN** ve «12», «días registrados», a Porphy y «✓ Registrado hoy» en la franja amarilla

#### Scenario: Cambia el día
- **GIVEN** el widget con «Registrado hoy» a las 23:59
- **WHEN** pasa la medianoche
- **THEN** el widget dice «Registrar hoy»

### Requirement: La persona sabe que existe
La app SHALL invitar a poner el widget, siempre para registrar el día con un toque, solo en Android y solo si la
configuración no lo apaga:
- **en el Inicio, una vez:** tras el primer ingreso con perfil, una tarjeta bajo el escenario con el widget en miniatura,
  «Porphy en tu pantalla», «Registra tu día con un toque, sin abrir la app.», «Añadir a mi pantalla» y «Ahora no». «Ahora
  no» o ponerlo la quitan para siempre;
- **en Perfil › App y cuenta:** la fila «Widget de Porphy», que abre «Porphy en tu pantalla», como la pantalla 38 del
  prototipo: una pantalla de celular simulada con los dos tamaños, «Tócalo y se abre la pantalla de registro del día.
  Muestra la cantidad de días registrados.», «Añadir a mi pantalla» y «También: mantén presionada la pantalla de inicio
  › Widgets › PorphyApp.»;
- **al guardar el primer día:** en la hoja que lo celebra, «¿Mañana con un toque?» con «Pon a Porphy en tu pantalla y
  registra tu día sin ingresar la app.» y «Añadir a mi pantalla».

«Añadir a mi pantalla» SHALL abrir el aviso de Android que pone el widget. Si el widget ya está puesto, ni la tarjeta del
Inicio ni el bloque de la hoja SHALL aparecer.

#### Scenario: Lo descubre en el Inicio
- **GIVEN** una persona que entra por primera vez con su perfil, sin el widget
- **WHEN** abre el Inicio
- **THEN** ve «Porphy en tu pantalla» y, al tocar «Ahora no», ya no lo vuelve a ver

### Requirement: Abre el registro
Al tocar el widget, SHALL abrirse la app en el registro de hoy; sin sesión, en el acceso.

#### Scenario: Toca el widget
- **GIVEN** una persona con sesión y la app cerrada
- **WHEN** toca el widget
- **THEN** se abre el registro de hoy
