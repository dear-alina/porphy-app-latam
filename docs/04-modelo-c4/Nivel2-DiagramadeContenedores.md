# Nivel 2 · Diagrama de contenedores

> **Proyecto:** PorphyApp · **Sistema detallado:** PorphyApp  
> **Modelo:** C4 · Nivel 2 de 4 · **Versión:** 3.0

---

## 1. Objetivo

Mostrar las aplicaciones y los almacenes de datos que forman PorphyApp, la tecnología de cada uno y cómo se comunican entre ellos.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿De qué piezas está hecho PorphyApp y cómo hablan entre ellas? |
| Audiencia | El equipo técnico y quien opere los servicios |
| Qué es un contenedor | Algo que se ejecuta o guarda datos por separado: una app, un widget, un servicio, una base de datos o un almacén de archivos |
| Nivel anterior | `Nivel1-DiagramadeContextodelSistema.md` |
| Siguiente nivel | `Nivel3-Diagrama-de-Componentes.md` |

---

## 2. Diagrama

![Nivel 2 · Diagrama de contenedores](../../img/nivel2-contenedores.png)

> Archivo editable: `img/fuentes-svg/nivel2-contenedores.drawio`

Los dos límites discontinuos son el celular de la persona y el proyecto `porphyapp-latam` de Google Cloud.
Los servicios externos quedan fuera, aunque los dé el mismo proveedor. Cada flecha dice qué hace y, entre
paréntesis, con qué tecnología.

Dónde se ejecuta cada contenedor está en [Despliegue](Despliegue.md).

---

## 3. Contenedores

### 3.1 En el celular de la persona (Android)

| Contenedor | Tecnología | Responsabilidad | Datos que maneja |
|---|---|---|---|
| **App móvil** | Expo SDK 58, React Native 0.88, TypeScript | Las pantallas y su lógica, con MVVM por funcionalidades (ADR-002). Funciona sin conexión y lleva dentro el contenido clínico sintético (ADR-004) | Los de la persona |
| **Almacén del registro** | Caché persistente del SDK de Firestore (React Native Firebase) | Ser la fuente de verdad y dejar escribir sin red (ADR-001) | Perfil, días, tratamientos y lesiones |
| **Almacén clave-valor** | MMKV | Guardar lo que no se sincroniza | Borradores del alta y del día, avisos elegidos, colas de envío, la última configuración, la última luz y los ajustes |
| **Archivos de la app** | Sistema de archivos del celular | Guardar archivos fuera de la galería | Fotos de la piel, el PDF de la tarjeta y el `.zip` de la exportación |
| **Widget del registro** | Widget de Android (`react-native-android-widget`) | Decir si hoy ya se registró y abrir el registro (RF-50) | Solo «hoy se registró: sí o no» |

### 3.2 Proyecto `porphyapp-latam` (Google Cloud, `southamerica-west1`)

| Contenedor | Tecnología | Responsabilidad | Datos que maneja |
|---|---|---|---|
| **Firestore** | Base `(default)`, edición Standard, con reglas de seguridad | Guardar los datos de quien activó la copia en la nube (`patients/{uid}`), las inscripciones (`event-signups`), las opiniones (`feedback`), la configuración (`app-config/current`) y las correcciones (`corrections`) (ADR-003) | Datos de salud, cifrados en reposo |
| **Cloud Storage** | Bucket de Firebase, con reglas de seguridad | Guardar las fotos de la piel, solo con consentimiento (ADR-010) | Fotos cifradas en el celular antes de subir, en `photos/{uid}/` |
| **Servicio de PorphyApp** | Cloud Run, Node 24, Express | La luz del día, borrar la cuenta y cerrar la sesión en otros celulares (ADR-008) | Ninguno propio; la luz de cada celda, 15 minutos en memoria |
| **Firebase Hosting** | Sitio estático | Publicar la página de PorphyApp en `porphyapp.lat`, con el QR y la descarga de la APK (`/descargar`), el contrato de la API en Swagger (`/api/`) y el paso de `/v1/**` al servicio de PorphyApp. También la página del enlace de acceso, `/.well-known/assetlinks.json` y los vídeos de cada tipo (`/contenido/videos`) | Ninguno de la persona |

---

## 4. Relaciones

