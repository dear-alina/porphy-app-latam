# Nivel 4 · Diagrama de código

> **Proyecto:** PorphyApp · **Módulo detallado:** Registro diario  
> **Modelo:** C4 · Nivel 4 de 4 · **Notación:** UML · **Versión:** 3.0 · **Estado:** implementado en el proyecto de la app (`tecnologia/app`)

---

## 1. Objetivo

Mostrar cómo está escrita por dentro una funcionalidad, el registro diario: su pantalla, su
ViewModel, sus reglas y sus stores, los contratos de la plataforma que usa, y los pasos para guardar
un día sin conexión.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿Cómo está escrita por dentro una funcionalidad de la app? |
| Audiencia | Quien programa la app |
| Qué **no** muestra | Todas las funcionalidades: las demás siguen el mismo molde |
| Nivel anterior | `Nivel3-Diagrama-de-Componentes.md` |
| Siguiente nivel | — |

---

## 2. Diagrama de clases

![Nivel 4 · Diagrama de clases del registro diario](../../img/clases-registro-diario.png)

> Archivo editable: `img/fuentes-svg/clases-registro-diario.drawio`

### 2.1 Piezas de MVVM por funcionalidades

Las piezas son las de MVVM por funcionalidades con inyección de dependencias (ADR-002).

| Pieza | Contiene | Regla |
|---|---|---|
| **Pantalla** | `LogScreen` y sus piezas | Solo conoce a su ViewModel |
| **ViewModel** | `useDailyLog` | Usa las reglas y los stores de su funcionalidad, pide los contratos con `useServices()` y usa otra funcionalidad solo por su `index.ts` (`useProfile`) |
| **Reglas** | `daily-entry`, `day-level`, `save-status` | Funciones puras; no importan React ni Firebase |
| **Stores** | `DayStore`, `DraftStore` | Funciones concretas sobre los contratos de la plataforma |
| **Plataforma** | `LocalDb`, `CloudSync`, `KeyValue`, `ContentSource` y sus adaptadores y dobles | Lo único que importa los SDK nativos |
| **Composición** | `ServicesProvider` | Crea los adaptadores una vez y los inyecta |

### 2.2 Clases del módulo Registro diario

| Clase | Tipo | Pieza | Responsabilidad |
|---|---|---|---|
| `LogScreen` | Componente de React | Pantalla | Pinta el día y llama a los comandos |
| `useDailyLog` | Hook | ViewModel | Guarda el día, el borrador y el estado del guardado, y expone `setValue`, `setMood`, `setSymptoms`, `setNote`, `setCondition`, `setErOrHospital`, `save` y `noSymptoms` |
| `useProfile` | Hook | Otra funcionalidad | Da el tipo de porfiria de la persona (`features/access-profile/index.ts`) |
| `useOwnFields` | Hook | ViewModel | Da los campos propios de la persona (`use-own-fields.ts`) |
| `daily-entry` | Módulo de funciones puras | Reglas | Crea y cambia el día sin mutarlo |
| `day-level` | Módulo de funciones puras | Reglas | Da el color del día según cuántos síntomas se anotaron (RF-19) |
| `save-status` | Módulo de funciones puras | Reglas | Da uno de los seis estados del guardado (RNF-14) |
| `DailyEntry` | Tipo | Reglas | El día registrado |
| `DayStore` | Módulo | Store | Guarda el día como documento, con su fecha de cambio y su celular, y anota cada escritura en el diario hasta que el servidor responde |
| `DraftStore` | Módulo | Store | Guarda el borrador mientras se escribe |
| `LocalDb` | Interfaz | Plataforma | Observar y escribir documentos, con el estado de subida y la respuesta del servidor |
| `CloudSync` | Interfaz | Plataforma | Saber si la copia en la nube está activa, y activarla o desactivarla |
| `KeyValue` | Interfaz | Plataforma | Guardar valores sueltos en el celular |
| `ContentSource` | Interfaz | Plataforma | Leer el contenido que va dentro de la app |
| `createFirestoreLocalDb()` | Adaptador | Plataforma | Cumple `LocalDb` con la caché de Firestore (`local-db.firestore.ts`) |
| `createMemoryLocalDb()` | Doble | Plataforma | Cumple `LocalDb` en memoria para las pruebas (`local-db.memory.ts`) |
| `createMmkvKeyValue()` | Adaptador | Plataforma | Cumple `KeyValue` con MMKV (`key-value.mmkv.ts`) |
| `Services` y `ServicesProvider` | Tipo y componente de React | Composición | El contrato de lo que se inyecta y quién lo crea |

