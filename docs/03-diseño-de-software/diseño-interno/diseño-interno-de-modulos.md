# Diseño interno de módulos

> **Proyecto:** PorphyApp · **App:** Expo (React Native) con TypeScript · **Módulo de referencia:** Registro diario
> **Enfoque arquitectónico:** MVVM por funcionalidades, sobre capas offline-first (ADR-001, ADR-002)
> **Nivel C4:** 4 – Código · **Versión:** 3.0 · **Estado:** implementado en el proyecto de la app (`tecnologia/app`)

---

## 1. Propósito

Este documento explica cómo se organiza el código dentro de una funcionalidad de la app, para que
todas se construyan igual, para que las reglas queden aparte de la pantalla y del almacenamiento, y
para que cualquiera del equipo sepa dónde va cada archivo y de qué puede depender.

La funcionalidad de referencia es el registro diario (CU-04), porque es la que más se usa y la que
más exige a la arquitectura. Guarda al instante sin conexión (DA01, DA04), cambia sus campos según el
tipo de porfiria sin tocar el código (DA07) y aplica reglas que no pueden variar de una pantalla a
otra, como no dar nunca un día por «sin síntomas» si la persona no lo dijo (RF-19). Las otras 16
funcionalidades de `src/features/` (Cuidados, la tarjeta de urgencias, los fármacos, la luz, el
perfil y las demás) siguen el mismo molde.

## 2. Estructura de carpetas

La app se organiza primero por funcionalidad. Todo lo del registro está en `features/daily-log/`: las
pantallas, sus ViewModels, sus reglas y sus stores. Lo que toca el celular está en `platform/`, detrás
de contratos pequeños, y es lo único que importa los SDK nativos. El árbol muestra las piezas del
guardado del día; la carpeta tiene además las lesiones, las otras enfermedades y los campos propios,
con el mismo molde.

```text
src/
├── app/
│   ├── _layout.tsx                   Ruta raíz: monta ServicesProvider y useWidgetInside()
│   └── (app)/log.tsx                 Ruta de la pestaña Registro: solo monta la pantalla
├── features/
│   ├── daily-log/
│   │   ├── log-screen.tsx            Pantalla: la semana, el día, sus bloques y la barra de guardado
│   │   ├── log-blocks.tsx            Las marcas, el ánimo, la luz, los síntomas y las otras enfermedades
│   │   ├── log-fields.tsx            Una fila por campo, con el control que pide su tipo
│   │   ├── week-strip.tsx            La semana, con el color de cada día
│   │   ├── save-bar.tsx              El botón de guardar y el estado del guardado, en palabras
│   │   ├── use-log-screen.ts         ViewModel de la pantalla: el día elegido, el perfil y los avisos
│   │   ├── use-daily-log.ts          ViewModel del día: lo guardado, el borrador y los comandos
│   │   ├── daily-entry.ts            Reglas: el día y las funciones que lo cambian
│   │   ├── day-level.ts              Reglas: el color del día según cuántos síntomas se anotaron
│   │   ├── save-status.ts            Reglas: los seis estados del guardado
│   │   ├── day-summary.ts            Reglas: el día en palabras, para el lector de pantalla
│   │   ├── day-store.ts              Lee y guarda los días sobre LocalDb, con su diario de escrituras
│   │   ├── draft-store.ts            Guarda el borrador del día sobre KeyValue
│   │   └── index.ts                  Lo que otras funcionalidades pueden usar
│   └── access-profile/index.ts       useProfile(): el perfil y el tipo de la persona
├── shared/
│   ├── domain/profile.ts             Los once perfiles
│   └── ui/                           Componentes comunes y el tema
└── platform/
    ├── local-db.ts                   Contrato LocalDb
    ├── local-db.firestore.ts         Adaptador con la caché de Firestore
    ├── local-db.memory.ts            Doble en memoria para las pruebas
    ├── key-value.ts                  Contrato KeyValue
    ├── key-value.mmkv.ts             Adaptador con MMKV
    ├── key-value.memory.ts           Doble en memoria
    ├── cloud-sync.ts                 Contrato CloudSync: la copia en la nube
    ├── cloud-sync.firestore.ts       Adaptador: enciende o apaga la red de Firestore
    ├── content-source.ts             Contrato ContentSource: el contenido, solo lectura
    ├── content-source.memory.ts      El contenido sintético que va dentro de la app
    ├── use-services.ts               Contrato de la inyección: Services y useServices()
    ├── services.tsx                  Raíz de composición: crea los adaptadores
    └── services.memory.ts            Los dobles en memoria, para las pruebas y la demostración
```

