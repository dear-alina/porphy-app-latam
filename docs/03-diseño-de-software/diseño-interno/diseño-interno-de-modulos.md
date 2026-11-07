# Diseño interno de módulos

> **Proyecto:** PorphyApp · **App:** Expo (React Native) con TypeScript · **Módulo de referencia:** Registro diario
> **Enfoque arquitectónico:** MVVM por funcionalidades, sobre capas offline-first (ADR-001, ADR-002)
> **Nivel C4:** 4 – Código · **Versión:** 2.0 · **Estado:** implementado en el boilerplate (`tecnologia/boilerplate-mvvm-arquitecture`)

---

## 1. Propósito

Este documento explica cómo se organiza el código dentro de una funcionalidad de la app, para que
todas se construyan igual, para que las reglas queden aparte de la pantalla y del almacenamiento, y
para que cualquiera del equipo sepa dónde va cada archivo y de qué puede depender.

La funcionalidad de referencia es el registro diario (CU-04), porque es la que más se usa y la que
más exige a la arquitectura. Guarda al instante sin conexión (DA01, DA04), cambia sus campos según el
tipo de porfiria sin tocar el código (DA07) y aplica reglas que no pueden variar de una pantalla a
otra, como no dar nunca un día por «sin síntomas» si la persona no lo dijo (RF-19). Las demás
funcionalidades (tratamientos, tarjeta de urgencias, fármacos, luz) siguen el mismo molde.

## 2. Estructura de carpetas

La app se organiza primero por funcionalidad. Todo lo del registro está en `features/daily-log/`: la
pantalla, su ViewModel, sus reglas y sus stores. Lo que toca el teléfono está en `platform/`, detrás
de contratos pequeños, y es lo único que importa los SDK nativos.

```text
src/
├── app/
│   └── (app)/log.tsx                 Ruta de Expo Router: solo monta la pantalla
├── features/
│   ├── daily-log/
│   │   ├── log-screen.tsx            Pantalla: pinta el día y llama a los comandos
│   │   ├── week-strip.tsx            La semana, con el color y el número de cada día
│   │   ├── field-row.tsx             Un campo, con el control que pide su tipo
│   │   ├── save-bar.tsx              El botón de guardar y el estado del guardado
│   │   ├── use-daily-log.ts          ViewModel: el día, el borrador y los comandos
│   │   ├── daily-entry.ts            Reglas: el día y las funciones que lo cambian
│   │   ├── day-level.ts              Reglas: el color y el número del día
│   │   ├── log-layout.ts             Reglas: los campos del tipo
│   │   ├── save-status.ts            Reglas: los cuatro estados del guardado
│   │   ├── day-store.ts              Lee y guarda los días sobre LocalDb
│   │   ├── draft-store.ts            Guarda el borrador sobre KeyValue
│   │   └── index.ts                  Lo que otras funcionalidades pueden usar
│   └── access-profile/index.ts       useProfile(): el perfil y el tipo de la persona
├── shared/
│   ├── domain/profile.ts             Los once perfiles
│   └── ui/                           Componentes accesibles
└── platform/
    ├── local-db.ts                   Contrato LocalDb
    ├── local-db.firestore.ts         Adaptador con la caché de Firestore
    ├── local-db.memory.ts            Doble en memoria para las pruebas
    ├── key-value.ts                  Contrato KeyValue
    ├── key-value.mmkv.ts             Adaptador con MMKV
    ├── key-value.memory.ts           Doble en memoria
    ├── content-source.ts             Contrato del paquete de contenido (solo lectura)
    ├── use-services.ts               Contrato de la inyección: Services y useServices()
    └── services.tsx                  Raíz de composición: crea los adaptadores
```

