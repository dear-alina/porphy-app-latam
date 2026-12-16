# Enfoque arquitectónico

La app usa **MVVM por funcionalidades** con inyección de dependencias (ADR-002). Cada funcionalidad
tiene su pantalla, su ViewModel, sus reglas y sus datos en una misma carpeta. Así lo que se ve queda
separado de las reglas y del almacenamiento, y todo lo de una parte de la app está en un solo sitio.

| Elemento | Descripción aplicada a PorphyApp |
|---|---|
| Patrón o enfoque arquitectónico | [MVVM](https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm) organizado por funcionalidades, con inyección de dependencias, sobre capas offline-first. |
| Objetivo | Que cada pantalla solo pinte su estado, que las reglas se apliquen en un solo sitio y que solo una parte del código hable con el celular y los servicios. |
| ¿Qué problema resuelve? | Evita que una regla se aplique de forma distinta en dos pantallas y que una pantalla llegue al almacén por su cuenta. |
| Piezas de cada funcionalidad (`src/features/<nombre>/`) | **Pantalla**: pinta el estado y llama a los comandos.<br>**ViewModel**: un hook por pantalla, con su estado y sus comandos.<br>**Reglas**: funciones puras, sin React ni Firebase.<br>**Stores**: leen y guardan los documentos de la funcionalidad. |
| Lo compartido (`src/shared/`) | Las reglas comunes (los once perfiles, la configuración por país y las fechas locales) y los componentes accesibles. |
| La plataforma (`src/platform/`) | Los 22 contratos de lo que toca el celular o un servicio, reunidos en el tipo `Services` (`platform/use-services.ts`): el almacén de documentos (`LocalDb`), la copia en la nube (`CloudSync`), el clave-valor (`KeyValue`), el contenido (`ContentSource`), la sesión, el reloj, la ubicación, la luz, la cámara, la cuenta, los celulares, las fotos en la nube, los avisos, los documentos, las llamadas y los mensajes (`Phone`), el navegador, la configuración remota, la vía al equipo (`TeamDb`), los datos de la app, el widget y el vídeo. Los adaptadores reales llevan en el nombre lo que usan (`.firestore`, `.firebase`, `.expo`, `.http`, `.mmkv`, `.android`); las pruebas usan dobles en memoria (`.memory`), reunidos en `services.memory.ts`. Solo los adaptadores importan los SDK nativos. |
| Inyección de dependencias | La raíz de composición (`platform/services.tsx`) crea los adaptadores una vez y los entrega por React Context, sin librerías externas. En el modo de demostración entrega los dobles en memoria, y nada se guarda al cerrar la app. Los ViewModels los piden con `useServices()` (`platform/use-services.ts`), que solo conoce los contratos. |
| La tarjeta y el widget | No reciben llamadas de otras funcionalidades. La tarjeta de urgencias se arma con una función pura (`emergency-card/card-rows.ts`) sobre los datos que ya están en el celular, así que abre sin red. El widget se refresca con `useWidgetInside()` cada vez que cambian la sesión o los días registrados, también cuando el cambio llega de otro celular. |
| Beneficios | • Cada ViewModel y cada store se prueban sin celular, con los dobles en memoria, en los once perfiles (AC07).<br>• Una fuente externa se cambia sustituyendo su adaptador (AC06).<br>• El linter comprueba en cada cambio quién puede importar qué. |
| Qué no es | No es MVVM con data binding: en React ese papel lo hace el re-render, en una sola dirección, y ninguna fuente oficial de React llama ViewModel a un hook, así que es una adaptación. |

![MVVM por funcionalidades en PorphyApp](../../img/enfoque-capas-mvvm.png)

## Reglas de dependencia

ESLint las comprueba en cada cambio, con `no-restricted-imports` e `import/no-restricted-paths` (`tecnologia/app/eslint.config.js`):

1. Una pantalla solo importa su ViewModel y los componentes de `shared/ui`.
2. Un ViewModel importa las reglas y los stores de su funcionalidad, `shared/domain` y los contratos de `platform/`.
3. Las reglas de cada funcionalidad y `shared/domain` no importan React, Expo ni Firebase.
4. Una funcionalidad solo usa otra a través de su `index.ts`.
5. Solo los adaptadores de `platform/` importan los SDK nativos.
6. Nada importa las rutas de `src/app/`, que solo montan pantallas.

## Fuentes

1. Android Developers. *Guide to app architecture*. https://developer.android.com/topic/architecture
2. Microsoft. *Model-View-ViewModel*. https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm
3. React. *Reusing Logic with Custom Hooks*. https://react.dev/learn/reusing-logic-with-custom-hooks
4. Fowler, M. (2004). *Inversion of Control Containers and the Dependency Injection pattern*. https://martinfowler.com/articles/injection.html