| Archivo | Pieza | Responsabilidad | Importa de |
|---|---|---|---|
| `log.tsx` | Ruta | Registrar la pantalla en Expo Router y montarla | `features/daily-log` |
| `log-screen.tsx` y sus piezas | Pantalla | Pintar el estado que le da el ViewModel y llamar a sus comandos | Su ViewModel y `shared/ui` |
| `use-log-screen.ts` | ViewModel | Elegir el día y reunir lo que la pantalla muestra, con `useDailyLog` | `use-daily-log.ts`, `use-services.ts`, `access-profile/index.ts` |
| `use-daily-log.ts` | ViewModel | Guardar el estado del día y el borrador, derivarlos con las reglas y exponer los comandos | Reglas y stores de la funcionalidad, `use-services.ts`, `access-profile/index.ts` |
| `daily-entry.ts` | Reglas | Definir el día y cambiarlo sin mutarlo: un valor, el ánimo, «Sin síntomas», urgencias u hospital, el periodo, una nota | Nada |
| `day-level.ts` | Reglas | Dar el color del día según cuántos síntomas se anotaron (RF-19) | `daily-entry.ts` |
| `save-status.ts` | Reglas | Decir en cuál de los seis estados está el guardado (RNF-14) | `daily-entry.ts` |
| `day-store.ts` | Store | Traducir el día a un documento y anotar en el diario lo que aún no subió | Contratos `LocalDb` y `KeyValue` |
| `draft-store.ts` | Store | Guardar el borrador mientras se escribe, para que una interrupción no lo borre | Contrato `KeyValue` |
| `index.ts` | API pública | Dar a otras funcionalidades (Inicio, tarjeta, exportación, widget) lo que pueden usar, como `isLogged` o `useLoggedDays` | Piezas de la funcionalidad |
| `local-db.ts`, `key-value.ts`, `content-source.ts` | Contratos | Declarar qué necesita la app de cada almacén | Nada |
| `local-db.firestore.ts`, `key-value.mmkv.ts`, `content-source.memory.ts` | Adaptadores | Cumplir el contrato con el SDK real o, en el contenido, con los datos sintéticos | Su contrato y el SDK |
| `local-db.memory.ts`, `key-value.memory.ts` | Dobles | Cumplir el mismo contrato en memoria, para probar sin celular | Su contrato |
| `use-services.ts` | Inyección | Declarar qué se inyecta y cómo pedirlo, solo con contratos | Los contratos |
| `services.tsx` | Composición | Crear una vez los adaptadores y entregarlos por React Context | Todo `platform/` |

---

## 3. Piezas y regla de dependencia

![Diagrama de paquetes del módulo Registro diario](../../../img/paquetes-registro-diario.png)

La pantalla solo conoce a su ViewModel. El ViewModel usa las reglas y los stores de su funcionalidad
y recibe los adaptadores ya creados. Las reglas no conocen a nadie. Y solo `platform/` habla con el
almacén y con los servicios. El ViewModel cambia su estado, React actualiza la pantalla y los eventos
llaman a sus comandos.

| Pieza | Contiene | Puede depender de | **No** puede depender de |
|---|---|---|---|
| **Pantalla** | Componentes de la funcionalidad | Su ViewModel, `shared/ui` | Reglas, stores, `platform/` |
| **ViewModel** | Un hook por pantalla | Reglas y stores de su funcionalidad, `shared/domain`, `use-services.ts`, el `index.ts` de otra funcionalidad | Adaptadores, SDK nativos, la pantalla |
| **Reglas** | Tipos y funciones puras | Otras reglas, `shared/domain` | React, Expo, Firebase, almacenamiento |
| **Stores** | Funciones sobre los contratos | Tipos de las reglas, contratos de `platform/` | Adaptadores, SDK nativos, ViewModels |
| **Plataforma** | Contratos, adaptadores y dobles | El SDK nativo, solo en los adaptadores | Funcionalidades |
| **Composición** | `services.tsx` | Todo `platform/` | — |

