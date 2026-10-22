# Diseño interno de módulos

> **Proyecto:** PorphyApp · **App:** Expo (React Native) con TypeScript · **Módulo de referencia:** Registro diario
> **Enfoque arquitectónico:** capas offline-first con MVVM e inyección de dependencias (ADR-001, ADR-002)
> **Nivel C4:** 4 – Código · **Versión:** 1.0

---

## 1. Propósito

Este documento explica cómo se organiza el código dentro de un módulo de la app, para que todos los módulos se construyan igual, para que las reglas queden aparte de la pantalla y del almacenamiento, y para que cualquiera del equipo sepa dónde va cada archivo y de qué puede depender.

El módulo de referencia es el registro diario (CU-04) porque es el que más se usa y el que más exige a la arquitectura: guarda al instante sin conexión (DA01, DA04), cambia sus campos según el tipo de porfiria sin tocar el código (DA07) y aplica reglas que no pueden variar de una pantalla a otra, como no dar nunca un día por «sin síntomas» si la persona no lo dijo (RF-19). Lo que aquí se describe es el diseño al que se quiere llegar; los demás módulos (tratamientos, tarjeta de urgencias, fármacos, luz) siguen el mismo molde.

## 2. Estructura de carpetas

La app se organiza primero por capa y, dentro de cada capa, por funcionalidad. Así, todo lo del registro está en una carpeta `log/` en cada capa, y la regla de qué puede importar qué se comprueba mirando solo la ruta.

```text
src/
├── app/
│   └── (app)/log.tsx                     Ruta de Expo Router: solo monta la vista
├── screens/
│   └── log/
│       ├── log-screen.tsx                Vista: pinta el día y llama a los comandos
│       ├── week-strip.tsx                La semana, con el color de cada día
│       ├── field-row.tsx                 Un campo, con el control que pide su tipo
│       └── save-bar.tsx                  El botón de guardar y el estado del guardado
├── hooks/
│   ├── use-log-view-model.ts             ViewModel: estado del día y sus comandos
│   ├── repositories.ts                   Contrato de la inyección: el tipo Repositories y useRepositories()
│   └── repositories-provider.tsx         Raíz de composición: crea e inyecta los repositorios
├── domain/
│   └── log/
│       ├── daily-entry.ts                Tipo DailyEntry y las funciones que lo cambian
│       ├── log-layout.ts                 Qué campos lleva cada tipo, a partir del contenido
│       ├── day-level.ts                  El color y el número de cada día en el calendario
│       └── save-state.ts                 Si el día tiene cambios sin guardar
└── data/
    ├── ids.ts                            Identificadores creados en el teléfono
    └── repositories/
        ├── day-repository.ts             Interfaz DayRepository
        ├── day-repository.firestore.ts   Implementación con Firestore y su caché
        ├── day-repository.memory.ts      Doble en memoria para las pruebas
        ├── own-field-repository.ts       Interfaz y adaptadores de los campos propios
        └── content-repository.ts         Interfaz de lectura del paquete de contenido
```

| Archivo | Capa | Responsabilidad | Importa de |
|---|---|---|---|
| `log.tsx` | Ruta | Registrar la pantalla en Expo Router y montarla | `screens/log` |
| `log-screen.tsx` | Vista | Pintar el estado que le da el ViewModel y llamar a sus comandos | Su ViewModel y los componentes |
| `week-strip.tsx`, `field-row.tsx`, `save-bar.tsx` | Vista | Piezas de la pantalla, sin estado propio del día | Componentes de interfaz |
| `use-log-view-model.ts` | ViewModel | Guardar el estado del día, derivarlo con el dominio y exponer los comandos | Dominio y `repositories.ts` |
| `repositories.ts` | ViewModel | Declarar qué repositorios se inyectan y cómo pedirlos, solo con sus interfaces | Las interfaces de `data/repositories` |
| `repositories-provider.tsx` | Composición | Crear una vez las implementaciones concretas y entregarlas por React Context | Todas las capas de datos |
| `daily-entry.ts` | Dominio | Definir el día y cambiarlo sin mutarlo: un valor, el ánimo, «Sin síntomas», urgencias u hospital | Solo dominio |
| `log-layout.ts` | Dominio | Decidir los campos de cada tipo con lo que trae el paquete de contenido (RF-16) | Solo dominio |
| `day-level.ts` | Dominio | Dar el color y el número del día según el dolor (RF-19) | `daily-entry.ts` |
| `save-state.ts` | Dominio | Comparar lo guardado con el borrador | `daily-entry.ts` |
| `ids.ts` | Datos | Crear en el teléfono el identificador de cada registro, para no duplicar al sincronizar | Nada |
| `day-repository.ts` | Datos | Declarar qué operaciones del día necesita la app | `domain/log` (solo tipos) |
| `day-repository.firestore.ts` | Datos | Leer y escribir el día en Firestore, sin esperar al servidor | Su interfaz y el SDK de Firestore |
| `day-repository.memory.ts` | Datos | Cumplir el mismo contrato en memoria, para probar sin teléfono | Su interfaz |
| `own-field-repository.ts` | Datos | Guardar, renombrar, archivar y borrar los campos propios (RF-17) | `domain/log` (solo tipos) |
| `content-repository.ts` | Datos | Dar los campos y vocabularios del tipo, leídos del paquete firmado (ADR-004) | `domain/log` (solo tipos) |

