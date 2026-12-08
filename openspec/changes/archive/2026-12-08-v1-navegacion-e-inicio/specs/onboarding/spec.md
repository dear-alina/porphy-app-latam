## MODIFIED Requirements

### Requirement: Fin del alta
Al terminar, el sistema SHALL abrir el Inicio, adaptado al tipo o la familia elegidos. Desde ahí, «Registrar» abre el
registro del día con los campos de ese perfil.

#### Scenario: Entra a su registro
- **GIVEN** una persona que eligió HCP y aceptó los términos
- **WHEN** termina el alta y toca «Registrar» en el Inicio
- **THEN** ve el registro del día con los campos de HCP

#### Scenario: Abre el Inicio
- **GIVEN** una persona que eligió PCT y aceptó los términos
- **WHEN** termina el alta
- **THEN** ve el Inicio con la tarjeta «Hoy» y el acceso a la Luz del día
