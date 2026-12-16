# Componentes arquitectónicos

Los componentes de PorphyApp son los del nivel 3 del modelo C4: los de la aplicación móvil y los del
servicio de PorphyApp.

En la app, cada componente es una funcionalidad de `src/features/` con su pantalla y su ViewModel,
agrupadas según la pestaña donde viven (Inicio, Registro, Cuidados y Perfil) o fuera de las pestañas.
Todas llegan a los almacenes y a los servicios a través de los 22 contratos de `src/platform/`.

![Componentes de la aplicación móvil](../../img/nivel3-app.png)

En el servicio, cada ruta tiene su componente: la luz (`src/light/`), el borrado de la cuenta
(`src/account/`) y el cierre de sesiones (`src/devices/`). Todas pasan antes por la verificación del
token de la sesión (`src/auth.ts`).

![Componentes del servicio de PorphyApp](../../img/nivel3-servicio.png)