---

## 3. Capas del módulo y regla de dependencia

![Diagrama de paquetes del módulo Registro diario](../../../img/paquetes-registro-diario.png)

La regla es sencilla: la vista solo conoce a su ViewModel; el ViewModel usa el dominio y recibe los repositorios ya creados; el dominio no conoce a nadie; y los datos son la única puerta al almacén. En React no hay *data binding* como en el MVVM original: el ViewModel cambia su estado, la pantalla se vuelve a pintar y los eventos suben como llamadas a sus comandos, en una sola dirección.

| Capa | Contiene | Responsabilidad | Puede depender de | **No** puede depender de |
|---|---|---|---|---|
| **Vista** | Pantallas y sus componentes | Pintar el estado y avisar de lo que hace la persona | Su ViewModel, componentes | Dominio, datos, Firestore |
| **ViewModel** | Un hook por pantalla | Estado de la pantalla, derivado con el dominio, y sus comandos | Dominio, interfaces de los repositorios | Implementaciones concretas, Firestore, la vista |
| **Dominio** | Tipos y funciones puras | Las reglas del registro, ciertas con cualquier tecnología | Nada externo; catálogos puros de datos | React, Expo, Firebase, almacenamiento |
| **Datos** | Interfaces, adaptadores y dobles | Leer y escribir en el almacén, sin esperar a la red | Tipos del dominio, SDK de Firestore | Vista, ViewModels |
| **Composición** | El proveedor de React Context | Elegir las implementaciones y conectarlas | Todas | — |

> **Cómo se comprueba:** el linter revisa en cada cambio los `import` de `screens/` y de `domain/`. Si una pantalla importa algo de `domain/` o de `data/`, o si el dominio importa `react` o `@react-native-firebase`, la regla se rompió y el cambio no pasa.

Las interfaces de los repositorios viven en `data/` y no en el dominio, porque hoy cada una tiene una sola implementación real. Pasarlas al dominio queda aplazado hasta que aparezca una segunda, por ejemplo otra fuente por país (ADR-007).

---

## 4. Diagrama de clases

![Diagrama de clases del módulo Registro diario](../../../img/clases-registro-diario.png)

En TypeScript con React casi nada es una clase: los ViewModels son hooks, el dominio son funciones y los repositorios son objetos que cumplen un tipo. El diagrama los dibuja como clases UML con un estereotipo que dice qué son en el código, porque lo que importa es quién conoce a quién.

### 4.1 Notación UML utilizada

| Símbolo | Significado | Ejemplo en el diagrama |
|---|---|---|
| Línea continua con flecha abierta | Asociación: guarda una referencia a la otra | `useLogViewModel` → `DayRepository` |
| Línea discontinua con flecha abierta | Dependencia: la usa, pero no la guarda | `LogScreen` ‑‑> `useLogViewModel` |
| Línea discontinua con triángulo hueco | Realización: cumple una interfaz | `FirestoreDayRepository` ▷ `DayRepository` |
| Rombo relleno | Composición: la parte no existe sin el todo | `DailyEntry` ◆ `FieldValue` |
| «interface» | Contrato sin implementación | `DayRepository`, `ContentRepository` |
| «hook», «module», «type» | Qué es en el código: un hook de React, un archivo de funciones puras o un tipo | `useLogViewModel`, `day-level`, `DailyEntry` |
| `+` / `-` | Público / privado | `+ save()`, `- draft` |