El linter revisa los `import` en cada cambio. Si una pantalla importa algo
que no es su ViewModel o `shared/ui`, si una funcionalidad entra en otra sin pasar por su
`index.ts`, o si algo fuera de `platform/` importa `@react-native-firebase` o `react-native-mmkv`,
el cambio no pasa.

Los stores de cada funcionalidad no tienen interfaz propia: son funciones concretas sobre los
contratos de `platform/`. Así se puede cambiar el almacén del celular
por uno simulado en las pruebas.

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
app se lo confirma al momento como «Guardado en el celular · se sube con conexión» y después dice si el
servidor lo aceptó. El flujo supone que la persona activó la copia en la nube; sin ella, la red de
Firestore está apagada, el estado es «Guardado en el celular» y los pasos 9 a 11 no ocurren.

| Paso | Origen → destino | Acción |
|---|---|---|
| 1 | Paciente → `LogScreen` | Abre el registro de hoy |
| 2 | `useDailyLog` → `DraftStore` | `load(fecha)`: recupera el borrador sin guardar, si la app se cerró a mitad |
| 3 | `useDailyLog` → `ContentSource` | `logFor(tipo)`: lee los campos del tipo del contenido que va dentro de la app, y les suma los campos propios (RF-16, RF-17) |
| 4 | `useDailyLog` → `DayStore` → `LocalDb` | `observeDay(fecha)`: la caché responde aunque no haya red. La instantánea actualiza lo guardado y nunca pisa el borrador |
| 5 | Paciente → `LogScreen` → `useDailyLog` | Anota sus valores; `withValue` crea un día nuevo sin mutar el anterior y `DraftStore` lo guarda |
| 6 | `useDailyLog` → `DayStore` → `LocalDb` | Toca «Guardar»: `save(día)` anota el día en el diario de `KeyValue` y escribe el documento con la fecha como id, su `updatedAt` y su `deviceId`, sin esperar a la red |
| 7 | Caché → `useDailyLog` | El día vuelve marcado como pendiente de subir: `save-status` da «Guardado en el celular · se sube con conexión», el borrador se borra y `day-level` pinta el día |
| 8 | Alternativa: la app se cierra | La escritura queda en la caché persistente. Al reabrir, `DayStore` compara el diario con lo que dice el servidor y sabe si se aceptó o se rechazó |
| 9 | Caché → Firestore en la nube | Al volver la red, y con la copia en la nube activa, el SDK sube la escritura él solo |
| 10 | Alternativa: el servidor acepta | La instantánea llega sin pendientes, el estado pasa a «Subido» y el diario se limpia |
| 11 | Alternativa: el servidor rechaza | Por las reglas de seguridad: el estado pasa a «No se pudo subir», el botón dice «Intentar otra vez» y el día vuelve al borrador. Si dos celulares cambian el mismo día, no hay rechazo: gana la última escritura |
| 12 | `useWidgetInside` → `WidgetBridge` | Al cambiar los días registrados, la raíz de la app refresca el widget con si hoy ya se registró |

Si anotó un dolor de 6 a 10 o una visita a urgencias, el inicio lo lee del mismo día y sube la tarjeta
de urgencias al primer lugar (alternativa 4b); el registro no tiene que avisar a nadie.

---

## 6. Código de referencia

Son extractos del código de `tecnologia/app/src/`, con los comentarios traducidos. Donde dice `// …`
se omitió una parte del archivo.

### 6.1 Reglas · el día y su estado

```ts
// features/daily-log/daily-entry.ts
export type LocalDate = string; // AAAA-MM-DD, en la zona horaria del celular
export type FieldValue = number | boolean | string;

export type DailyEntry = {
  readonly entryDate: LocalDate;
  readonly symptoms: 'none' | 'some' | null; // null: todavía no respondió
  readonly values: Readonly<Record<string, FieldValue>>;
  readonly mood: number | null; // 1 «Muy mal» … 5 «Muy bien»
  readonly erVisit: boolean;
  readonly hospitalStay: boolean;
  readonly period: boolean;
  readonly notes: Readonly<Record<string, string>>; // una nota por campo propio, para ese día
  readonly conditions: Readonly<Record<string, 'none' | 'some'>>; // la respuesta de cada otra enfermedad
};

// …

// Un día cuenta como registrado cuando la persona respondió; el total solo baja al borrar (RF-12).
// La respuesta de otra enfermedad también cuenta, sin darle color al día.
export function isLogged(day: DailyEntry): boolean {
  return day.symptoms !== null || Object.keys(day.conditions).length > 0;
}
```

