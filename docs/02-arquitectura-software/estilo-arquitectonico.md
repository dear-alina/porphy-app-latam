# Estilo arquitectónico

PorphyApp usa una **arquitectura en capas offline-first con MVVM por funcionalidades**: el teléfono
guarda todo y funciona sin señal (ADR-001); la app se organiza por funcionalidades, cada una con su
pantalla, su ViewModel, sus reglas y sus datos (ADR-002); y los datos de las personas y el contenido
clínico viven en dos dominios que no se tocan (ADR-003).

Es la separación que recomienda la [guía de arquitectura de Android](https://developer.android.com/topic/architecture):
una capa de interfaz con contenedores de estado, reglas aparte y una capa de datos que es la única
fuente de verdad, con el estado bajando a la pantalla y los eventos subiendo. Por qué se eligió está
en el [enfoque arquitectónico](enfoque-arquitectonico.md).

![Estilo arquitectónico de PorphyApp](../../img/estilo-arquitectonico.png)

## Por qué es así

El estilo junta tres decisiones, y cada una responde a algo que la app no puede dejar de cumplir.

La app es offline-first (ADR-001) porque en una crisis no hay garantía de señal y el registro del día
tiene que guardarse al instante (DA01, DA04). Sin eso, la tarjeta de urgencias no abriría sin red y un
registro hecho sin señal se podría perder.

Se organiza con MVVM por funcionalidades (ADR-002) porque una regla no puede aplicarse distinto en dos
pantallas y la app se tiene que probar en los once perfiles sin un teléfono (DA03, DA07). Sin eso, cada
pantalla decidiría y llegaría al almacén por su cuenta, como pasa en la APK de prueba, donde las pantallas
aplican las reglas y leen los datos sin pasar por un ViewModel.

Los datos de las personas y el contenido clínico van en dos dominios aislados (ADR-003) porque quien
prepara el contenido no puede llegar a los datos de salud de nadie (DA02, DA03). Sin eso, un error al
publicar contenido podría tocar el registro de una persona.

### Por qué por funcionalidades y no por capas

Las capas de la APK de prueba (`screens/`, `hooks/`, `domain/`, `data/`) separan el código por tipo
técnico: un cambio en el registro diario puede tocar las cuatro carpetas. Por funcionalidades, todo el
registro diario está en una sola, `src/features/daily-log/` en el
[proyecto de la app](../../tecnologia/app/). El equipo son dos personas que vienen del
desarrollo web, sin experiencia móvil, con mes y medio de plazo, así que cada concepto de más cuesta
tiempo (ADR-002).

Por la misma razón, las interfaces solo están donde hacen falta. Cada store de una funcionalidad tiene
una sola implementación real, así que una interfaz por store sería código de más. En cambio, todo lo que
toca el teléfono o un servicio (`platform/`) sí va detrás de un contrato, porque ahí se necesita un doble
en memoria para probar sin teléfono (DA07) y una implementación distinta por país (DA06).

### Por qué no otras opciones

| Opción | Por qué no |
|---|---|
| [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html), con casos de uso | En una primera versión de este tamaño, muchos casos de uso serían de una línea, y el equipo tendría más conceptos que aprender. Queda por decidir: se adopta si una misma regla se repite en tres ViewModels o más, y se comprueba al cerrar cada funcionalidad nueva. |
| Estado centralizado, como [Redux](https://redux.js.org/understanding/thinking-in-redux/three-principles) | Duplica la caché de Firestore, que ya es la fuente de verdad, y deja los datos de salud en un store en memoria. Además pide una librería y un modelo mental nuevos. |
| [MVC](https://developer.apple.com/library/archive/documentation/General/Conceptual/DevPedia-CocoaCore/MVC.html), [MVP](https://www.wildcrest.com/Potel/Portfolio/mvp.pdf), [VIPER](https://www.objc.io/issues/13-architecture/viper/) y [BLoC](https://bloclibrary.dev/bloc-concepts/) | Piden piezas que React Native no tiene (un controlador o un presenter que manda a la vista) o son propios de otra plataforma (iOS, Flutter). |

### Lo que cuesta

- Un archivo más por pantalla: su ViewModel.
- MVVM es una adaptación en React: el ViewModel es un hook y el «data binding» lo hace el re-render, en una
  sola dirección. Por eso las reglas de dependencia del [enfoque](enfoque-arquitectonico.md) lo dejan escrito y el linter las comprueba.
- Una funcionalidad no puede entrar en las carpetas de otra: la usa solo por su `index.ts`.