---

## 5. Flujo de ejecución: guardar el día sin conexión

![Diagrama de secuencia de guardar el día](../../../img/secuencia-guardar-dia.png)

Es el camino del flujo principal de CU-04 con su alternativa 4a: la persona registra su día sin señal y la app se lo confirma al momento, aunque el servidor todavía no lo tenga.

| Paso | Origen → destino | Acción | Capa |
|---|---|---|---|
| 1 | Paciente → `LogScreen` | Abre el registro de hoy | Vista |
| 2 | `useLogViewModel` → `ContentRepository` | `fieldsFor(tipo)`: los campos de su tipo, leídos del paquete ya descargado | ViewModel → Datos |
| 3 | `useLogViewModel` → `log-layout` | `logLayout(tipo, campos, propios)`: arma la lista de campos (RF-16, RF-17) | ViewModel → Dominio |
| 4 | `useLogViewModel` → `DayRepository` | `observeDay(fecha)`: se suscribe al día; la caché responde aunque no haya red | ViewModel → Datos |
| 5 | Paciente → `LogScreen` | Anota el dolor, el cansancio y su ánimo | Vista |
| 6 | `LogScreen` → `useLogViewModel` | `setValue(campo, valor)` por cada respuesta | Vista → ViewModel |
| 7 | `useLogViewModel` → `daily-entry` | `withValue(borrador, campo, valor)`: devuelve un día nuevo, sin mutar el anterior | ViewModel → Dominio |
| 8 | Paciente → `LogScreen` → `useLogViewModel` | Toca «Guardar»: `save()` | Vista → ViewModel |
| 9 | `useLogViewModel` → `DayRepository` | `saveDay(borrador)`: el identificador del documento es la fecha, así que guardar dos veces deja un solo día | ViewModel → Datos |
| 10 | `FirestoreDayRepository` → caché de Firestore | `setDoc` sin esperar al servidor; la escritura queda pendiente en el teléfono | Datos → almacén local |
| 11 | Caché de Firestore → `useLogViewModel` | El día guardado llega por la suscripción del paso 4, marcado como pendiente de subir | Datos → ViewModel |
| 12 | `useLogViewModel` → `day-level`, `save-state` | Calcula el color del día (RF-19) y pasa a «Guardado»; todo en menos de un segundo (DA04) | ViewModel → Dominio |
| 13 | `LogScreen` | Se vuelve a pintar con el día guardado y su color en la semana | Vista |
| 14 | Caché de Firestore → Firestore en la nube | Al volver la red, el SDK sube la escritura pendiente él solo | Datos → servicio |

Si la persona cierra la app antes de que vuelva la señal, el día no se pierde: la escritura sigue en la caché persistente y se sube la próxima vez que haya red (AC01). Si anotó un dolor de 6 a 10, el inicio lo lee del mismo día y sube la tarjeta de urgencias al primer lugar (alternativa 4b); el registro no tiene que avisar a nadie.

---

## 6. Código de referencia

### 6.1 Dominio · el día y sus reglas

```ts
// domain/log/daily-entry.ts
export type LocalDate = string;                     // AAAA-MM-DD, en la zona del teléfono
export type FieldValue = number | boolean | string;

export type DailyEntry = {
  readonly entryDate: LocalDate;
  readonly symptoms: 'none' | 'some' | null;       // null: todavía no respondió
  readonly values: Readonly<Record<string, FieldValue>>;
  readonly mood: number | null;
  readonly erVisit: boolean;
  readonly hospitalStay: boolean;
};

export function emptyDay(date: LocalDate): DailyEntry {
  return { entryDate: date, symptoms: null, values: {}, mood: null, erVisit: false, hospitalStay: false };
}

export function withValue(day: DailyEntry, code: string, value: FieldValue | null): DailyEntry {
  const values = { ...day.values };
  if (value === null) delete values[code];
  else values[code] = value;
  return { ...day, values, symptoms: 'some' };
}

// «Sin síntomas» solo existe si la persona lo marca; ningún día se deduce así (RF-19).
// Lo que ya había anotado se conserva, por si cambia de idea.
export function markNoSymptoms(day: DailyEntry): DailyEntry {
  return { ...day, symptoms: 'none' };
}

// Urgencias y hospital son marcas aparte: no cambian el color del día (RF-14).
export function withErOrHospital(day: DailyEntry, er: boolean, hospital: boolean): DailyEntry {
  return { ...day, erVisit: er, hospitalStay: hospital };
}

// Un día cuenta como registrado si la persona respondió; el total solo baja al borrar (RF-12).
export function isLogged(day: DailyEntry): boolean {
  return day.symptoms !== null;
}
```

