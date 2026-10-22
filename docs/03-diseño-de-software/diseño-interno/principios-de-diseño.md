# Principios de diseño (SOLID)

## Objetivo

Este documento muestra cómo se aplican los principios SOLID en la app, organizada en capas offline-first con MVVM e inyección de dependencias, para que cada módulo se programe igual y las reglas no dependan de la pantalla ni del almacenamiento.

## Contexto

La app es una sola aplicación Expo (React Native) con TypeScript, organizada en cuatro capas: vista, ViewModel, dominio y datos (ADR-002). El teléfono es la fuente de verdad, con Firestore y su caché persistente (ADR-001). El módulo de referencia es el registro diario, porque combina el almacén local, el paquete de contenido y las reglas que no pueden variar entre pantallas. Su diseño completo está en el [diseño interno de módulos](diseño-interno-de-modulos.md).

SOLID nació para clases, y en la app casi todo son funciones, hooks y tipos. Los principios valen igual si se leen como reglas sobre módulos y contratos: cada archivo tiene un solo motivo para cambiar y cada pieza depende de un contrato, no de una implementación.

## SOLID en el módulo Registro diario

![SOLID en el módulo Registro diario](../../../img/solid-registro-diario.png)

| Principio | Dónde se aplica (capa) | Cómo se cumple en PorphyApp | Archivos |
|---|---|---|---|
| **S** · Responsabilidad única | Todas las capas | La pantalla pinta, el ViewModel guarda el estado del día, el dominio decide el color y qué cuenta como registrado, y el repositorio escribe en Firestore. Cambiar el color de un día solo toca `day-level.ts` | `log-screen.tsx`, `use-log-view-model.ts`, `day-level.ts`, `day-repository.firestore.ts` |
| **O** · Abierto/cerrado | Dominio y datos | Los campos de cada tipo llegan en el paquete de contenido: un campo nuevo para un tipo se publica sin tocar el código (DA07). Una fuente de datos distinta en un país es un adaptador nuevo, sin cambiar el ViewModel (DA06) | `log-layout.ts`, `content-repository.ts` |
| **L** · Sustitución de Liskov | Datos | El adaptador de Firestore y el doble en memoria cumplen el mismo `DayRepository`: los dos responden al instante, avisan si la escritura está pendiente y guardan un solo día por fecha. El ViewModel funciona igual con cualquiera | `day-repository.firestore.ts`, `day-repository.memory.ts` |
| **I** · Segregación de interfaces | Datos | Cada interfaz tiene solo lo que el registro necesita: `DayRepository` lee y guarda días, `OwnFieldRepository` maneja los campos propios y `ContentRepository` solo lee el paquete, porque el teléfono nunca escribe contenido (ADR-003) | `day-repository.ts`, `own-field-repository.ts`, `content-repository.ts` |
| **D** · Inversión de dependencias | ViewModel | El ViewModel recibe las interfaces por React Context y no conoce Firestore. Las implementaciones se eligen en un solo sitio, el proveedor de repositorios | `use-log-view-model.ts`, `repositories.ts`, `repositories-provider.tsx` |

La inversión de dependencias se cumple a medias, y es a propósito: el ViewModel depende de un contrato y no de Firestore, pero ese contrato vive en `data/` y no en el dominio. Llevar las interfaces al dominio, como pide la regla completa, queda aplazado hasta que un repositorio tenga una segunda implementación real.

## Qué pasaría sin SOLID en PorphyApp

| Situación real | Sin SOLID | Con SOLID |
|---|---|---|
| Se añade un síntoma frecuente para un tipo | Hay que cambiar la pantalla y publicar una versión nueva en las tiendas | Se publica en el paquete de contenido y la app lo muestra |
| Se quiere probar el registro en los nueve tipos | Hace falta un teléfono con Firebase y una cuenta | Se monta el ViewModel con el doble en memoria y un perfil sintético de cada tipo |
| Cambia cómo se pinta un día en el calendario | Hay que buscar el cálculo en la semana del registro y en el calendario del mes | Está solo en `day-level.ts` y lo usan los dos |
| Se pierde la señal al guardar | La pantalla espera al servidor y la persona no sabe si quedó guardado | El repositorio escribe en la caché y el ViewModel muestra «Guardado» al momento |
| Cambia el proveedor de datos de luz o el formato de la Porphyria Drug List | Se reescribe el módulo que la consume | Se añade un adaptador para esa fuente (ADR-005) |

## Relación con MVVM y los patrones

| Principio | Lo cumple en el proyecto |
|---|---|
| Responsabilidad única | La separación en vista, ViewModel, dominio y datos de MVVM |
| Abierto/cerrado y Liskov | Los adaptadores intercambiables y el contenido como datos (patrones Adapter y Repository) |
| Segregación de interfaces | Un repositorio por cosa que se guarda, cada uno con su contrato |
| Inversión de dependencias | La inyección de dependencias con React Context: el ViewModel recibe el contrato, no la implementación |

## Fuentes

1. Martin, R. C. (2003). *Agile Software Development: Principles, Patterns, and Practices*. Prentice Hall, caps. 8–12, un capítulo por principio.
2. React. *Passing Data Deeply with Context*. https://react.dev/learn/passing-data-deeply-with-context
