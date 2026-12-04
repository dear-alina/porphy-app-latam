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
