# PorphyApp — MVVM con inyección de dependencias en Expo

Curso: **IS-488 Arquitectura de Software** · UNSCH · Semestre 2026-II

Proyecto generado con [Expo](https://docs.expo.dev) SDK 58 (React Native y TypeScript).
El módulo de ejemplo es el **registro diario**: la persona anota cómo se siente y el día se guarda al instante, con o sin conexión.

---

## Puesta en marcha

```bash
npm install
npm run web        # la app en el navegador
npm test           # pruebas del dominio, del ViewModel y de la pantalla
npm run verify     # tipos, linter y pruebas
```

No necesita base de datos, credenciales ni conexión a internet: el proyecto
arranca con repositorios en memoria y datos sintéticos.

---

## Las capas

```
src/
│
├── app/                          ← RUTAS. Solo montan la pantalla.
│   ├── _layout.tsx                   monta la raíz de composición
│   └── (app)/log.tsx
│
├── screens/log/                  ← VISTA. Solo conoce a su ViewModel.
│   ├── log-screen.tsx
│   ├── week-strip.tsx
│   ├── field-row.tsx
│   └── save-bar.tsx
│
├── hooks/                        ← VIEWMODEL
│   ├── use-log-view-model.ts         estado del día y sus comandos
│   ├── repositories.ts               el contrato de la inyección
│   └── repositories-provider.tsx     RAÍZ DE COMPOSICIÓN
│
├── domain/log/                   ← DOMINIO. No importa React ni nada.
│   ├── daily-entry.ts                el día y las funciones que lo cambian
│   ├── day-level.ts                  el color del día, en UN solo lugar
│   ├── log-layout.ts                 los campos de cada tipo de porfiria
│   └── save-state.ts                 si hay cambios sin guardar
│
└── data/                         ← DATOS. La única puerta al almacén.
    └── repositories/
        ├── day-repository.ts             la interfaz
        ├── day-repository.firestore.ts   misma interfaz, con Firestore
        ├── day-repository.memory.ts      misma interfaz, en memoria
        └── profile-repository.mmkv.ts    preferencias en el teléfono
```

---

## Los cuatro puntos clave

### 1. El dominio no conoce React

Abra `domain/log/day-level.ts`: no importa React, Expo ni Firebase. La regla
del color del día (0, 1–2, 3–5 y 6–10 en rojo) sería verdad con cualquier
tecnología.

### 2. La vista solo conoce a su ViewModel

Abra `screens/log/log-screen.tsx`. Su única dependencia de lógica es
`useLogViewModel(date)`: no calcula el color ni toca Firestore. Pinta lo que
el ViewModel le da y le avisa de lo que hace la persona.

### 3. El ViewModel recibe interfaces, no Firestore

Abra `hooks/use-log-view-model.ts`. Pide los repositorios con
`useRepositories()`, que devuelve **interfaces**. No sabe si detrás hay
Firestore o un repositorio en memoria.

### 4. La raíz de composición

Abra `hooks/repositories-provider.tsx`. Es el **único** archivo donde se elige
qué implementación se usa. Pasar de memoria a Firestore no cambia ni la vista,
ni el ViewModel, ni el dominio.

---

## La demostración

```bash
npm test
npm run lint
```

Las pruebas montan el ViewModel con repositorios en memoria, sin teléfono y sin
Firebase. Comprueban que el día se guarda sin conexión y que se sube cuando
vuelve la red.

El linter hace cumplir la regla de capas: si una pantalla importa `domain/` o
`data/`, o si el dominio importa React, `npm run lint` falla.

---

## Flujo de «Guardar el día»

```
LogScreen
   ├─► vm.setValue(campo, valor)
   │      └─► withValue(borrador, campo, valor) ...... regla del DOMINIO
   └─► vm.save()
          └─► days.saveDay(borrador) ................. INTERFAZ
                 └─► caché de Firestore, sin esperar a la red
   ◄── el día guardado vuelve por days.observeDay()
          ├─► dayLevel(día, dolor) ................... regla del DOMINIO
          └─► saveState(guardado, borrador) .......... regla del DOMINIO
```

El ViewModel decide **el orden de los pasos**.
El dominio decide **qué es válido**.
La interfaz oculta **con qué tecnología** se guarda.