### 2.3 Notación UML utilizada

| Símbolo | Significado | Ejemplo |
|---|---|---|
| Línea continua con flecha abierta | Asociación: guarda una referencia | `ServicesProvider` → `Services` |
| Línea discontinua con flecha abierta | Dependencia: usa o crea | `LogScreen` ‑‑> `useDailyLog` |
| Línea discontinua con triángulo hueco | Realización | `createFirestoreLocalDb()` ▷ `LocalDb` |
| Rombo relleno | Composición | `DailyEntry` ◆ `FieldValue` |
| «interface», «hook», «module», «type», «component», «adaptador», «doble» | Qué es en el código | `LocalDb`, `useDailyLog` |

---

## 3. Diagrama de secuencia

![Nivel 4 · Diagrama de secuencia de guardar el día sin conexión](../../img/secuencia-guardar-dia.png)

> Archivo editable: `img/fuentes-svg/secuencia-guardar-dia.drawio`

La secuencia parte de una precondición: la persona activó la copia en la nube. Sin ella, la red de
Firestore está apagada, el día queda «Guardado en el celular» y la parte B no ocurre. La misma secuencia
se puede leer en dos partes, que se enlazan entre sí con un marco `ref`:

- [A · Guardar localmente (pasos 1–7)](../../img/secuencia-guardar-dia-a-guardar-localmente.png): el día queda «Guardado en el celular · se sube con conexión».
- [B · Sincronizar y resolver la respuesta (pasos 8–12)](../../img/secuencia-guardar-dia-b-sincronizar.png): el servidor acepta o rechaza el día.

El paso 8 va en un marco `opt` porque solo ocurre si la app se cierra antes de subir. La aceptación y el
rechazo van en un `alt` porque ocurre uno de los dos.

| Paso | Origen → destino | Acción |
|---|---|---|
| 1 | Paciente → `LogScreen` | Abre el registro de hoy |
| 2 | `useDailyLog` → `DraftStore` | Recupera el borrador sin guardar, si la app se cerró a mitad |
| 3 | `useDailyLog` → `ContentSource`, `useOwnFields` | Lee los campos del tipo del contenido que va dentro de la app y les suma los campos propios (RF-16, RF-17) |
| 4 | `useDailyLog` → `DayStore` → `LocalDb` | Se suscribe al día; la caché responde sin red y nunca pisa el borrador |
| 5 | Paciente → `LogScreen` → `useDailyLog` → `daily-entry`, `DraftStore` | Anota sus valores; cada cambio crea un día nuevo y guarda el borrador |
| 6 | `useDailyLog` → `DayStore` → `KeyValue`, `LocalDb` | Toca «Guardar»: el día se anota en el diario y se escribe con su fecha como id, `updatedAt` y `deviceId`, sin esperar a la red |
| 7 | Caché → `useDailyLog` | «Guardado en el celular · se sube con conexión»; el borrador se borra y `day-level` pinta el día |
| 8 | Alternativa: la app se cierra | La escritura queda en la caché; al reabrir, `DayStore` compara el diario con lo que dice el servidor |
| 9 | Caché → Firestore en la nube | Al volver la red, y con la copia en la nube activa, el SDK sube la escritura |
| 10 | Alternativa: el servidor acepta | «Subido»; el diario se limpia |
| 11 | Alternativa: el servidor rechaza | «No se pudo subir»; el botón pasa a «Intentar otra vez» y el día vuelve al borrador |
| 12 | `useWidgetInside` → `WidgetBridge` | Al cambiar los días registrados, la raíz de la app refresca el widget con si hoy ya se registró |

El detalle completo, con el código de cada pieza, está en `03-diseño-de-software/diseño-interno/diseño-interno-de-modulos.md`.

---

## 4. Patrones y principios que se ven en este nivel

| Elemento del diagrama | Patrón o principio |
|---|---|
| `useDailyLog` entre la pantalla y los datos | MVVM (Presentation Model) |
| `DayStore` sobre `LocalDb` | Repository |
| `createFirestoreLocalDb()` y `createMemoryLocalDb()` | Adapter, doble de prueba y sustitución de Liskov |
| `ServicesProvider` → `Services` | Inyección de dependencias |
| `observeDay` y la suscripción | Observer |
| Un módulo de reglas por regla | Responsabilidad única |

> Detalle completo en `03-diseño-de-software/diseño-interno/patrones-de-diseño.md` y `principios-de-diseño.md`.

---