| Origen | Destino | Descripción | Protocolo |
|---|---|---|---|
| Paciente | App móvil | Registra su día y sus tratamientos | — |
| Personal sanitario | App móvil | Lee la tarjeta | — |
| Equipo técnico | Expo Application Services | Publica versiones | Push a `main` |
| Expo Application Services | App móvil | Entrega la APK y las actualizaciones | HTTPS |
| Equipo técnico | Firestore | Escribe la configuración y las correcciones | Consola de Firebase |
| App móvil | Almacén del registro | Lee y escribe al instante | SDK de Firestore |
| App móvil | Almacén clave-valor | Guarda borradores y colas | API de MMKV |
| App móvil | Archivos de la app | Guarda fotos y documentos | Sistema de archivos |
| App móvil ↔ Widget del registro | — | La app actualiza el estado de hoy; el widget abre el registro | API nativa |
| App móvil | Firestore | Con la copia en la nube, sincroniza al volver la red | SDK de Firestore (HTTPS) |
| App móvil | Firestore | Envía inscripciones y opiniones; lee configuración y correcciones (ADR-009) | REST, HTTPS |
| Paciente | Firebase Hosting | Abre la página de PorphyApp y descarga la APK | HTTPS |
| App móvil | Firebase Hosting | Reproduce los vídeos | HTTPS |
| Firebase Hosting | Servicio de PorphyApp | Pasa las llamadas de `/v1/**` | HTTPS |
| App móvil | Servicio de PorphyApp | Pide la luz, borrar la cuenta o cerrar otro celular | HTTPS, token de la sesión |
| App móvil | Cloud Storage | Sube y baja fotos cifradas, solo con consentimiento | SDK de Storage |
| App móvil | Servicio de identidad | Inicia sesión y renueva el token | SDK de Auth |
| App móvil | porfiria.lat | Abre sus páginas, sin datos de la persona | HTTPS |
| App móvil | Sistema operativo | Usa la cámara, el marcador, los avisos y compartir | API nativa |
| Servicio de PorphyApp | Firestore | Cierra celulares y borra los datos | Admin SDK |
| Servicio de PorphyApp | Cloud Storage | Borra las fotos | Admin SDK |
| Servicio de PorphyApp | Servicio de identidad | Verifica el token y borra el usuario | Admin SDK |
| Servicio de PorphyApp | Open-Meteo | Consulta la luz de la zona, sin la IP del celular | HTTPS |

---

## 5. Decisiones arquitectónicas reflejadas

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| El celular es la fuente de verdad y, con la copia en la nube activa, sincroniza directo con Firestore (ADR-001) | Un servidor propio por el que pase cada escritura | En una emergencia no se puede depender de la red, y el registro tiene que guardarse al instante |
| App con MVVM por funcionalidades e inyección de dependencias (ADR-002) | Pantallas que llaman al almacén por su cuenta | Solo `platform/` habla con los almacenes, y las reglas se prueban sin celular |
| Colecciones separadas con reglas propias en un solo proyecto (ADR-003) | Que la app pueda leer o cambiar lo que publica el equipo | Cada persona solo llega a lo suyo; los dos proyectos separados son de una versión posterior |
| Contenido sintético dentro de la app (ADR-004) | Esperar al paquete firmado para tener contenido | El paquete descargable es de una versión posterior; el contenido ya tiene su forma |
| Cada fuente externa detrás de su propio contrato (ADR-005) | Llamar a Open-Meteo desde el celular | El proveedor de luz no ve la IP del celular y se puede cambiar dentro del servicio |
| Identidad delegada en Identity Platform (ADR-006) | Cuentas y contraseñas propias | La app no guarda contraseñas |
| Configuración por país dentro del contenido (ADR-007) | Una versión de la app por país | Abrir un país sin tocar el código |
| Un servicio propio en Cloud Run (ADR-008) | Cloud Functions, o que el celular borre su cuenta | Un celular perdido no debe poder borrar ni cerrar sesiones; el contenedor se prueba entero con Jest |
| Lo que va a UPA y lo que publica el equipo, por REST (ADR-009) | Encender la red del SDK, o Firebase Remote Config | Sin la copia en la nube, nada de la persona debe subir por el SDK |
| Fotos cifradas en el celular (ADR-010) | Subir las fotos sin cifrar | El servidor no ve su contenido |
| EAS Update con `fingerprint` (ADR-011) | Una APK nueva por cada corrección | Las correcciones llegan sin instalar nada |

---

## 6. Seguridad entre contenedores

Qué dato sale de cada sitio, para qué y con qué autorización se ve en
[Flujos de datos sensibles](Flujos-de-datos-sensibles.md).

| Comunicación | Medida |
|---|---|
| Celular → Firestore (`patients/{uid}`) | Reglas de [`firestore.rules`](../../tecnologia/firebase/firestore.rules): cada persona solo lee y escribe lo suyo; un día debe tener la fecha de su id, `updatedAt`, `deviceId` y venir de un celular sin cerrar; si dos celulares cambian el mismo día, gana la última escritura. Sin la copia en la nube, la red del SDK queda apagada (RNF-02) |
| Celular → Firestore (`event-signups`, `feedback`) | Solo se crean, una vez; la app no los vuelve a leer. La opinión no lleva uid, correo ni nombre (ADR-009) |
| Celular → Firestore (`app-config`, `corrections`) | Solo lectura |
| Celular → Cloud Storage | Reglas de [`storage.rules`](../../tecnologia/firebase/storage.rules): solo su dueño, solo `application/octet-stream` y hasta 10 MB; las fotos se cifran con AES-256-GCM antes de subir (ADR-010) |
| Celular → Servicio de PorphyApp | Token de la sesión en `Authorization: Bearer`; sin token válido responde 401, y cada ruta actúa solo sobre la cuenta del token (ADR-008) |
| Servicio de PorphyApp → Open-Meteo | Solo la celda de 0,1° (unos 10 km), sin la IP del celular ni el uid (RNF-05) |
| App → widget | El widget solo recibe si hoy ya se registró, sin síntomas, valores ni el nombre de la porfiria (RF-50) |

---
