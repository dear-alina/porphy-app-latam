# Nivel 3 · Diagrama de componentes

> **Proyecto:** PorphyApp · **Contenedores detallados:** app móvil y Servicio de PorphyApp  
> **Modelo:** C4 · Nivel 3 de 4 · **Versión:** 3.0

---

## 1. Objetivo

Mostrar los componentes de los dos contenedores con más lógica, la app móvil y el Servicio de PorphyApp:
qué hace cada uno, con qué se comunica y en qué carpeta del código está.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿Qué piezas hay dentro de la app y del servicio, y cómo se reparten el trabajo? |
| Audiencia | El equipo técnico |
| Qué es un componente | Un grupo de código con una responsabilidad clara. En la app, una funcionalidad con su pantalla y su ViewModel, o una pieza de la plataforma. En el servicio, una ruta o una pieza que la ruta usa |
| Nivel anterior | `Nivel2-DiagramadeContenedores.md` |
| Siguiente nivel | `Nivel4-DiagramadeCodigo.md` |

---

## 2. Diagrama

### 2.1 App móvil

![Nivel 3 · Componentes de la app móvil](../../img/nivel3-app.png)

> Archivo editable: `img/fuentes-svg/nivel3-app.drawio`

### 2.2 Servicio de PorphyApp

![Nivel 3 · Componentes del Servicio de PorphyApp](../../img/nivel3-servicio.png)

> Archivo editable: `img/fuentes-svg/nivel3-servicio.drawio`

---

## 3. Componentes

### 3.1 App móvil (`tecnologia/app/src/`)

**Navegación.** Expo Router, en `app/`: las rutas, las cuatro pestañas (Inicio, Registro, Cuidados y Perfil, en
`app/(app)/`), las pantallas fuera de las pestañas y la puerta de la versión mínima (`update-required.tsx`).

**Funcionalidades.** Cada una es una carpeta de `features/` con su pantalla, su ViewModel, sus reglas y sus stores.

| Componente | Responsabilidad | Requisitos | Carpeta en el código |
|---|---|---|---|
| **Acceso y alta** | Entrar con Google o con el enlace por correo; alta con tipo, paciente o cuidador y datos personales; aceptar la política y los términos | RF-01 a RF-03, RF-05, RF-06, RF-48 | `features/sign-in`, `features/onboarding`, `features/legal` |
| **Inicio** | La tarjeta «Hoy» y el total de días registrados | RF-12 | `features/home` |
| **Registro diario** | Síntomas, ánimo, campos propios, días pasados, urgencias u hospital, lesiones de la piel | RF-14 a RF-19, RF-22, RF-23 | `features/daily-log` |
| **Cuidados** | Tratamientos, tomas y sus estados | RF-25 | `features/care` |
| **Avisos** | Recordatorios y avisos propios, con un máximo de 3 al día | RF-20, RF-21, RF-35, RF-36 | `features/notifications` |
| **Tarjeta de urgencias** | La tarjeta, su acceso rápido, compartirla y el botón de emergencia con confirmación | RF-27, RF-29, RF-46 | `features/emergency-card` |
| **Exportación** | Todo el registro en un `.zip` | RF-28 | `features/record-export` |
| **Luz del día** | Lectura de la luz con su fuente y su hora | RF-13, RF-24 | `features/light` |
| **Fármacos** | Buscar un medicamento en la lista, sin conexión | RF-30 | `features/drugs` |
| **Mi porfiria** | La información del tipo, con fuente y fecha, sus vídeos y el acceso a porfiria.lat | RF-11, RF-33, RF-44 | `features/my-porphyria` |
| **Comunidad y opinión** | Encuentros, inscripción y opinión sobre la app | RF-31, RF-32, RF-34 | `features/community` |
| **Perfil y cuenta** | Datos de la persona, cambio de tipo, copia en la nube, fotos en la nube, celulares, claro u oscuro, cerrar sesión y borrar la cuenta | RF-04, RF-06 a RF-10, RF-37, RF-47 | `features/profile`, `features/access-profile` |
| **Widget** | Llegar al registro desde la pantalla de inicio | RF-50 | `features/widget` |
| **Actualización obligatoria** | Pedir actualizar cuando la versión instalada es menor que la mínima, y mostrar las correcciones | RF-41, RF-42, RF-45 | `features/app-update` |

