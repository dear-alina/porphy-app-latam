## MODIFIED Requirements

### Requirement: Pestañas de la app
La app SHALL mostrar una barra inferior con cuatro pestañas, en este orden: «Inicio», «Registro», «Cuidados» y «Perfil»,
cada una con su ícono y su nombre en texto. La pestaña activa SHALL distinguirse por algo más que el color: SHALL llevar
una píldora detrás de su ícono y su nombre en negrita. Cada pestaña SHALL medir al menos 48 dp de alto. Al abrir la app
con sesión y alta hechas, SHALL mostrarse «Inicio».

#### Scenario: Abre la app
- **GIVEN** una persona con sesión y alta hechas
- **WHEN** abre la app
- **THEN** ve el Inicio, con la barra «Inicio · Registro · Cuidados · Perfil» y «Inicio» marcada con la píldora detrás de
  su ícono

#### Scenario: Cambia de pestaña
- **WHEN** toca «Registro»
- **THEN** ve el registro de hoy, y la barra sigue visible

### Requirement: Cuidados y Perfil mínimos
La pestaña «Cuidados» SHALL mostrar su título y una línea que dice para qué sirve. La pestaña «Perfil» SHALL abrir «Mi
perfil», descrito en la spec `profile`, con la tarjeta del tipo y «Cambiar» dentro de «Mi salud». Al final de «App y
cuenta» SHALL estar «Cerrar sesión», que cierra la sesión en este celular y vuelve a la pantalla de acceso. Los datos
guardados en el celular SHALL seguir ahí al volver a entrar con la misma cuenta.

#### Scenario: Cierra sesión
- **GIVEN** una persona con sesión en la pestaña «Perfil»
- **WHEN** toca «Cerrar sesión»
- **THEN** ve la pantalla de acceso y ya no puede volver a las pestañas sin entrar de nuevo

#### Scenario: Ve su perfil
- **GIVEN** Ana, con porfiria cutánea sin diagnóstico
- **WHEN** abre «Perfil»
- **THEN** ve «Mi perfil» y, en «Mi salud», «Porfiria cutánea, sin diagnóstico» con «Cambiar»