| Archivo | Pieza | Responsabilidad | Importa de |
|---|---|---|---|
| `log.tsx` | Ruta | Registrar la pantalla en Expo Router y montarla | `features/daily-log` |
| `log-screen.tsx` y sus piezas | Pantalla | Pintar el estado que le da el ViewModel y llamar a sus comandos | Su ViewModel y `shared/ui` |
| `use-daily-log.ts` | ViewModel | Guardar el estado del día y el borrador, derivarlos con las reglas y exponer los comandos | Reglas y stores de la funcionalidad, `use-services.ts`, `access-profile/index.ts` |
| `daily-entry.ts` | Reglas | Definir el día y cambiarlo sin mutarlo: un valor, el ánimo, «Sin síntomas», urgencias u hospital | Nada |
| `day-level.ts` | Reglas | Dar el color y el número del día según el dolor (RF-19) | `daily-entry.ts` |
| `log-layout.ts` | Reglas | Decidir los campos de cada tipo con lo que trae el paquete de contenido (RF-16, RF-17) | `shared/domain` |
| `save-status.ts` | Reglas | Decir en cuál de los cuatro estados está el guardado (RNF-14) | `daily-entry.ts` |
| `day-store.ts` | Store | Traducir el día a un documento y anotar en el diario lo que falta subir | Contratos `LocalDb` y `KeyValue` |
| `draft-store.ts` | Store | Guardar el borrador mientras se escribe, para que una interrupción no lo borre | Contrato `KeyValue` |
| `index.ts` | API pública | Dar a otras funcionalidades (inicio, widget) lo que pueden usar, como `isLogged` | Reglas de la funcionalidad |
| `local-db.ts`, `key-value.ts`, `content-source.ts` | Contratos | Declarar qué necesita la app de cada almacén | Nada |
| `local-db.firestore.ts`, `key-value.mmkv.ts` | Adaptadores | Cumplir el contrato con el SDK real | Su contrato y el SDK |
| `local-db.memory.ts`, `key-value.memory.ts` | Dobles | Cumplir el mismo contrato en memoria, para probar sin teléfono | Su contrato |
| `use-services.ts` | Inyección | Declarar qué se inyecta y cómo pedirlo, solo con contratos | Los contratos |
| `services.tsx` | Composición | Crear una vez los adaptadores y entregarlos por React Context | Todo `platform/` |

---

## 3. Piezas y regla de dependencia

![Diagrama de paquetes del módulo Registro diario](../../../img/paquetes-registro-diario.png)

La pantalla solo conoce a su ViewModel. El ViewModel usa las reglas y los stores de su funcionalidad
y recibe los adaptadores ya creados. Las reglas no conocen a nadie. Y solo `platform/` habla con el
almacén y con los servicios. En React no hay *data binding* como en el MVVM original: el ViewModel
cambia su estado, la pantalla se vuelve a pintar y los eventos suben como llamadas a sus comandos, en
una sola dirección.

| Pieza | Contiene | Puede depender de | **No** puede depender de |
|---|---|---|---|
| **Pantalla** | Componentes de la funcionalidad | Su ViewModel, `shared/ui` | Reglas, stores, `platform/` |
| **ViewModel** | Un hook por pantalla | Reglas y stores de su funcionalidad, `shared/domain`, `use-services.ts`, el `index.ts` de otra funcionalidad | Adaptadores, SDK nativos, la pantalla |
| **Reglas** | Tipos y funciones puras | Otras reglas, `shared/domain` | React, Expo, Firebase, almacenamiento |
| **Stores** | Funciones sobre los contratos | Tipos de las reglas, contratos de `platform/` | Adaptadores, SDK nativos, ViewModels |
| **Plataforma** | Contratos, adaptadores y dobles | El SDK nativo, solo en los adaptadores | Funcionalidades |
| **Composición** | `services.tsx` | Todo `platform/` | — |

> **Cómo se comprueba:** el linter revisa los `import` en cada cambio. Si una pantalla importa algo
> que no es su ViewModel o `shared/ui`, si una funcionalidad entra en otra sin pasar por su
> `index.ts`, o si algo fuera de `platform/` importa `@react-native-firebase` o `react-native-mmkv`,
> el cambio no pasa.

Los stores de cada funcionalidad no tienen interfaz propia: son funciones concretas sobre los
contratos de `platform/`. La abstracción está en la frontera con el teléfono, que es lo que cambia
entre la app y las pruebas.