La tarjeta de urgencias no guarda una copia: `card-rows.ts` la arma con una función pura a partir del perfil,
el registro y los tratamientos cada vez que se abre. El widget se actualiza desde la raíz de la app:
`useWidgetInside()` (`features/widget/use-widget-sync.ts`), montado en `app/_layout.tsx`, observa los días
registrados y le pasa al widget si hoy ya se registró.

**Compartido** (`shared/`).

| Componente | Responsabilidad | Carpeta en el código |
|---|---|---|
| **Dominio** | Tipos, los once perfiles, fechas, horas y límites de cada campo (RF-02, RF-03, RF-16) | `shared/domain` |
| **Componentes de pantalla** | Tema claro y oscuro, formularios, hojas y avisos que respetan la letra del sistema (RNF-19) | `shared/ui` |

**Plataforma** (`platform/`). Cada contrato tiene un adaptador nativo y un doble en memoria.

| Componente | Contratos | Adaptadores nativos | Destino |
|---|---|---|---|
| **Raíz de composición** | `Services` (`use-services.ts`) | `services.tsx`: elige los adaptadores una vez, nativos o dobles en memoria | Todas las funcionalidades, por React Context |
| **Contenido y reloj** | `ContentSource`, `Clock` | `content-source.memory.ts`: el contenido sintético dentro de la app | — |
| **Almacenes del celular** | `LocalDb`, `KeyValue`, archivos de `Camera` | `local-db.firestore.ts`, `key-value.mmkv.ts`, `camera.expo.tsx` | Almacén del registro, almacén clave-valor, archivos de la app |
| **Copia y envíos a la nube** | `CloudSync`, `Devices`, `PhotoBackup`, `TeamDb`, `RemoteConfig` | `cloud-sync.firestore.ts`, `devices.firestore.ts`, `photo-backup.firebase.ts`, `team-db.http.ts`, `remote-config.firestore.ts` | Firestore (SDK y REST), Cloud Storage |
| **Servicios propios** | `LightSource`, `AccountService` | `light-source.http.ts`, `account-service.http.ts` | Servicio de PorphyApp |
| **Sesión** | `Session` | `session.firebase.ts`, con `email-link.ts` | Servicio de identidad |
| **Funciones del celular** | `Camera`, `Location`, `LocalNotifications`, `Documents`, `Phone`, `Browser`, `Video`, `AppInfo`, `WidgetBridge` | `.expo`, `.native` y `.android` (`widget-bridge.android.tsx`) | Sistema operativo, widget del registro, Firebase Hosting (vídeos) |

### 3.2 Servicio de PorphyApp (`tecnologia/servicios/src/`)

| Componente | Responsabilidad | Archivo |
|---|---|---|
| **Control de sesión** | Exige el token en cada ruta `/v1` y deja el uid solo para esa petición; sin token válido responde 401 | `auth.ts` (`requireSession`) |
| **Ruta de luz** | `GET /v1/luz`: redondea la latitud y la longitud a 0,1° (unos 10 km) antes de usarlas | `light/route.ts`, `light/cell.ts` |
| **Caché de luz** | Guarda en memoria cada celda y fecha por 15 minutos; consulta a Open-Meteo solo si no la tiene | `light/cache.ts`, `light/open-meteo.ts` |
| **Ruta de borrado** | `POST /v1/cuenta/borrado`: responde 200 solo si todo se borró; si algo falla, 503 y el celular puede reintentar | `account/route.ts` |
| **Ruta de celulares** | `POST /v1/sesiones/cerrar-anteriores`: cierra los otros celulares, o solo uno, nunca el que llama | `devices/route.ts` |
| **Administración de la cuenta** | Con el Admin SDK, borra en orden Firestore, Storage y Auth, y marca `closedAt` en los otros celulares | `account/firebase-admin.ts` |

El contrato de las tres rutas está en [`tecnologia/servicios/openapi.yaml`](../../tecnologia/servicios/openapi.yaml).
`app.ts` monta las rutas detrás del control de sesión.