```ts
// domain/log/day-level.ts
import type { DailyEntry } from './daily-entry';

export type DayLevel = 'none' | 'clear' | 'l0' | 'l1' | 'l2' | 'l3';

// El mismo cálculo y la misma leyenda en los nueve tipos (RF-19): 0, 1–2, 3–5 y 6–10, que sale en rojo.
export function dayLevel(day: DailyEntry | null, painCode: string | null): DayLevel {
  if (!day || day.symptoms === null) return 'none';
  if (day.symptoms === 'none') return 'clear';
  const pain = painCode ? day.values[painCode] : undefined;
  if (typeof pain !== 'number') return 'none';    // solo otra enfermedad: sin color ni número
  return pain <= 0 ? 'l0' : pain <= 2 ? 'l1' : pain <= 5 ? 'l2' : 'l3';
}
```

### 6.2 Datos · la interfaz y su adaptador

```ts
// data/repositories/day-repository.ts
import type { DailyEntry, LocalDate } from '@/domain/log/daily-entry';

export type Unsubscribe = () => void;
export type SnapshotMeta = { pendingUpload: boolean };

export type DayRepository = {
  observeDay(date: LocalDate, listener: (day: DailyEntry | null, meta: SnapshotMeta) => void): Unsubscribe;
  observeDays(listener: (days: ReadonlyMap<LocalDate, DailyEntry>) => void): Unsubscribe;
  saveDay(day: DailyEntry): void;                   // no se espera a la red
  clearDay(date: LocalDate): void;                  // borra el día; «Deshacer» la usa si antes no había nada
};
```

```ts
// data/repositories/day-repository.firestore.ts
import { doc, onSnapshot, setDoc, type Firestore } from '@react-native-firebase/firestore';
import type { DayRepository } from './day-repository';

export function createFirestoreDayRepository(db: Firestore, uid: string): DayRepository {
  const dayRef = (date: string) => doc(db, 'patients', uid, 'days', date);

  return {
    observeDay(date, listener) {
      // La caché responde primero, con o sin red; luego llega la confirmación del servidor.
      return onSnapshot(dayRef(date), { includeMetadataChanges: true }, (snap) =>
        listener(snap.exists() ? (snap.data() as DailyEntry) : null, { pendingUpload: snap.metadata.hasPendingWrites }),
      );
    },
    saveDay(day) {
      // La fecha es el identificador: guardar el mismo día dos veces deja uno solo (ADR-001).
      void setDoc(dayRef(day.entryDate), day);     // sin await: el SDK sube la escritura al volver la red
    },
    // observeDays y clearDay siguen el mismo molde.
  } as DayRepository;
}
```

El doble en memoria (`day-repository.memory.ts`) cumple el mismo tipo `DayRepository`, empieza sin conexión y tiene un `goOnline()` para que las pruebas comprueben qué pasa cuando vuelve la red. Solo guarda datos sintéticos y nada sobrevive a un reinicio.

### 6.3 ViewModel · el estado y los comandos de la pantalla

