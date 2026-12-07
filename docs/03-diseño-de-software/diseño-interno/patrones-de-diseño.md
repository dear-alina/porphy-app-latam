# Patrones de diseño

## Objetivo

Estos patrones organizan cómo PorphyApp muestra, guarda y actualiza los datos.
Las proyecciones y `light-source.proxy.ts` están previstos; sus archivos aún no existen
en el código revisado.

## Contexto

La app usa MVVM por funcionalidades y guarda primero en el teléfono para funcionar sin conexión
(ADR-001, ADR-002). Los patrones desarrollan los componentes del nivel 3 del modelo C4.
Se conservan sus nombres y fuentes para explicar cómo se adaptan a React.

## Patrones aplicados

Presentation Model separa lo que hace una pantalla de cómo lo muestra. En `use-daily-log.ts`,
el hook mantiene el estado y las acciones del diario. La pantalla calcula su presentación,
pero no las reglas del registro.

Repository evita que el ViewModel conozca Firestore y sus rutas. `day-store.ts` ofrece operaciones
sobre `LocalDb`; `draft-store.ts` guarda el borrador con `KeyValue`, sin necesitar un repositorio
genérico.

Adapter convierte las operaciones de la app al formato de cada servicio (ADR-005).
En `platform/`, `local-db.firestore.ts` conecta Firestore y `key-value.mmkv.ts` conecta MMKV.
Se prevé `light-source.proxy.ts` para la luz. La Porphyria Drug List se adapta en la herramienta
de publicación y llega dentro del paquete de contenido.

Observer permite recibir los cambios del registro sin consultarlo continuamente.
`local-db.firestore.ts` usa `onSnapshot` y ofrece un `observe…` que permite dejar de recibirlos.
`use-daily-log.ts` recibe así cambios locales, del servidor o de otro teléfono.

La proyección (*materialized view*) preparará una copia para abrir la tarjeta sin esperar y para
el widget, que no puede leer Firestore. `card-projection.ts` y `widget-projection.ts` observarán
los datos desde la raíz de la app y guardarán esa copia en MMKV o en el almacén del widget.

La inyección de dependencias entrega al ViewModel los servicios que necesita.
`services.tsx` los crea una vez y React Context los hace accesibles mediante `useServices()`,
declarado en `use-services.ts`. No necesita otra librería.

El doble de prueba (*fake*) sustituye un servicio para probar sin teléfono, Firebase ni datos reales.
`local-db.memory.ts` y `key-value.memory.ts` permiten probar los once perfiles; `goOnline()`
simula la vuelta de la red y `rejectNext()`, un rechazo del servidor.

## Cómo funciona cada patrón

Al guardar, el ViewModel llama a `save(día)`. El store lo convierte en el documento
`patients/{uid}/days/{fecha}`, con su fecha de cambio, y el adaptador llama a Firestore.
El mismo patrón permite convertir una consulta de luz en una llamada a la función de UPA.

El ViewModel se suscribe al día y recibe los cambios: primero los locales y después su confirmación.
Al cambiar el estado del hook, React actualiza la pantalla; las acciones de la persona llaman a
sus comandos. Así se aplica Presentation Model [6].

Cuando existan las proyecciones, un cambio de perfil, registro o tratamientos recalculará la tarjeta,
tanto si se hizo en el teléfono como si llegó de otro.

`useServices()` entrega Firestore y MMKV en la app y los dobles en las pruebas. Estos simulan
desconexión, reconexión y rechazo, pero no toda la conducta de Firestore ni el guardado al reiniciar.

## Beneficio

Cambiar un adaptador de `platform/` evita cambios en las demás piezas si conserva las operaciones
y respuestas que necesitan. La [verificación de calidad](verificacion-de-calidad.md) explica
cómo comprobarlo.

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