Las reglas de seguridad no son código de este servicio, y el Admin SDK no pasa por ellas. Se despliegan con
Firestore y con Cloud Storage y validan cada lectura y escritura del celular: cada persona solo lee y escribe
lo suyo; un día debe tener la fecha de su id, `updatedAt`, `deviceId` y venir de un celular sin cerrar;
`closedAt` solo lo escribe el servicio; las fotos solo se guardan cifradas y hasta 10 MB.

---

## 4. Relaciones entre componentes

| Origen | Destino | Descripción | Tipo de comunicación |
|---|---|---|---|
| Navegación | Funcionalidades | Abre la pantalla de cada ruta | Llamada en la app |
| Funcionalidades | Compartido | Usan el dominio y los componentes | Llamada en la app |
| Funcionalidades | Plataforma | Leen y guardan a través de los contratos | Llamada en la app (inyección por React Context) |
| Raíz de composición | Almacenes y demás adaptadores | Crea los adaptadores una vez | Llamada en la app |
| Control de sesión | Ruta de luz, de borrado y de celulares | Pasa la petición con el uid | Llamada en el servicio (Express) |
| Ruta de luz | Caché de luz | Pide la luz de hoy de la celda | Llamada en el servicio |
| Ruta de borrado | Administración de la cuenta | Borra la cuenta del uid | Llamada en el servicio |
| Ruta de celulares | Administración de la cuenta | Cierra los celulares | Llamada en el servicio |

---

## 5. Relaciones con contenedores y sistemas externos

| Componente | Destino | Descripción | Protocolo | Patrón aplicado |
|---|---|---|---|---|
| Almacenes del celular | Almacén del registro, almacén clave-valor, archivos | Lee y escribe al instante | SDK de Firestore, API de MMKV, sistema de archivos | Adapter |
| Copia y envíos a la nube | Firestore | Sincroniza con la copia activa; crea inscripciones y opiniones y lee la configuración y las correcciones | SDK de Firestore y REST | Adapter |
| Copia y envíos a la nube | Cloud Storage | Sube y baja fotos cifradas | SDK de Storage | Adapter |
| Servicios propios | Servicio de PorphyApp | Pide la luz, el borrado o el cierre | HTTPS con el token | Adapter |
| Sesión | Servicio de identidad | Entra con Google o con el enlace | SDK de Auth | Adapter |
| Funciones del celular | Sistema operativo | Cámara, marcador, avisos, documentos y navegador | API nativa | Adapter |
| Funciones del celular | Widget del registro | Pasa el estado de hoy | API nativa | Adapter |
| Funciones del celular | Firebase Hosting | Reproduce los vídeos | HTTPS | Adapter |
| Control de sesión | Identity Platform | Verifica el token | Admin SDK | — |
| Caché de luz | Open-Meteo | Consulta solo si no tiene la celda | HTTPS, JSON | Proxy con caché |
| Administración de la cuenta | Identity Platform, Firestore, Cloud Storage | Borra el usuario, `patients/{uid}` y `photos/{uid}/`, y escribe `closedAt` | Admin SDK | — |

---

## 6. Reglas

| # | Regla | Motivo |
|---|---|---|
| 1 | En la app, cada funcionalidad tiene su pantalla y su ViewModel, y la pantalla solo conoce a su ViewModel | Separar lo que se ve de las reglas (ADR-002) |
| 2 | Ninguna funcionalidad habla con un almacén o un servicio por su cuenta: todas pasan por los contratos de la plataforma | Solo una parte del código sale hacia el almacén y los servicios (DA02) |
| 3 | Solo los adaptadores de la plataforma importan los SDK nativos | Probar todo lo demás sin celular (DA07) |
| 4 | Las reglas viven en funciones puras, en cada funcionalidad o en `shared/domain` | Probarlas en los once perfiles sin celular (DA07) |
| 5 | Una funcionalidad solo usa otra a través de su `index.ts` | Que cambiar una no rompa otra |
| 6 | El servicio actúa solo sobre la cuenta del token | Que nadie pueda borrar ni cerrar la cuenta de otra persona (ADR-008) |

Las reglas 2, 3 y 5 las comprueba ESLint en cada cambio, con `import/no-restricted-paths` y
`no-restricted-imports` ([`tecnologia/app/eslint.config.js`](../../tecnologia/app/eslint.config.js)).

---
