# Nivel 4 · Diagrama de código

> **Proyecto:** PorphyApp · **Módulo detallado:** Registro diario  
> **Modelo:** C4 · Nivel 4 de 4 · **Notación:** UML · **Versión:** 1.0

---

## 1. Objetivo

Mostrar cómo está escrito por dentro un componente, el registro diario: sus clases repartidas entre la vista, el ViewModel, el dominio y los datos, y los pasos para guardar un día sin conexión.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿Cómo está escrito por dentro un componente de la app? |
| Audiencia | Quien programa la app |
| Qué **no** muestra | Todos los módulos: los demás siguen el mismo molde |
| Nivel anterior | `Nivel3-Diagrama-de-Componentes.md` |
| Siguiente nivel | — |

---

## 2. Diagrama de clases

![Nivel 4 · Diagrama de clases del registro diario](../../img/clases-registro-diario.png)

> Archivo editable: `img/fuentes-svg/clases-registro-diario.drawio`

### 2.1 Capas de MVVM

Las capas son las de MVVM con inyección de dependencias (ADR-002).

| Capa | Contiene | Regla |
|---|---|---|
| **Vista** | `LogScreen` y sus piezas | Solo conoce a su ViewModel |
| **ViewModel** | `useLogViewModel` y el contrato `Repositories` | Usa el dominio y recibe las interfaces de los repositorios |
| **Dominio** | `daily-entry`, `day-level`, `log-layout`, `save-state` | Funciones puras; no importa React ni Firebase |
| **Datos** | `DayRepository`, `OwnFieldRepository`, `ContentRepository` y sus implementaciones | La única puerta al almacén |
| **Composición** | `RepositoriesProvider` | Crea las implementaciones una vez y las inyecta |

### 2.2 Clases del módulo Registro del día

| Clase | Tipo | Capa | Responsabilidad |
|---|---|---|---|
| `LogScreen` | Componente de React | Vista | Pinta el día y llama a los comandos |
| `useLogViewModel` | Hook | ViewModel | Guarda el estado del día y expone `setValue`, `save`, `noSymptoms` y `undoNoSymptoms` |
| `Repositories` | Tipo y hook `useRepositories` | ViewModel | Contrato de lo que se inyecta |
| `daily-entry` | Módulo de funciones puras | Dominio | Crea y cambia el día sin mutarlo |
| `day-level` | Módulo de funciones puras | Dominio | Da el color y el número del día (RF-19) |
| `log-layout` | Módulo de funciones puras | Dominio | Arma los campos del tipo (RF-16, RF-17) |
| `save-state` | Módulo de funciones puras | Dominio | Dice si hay cambios sin guardar |
| `DailyEntry` | Tipo | Dominio | El día registrado |
| `DayRepository` | Interfaz | Datos | Leer y guardar días |
| `FirestoreDayRepository` | Implementación | Datos | Guarda en Firestore sin esperar al servidor |
| `MemoryDayRepository` | Implementación | Datos | Doble en memoria para las pruebas |
| `RepositoriesProvider` | Componente de React | Composición | Elige y entrega las implementaciones |

### 2.3 Notación UML utilizada

| Símbolo | Significado | Ejemplo |
|---|---|---|
| Línea continua con flecha abierta | Asociación | `useLogViewModel` → `DailyEntry` |
| Línea discontinua con flecha abierta | Dependencia | `LogScreen` ‑‑> `useLogViewModel` |
| Línea discontinua con triángulo hueco | Realización | `FirestoreDayRepository` ▷ `DayRepository` |
| Rombo relleno | Composición | `DailyEntry` ◆ `FieldValue` |
| «interface», «hook», «module», «type» | Qué es en el código | `DayRepository`, `useLogViewModel` |

---

## 3. Diagrama de secuencia

![Nivel 4 · Diagrama de secuencia de guardar el día sin conexión](../../img/secuencia-guardar-dia.png)

> Archivo editable: `img/fuentes-svg/secuencia-guardar-dia.drawio`

| Paso | Origen → destino | Acción |
|---|---|---|
| 1 | Paciente → `LogScreen` | Abre el registro de hoy |
| 2–3 | `useLogViewModel` → `ContentRepository`, `log-layout` | Lee los campos del tipo del paquete descargado y arma la lista |
| 4 | `useLogViewModel` → `DayRepository` | Se suscribe al día; la caché responde sin red |
| 5–7 | Paciente → `LogScreen` → `useLogViewModel` → `daily-entry` | Anota sus valores; cada cambio crea un día nuevo sin mutar el anterior |
| 8–10 | `useLogViewModel` → `FirestoreDayRepository` → caché | Guarda sin esperar al servidor; la escritura queda pendiente |
| 11–13 | Caché → `useLogViewModel` → `LogScreen` | El día guardado vuelve por la suscripción y la pantalla muestra «Guardado» y su color |
| 14 | Caché → Firestore en la nube | Al volver la red, el SDK sube la escritura pendiente |

El detalle completo, con el código de cada capa, está en `03-diseño-de-software/diseño-interno/diseño-interno-de-modulos.md`.

---

## 4. Patrones y principios que se ven en este nivel

| Elemento del diagrama | Patrón o principio |
|---|---|
| `useLogViewModel` entre la vista y el modelo | MVVM (Presentation Model) |
| `DayRepository` y sus implementaciones | Repository y sustitución de Liskov |
| `RepositoriesProvider` → `Repositories` | Inyección de dependencias |
| `observeDay` y la suscripción | Observer |
| `MemoryDayRepository` | Doble de prueba |
| Un módulo del dominio por regla | Responsabilidad única |

> Detalle completo en `03-diseño-de-software/diseño-interno/patrones-de-diseño.md` y `principios-de-diseño.md`.

---
