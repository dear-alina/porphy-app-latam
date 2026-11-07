# Patrones de diseño

## Objetivo

Este documento reúne los patrones de diseño que usa la app: dónde se usan, qué problema resuelven y
con qué se implementan, para que el equipo programe igual en todas las funcionalidades.

## Contexto

La app sigue MVVM por funcionalidades, sobre capas offline-first, con inyección de dependencias
(ADR-001, ADR-002), y parte de los componentes del nivel 3 del modelo C4. Cada patrón se nombra con
su fuente original. Donde la app lo adapta a React, se dice en qué se aparta.

## Patrones aplicados

| Patrón | Dónde se usa | Problema que resuelve | Se implementa con | Archivos en el código |
|---|---|---|---|---|
| Presentation Model | ViewModels → pantallas | La pantalla no debe calcular nada: solo pintar y avisar | Un hook por pantalla que devuelve el estado y los comandos | `use-daily-log.ts` |
| Repository | Stores de cada funcionalidad → `LocalDb` | Las reglas y los ViewModels no deben conocer Firestore ni sus rutas | Un store por cosa que se guarda, como funciones concretas sobre el contrato `LocalDb` | `day-store.ts`, `draft-store.ts` |
| Adapter | `platform/` → Firestore, MMKV, paquete, luz | Cada almacén y cada fuente tiene su propio formato (ADR-005) | Un adaptador por contrato que traduce a los tipos de la app; la Porphyria Drug List se adapta en la herramienta de publicación y viaja en el paquete | `local-db.firestore.ts`, `key-value.mmkv.ts`, `light-source.proxy.ts` |
| Observer | `LocalDb` → stores → ViewModels y proyecciones | El día cambia por la caché, por el servidor o desde otro teléfono, y cada pantalla tiene que enterarse sin preguntar | `onSnapshot` de Firestore, y un `observe…` que devuelve cómo darse de baja | `local-db.firestore.ts`, `use-daily-log.ts` |
| Proyección (*materialized view*) | Tarjeta de urgencias y widget | La tarjeta debe abrirse sin esperar y el widget no puede leer Firestore | Una pieza montada en la raíz que observa los datos y guarda una copia lista (MMKV o el almacén del widget) | `card-projection.ts`, `widget-projection.ts` |
| Inyección de dependencias | Raíz de composición → ViewModels | El ViewModel no debe crear sus adaptadores, para poder probarlo sin Firebase | React Context, sin librerías: `services.tsx` crea los adaptadores una vez y `useServices()` los entrega | `use-services.ts`, `services.tsx` |
| Doble de prueba (*fake*) | `platform/` → pruebas | Hay que probar la app en los once perfiles, con y sin red, sin teléfono ni datos reales | Un adaptador en memoria con el mismo contrato, `goOnline()` y `rejectNext()` | `local-db.memory.ts`, `key-value.memory.ts` |

## Cómo funciona cada patrón

| Patrón | En pocas palabras |
|---|---|
| Presentation Model | El hook guarda el estado y el comportamiento de la pantalla. La pantalla se vuelve a pintar cuando el estado cambia, y ese re-render hace de *data binding*. |
| Repository | El ViewModel dice `save(día)`, y el store sabe que eso es el documento `patients/{uid}/days/{fecha}` con su fecha de cambio. |
| Adapter | La app pide «guarda este documento» o «la luz de hoy en esta zona», y el adaptador lo convierte en la llamada que entiende Firestore o la función de UPA. |
| Observer | El ViewModel se suscribe al día una vez, y cada cambio le llega solo: primero desde la caché y después, confirmado, desde el servidor. |
| Proyección | Cuando cambian el perfil, el registro o los tratamientos, la proyección recalcula la tarjeta y la guarda; no importa si el cambio se hizo en este teléfono o llegó de otro. |
| Inyección de dependencias | El ViewModel pide `useServices()` y recibe lo que eligió la raíz de composición: Firestore y MMKV en la app, los dobles en memoria en las pruebas. |
| Doble de prueba | Se comporta como Firestore, empieza sin red y deja simular que la señal vuelve o que el servidor rechaza, pero no guarda nada al reiniciar. |

El Presentation Model de Fowler es la base de MVVM. Se nombra aparte porque describe mejor lo que
hace un hook en React: MVVM, en su definición original, pide un mecanismo de *data binding* que React
no tiene, y aquí lo sustituye el re-render, en una sola dirección.

## Beneficio

Cambiar el almacén, una fuente externa o la forma de probar solo toca un adaptador de `platform/` o
la raíz de composición. Las pantallas, los ViewModels y las reglas no se enteran.

## Fuentes

1. Fowler, M. (2002). *Patterns of Enterprise Application Architecture*, «Repository». https://martinfowler.com/eaaCatalog/repository.html
2. Gamma, E., Helm, R., Johnson, R. y Vlissides, J. (1994). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley, «Adapter» y «Observer».
3. Fowler, M. (2004). *Inversion of Control Containers and the Dependency Injection pattern*. https://martinfowler.com/articles/injection.html
4. React. *Passing Data Deeply with Context*. https://react.dev/learn/passing-data-deeply-with-context
5. Fowler, M. (2006). *Test Double*. https://martinfowler.com/bliki/TestDouble.html
6. Fowler, M. (2004). *Presentation Model*. https://martinfowler.com/eaaDev/PresentationModel.html
7. Gossman, J. (2005). *Introduction to Model/View/ViewModel pattern for building WPF apps*. https://learn.microsoft.com/en-us/archive/blogs/johngossman/introduction-to-modelviewviewmodel-pattern-for-building-wpf-apps
8. Firebase. *Access data offline* (Cloud Firestore). https://firebase.google.com/docs/firestore/manage-data/enable-offline
9. Microsoft. *Materialized View pattern*. https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view
