# Nivel 4 · Diagrama de código

> **Proyecto:** PorphyApp · **Módulo detallado:** Registro diario  
> **Modelo:** C4 · Nivel 4 de 4 · **Notación:** UML · **Versión:** 2.0 · **Estado:** implementado en el proyecto de la app (`tecnologia/app`)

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
| **ViewModel** | `useDailyLog` | Usa las reglas y los stores de su funcionalidad y pide los contratos con `useServices()` |
| **Reglas** | `daily-entry`, `day-level`, `log-layout`, `save-status` | Funciones puras; no importan React ni Firebase |
| **Stores** | `DayStore`, `DraftStore` | Funciones concretas sobre los contratos de la plataforma |
| **Plataforma** | `LocalDb`, `CloudSync`, `KeyValue`, `ContentSource` y sus adaptadores y dobles | Lo único que importa los SDK nativos |
| **Composición** | `ServicesProvider` | Crea los adaptadores una vez y los inyecta |

### 2.2 Clases del módulo Registro diario

| Clase | Tipo | Pieza | Responsabilidad |
|---|---|---|---|
| `LogScreen` | Componente de React | Pantalla | Pinta el día y llama a los comandos |
| `useDailyLog` | Hook | ViewModel | Guarda el día, el borrador y el estado del guardado, y expone `setValue`, `save` y `noSymptoms` |
| `daily-entry` | Módulo de funciones puras | Reglas | Crea y cambia el día sin mutarlo |
| `day-level` | Módulo de funciones puras | Reglas | Da el color del día según cuántos síntomas se anotaron (RF-19) |
| `log-layout` | Módulo de funciones puras | Reglas | Arma los campos del tipo (RF-16, RF-17) |
| `save-status` | Módulo de funciones puras | Reglas | Da uno de los seis estados del guardado (RNF-14) |
| `DailyEntry` | Tipo | Reglas | El día registrado |
| `DayStore` | Módulo | Store | Guarda el día como documento, con su fecha de cambio, y anota lo pendiente de subir |
| `DraftStore` | Módulo | Store | Guarda el borrador mientras se escribe |
| `LocalDb` | Interfaz | Plataforma | Observar y escribir documentos, con el estado de subida y la respuesta del servidor |
| `CloudSync` | Interfaz | Plataforma | Saber si la copia en la nube está activa, y activarla o desactivarla |
| `KeyValue` | Interfaz | Plataforma | Guardar valores sueltos en el teléfono |
| `ContentSource` | Interfaz | Plataforma | Leer el paquete de contenido |
| `FirestoreLocalDb` | Implementación | Plataforma | Cumple `LocalDb` con la caché de Firestore |
| `MemoryLocalDb` | Implementación | Plataforma | Doble en memoria para las pruebas |
| `MmkvKeyValue` | Implementación | Plataforma | Cumple `KeyValue` con MMKV |
| `Services` y `ServicesProvider` | Tipo y componente de React | Composición | El contrato de lo que se inyecta y quién lo crea |

### 2.3 Notación UML utilizada

| Símbolo | Significado | Ejemplo |
|---|---|---|
| Línea continua con flecha abierta | Asociación | `useDailyLog` → `DayStore` |
| Línea discontinua con flecha abierta | Dependencia | `LogScreen` ‑‑> `useDailyLog` |
| Línea discontinua con triángulo hueco | Realización | `FirestoreLocalDb` ▷ `LocalDb` |
| Rombo relleno | Composición | `DailyEntry` ◆ `FieldValue` |
| «interface», «hook», «module», «type», «component» | Qué es en el código | `LocalDb`, `useDailyLog` |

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
| 1–2 | Paciente → `LogScreen` → `useDailyLog` → `DraftStore` | Abre el registro de hoy y recupera un borrador sin guardar, si lo había |
| 3 | `useDailyLog` → `ContentSource`, `log-layout` | Lee los campos del tipo del paquete descargado y arma la lista |
| 4 | `useDailyLog` → `DayStore` → `LocalDb` | Se suscribe al día; la caché responde sin red y nunca pisa el borrador |
| 5 | Paciente → `LogScreen` → `useDailyLog` → `daily-entry`, `DraftStore` | Anota sus valores; cada cambio crea un día nuevo y guarda el borrador |
| 6–7 | `useDailyLog` → `DayStore` → `LocalDb` → caché | Guarda sin esperar al servidor: «Guardado en el celular · se sube con conexión» |
| 8 | Alternativa: la app se cierra | La escritura queda en la caché y el diario la recuerda al reabrir |
| 9 | Caché → Firestore en la nube | Al volver la red, el SDK sube la escritura |
| 10 | Alternativa: el servidor acepta | «Subido» |
| 11 | Alternativa: el servidor rechaza | «No se pudo subir»; el botón pasa a «Intentar otra vez» y el día vuelve al borrador |
| 12 | Proyecciones (previstas) | La tarjeta y el widget se recalcularán al observar el cambio |

El detalle completo, con el código de cada pieza, está en `03-diseño-de-software/diseño-interno/diseño-interno-de-modulos.md`.

---

## 4. Patrones y principios que se ven en este nivel

| Elemento del diagrama | Patrón o principio |
|---|---|
| `useDailyLog` entre la pantalla y los datos | MVVM (Presentation Model) |
| `DayStore` sobre `LocalDb` | Repository |
| `FirestoreLocalDb` y `MemoryLocalDb` | Adapter, doble de prueba y sustitución de Liskov |
| `ServicesProvider` → `Services` | Inyección de dependencias |
| `observeDay` y la suscripción | Observer |
| Un módulo de reglas por regla | Responsabilidad única |

> Detalle completo en `03-diseño-de-software/diseño-interno/patrones-de-diseño.md` y `principios-de-diseño.md`.

---