---

## 4. Diagrama de clases

![Diagrama de clases del módulo Registro diario](../../../img/clases-registro-diario.png)

En TypeScript con React casi nada es una clase: los ViewModels son hooks, las reglas son funciones y
los stores y adaptadores son objetos que cumplen un tipo. El diagrama los dibuja como clases UML con
un estereotipo que dice qué son en el código, porque lo que importa es quién conoce a quién.

### 4.1 Notación UML utilizada

| Símbolo | Significado | Ejemplo en el diagrama |
|---|---|---|
| Línea continua con flecha abierta | Asociación: guarda una referencia a la otra | `useDailyLog` → `DayStore` |
| Línea discontinua con flecha abierta | Dependencia: la usa, pero no la guarda | `LogScreen` ‑‑> `useDailyLog` |
| Línea discontinua con triángulo hueco | Realización: cumple una interfaz | `FirestoreLocalDb` ▷ `LocalDb` |
| Rombo relleno | Composición: la parte no existe sin el todo | `DailyEntry` ◆ `FieldValue` |
| «interface» | Contrato sin implementación | `LocalDb`, `KeyValue`, `ContentSource` |
| «hook», «module», «type», «component» | Qué es en el código | `useDailyLog`, `day-level`, `DailyEntry`, `LogScreen` |
| `+` / `-` | Público / privado | `+ save()`, `- draft` |

---

## 5. Flujo de ejecución: guardar el día sin conexión

![Diagrama de secuencia de guardar el día](../../../img/secuencia-guardar-dia.png)

Es el flujo principal de CU-04 con sus alternativas 4a y 4c: la persona registra su día sin señal, la
app se lo confirma al momento como «Guardado en el teléfono» y después dice si el servidor lo aceptó.

| Paso | Origen → destino | Acción |
|---|---|---|
| 1 | Paciente → `LogScreen` | Abre el registro de hoy |
| 2 | `useDailyLog` → `DraftStore` | `load(fecha)`: recupera un borrador sin guardar, si la app se cerró a mitad |
| 3 | `useDailyLog` → `ContentSource`, `log-layout` | Lee los campos del tipo del paquete descargado y arma la lista (RF-16) |
| 4 | `useDailyLog` → `DayStore` → `LocalDb` | `observeDay(fecha)`: la caché responde aunque no haya red. La instantánea actualiza lo guardado y nunca pisa el borrador |
| 5 | Paciente → `LogScreen` → `useDailyLog` | Anota sus valores; `withValue` crea un día nuevo sin mutar el anterior y `DraftStore` lo guarda |
| 6 | `useDailyLog` → `DayStore` → `LocalDb` | Toca «Guardar»: `save(día)` escribe el documento con la fecha como id, su `updatedAt` y su `deviceId`, sin esperar a la red, y lo anota en el diario |
| 7 | Caché → `useDailyLog` | El día vuelve marcado como pendiente de subir: `save-status` da «Guardado en el teléfono», el borrador se borra y `day-level` pinta el día. La meta, por validar, es que tarde menos de un segundo |
| 8 | Alternativa: la app se cierra | La escritura queda en la caché persistente y el diario la recuerda al reabrir. Falta comprobarlo en el teléfono |
| 9 | Caché → Firestore en la nube | Al volver la red, el SDK sube la escritura él solo |
| 10 | Alternativa: el servidor acepta | La instantánea llega sin pendientes, el estado pasa a «Subido» y el diario se limpia |
| 11 | Alternativa: el servidor rechaza | Por las reglas de seguridad o porque hay una versión más reciente de otro teléfono: el estado pasa a «No aceptado por el servidor» y el día vuelve al borrador para reintentar |
| 12 | Proyecciones | La copia de la tarjeta y el estado del widget se recalculan solos al observar el cambio |

Si anotó un dolor de 6 a 10 o una visita a urgencias, el inicio lo lee del mismo día y sube la tarjeta
de urgencias al primer lugar (alternativa 4b); el registro no tiene que avisar a nadie.

---

## 6. Código de referencia