```ts
// features/daily-log/save-status.ts
export type SaveStatus = 'empty' | 'unsaved' | 'phone-only' | 'saved-on-phone' | 'uploaded' | 'rejected';

// Guardado en el celular no es lo mismo que aceptado por el servidor (RNF-14). Sin la copia en la
// nube no se va a subir nada, así que el estado nunca lo promete (EQ-02).
export function saveStatus(
  saved: DailyEntry | null,
  draft: DailyEntry | null,
  pendingUpload: boolean,
  rejected: boolean,
  cloudEnabled: boolean,
): SaveStatus {
  if (rejected) return 'rejected';
  if (draft) return 'unsaved';
  if (!saved) return 'empty';
  if (!cloudEnabled) return 'phone-only';
  return pendingUpload ? 'saved-on-phone' : 'uploaded';
}
```

`day-level.ts` sigue el mismo molde: cuenta los síntomas anotados del tipo, de un tipo anterior y los
propios, y da «Pocos» con 1 o 2, «Algunos» con 3 o 4 y «Muchos» con 5 o más (RF-19).

### 6.2 Plataforma · el contrato y su adaptador

```ts
// platform/local-db.ts
export type Unsubscribe = () => void;
export type DocMeta = { pendingUpload: boolean; fromCache: boolean };
export type ServerResult = 'accepted' | 'rejected';

// La escritura ocurre en el celular al instante; `server` contesta cuando el servidor la acepta o la rechaza.
export type WriteResult = { server: Promise<ServerResult> };

export type LocalDb = {
  observeDoc<T>(path: string, listener: (data: T | null, meta: DocMeta) => void, onError: (error: Error) => void): Unsubscribe;
  observeCollection<T>(path: string, listener: (docs: ReadonlyMap<string, T>, meta: DocMeta) => void, onError: (error: Error) => void): Unsubscribe;
  set<T extends object>(path: string, data: T): WriteResult;
  remove(path: string): WriteResult;
};
```

```ts
// platform/local-db.firestore.ts
import { collection, deleteDoc, doc, onSnapshot, setDoc, type Firestore } from '@react-native-firebase/firestore';

// La promesa no se resuelve hasta que el servidor confirma; sin red puede tardar mucho.
const answer = (write: Promise<void>) => ({
  server: write.then(
    (): ServerResult => 'accepted',
    (): ServerResult => 'rejected',
  ),
});

export function createFirestoreLocalDb(db: Firestore): LocalDb {
  return {
    observeDoc<T>(path: string, listener: (data: T | null, meta: DocMeta) => void, onError: (error: Error) => void) {
      return onSnapshot(
        doc(db, path),
        { includeMetadataChanges: true },
        (snap) => listener(snap.exists() ? (snap.data() as T) : null, { pendingUpload: snap.metadata.hasPendingWrites, fromCache: snap.metadata.fromCache }),
        onError,
      );
    },
    // … observeCollection, igual sobre una colección
    set: (path, data) => answer(setDoc(doc(db, path), data)),
    remove: (path) => answer(deleteDoc(doc(db, path))),
  };
}
```

El doble en memoria (`local-db.memory.ts`) cumple el mismo contrato. Tiene `goOnline()` para simular
que vuelve la red, como hace Firestore, y `rejectNext()` para simular un rechazo de las reglas. Solo
guarda datos sintéticos.

### 6.3 Store · el día como documento

