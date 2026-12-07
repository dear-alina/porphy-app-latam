# Principios de diseño (SOLID)

## Objetivo

SOLID ayuda a organizar el código para cambiar una parte sin tener que rehacer las demás.
En PorphyApp interesa sobre todo separar las reglas del diario, la pantalla y el almacenamiento.

## Contexto

PorphyApp es una app Expo (React Native) con TypeScript, organizada por funcionalidades. Cada una
tiene pantalla, ViewModel, reglas y stores; solo `platform/` accede al teléfono y los servicios
(ADR-002). El teléfono es la fuente de verdad, con Firestore y su caché persistente (ADR-001).

El registro diario sirve de referencia porque combina datos locales, contenido y reglas compartidas
entre pantallas. Su organización está en el [diseño interno de módulos](diseño-interno-de-modulos.md).

La app usa funciones, hooks y tipos. No hace falta crear una interfaz para cada pieza: conviene
separar responsabilidades y poder cambiar el almacenamiento sin reescribir las reglas.

## SOLID en el módulo Registro diario

![SOLID en el módulo Registro diario](../../../img/solid-registro-diario.png)

La responsabilidad única (S) separa tareas. `log-screen.tsx` muestra el día y `use-daily-log.ts`
coordina sus cambios. `day-level.ts` decide el color, `day-store.ts` prepara el documento
y `local-db.firestore.ts` lo guarda. Cambiar el color solo afecta a `day-level`.

Abierto/cerrado (O) permite añadir campos por contenido si la app ya entiende su formato (DA07).
Lo hacen posible `log-layout.ts` y `content-source.ts`. También permite cambiar una fuente que
respete las operaciones y respuestas acordadas (DA06). Un comportamiento nuevo puede exigir código;
publicar el paquete firmado sigue pendiente.

La sustitución de Liskov (L) pide que cambiar una implementación no altere lo que necesita quien
la usa. `local-db.firestore.ts` y `local-db.memory.ts` comparten `LocalDb`, pero falta comparar
sus resultados, datos pendientes, errores y cancelación de suscripciones mediante las mismas pruebas.

La segregación de interfaces (I) mantiene pequeñas esas operaciones. `local-db.ts` permite observar
y escribir documentos; `key-value.ts`, guardar valores sueltos; `content-source.ts`, leer el paquete.
El teléfono no ofrece operaciones para publicar contenido. Las reglas de seguridad y la firma
protegen esa separación en el servidor (ADR-003, ADR-004).

La inversión de dependencias (D) permite que `use-daily-log.ts` y `day-store.ts` pidan operaciones
sin conocer Firestore ni MMKV. `use-services.ts` declara lo que necesitan y `services.tsx` elige
las implementaciones. Los stores no necesitan otra interfaz: lo que cambia es el almacén.

Nada de esto demuestra por sí solo que los registros se conserven, que sean privados o que puedan
recuperarse. Eso se comprueba con la [verificación de calidad](verificacion-de-calidad.md).

## Qué pasaría sin SOLID en PorphyApp

Sin separar estas tareas, añadir un síntoma puede exigir cambiar la pantalla y publicar otra versión.
Con campos compatibles, el diseño permite distribuirlo como contenido.

Sin poder sustituir servicios, probar el diario exigiría un teléfono, Firebase y una cuenta.
Los dobles permiten probar el ViewModel con los once perfiles ficticios. Compartir `day-level.ts`
también evita repetir el cálculo del color entre la semana y el calendario.

Al perder la señal, una pantalla que espera al servidor puede dejar el guardado sin confirmar.
La caché y la sincronización permiten guardar y mostrar su estado: esa capacidad depende del diseño
offline-first, no de SOLID. Cambiar el proveedor de luz se resuelve en su adaptador (ADR-005),
sin reescribir la funcionalidad si el nuevo proveedor mantiene lo que esta necesita.

## Relación con MVVM y los patrones

MVVM separa pantalla, ViewModel, reglas, store y adaptador. Adapter y Repository ayudan a cambiar
servicios y mantener el contenido como datos; falta probar que los adaptadores se comportan igual.
Cada almacén ofrece un contrato pequeño. React Context entrega al ViewModel los servicios elegidos,
lo que permite usar implementaciones reales o dobles sin que el ViewModel tenga que crearlos.

## Fuentes

1. Martin, R. C. (2003). *Agile Software Development: Principles, Patterns, and Practices*. Prentice Hall, caps. 8–12, un capítulo por principio.
2. React. *Passing Data Deeply with Context*. https://react.dev/learn/passing-data-deeply-with-context