### 6.1 Reglas · el día y su estado

```ts
// features/daily-log/daily-entry.ts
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
export function markNoSymptoms(day: DailyEntry): DailyEntry {
  return { ...day, symptoms: 'none' };
}

// Un día cuenta como registrado si la persona respondió; el total solo baja al borrar (RF-12).
export function isLogged(day: DailyEntry): boolean {
  return day.symptoms !== null;
}
```

```ts
// features/daily-log/save-status.ts
import type { DailyEntry } from './daily-entry';

export type SaveStatus = 'empty' | 'unsaved' | 'saved-on-phone' | 'uploaded' | 'rejected';

// Lo guardado en el teléfono no es lo mismo que lo aceptado por el servidor (RNF-14).
export function saveStatus(saved: DailyEntry | null, draft: DailyEntry | null, pendingUpload: boolean, rejected: boolean): SaveStatus {
  if (rejected) return 'rejected';
  if (draft) return 'unsaved';
  if (!saved) return 'empty';
  return pendingUpload ? 'saved-on-phone' : 'uploaded';
}
```

`day-level.ts` (el color y el número del día: 0, 1–2, 3–5 y 6–10 en rojo) y `log-layout.ts` (los
campos del tipo seguidos de los campos propios) siguen el mismo molde de funciones puras.

### 6.2 Plataforma · el contrato y su adaptador

```ts
// platform/local-db.ts
export type Unsubscribe = () => void;
export type DocMeta = { pendingUpload: boolean; fromCache: boolean };
export type ServerResult = 'accepted' | 'rejected';

export type LocalDb = {
  observeDoc<T>(path: string, listener: (data: T | null, meta: DocMeta) => void, onError: (error: Error) => void): Unsubscribe;
  // Escribe en el teléfono al instante; `server` contesta cuando el servidor acepta o rechaza.
  set<T extends object>(path: string, data: T): { server: Promise<ServerResult> };
  remove(path: string): { server: Promise<ServerResult> };
};
```

```ts
// platform/local-db.firestore.ts
import { deleteDoc, doc, onSnapshot, setDoc, type Firestore } from '@react-native-firebase/firestore';
import type { LocalDb, ServerResult } from './local-db';

const answer = (write: Promise<void>) => ({
  // La promesa no se resuelve hasta que el servidor confirma; sin red puede tardar mucho.
  server: write.then((): ServerResult => 'accepted', (): ServerResult => 'rejected'),
});

export function createFirestoreLocalDb(db: Firestore): LocalDb {
  return {
    observeDoc<T>(path: string, listener: (data: T | null, meta: { pendingUpload: boolean; fromCache: boolean }) => void, onError: (error: Error) => void) {
      return onSnapshot(
        doc(db, path),
        { includeMetadataChanges: true },
        (snap) => listener(snap.exists() ? (snap.data() as T) : null, { pendingUpload: snap.metadata.hasPendingWrites, fromCache: snap.metadata.fromCache }),
        onError,
      );
    },
    set: (path, data) => answer(setDoc(doc(db, path), data)),
    remove: (path) => answer(deleteDoc(doc(db, path))),
  };
}
```

El doble en memoria (`local-db.memory.ts`) cumple el mismo contrato. Empieza sin conexión, tiene
`goOnline()` para simular que vuelve la red y `rejectNext()` para simular un rechazo del servidor.
Solo guarda datos sintéticos.

### 6.3 Store · el día como documento

