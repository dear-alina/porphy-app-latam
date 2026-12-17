# PorphyApp — MVVM por funcionalidades en Expo

Curso: **IS-488 Arquitectura de Software** · UNSCH · Semestre 2026-II

Proyecto generado con [Expo](https://docs.expo.dev) SDK 58 (React Native y TypeScript).
La funcionalidad de ejemplo es el **registro diario**: la persona anota cómo se siente y el día se
guarda al instante en el celular, con o sin conexión. Sigue el diseño de
`docs/03-diseño-de-software/diseño-interno/diseño-interno-de-modulos.md` (ADR-001 y ADR-002).

---

## Puesta en marcha

```bash
npm install
npm run web        # la app en el navegador
npm test           # pruebas de las reglas, del ViewModel y de la pantalla
npm run verify     # tipos, linter y pruebas
```

No necesita base de datos, credenciales ni conexión a internet. En el navegador, en Expo Go o en una
compilación sin Firebase, la app usa los dobles en memoria con datos sintéticos y lo dice en pantalla:
«Modo de demostración: los datos no se guardan al cerrar la app». Una compilación de producción sin
el almacén del celular no arranca, para que nunca guarde en memoria sin avisar.

---

## Las piezas

```
src/
│
├── app/                              ← RUTAS. Solo montan la pantalla.
│   ├── _layout.tsx                       monta la raíz de composición
│   └── (app)/log.tsx
│
├── features/                         ← FUNCIONALIDADES
│   ├── daily-log/
│   │   ├── log-screen.tsx                PANTALLA: solo conoce a su ViewModel
│   │   ├── week-strip.tsx · field-row.tsx · save-bar.tsx
│   │   ├── use-daily-log.ts              VIEWMODEL: el día, el borrador y los comandos
│   │   ├── daily-entry.ts                REGLAS: el día y sus cambios
│   │   ├── day-level.ts                  REGLAS: el color y el número del día
│   │   ├── log-layout.ts                 REGLAS: los campos del tipo
│   │   ├── save-status.ts                REGLAS: los cuatro estados del guardado
│   │   ├── day-store.ts                  STORE: el día como documento
│   │   ├── draft-store.ts                STORE: el borrador mientras se escribe
│   │   └── index.ts                      lo que otras funcionalidades pueden usar
│   └── access-profile/
│       ├── profile-store.ts
│       └── index.ts                      useProfile()
│
├── shared/
│   ├── domain/profile.ts             ← los once perfiles y los tipos de campo
│   └── ui/theme.ts                   ← colores comunes
│
└── platform/                         ← LO ÚNICO QUE TOCA EL CELULAR
    ├── local-db.ts                       contrato del almacén de documentos
    ├── local-db.firestore.ts             con la caché de Firestore
    ├── local-db.memory.ts                doble en memoria
    ├── key-value.ts · .mmkv.ts · .memory.ts
    ├── content-source.ts · .memory.ts    paquete de contenido (solo lectura)
    ├── session.ts · clock.ts
    ├── use-services.ts                   contrato de la inyección: useServices()
    ├── services.tsx                      RAÍZ DE COMPOSICIÓN
    └── services.memory.ts                los dobles juntos, para pruebas y demostración
```

---

## Los cinco puntos clave

### 1. Las reglas no conocen React

Abra `features/daily-log/day-level.ts`: no importa React, Expo ni Firebase. La regla del color del
día (0, 1–2, 3–5 y 6–10 en rojo) sería verdad con cualquier tecnología.

### 2. La pantalla solo conoce a su ViewModel

Abra `features/daily-log/log-screen.tsx`. Su única dependencia de lógica es `useDailyLog(date)`: no
calcula el color ni toca Firestore.

### 3. El ViewModel recibe contratos, no Firestore

Abra `features/daily-log/use-daily-log.ts`. Pide los servicios con `useServices()`, que devuelve
**contratos**. No sabe si detrás hay Firestore o un doble en memoria.

### 4. Guardado en el celular no es lo mismo que subido

El ViewModel distingue «Sin guardar», «Guardado en el celular», «Subido» y «No se pudo subir». El borrador se guarda mientras se escribe y nunca lo pisa un cambio que llega del
servidor. Si el servidor rechaza el día, incluso después de cerrar y reabrir la app, el día vuelve al
borrador para reintentar.

### 5. La raíz de composición

Abra `platform/services.tsx`. Es el **único** archivo que elige qué implementación se usa. Pasar de
memoria a Firestore no cambia ni la pantalla, ni el ViewModel, ni las reglas.

---

## La demostración

```bash
npm test
npm run lint
```

Las pruebas montan el ViewModel con los dobles en memoria, sin celular y sin Firebase. Comprueban
que el día se guarda sin conexión, que se sube cuando vuelve la red, que un rechazo se muestra como
rechazo, que el borrador sobrevive a cerrar la app y que un cambio del servidor no pisa lo que la
persona escribe.

El linter hace cumplir las reglas de dependencia:

1. Una pantalla solo importa su ViewModel y `shared/ui`.
2. Un ViewModel importa las reglas y los stores de su funcionalidad, `shared/domain` y los contratos de `platform/`.
3. Las reglas no importan React, Expo ni Firebase.
4. Una funcionalidad solo usa otra a través de su `index.ts`.
5. Solo los adaptadores de `platform/` importan los SDK nativos.
6. Nada importa las rutas de `src/app/`.

Lo que los dobles no pueden comprobar se prueba en un celular real. Los flujos de Maestro de
[`.maestro/`](.maestro/) guardan un día en modo avión, ven «Subido» al volver la red y abren la tarjeta
sin conexión. Que la caché de Firestore conserva una escritura pendiente después de cerrar la app, los
tiempos y la letra grande se revisaron a mano en el celular de prueba. Los resultados están en
[`docs/05-validacion`](../../docs/05-validacion/resultados-de-las-pruebas.md).

---

## Flujo de «Guardar el día»

```
LogScreen
   ├─► vm.setValue(campo, valor)
   │      ├─► withValue(borrador, campo, valor) ........ REGLA
   │      └─► draftStore.save(fecha, borrador) ......... el borrador queda en el celular
   └─► vm.save()
          └─► dayStore.save(día) ....................... STORE
                 ├─► diario de pendientes (KeyValue)
                 └─► LocalDb.set → caché de Firestore, sin esperar a la red
   ◄── el día vuelve por dayStore.observeDay()
          ├─► saveStatus(...) .......................... «Guardado en el celular»
          └─► dayLevel(día, dolor) ..................... REGLA
   ◄── al volver la red: «Subido» o «No se pudo subir»
```

El ViewModel decide **el orden de los pasos**.
Las reglas deciden **qué es válido**.
Los contratos ocultan **con qué tecnología** se guarda.
