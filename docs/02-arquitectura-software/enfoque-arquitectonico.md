# Enfoque arquitectónico

Se usa MVVM con inyección de dependencias para separar lo que se ve de las reglas y del almacenamiento (ADR-002). El detalle de la decisión, con sus alternativas y lo que se gana y se pierde, está en el [análisis de arquitectura](../../analisis-de-arquitectura.md).

| Elemento | Descripción aplicada a PorphyApp |
|---|---|
| Patrón o enfoque arquitectónico | [MVVM](https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm) con inyección de dependencias, sobre capas offline-first. |
| Objetivo | Que cada pantalla solo pinte su estado, que las reglas se apliquen en un solo sitio y que los datos salgan del teléfono por una sola puerta. |
| ¿Qué problema resuelve? | Evita que una regla se aplique de forma distinta en dos pantallas y que una pantalla llegue al almacén por su cuenta. |
| Capas definidas | **Vista** (`src/screens`): pinta el estado y llama a los comandos.<br>**ViewModel** (`src/hooks`): un hook por pantalla, con su estado y sus comandos.<br>**Dominio** (`src/domain`): las reglas, como funciones puras, sin React ni Firebase.<br>**Datos** (`src/data`): los repositorios, la única puerta al almacenamiento, con su doble en memoria. |
| Inyección de dependencias | Un proveedor de React Context crea los repositorios una vez y los entrega a los ViewModels, sin librerías externas. |
| Beneficios | • Cada ViewModel se prueba sin pantalla, con el doble en memoria, en los nueve tipos (AC07).<br>• Una fuente externa se cambia por país sin tocar los ViewModels (AC06).<br>• El linter comprueba en cada cambio que la vista no importe el dominio ni los datos. |
| Qué no es | No es MVVM con data binding: en React ese papel lo hace el re-render, en una sola dirección. Tampoco es Clean Architecture: no hay casos de uso y las interfaces de los repositorios viven en la capa de datos. |

![MVVM con inyección de dependencias en PorphyApp](../../img/enfoque-capas-mvvm.png)
