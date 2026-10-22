# Patrones de diseño

## Objetivo

Este documento reúne los patrones de diseño que usa la app: dónde se usan, qué problema resuelven y con qué se implementan, para que el equipo programe igual en todos los módulos.

## Contexto

La app sigue capas offline-first con MVVM e inyección de dependencias (ADR-001, ADR-002), y parte de los componentes del nivel 3 del modelo C4. Cada patrón se nombra con su fuente original. Donde la app lo adapta a React, se dice en qué se aparta.

## Patrones aplicados

| Patrón | Dónde se usa | Problema que resuelve | Se implementa con | Archivos en el código |
|---|---|---|---|---|
| Repository | Todos los módulos → Firestore | Las reglas y los ViewModels no deben conocer Firestore ni sus rutas | Un tipo por repositorio y su adaptador con el SDK de React Native Firebase | `day-repository.ts`, `day-repository.firestore.ts` |
| Observer | Repositorios → ViewModels | El día cambia por la caché, por el servidor o desde el inicio, y cada pantalla tiene que enterarse sin preguntar | `onSnapshot` de Firestore, y un `observe…` en cada repositorio que devuelve cómo darse de baja | `day-repository.firestore.ts`, `use-log-view-model.ts` |
| Inyección de dependencias | Raíz de composición → ViewModels | El ViewModel no debe crear su repositorio, para poder probarlo sin Firebase | React Context, sin librerías: un proveedor crea los repositorios una vez | `repositories.ts`, `repositories-provider.tsx` |
| Adapter | Datos → proveedor de luz; consola → fuente de fármacos del país | Cada fuente tiene su propio formato (ADR-005) | Un adaptador por fuente que traduce a los tipos de la app; la lista de fármacos se adapta al importarla en la consola y viaja en el paquete | `light-source.ts` en la app; el importador de la lista en la consola |
| Doble de prueba (*fake*) | Datos → pruebas | Hay que probar la app en los nueve tipos, con y sin red, sin teléfono ni datos reales | Un repositorio en memoria con el mismo contrato y un `goOnline()` | `day-repository.memory.ts` |
| Presentation Model | ViewModels → vistas | La pantalla no debe calcular nada: solo pintar y avisar | Un hook por pantalla que devuelve el estado y los comandos | `use-log-view-model.ts` |

## Cómo funciona cada patrón

| Patrón | En pocas palabras |
|---|---|
| Repository | El ViewModel dice `saveDay(dia)`, y el repositorio sabe que eso es un documento en `patients/{uid}/days/{fecha}`. |
| Observer | El ViewModel se suscribe al día una vez, y cada cambio le llega solo: primero desde la caché y después, confirmado, desde el servidor. |
| Inyección de dependencias | El ViewModel pide `useRepositories()` y recibe lo que el proveedor eligió: Firestore en la app y el doble en memoria en las pruebas. |
| Adapter | La app pide «la luz de hoy en esta zona», y el adaptador lo convierte en la llamada que entiende la función de UPA. |
| Doble de prueba | Se comporta como Firestore, empieza sin red y deja simular que la señal vuelve, pero no guarda nada al reiniciar. |
| Presentation Model | El hook guarda el estado y el comportamiento de la pantalla. La pantalla se vuelve a pintar cuando el estado cambia, y ese re-render hace de *data binding*. |

El Presentation Model de Fowler es la base de MVVM. Se nombra aparte porque describe mejor lo que hace un hook en React: MVVM, en su definición original, pide un mecanismo de *data binding* que React no tiene, y aquí lo sustituye el re-render, en una sola dirección.

## Beneficio

Cambiar el almacén, una fuente externa o la forma de probar solo toca un repositorio, un adaptador o el proveedor. Las pantallas y las reglas del registro no se enteran.

## Patrones previstos para siguientes iteraciones

| Patrón | Dónde se aplicaría | Cuándo |
|---|---|---|
| Caso de uso (*use case*) | Dominio, entre el ViewModel y los repositorios | Cuando una misma regla se repita en tres ViewModels o más, por ejemplo qué cuenta como día registrado en el inicio, el registro y el widget |
| Interfaz en el dominio (puerto) | Las interfaces de los repositorios pasan de `data/` a `domain/` | Cuando un repositorio tenga una segunda implementación real, como otra fuente por país (ADR-007) |
| Store global | Estado compartido entre pantallas | Cuando aparezca estado que se comparta y no viva en Firestore |

## Fuentes

1. Fowler, M. (2002). *Patterns of Enterprise Application Architecture*, «Repository». https://martinfowler.com/eaaCatalog/repository.html
2. Gamma, E., Helm, R., Johnson, R. y Vlissides, J. (1994). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley, «Adapter» y «Observer».
3. Fowler, M. (2004). *Inversion of Control Containers and the Dependency Injection pattern*. https://martinfowler.com/articles/injection.html
4. React. *Passing Data Deeply with Context*. https://react.dev/learn/passing-data-deeply-with-context
5. Fowler, M. (2006). *Test Double*. https://martinfowler.com/bliki/TestDouble.html
6. Fowler, M. (2004). *Presentation Model*. https://martinfowler.com/eaaDev/PresentationModel.html
7. Gossman, J. (2005). *Introduction to Model/View/ViewModel pattern for building WPF apps*. https://learn.microsoft.com/en-us/archive/blogs/johngossman/introduction-to-modelviewviewmodel-pattern-for-building-wpf-apps
8. Firebase. *Access data offline* (Cloud Firestore). https://firebase.google.com/docs/firestore/manage-data/enable-offline