```ts
// features/daily-log/day-store.ts
import type { KeyValue } from '@/platform/key-value';
import type { DocMeta, LocalDb, ServerResult } from '@/platform/local-db';
import type { DailyEntry, LocalDate } from './daily-entry';

type StoredDay = DailyEntry & { updatedAt: number; deviceId: string };

export function createDayStore(db: LocalDb, kv: KeyValue, uid: string, deviceId: string, now: () => number) {
  const path = (date: LocalDate) => `patients/${uid}/days/${date}`;
  const journal = (date: LocalDate) => `journal.days.${date}`;

  return {
    observeDay(date: LocalDate, listener: (day: DailyEntry | null, meta: DocMeta) => void, onError: (error: Error) => void) {
      return db.observeDoc<StoredDay>(path(date), listener, onError);
    },
    // La fecha es el id: guardar dos veces el mismo día deja uno solo (ADR-001).
    save(day: DailyEntry): Promise<ServerResult> {
      const stored: StoredDay = { ...day, updatedAt: now(), deviceId };
      kv.set(journal(day.entryDate), stored);   // por si la app se cierra antes de subir
      return db.set(path(day.entryDate), stored).server.then((result) => {
        if (result === 'accepted') kv.remove(journal(day.entryDate));
        return result;
      });
    },
    clear(date: LocalDate): Promise<ServerResult> {
      return db.remove(path(date)).server;            // «Deshacer» sobre un día que no existía
    },
  };
}
```

`draft-store.ts` sigue el mismo molde sobre `KeyValue`, con `load(fecha)`, `save(fecha, día)` y
`clear(fecha)`.

### 6.4 ViewModel · el estado y los comandos de la pantalla

```ts
// features/daily-log/use-daily-log.ts
import { useEffect, useMemo, useState } from 'react';
import { useProfile } from '@/features/access-profile';      // otra funcionalidad, solo por su index
import { useServices } from '@/platform/use-services';      // contratos, nunca adaptadores
import { emptyDay, markNoSymptoms, withValue, type DailyEntry, type FieldValue, type LocalDate } from './daily-entry';
import { createDayStore } from './day-store';
import { dayLevel } from './day-level';
import { createDraftStore } from './draft-store';
import { logLayout } from './log-layout';
import { saveStatus } from './save-status';

export function useDailyLog(date: LocalDate) {
  const { localDb, keyValue, content, session, clock } = useServices();
  const profile = useProfile();
  const days = useMemo(() => createDayStore(localDb, keyValue, session.uid(), session.deviceId(), clock.now), [localDb, keyValue, session, clock]);
  const drafts = useMemo(() => createDraftStore(keyValue), [keyValue]);

  const [saved, setSaved] = useState<DailyEntry | null>(null);
  const [pendingUpload, setPendingUpload] = useState(false);
  const [draft, setDraft] = useState<DailyEntry | null>(() => drafts.load(date));   // null: sin cambios propios
  const [rejected, setRejected] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  // La instantánea actualiza lo guardado; el borrador de la persona no se toca.
  useEffect(
    () => days.observeDay(date, (day, meta) => { setSaved(day); setPendingUpload(meta.pendingUpload); }, () => setLoadFailed(true)),
    [days, date],
  );

  const current = draft ?? saved ?? emptyDay(date);
  const layout = useMemo(() => logLayout(profile.type, content.fieldsFor(profile.type), profile.ownFields), [profile, content]);

  const edit = (next: DailyEntry) => {
    setDraft(next);
    drafts.save(date, next);
  };

  const persist = (day: DailyEntry) => {
    setRejected(false);
    setDraft(null);
    drafts.clear(date);
    void days.save(day).then((result) => {
      if (result === 'rejected') {
        edit(day);              // el día vuelve al borrador para reintentar
        setRejected(true);
      }
    });
  };

  return {
    layout,
    day: current,
    level: dayLevel(saved, layout.painCode),
    status: saveStatus(saved, draft, pendingUpload, rejected),
    loadFailed,
    setValue: (code: string, value: FieldValue | null) => edit(withValue(current, code, value)),
    noSymptoms: () => persist(markNoSymptoms(current)),
    save: () => persist(current),
  };
}
```

«Deshacer» después de «Sin síntomas» (RF-12) guarda el día que había antes, o lo borra con
`DayStore.clear` si no había nada, con el mismo molde. Los campos propios (RF-17) llegan con el
perfil desde `useProfile()`.

### 6.5 Pantalla

