# Estilo arquitectónico

PorphyApp usa una **arquitectura en capas offline-first con MVVM por funcionalidades**: el celular
guarda todo y funciona sin señal (ADR-001); la app se organiza por funcionalidades, cada una con su
pantalla, su ViewModel, sus reglas y sus datos (ADR-002); y lo de cada persona va aparte de lo que
publica el equipo (ADR-003).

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
pantallas y la app se tiene que probar en los once perfiles sin un celular (DA03, DA07). Sin eso, cada
pantalla decidiría y llegaría al almacén por su cuenta, como pasaba en la APK de prueba, donde las
pantallas aplicaban las reglas y leían los datos sin pasar por un ViewModel.

Lo de cada persona va aparte de lo que publica el equipo (ADR-003) porque quien escribe la
configuración o las correcciones no puede llegar a los datos de salud de nadie, y la app no puede
cambiar lo que publica el equipo (DA02, DA03). Por eso cada uno tiene su colección en Firestore, con
sus propias reglas, y el contenido clínico va dentro de la app. Sin eso, un error al publicar podría
tocar el registro de una persona.

### Por qué por funcionalidades y no por capas

Las capas de la APK de prueba (`screens/`, `hooks/`, `domain/`, `data/`) separaban el código por tipo
técnico: un cambio en el registro diario puede tocar las cuatro carpetas. Por funcionalidades, todo el
registro diario está en una sola, `src/features/daily-log/` en el
[proyecto de la app](../../tecnologia/app/). El equipo son dos personas que vienen del
desarrollo web, sin experiencia móvil, con mes y medio de plazo, así que cada concepto de más cuesta
tiempo (ADR-002).

Por la misma razón, las interfaces solo están donde hacen falta. Cada store de una funcionalidad tiene
una sola implementación real, así que una interfaz por store sería código de más. En cambio, todo lo que
toca el celular o un servicio (`platform/`) sí va detrás de un contrato, porque ahí se necesita un doble
en memoria para probar sin celular (DA07) y una implementación distinta por país (DA06).

### Por qué no otras opciones

| Opción | Por qué no |
|---|---|
| [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html), con casos de uso | En una primera versión de este tamaño, muchos casos de uso serían de una línea, y el equipo tendría más conceptos que aprender. Cuando una regla la usan varias funcionalidades, va en `shared/domain` como función pura, sin una capa de casos de uso. |
| Estado centralizado, como [Redux](https://redux.js.org/understanding/thinking-in-redux/three-principles) | Duplica la caché de Firestore, que ya es la fuente de verdad, y deja los datos de salud en un store en memoria. Además pide una librería y un modelo mental nuevos. |
| [MVC](https://developer.apple.com/library/archive/documentation/General/Conceptual/DevPedia-CocoaCore/MVC.html), [MVP](https://www.wildcrest.com/Potel/Portfolio/mvp.pdf), [VIPER](https://www.objc.io/issues/13-architecture/viper/) y [BLoC](https://bloclibrary.dev/bloc-concepts/) | Piden piezas que React Native no tiene (un controlador o un presenter que manda a la vista) o son propios de otra plataforma (iOS, Flutter). |

### Lo que cuesta

- Un archivo más por pantalla: su ViewModel.
- MVVM es una adaptación en React: el ViewModel es un hook y el «data binding» lo hace el re-render, en una
  sola dirección. Por eso las reglas de dependencia del [enfoque](enfoque-arquitectonico.md) lo dejan escrito y el linter las comprueba.
- Una funcionalidad no puede entrar en las carpetas de otra: la usa solo por su `index.ts`.