```ts
// features/daily-log/day-store.ts
// El documento dice también cuándo y en qué celular cambió, así gana el celular más reciente (RNF-14).
type StoredDay = StoredEntry & { updatedAt: number; deviceId: string };

export function createDayStore(db: LocalDb, kv: KeyValue, uid: string, deviceId: string, now: () => number) {
  const days = `patients/${uid}/days`;
  const path = (date: LocalDate) => `${days}/${date}`;
  const journal = (date: LocalDate) => `journal.days.${date}`;

  // Tras un reinicio se pierde la promesa de la escritura: el diario dice si el servidor guardó lo escrito.
  const reconcile = (date: LocalDate, stored: StoredDay | null, meta: DocMeta) => {
    const written = kv.get<StoredDay>(journal(date));
    if (!written || meta.pendingUpload || meta.fromCache) return { result: 'none', written: null };
    kv.remove(journal(date));
    const kept = stored !== null && stored.updatedAt === written.updatedAt && stored.deviceId === written.deviceId;
    return { result: kept ? 'accepted' : 'rejected', written: toEntry(written) };
  };

  // La fecha es el id: guardar dos veces el mismo día deja un solo día (ADR-001).
  const save = (day: DailyEntry): Promise<ServerResult> => {
    const stored: StoredDay = { ...day, updatedAt: now(), deviceId };
    kv.set(journal(day.entryDate), stored); // por si la app se cierra antes de subir
    return db.set(path(day.entryDate), stored).server;
  };
  // … observeDay, que entrega cada instantánea con el resultado de reconcile, y los borrados
}
```

`draft-store.ts` sigue el mismo molde sobre `KeyValue`, con `load(fecha)`, `save(fecha, día)` y
`clear(fecha)`, en la clave `draft.days.{fecha}`.

### 6.4 ViewModel · el estado y los comandos del día

```ts
// features/daily-log/use-daily-log.ts
export function useDailyLog(date: LocalDate) {
  const { localDb, keyValue, content, session, clock, cloudSync } = useServices();
  const { type } = useProfile(); // un cambio de tipo, desde Perfil, vuelve a pintar el registro con los campos nuevos
  const days = useMemo(() => createDayStore(localDb, keyValue, session.uid(), session.deviceId(), clock.now), [localDb, keyValue, session, clock]);
  const drafts = useMemo(() => createDraftStore(keyValue), [keyValue]);

  // … el estado: la instantánea de la fecha, el rechazo y el borrador, que vive en KeyValue

  // La instantánea actualiza lo guardado; el borrador de la persona nunca se toca.
  useEffect(
    () =>
      days.observeDay(
        date,
        (day, meta, reconciled) => {
          setSnapshot({ date, day, pendingUpload: meta.pendingUpload });
          if (reconciled.result === 'rejected' && reconciled.written) {
            keepAsDraft(reconciled.written); // rechazado con la app cerrada: vuelve al borrador
            setRejectedOn(date);
          }
        },
        () => setLoadFailed(true),
      ),
    [days, drafts, date],
  );

  const current = draft ?? saved ?? emptyDay(date);
  const log = useMemo(() => content.logFor(type), [content, type]); // los campos del tipo (RF-16)

  const persist = (day: DailyEntry) => {
    const on = day.entryDate;
    setRejectedOn(null);
    dropDraft(on);
    void days.save(clean(day)).then((result) => {
      if (result === 'rejected') {
        keepAsDraft(day); // el día vuelve al borrador para intentar otra vez
        setRejectedOn(on);
      }
    });
  };

  return {
    layout,
    day: current,
    level: dayLevel(saved, symptomCodes),
    status: saveStatus(saved, draft, pendingUpload, rejected, cloudSync.isEnabled()),
    setValue: (code: string, value: FieldValue | null) => edit(withValue(current, code, value, !notSymptoms.has(code))),
    save: () => persist(current),
    // … el ánimo, «Sin síntomas» y «Deshacer», las marcas, el periodo, las notas y las otras enfermedades
  };
}
```

«Deshacer» después de «Sin síntomas» (RF-12) vuelve al día que había antes, con el mismo molde. Los
campos propios (RF-17) llegan de `useOwnFields()` y se suman a los del tipo.

### 6.5 Pantalla

```tsx
// features/daily-log/log-screen.tsx
// El «registro» del prototipo: la semana y el mes, el día elegido, sus marcas, el ánimo, la luz en los
// tipos de piel, los síntomas y la barra de guardado. El registro nunca interpreta (RNF-07).
export function LogScreen({ doses, firstDay }: { doses?: (date: string) => ReactNode; firstDay?: ReactNode }) {
  const vm = useLogScreen(); // la única lógica que la pantalla conoce
  // … pinta WeekStrip, los bloques de log-blocks.tsx y SaveBar con el estado de vm
}
```