```ts
// hooks/use-log-view-model.ts
import { useEffect, useMemo, useState } from 'react';
import { emptyDay, markNoSymptoms, withValue, type DailyEntry, type LocalDate } from '@/domain/log/daily-entry';
import { dayLevel } from '@/domain/log/day-level';
import { logLayout } from '@/domain/log/log-layout';
import { saveState } from '@/domain/log/save-state';
import { useRepositories } from './repositories';   // el contrato, nunca el proveedor

export function useLogViewModel(date: LocalDate) {
  const { days, content, ownFields, profile } = useRepositories();   // interfaces, no Firestore
  const type = profile.currentType();
  const [saved, setSaved] = useState<DailyEntry | null>(null);
  const [draft, setDraft] = useState<DailyEntry>(emptyDay(date));
  const [pendingUpload, setPendingUpload] = useState(false);
  const [beforeNoSymptoms, setBeforeNoSymptoms] = useState<DailyEntry | null | undefined>(undefined);

  useEffect(
    () =>
      days.observeDay(date, (day, meta) => {
        setSaved(day);
        setDraft(day ?? emptyDay(date));
        setPendingUpload(meta.pendingUpload);
      }),
    [days, date],
  );

  const layout = useMemo(
    () => logLayout(type, content.fieldsFor(type), ownFields.active()),
    [type, content, ownFields],
  );

  return {
    layout,
    draft,
    level: dayLevel(saved, layout.painCode),
    state: saveState(saved, draft),
    pendingUpload,
    setValue: (code: string, value: number | boolean | null) => setDraft((d) => withValue(d, code, value)),
    noSymptoms: () => {
      setBeforeNoSymptoms(saved);                       // para que «Deshacer» deje el día como estaba (RF-12)
      days.saveDay(markNoSymptoms(draft));
    },
    undoNoSymptoms: () => {
      if (beforeNoSymptoms === undefined) return;
      if (beforeNoSymptoms) days.saveDay(beforeNoSymptoms);
      else days.clearDay(date);
      setBeforeNoSymptoms(undefined);
    },
    save: () => days.saveDay(draft),
  };
}
```

### 6.4 Vista · la pantalla

```tsx
// screens/log/log-screen.tsx
import { useLogViewModel } from '@/hooks/use-log-view-model';
import { FieldRow } from './field-row';
import { SaveBar } from './save-bar';
import { WeekStrip } from './week-strip';

export function LogScreen({ date }: { date: string }) {
  const vm = useLogViewModel(date);   // lo único que la pantalla conoce

  return (
    <>
      <WeekStrip date={date} level={vm.level} />
      {vm.layout.fields.map((f) => (
        <FieldRow key={f.code} field={f} value={vm.draft.values[f.code]} onChange={(v) => vm.setValue(f.code, v)} />
      ))}
      <SaveBar state={vm.state} pendingUpload={vm.pendingUpload} onSave={vm.save} />
    </>
  );
}
```

### 6.5 Raíz de composición

El contrato y el proveedor van en archivos distintos: el ViewModel importa el contrato, que solo conoce interfaces, y nunca el proveedor, que es el único que conoce Firestore.

```ts
// hooks/repositories.ts
import { createContext, useContext } from 'react';
import type { DayRepository } from '@/data/repositories/day-repository';
// … las interfaces de los demás repositorios del mismo modo

export type Repositories = { days: DayRepository; content: ContentRepository; ownFields: OwnFieldRepository; profile: ProfileRepository };
export const RepositoriesContext = createContext<Repositories | null>(null);

export function useRepositories(): Repositories {
  const repos = useContext(RepositoriesContext);
  if (!repos) throw new Error('RepositoriesProvider no está montado');
  return repos;
}
```

```tsx
// hooks/repositories-provider.tsx
import { useMemo, type ReactNode } from 'react';
import type { Firestore } from '@react-native-firebase/firestore';
import { createFirestoreDayRepository } from '@/data/repositories/day-repository.firestore';
import { createMemoryDayRepository } from '@/data/repositories/day-repository.memory';
import { RepositoriesContext, type Repositories } from './repositories';
// … los demás repositorios del mismo modo

export function RepositoriesProvider({ uid, db, children }: { uid: string; db: Firestore | null; children: ReactNode }) {
  const repos = useMemo<Repositories>(
    () => ({
      days: db ? createFirestoreDayRepository(db, uid) : createMemoryDayRepository(),  // probar = cambiar esta línea
      // content, ownFields y profile se crean igual
    }) as Repositories,
    [db, uid],
  );
  return <RepositoriesContext.Provider value={repos}>{children}</RepositoriesContext.Provider>;
}
```

El proveedor se monta una sola vez, en la ruta raíz de la app (`app/_layout.tsx`).

En las pruebas, la pantalla o el ViewModel se montan dentro de un `RepositoriesProvider` con los dobles en memoria y un perfil sintético de cada uno de los nueve tipos, sin teléfono y sin Firebase (AC07).