```tsx
// features/daily-log/log-screen.tsx
import { FieldRow } from './field-row';
import { SaveBar } from './save-bar';
import { useDailyLog } from './use-daily-log';
import { WeekStrip } from './week-strip';

export function LogScreen({ date }: { date: string }) {
  const vm = useDailyLog(date);   // lo único con lógica que la pantalla conoce

  return (
    <>
      <WeekStrip date={date} level={vm.level} />
      {vm.layout.fields.map((f) => (
        <FieldRow key={f.code} field={f} value={vm.day.values[f.code]} onChange={(v) => vm.setValue(f.code, v)} />
      ))}
      <SaveBar status={vm.status} onSave={vm.save} />
    </>
  );
}
```

`SaveBar` traduce cada estado a un texto, sin depender del color: «Sin guardar», «Guardado en el
teléfono», «Subido» o «No aceptado por el servidor · Volver a intentar».

### 6.6 Raíz de composición

El contrato y la raíz van en archivos distintos. El ViewModel importa el contrato, que solo conoce
interfaces, y nunca la raíz, que es la única que conoce Firestore y MMKV.

```ts
// platform/use-services.ts
import { createContext, useContext } from 'react';
import type { ContentSource } from './content-source';
import type { KeyValue } from './key-value';
import type { LocalDb } from './local-db';
// … Session y Clock del mismo modo

export type Services = { localDb: LocalDb; keyValue: KeyValue; content: ContentSource; session: Session; clock: Clock };
export const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('ServicesProvider no está montado');
  return services;
}
```

```tsx
// platform/services.tsx
import { useMemo, type ReactNode } from 'react';
import { getFirestore } from '@react-native-firebase/firestore';
import { createMmkvKeyValue } from './key-value.mmkv';
import { createFirestoreLocalDb } from './local-db.firestore';
import { ServicesContext, type Services } from './use-services';
// … los demás adaptadores del mismo modo

// En las pruebas se pasa `services` con los dobles en memoria; la app nunca lo hace.
export function ServicesProvider({ services, children }: { services?: Services; children: ReactNode }) {
  const value = useMemo<Services>(() => services ?? createNativeServices(), [services]);
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

function createNativeServices(): Services {
  // Sin el almacén nativo la app no guardaría nada: falla de forma visible, nunca usa un doble en silencio.
  return {
    localDb: createFirestoreLocalDb(getFirestore()),
    keyValue: createMmkvKeyValue(),
    // content, session y clock se crean igual
  } as Services;
}
```

El proveedor se monta una sola vez, en la ruta raíz de la app (`app/_layout.tsx`). En las pruebas, la
pantalla o el ViewModel se montan dentro de un `ServicesProvider` con los dobles en memoria y un
perfil sintético de cada uno de los once perfiles, sin teléfono y sin Firebase (AC07).

---

## 7. Pruebas

| Qué se prueba | Cómo | Dónde |
|---|---|---|
| Las reglas (`daily-entry`, `day-level`, `log-layout`, `save-status`) | Pruebas unitarias en los once perfiles | Jest, sin teléfono |
| El ViewModel y el store | Con los dobles: sin conexión, `goOnline()`, `rejectNext()` y un borrador que sobrevive a un reinicio simulado | Jest, sin teléfono |
| Las reglas de seguridad: nadie lee datos ajenos y se rechaza una escritura más antigua | Emulador de Firestore | En cada cambio |
| Que la escritura pendiente sobrevive al cerrar la app, los tiempos y la letra grande | En el teléfono de gama baja de referencia, en modo avión | Antes de publicar |

Los dobles no sustituyen a la prueba en el teléfono: solo ahí se comprueba que la caché de Firestore
conserva una escritura pendiente después de cerrar la app.

## Fuentes

1. Firebase. *Access data offline* (Cloud Firestore). https://firebase.google.com/docs/firestore/manage-data/enable-offline
2. Firebase. *Get realtime updates* (eventos para cambios locales y `hasPendingWrites`). https://firebase.google.com/docs/firestore/query-data/listen
3. Expo. *Expo Router: core concepts* (`src/app` solo para rutas). https://docs.expo.dev/router/basics/core-concepts/
4. React. *Reusing Logic with Custom Hooks*. https://react.dev/learn/reusing-logic-with-custom-hooks