`SaveBar` traduce cada estado a un texto, sin depender del color: «Sin registrar», «Sin guardar»,
«Guardado en el celular», «Guardado en el celular · se sube con conexión», «Subido» o «No se pudo
subir». Tras un rechazo, el botón pasa de «Guardar» a «Intentar otra vez».

### 6.6 Raíz de composición

El contrato y la raíz van en archivos distintos. El ViewModel importa el contrato, que solo conoce
interfaces, y nunca la raíz, que es la única que conoce Firestore y MMKV. `Services` reúne los 22
contratos (`platform/use-services.ts`).

```tsx
// platform/services.tsx
function createNativeServices(): Services {
  const keyValue = createMmkvKeyValue();
  const db = getFirestore();
  // Primero, antes de que nada escriba: sin autorización la red de Firestore queda apagada (EQ-02).
  const cloudSync = createFirestoreCloudSync(db, keyValue);
  const session = createFirebaseSession(keyValue, authConfig, db); // Identity Platform: Google y enlace por correo (ADR-006)
  const localDb = createFirestoreLocalDb(db); // la caché persistente viene encendida (ADR-001)
  // Aparte del almacén de arriba, cuya red está apagada sin la copia en la nube (ADR-009).
  const teamDb = createHttpTeamDb({ /* … */ });
  return {
    mode: 'native',
    localDb,
    cloudSync,
    keyValue,
    content: createMemoryContentSource(), // el contenido sintético, dentro de la app (ADR-004)
    session,
    // … la luz y la cuenta por el servicio de PorphyApp, las fotos, los celulares, los avisos y el widget
    remoteConfig: createFirestoreRemoteConfig(teamDb, keyValue),
    teamDb,
  };
}

// Raíz de composición: el único lugar que elige las implementaciones concretas.
// Las pruebas pasan `services` con los dobles en memoria; la app nunca lo hace.
export function ServicesProvider({ services, children }: { services?: Services; children: ReactNode }) {
  const value = useMemo<Services>(() => services ?? chooseServices(), [services]);
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}
```

`chooseServices()` usa los adaptadores nativos cuando la compilación tiene Firebase. Una compilación
fuera de desarrollo sin el almacén nativo falla de forma visible: nunca usa un doble en silencio. El
proveedor se monta una sola vez, en la ruta raíz (`app/_layout.tsx`). En las pruebas, la pantalla o el
ViewModel se montan dentro de un `ServicesProvider` con los dobles de `services.memory.ts` y un perfil
sintético de cada uno de los once perfiles, sin celular y sin Firebase (AC07).

---

## 7. Pruebas

El registro diario tiene 16 archivos de pruebas en `features/daily-log/`. Jest prueba las reglas
(`daily-entry.test.ts`, `calendar.test.ts`, `save-progress.test.ts`) y, con React Native Testing
Library, el ViewModel, los stores y la pantalla con los dobles (`use-daily-log.test.tsx`,
`day-store.test.ts`, `log-screen.test.tsx`): sin conexión, al volver con `goOnline()`, ante un rechazo
con `rejectNext()` y al recuperar un borrador, con la copia en la nube encendida y apagada, en los
once perfiles.

Las reglas de Firestore se prueban aparte, en el emulador (`tecnologia/firebase/firestore.rules.test.js`):
el dueño lee y escribe lo suyo, nadie más lo lee ni lo cambia, nada fuera de las colecciones
permitidas se acepta, un día debe tener la fecha de su id, `updatedAt` y `deviceId`, y un celular
cerrado no escribe días.

Los dobles no prueban que Firestore conserve los datos al cerrar la app: eso se comprobó en el celular
de prueba, también en modo avión.

La [verificación de calidad](verificacion-de-calidad.md) detalla el resto de pruebas.

## Fuentes

1. Firebase. *Access data offline* (Cloud Firestore). https://firebase.google.com/docs/firestore/manage-data/enable-offline
2. Firebase. *Get realtime updates* (eventos para cambios locales y `hasPendingWrites`). https://firebase.google.com/docs/firestore/query-data/listen
3. Expo. *Expo Router: core concepts* (`src/app` solo para rutas). https://docs.expo.dev/router/basics/core-concepts/
4. React. *Reusing Logic with Custom Hooks*. https://react.dev/learn/reusing-logic-with-custom-hooks
