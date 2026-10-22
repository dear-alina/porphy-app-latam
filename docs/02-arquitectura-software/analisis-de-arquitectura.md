# Análisis de arquitectura de la app

Antes de fijar la arquitectura de la app, este análisis compara cómo está hecha hoy la APK de prueba con las opciones que reconocen las fuentes oficiales, y elige con los factores que ya aprobamos en el análisis del sistema. Cada opción se pesa por lo que se gana y lo que se pierde, y lo que todavía no conviene decidir queda aplazado con la señal que lo haría decidir.

## 1. Factores determinantes

| Factor | Origen | Qué le exige a la arquitectura de la app |
|---|---|---|
| Funcionar sin conexión y no perder nada | DA01, RNF-13, RNF-14, RC02 | El almacén del teléfono es la fuente de verdad; la app escribe ahí primero y sincroniza después. |
| Proteger los datos de salud | DA02, RNF-05 | Una sola puerta por la que los datos salen del almacén, fácil de revisar. |
| No interpretar ni recomendar | DA03, RNF-20 | Las reglas viven en un sitio, se prueban y no se repiten de forma distinta en cada pantalla. |
| Responder rápido en gama baja | DA04, RNF-16 | Ningún salto de red entre la acción y el guardado; pocas capas en el camino de la tarjeta. |
| Usarse con letra grande y sin depender del color | DA05, RNF-19 | Componentes comunes que no dependan de la lógica. |
| Abrir un país sin tocar el código | DA06, RNF-11, ADR-007 | Cada fuente externa detrás de su interfaz, elegida al arrancar. |
| Cambiar y probar en los nueve tipos | DA07, RNF-17, RNF-18 | La lógica separada de la interfaz y probada de forma automática. |
| La plataforma | RC01, RC03, RC07 | Expo y React Native; identidad con Identity Platform; avisos programados en el teléfono. |
| El equipo | Contexto del proyecto | Un equipo pequeño y una primera versión de 50 requisitos funcionales: lo simple gana mientras alcance. |

## 2. Cómo está hecha hoy la APK

Medido el 22-10-2026 sobre `porphy-app` (rama `feat/acceso-apple-correo`, commit `6a0b1bd`), contando solo los archivos de producción de `apps/mobile/src`.

![Cómo está hecha hoy la APK](../../img/analisis-estructura-actual.png)

| Regla que ya pedía la documentación de la APK (`arquitectura-app.md`) | ¿Se cumple hoy? | Evidencia |
|---|---|---|
| El dominio es puro | Sí | `domain/` tiene 34 archivos de funciones puras, sin casos de uso; 0 archivos de `domain/` importan React, Expo o Firebase. |
| Solo `data/` habla con el almacenamiento | Sí | Firestore y MMKV solo aparecen en `data/`. |
| Las pantallas reciben los datos por un hook | En parte | 17 pantallas usan hooks, pero 36 llaman al dominio directamente y 7 importan de `data/` (5 de ellas, solo el catálogo de tipos). |
| El dominio solo importa catálogos puros de `data/` | Sí | 2 archivos, y los dos importan `porphyria-types`. |
| Las dependencias se reparten sin construirlas en cada pantalla | Sí | `use-app-gate` crea los 9 repositorios y los reparte por React Context. |
| Las interfaces de los repositorios pertenecen al dominio | No (no se pidió) | Viven en `data/`, junto a su implementación de Firestore y su doble en memoria. |

La estructura de hoy es la de la guía oficial de Android: una capa de interfaz con contenedores de estado (los hooks), un dominio opcional y una capa de datos con repositorios, offline-first y con flujo unidireccional. No es MVVM completo, porque las pantallas también deciden con el dominio; tampoco es Clean Architecture, porque no hay casos de uso y las interfaces no están en el núcleo.

## 3. Opciones evaluadas

