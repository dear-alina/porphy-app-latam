# Principios de diseño (SOLID)

## Objetivo

Este documento muestra cómo se aplican los principios SOLID en la app, organizada con MVVM por
funcionalidades sobre capas offline-first, para que cada funcionalidad se programe igual y las reglas
no dependan de la pantalla ni del almacenamiento.

## Contexto

La app es una sola aplicación Expo (React Native) con TypeScript, organizada por funcionalidades. Cada
una tiene su pantalla, su ViewModel, sus reglas y sus stores, y solo `platform/` toca el teléfono y
los servicios (ADR-002). El teléfono es la fuente de verdad, con Firestore y su caché persistente
(ADR-001). La funcionalidad de referencia es el registro diario, porque combina el almacén local, el
paquete de contenido y las reglas que no pueden variar entre pantallas. Su diseño completo está en el
[diseño interno de módulos](diseño-interno-de-modulos.md).

SOLID nació para clases, y en la app casi todo son funciones, hooks y tipos. Los principios valen
igual si se leen como reglas sobre módulos y contratos: cada archivo tiene un solo motivo para cambiar
y cada pieza depende de un contrato, no de una implementación.

## SOLID en el módulo Registro diario

![SOLID en el módulo Registro diario](../../../img/solid-registro-diario.png)

| Principio | Dónde se aplica | Cómo se cumple en PorphyApp | Archivos |
|---|---|---|---|
| **S** · Responsabilidad única | Toda la funcionalidad | La pantalla pinta, el ViewModel coordina el día, `day-level` decide el color, el store traduce el día a un documento y el adaptador habla con Firestore. Cambiar el color de un día solo toca `day-level.ts` | `log-screen.tsx`, `use-daily-log.ts`, `day-level.ts`, `day-store.ts`, `local-db.firestore.ts` |
| **O** · Abierto/cerrado | Reglas y plataforma | Los campos de cada tipo llegan en el paquete de contenido: un campo nuevo para un tipo se publica sin tocar el código (DA07). Una fuente de datos distinta es un adaptador nuevo en `platform/`, sin cambiar las funcionalidades (DA06) | `log-layout.ts`, `content-source.ts` |
| **L** · Sustitución de Liskov | Plataforma | El adaptador de Firestore y el doble en memoria cumplen el mismo `LocalDb`: los dos responden al instante, avisan si la escritura está pendiente y si el servidor la rechaza. El ViewModel y el store funcionan igual con cualquiera | `local-db.firestore.ts`, `local-db.memory.ts` |
| **I** · Segregación de interfaces | Plataforma | Cada contrato tiene solo lo que la app necesita de ese almacén: `LocalDb` observa y escribe documentos, `KeyValue` guarda valores sueltos y `ContentSource` solo lee el paquete. El teléfono no tiene operaciones para escribir contenido; que no pueda hacerlo en el servidor lo garantizan las reglas de seguridad y la firma del paquete (ADR-003, ADR-004) | `local-db.ts`, `key-value.ts`, `content-source.ts` |
| **D** · Inversión de dependencias | Frontera con la plataforma | El ViewModel y el store dependen de contratos y no conocen Firestore ni MMKV. Las implementaciones se eligen en un solo sitio, la raíz de composición | `use-daily-log.ts`, `day-store.ts`, `use-services.ts`, `services.tsx` |

La inversión de dependencias se aplica en la frontera con la plataforma, y es a propósito: los stores
de cada funcionalidad no tienen interfaz propia, porque lo que cambia entre la app y las pruebas es el
almacén, no el store.

## Qué pasaría sin SOLID en PorphyApp

| Situación real | Sin SOLID | Con SOLID |
|---|---|---|
| Se añade un síntoma frecuente para un tipo | Hay que cambiar la pantalla y publicar una versión nueva en las tiendas | Se publica en el paquete de contenido y la app lo muestra |
| Se quiere probar el registro en los once perfiles | Hace falta un teléfono con Firebase y una cuenta | Se monta el ViewModel con los dobles en memoria y un perfil sintético de cada tipo |
| Cambia cómo se pinta un día en el calendario | Hay que buscar el cálculo en la semana del registro y en el calendario del mes | Está solo en `day-level.ts` y lo usan los dos |
| Se pierde la señal al guardar | La pantalla espera al servidor y la persona no sabe si quedó guardado | El store escribe en la caché y la pantalla dice «Guardado en el teléfono»; después, «Subido» o «No aceptado por el servidor» |
| Cambia el proveedor de datos de luz | Se reescribe la funcionalidad que lo consume | Se cambia el adaptador de la fuente de luz (ADR-005) |

## Relación con MVVM y los patrones

| Principio | Lo cumple en el proyecto |
|---|---|
| Responsabilidad única | La separación en pantalla, ViewModel, reglas, store y adaptador |
| Abierto/cerrado y Liskov | Los adaptadores intercambiables y el contenido como datos (patrones Adapter y Repository) |
| Segregación de interfaces | Un contrato pequeño por tipo de almacén o servicio |
| Inversión de dependencias | La inyección de dependencias con React Context: el ViewModel recibe el contrato, no la implementación |

## Fuentes

1. Martin, R. C. (2003). *Agile Software Development: Principles, Patterns, and Practices*. Prentice Hall, caps. 8–12, un capítulo por principio.
2. React. *Passing Data Deeply with Context*. https://react.dev/learn/passing-data-deeply-with-context