| Opción | Qué es | Fuente | Cómo quedaría en PorphyApp |
|---|---|---|---|
| **A. Capas como hoy** | Interfaz con contenedores de estado, dominio opcional y datos con repositorios | [Guía de arquitectura de Android](https://developer.android.com/topic/architecture) | Lo que mide la sección 2, sin cambios. |
| **B. MVVM con inyección de dependencias** | La vista solo conoce a su ViewModel; el ViewModel conoce el modelo; el modelo no conoce a nadie de arriba | [MVVM, Microsoft](https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm), [state holders de Android](https://developer.android.com/topic/architecture/ui-layer/stateholders) | Un hook ViewModel por pantalla, lo único que la pantalla usa; repositorios inyectados por React Context, sin librería. |
| **C. MVVM con casos de uso** | B más un caso de uso por acción y las interfaces de los repositorios dentro del dominio | [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) | B, y además `domain/` con casos de uso e interfaces; `data/` las implementa. |
| **D. Estado centralizado** | Un store único que solo cambia con acciones y reducers puros | [Redux, tres principios](https://redux.js.org/understanding/thinking-in-redux/three-principles) | Un store con el estado de las pantallas, acciones por cada gesto y reducers por funcionalidad. |

Las demás opciones se descartaron porque sus piezas no existen en una app de React Native o no responden a ningún factor:

| Patrón | Por qué no |
|---|---|
| [MVC](https://developer.apple.com/library/archive/documentation/General/Conceptual/DevPedia-CocoaCore/MVC.html) | Necesita un controlador entre la vista y el modelo; en React esa mediación la hacen los hooks, y Apple marca el documento como retirado. |
| [MVP](https://www.wildcrest.com/Potel/Portfolio/mvp.pdf) y [Passive View](https://martinfowler.com/eaaDev/PassiveScreen.html) | Necesitan un presenter que ordene a una vista pasiva; en React la vista se vuelve a pintar sola con el estado. |
| [VIPER](https://www.objc.io/issues/13-architecture/viper/) | Es de iOS y pide interactor, presenter y router propios; la navegación ya la da Expo Router. |
| [The Composable Architecture](https://github.com/pointfreeco/swift-composable-architecture) | Es de Swift; su store y sus reducers son los de la opción D. |
| [BLoC](https://bloclibrary.dev/bloc-concepts/) | Es de Flutter y Dart, con clases y streams. |
| [RIBs](https://github.com/uber/RIBs/wiki) | Organiza la app en un árbol de router, interactor y builder, pensado para equipos muy grandes. |
| [Hexagonal](https://alistair.cockburn.us/hexagonal-architecture/) y [Onion](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/) | Su aporte (puertos en el núcleo) es lo que añade la opción C. |

En React, MVVM se adapta así: el ViewModel es un [hook propio](https://react.dev/learn/reusing-logic-with-custom-hooks), que comparte lógica con estado, y el «data binding» que pide [Gossman](https://learn.microsoft.com/en-us/archive/blogs/johngossman/introduction-to-modelviewviewmodel-pattern-for-building-wpf-apps) lo hace el re-render de React, que es de [una sola dirección](https://react.dev/learn/thinking-in-react). Ninguna fuente oficial de React llama ViewModel a un hook: es una adaptación, y por eso las reglas de la sección 5 la dejan escrita.

## 4. Trade-offs

| Factor | A. Capas como hoy | B. MVVM con inyección | C. MVVM con casos de uso | D. Estado centralizado |
|---|---|---|---|---|
| DA01 · Sin conexión | **Gana:** los hooks leen de la caché y escriben sin esperar.<br>**Pierde:** nada. | **Gana:** lo mismo; el ViewModel conserva «escribir primero en local».<br>**Pierde:** nada. | **Gana:** lo mismo.<br>**Pierde:** más piezas entre el gesto y el guardado. | **Gana:** el estado en memoria es predecible.<br>**Pierde:** el store duplica la caché de Firestore, que ya es la fuente de verdad, y hay que conciliar las dos. |
| DA02 · Seguridad | **Gana:** solo `data/` toca el almacenamiento.<br>**Pierde:** 7 pantallas importan de `data/`; la puerta no es única. | **Gana:** una sola puerta, pantalla → ViewModel → repositorio, que se revisa en un sitio.<br>**Pierde:** nada. | **Gana:** lo mismo que B.<br>**Pierde:** nada. | **Gana:** cada acción se puede registrar.<br>**Pierde:** el store retiene datos de salud en memoria y en las herramientas de depuración. |
| DA03 · No interpretar | **Gana:** las reglas viven en un dominio puro.<br>**Pierde:** 36 pantallas aplican reglas por su cuenta; una regla puede quedar distinta en dos pantallas. | **Gana:** cada pantalla recibe el estado ya derivado y cada regla se prueba una vez.<br>**Pierde:** nada. | **Gana:** cada regla tiene su caso de uso.<br>**Pierde:** nada. | **Gana:** los reducers son puros.<br>**Pierde:** nada. |
| DA04 · Rapidez | **Gana:** no añade piezas.<br>**Pierde:** nada. | **Gana:** no añade saltos de red.<br>**Pierde:** si el ViewModel expone más estado del que la pantalla usa, hay más re-renders. | **Gana:** nada.<br>**Pierde:** más llamadas indirectas, sin efecto de red. | **Gana:** los selectores evitan re-renders.<br>**Pierde:** cada cambio pasa por el store; hay que medirlo en gama baja. |
| DA05 · Interacción | **Gana:** los 23 componentes solo dependen del tema.<br>**Pierde:** nada. | **Gana:** lo mismo, y el ViewModel da estados de carga y error iguales en todas las pantallas.<br>**Pierde:** nada. | **Gana:** lo mismo que B.<br>**Pierde:** nada. | **Gana:** lo mismo que A.<br>**Pierde:** nada. |
| DA06 · Flexibilidad | **Gana:** cada fuente está detrás de un repositorio con su doble.<br>**Pierde:** la interfaz vive junto a su implementación, en `data/`. | **Gana:** la raíz de composición elige la implementación por país sin tocar los ViewModels.<br>**Pierde:** nada. | **Gana:** las interfaces son del dominio; cambiar una fuente no toca el núcleo.<br>**Pierde:** una interfaz por fuente aunque solo haya una implementación real. | **Gana:** nada.<br>**Pierde:** la red y Firestore necesitan un middleware aparte. |
| DA07 · Mantenibilidad | **Gana:** el dominio se prueba sin teléfono.<br>**Pierde:** la lógica de presentación está repartida entre la pantalla y el hook; probarla exige pintar la pantalla. | **Gana:** cada ViewModel se prueba sin pantalla, con el doble en memoria, en los nueve tipos.<br>**Pierde:** un archivo más por pantalla. | **Gana:** casos de uso aislados.<br>**Pierde:** código ceremonial: casos de uso de una línea en una primera versión pequeña. | **Gana:** reducers fáciles de probar.<br>**Pierde:** acciones, reducers y selectores para cada función: mucho más código. |
| Coste de cambio desde la APK | **Gana:** ninguno.<br>**Pierde:** nada. | **Gana:** los 22 hooks ya son la base de los ViewModels.<br>**Pierde:** mover la lógica de 36 pantallas y quitar 7 imports. | **Gana:** lo mismo que B.<br>**Pierde:** lo de B, más los casos de uso y mover las interfaces al dominio. | **Gana:** nada.<br>**Pierde:** reescribir el estado de los 22 hooks en un store. |
| Contexto del equipo | **Gana:** es lo que el equipo ya conoce.<br>**Pierde:** no tiene nombre ni reglas para la capa de interfaz. | **Gana:** un patrón conocido y documentado, sin librerías nuevas.<br>**Pierde:** hay que explicar la adaptación de MVVM a React. | **Gana:** escala a equipos grandes.<br>**Pierde:** más conceptos que aprender. | **Gana:** herramientas maduras.<br>**Pierde:** una librería y un modelo mental nuevos. |

## 5. Recomendación

La opción **B, MVVM con inyección de dependencias nativa**, sobre las capas offline-first que ya tiene la app. Mejora lo que A deja a medias (una sola puerta a los datos y las reglas aplicadas en un sitio, DA02 y DA03), conserva lo que A hace bien (sin conexión y rápido, DA01 y DA04) y no paga el código que C y D añaden para un equipo y una versión de este tamaño. Además, la base ya existe: los hooks hacen casi todo el papel del ViewModel y `use-app-gate` ya inyecta los repositorios.

![MVVM con inyección de dependencias](../../img/analisis-mvvm-di.png)

| Pieza | Qué hace | Qué no puede importar |
|---|---|---|
| Vista (la pantalla, en `screens/`) | Pinta el estado y llama a los comandos | El dominio ni los datos; solo su ViewModel y los componentes |
| ViewModel (un hook por pantalla) | Guarda el estado de la pantalla, lo deriva con el dominio y expone comandos | Una implementación concreta de un repositorio; recibe la interfaz por inyección |
| Dominio (`domain/`) | Las reglas, como funciones puras | React, Expo, Firebase ni el almacenamiento; solo catálogos puros de datos |
| Repositorios (`data/`) | Leer y escribir en el almacén, con su doble en memoria | Nada de la interfaz ni de los ViewModels |
| Raíz de composición (un proveedor de React Context) | Crea los repositorios una vez y los inyecta | No contiene lógica de pantalla |

## 6. Decisiones aplazadas

| Decisión | Por qué se aplaza | Qué la haría tomar |
|---|---|---|
| Casos de uso en el dominio | Hoy añadirían código sin una regla compartida que los justifique | Que una misma regla se repita en tres ViewModels o más |
| Interfaces de los repositorios dentro del dominio | Cada repositorio tiene una sola implementación real | Que llegue una segunda implementación real, por ejemplo otra fuente por país (ADR-007) |
| Un store global | Firestore con su caché ya es la fuente de verdad compartida | Que aparezca estado que se comparta entre pantallas y no viva en Firestore |
| Una librería de inyección de dependencias | React Context alcanza para 9 repositorios | Que el equipo crezca o que la raíz de composición se vuelva difícil de leer |
| Renombrar `hooks/` como `viewmodels/` | No cambia el comportamiento | Lo decide el equipo al aplicar el cambio en la APK |

## 7. Qué cambiaría en la APK

Esto queda solo documentado. Se aplicará después, con su propio cambio en `porphy-app`, cuando la decisión esté aprobada.

| Cambio | Dónde | Por qué |
|---|---|---|
| Un ViewModel por pantalla, a partir de los hooks que ya existen | `hooks/` y `screens/` | Que la pantalla solo conozca su ViewModel |
| Mover a ese ViewModel lo que las 36 pantallas derivan con el dominio | `screens/` → `hooks/` | Que cada regla se aplique en un sitio (DA03) |
| Quitar los 7 imports de `data/` en las pantallas | `screens/` | Una sola puerta a los datos (DA02) |
| Que los ViewModels reciban la interfaz del repositorio, no una fábrica | `hooks/use-app-gate.tsx` y los ViewModels | Inyección de dependencias sin tocar los ViewModels por país (DA06) |
| Una regla del linter: las pantallas no importan `domain/` ni `data/` | `apps/mobile/eslint.config.js` | Que la regla se compruebe en cada cambio (DA07) |

## 8. Fuentes

- Android Developers, [Guide to app architecture](https://developer.android.com/topic/architecture), [UI layer](https://developer.android.com/topic/architecture/ui-layer), [State holders](https://developer.android.com/topic/architecture/ui-layer/stateholders), [Data layer](https://developer.android.com/topic/architecture/data-layer) y [Build an offline-first app](https://developer.android.com/topic/architecture/data-layer/offline-first).
- John Gossman, [Introduction to Model/View/ViewModel](https://learn.microsoft.com/en-us/archive/blogs/johngossman/introduction-to-modelviewviewmodel-pattern-for-building-wpf-apps) (2005), y Microsoft, [Model-View-ViewModel](https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm).
- Martin Fowler, [Presentation Model](https://martinfowler.com/eaaDev/PresentationModel.html), [Passive View](https://martinfowler.com/eaaDev/PassiveScreen.html) y [Supervising Controller](https://martinfowler.com/eaaDev/SupervisingPresenter.html).
- Mike Potel, [MVP: Model-View-Presenter](https://www.wildcrest.com/Potel/Portfolio/mvp.pdf) (Taligent, 1996).
- Apple, [Model-View-Controller](https://developer.apple.com/library/archive/documentation/General/Conceptual/DevPedia-CocoaCore/MVC.html) (documento retirado) y [Managing model data in your app](https://developer.apple.com/documentation/swiftui/managing-model-data-in-your-app).
- React, [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) y [Thinking in React](https://react.dev/learn/thinking-in-react); Expo, [Core concepts de Expo Router](https://docs.expo.dev/router/basics/core-concepts/).
- Robert C. Martin, [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) (2012); Alistair Cockburn, [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/) (2005); Jeffrey Palermo, [The Onion Architecture](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/) (2008); Microsoft, [Layered Application Guidelines](https://learn.microsoft.com/en-us/previous-versions/msp-n-p/ee658109(v=pandp.10)).
- [Redux, tres principios](https://redux.js.org/understanding/thinking-in-redux/three-principles), [Flux](https://facebookarchive.github.io/flux/docs/in-depth-overview), [VIPER en objc.io](https://www.objc.io/issues/13-architecture/viper/), [The Composable Architecture](https://github.com/pointfreeco/swift-composable-architecture), [BLoC](https://bloclibrary.dev/bloc-concepts/) y [RIBs](https://github.com/uber/RIBs/wiki).
