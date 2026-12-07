# Nivel 3 · Diagrama de componentes

> **Proyecto:** PorphyApp · **Contenedores detallados:** aplicación móvil y servicio de datos del paciente  
> **Modelo:** C4 · Nivel 3 de 4 · **Versión:** 2.0

---

## 1. Objetivo

Mostrar los componentes de los dos contenedores con más lógica, la aplicación móvil y el servicio de
datos del paciente: qué hace cada uno, con qué se comunica y en qué carpeta del código está.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿Qué piezas hay dentro de la app y del servicio de datos, y cómo se reparten el trabajo? |
| Audiencia | El equipo técnico |
| Qué es un componente | Un grupo de código con una responsabilidad clara. En la app, una funcionalidad con su pantalla y su ViewModel, o una pieza de la plataforma |
| Nivel anterior | `Nivel2-DiagramadeContenedores.md` |
| Siguiente nivel | `Nivel4-DiagramadeCodigo.md` |

---

## 2. Diagrama

### 2.1 Aplicación móvil

![Nivel 3 · Componentes de la aplicación móvil](../../img/nivel3-app.png)

> Archivo editable: `img/fuentes-svg/nivel3-app.drawio`

### 2.2 Servicio de datos del paciente

![Nivel 3 · Componentes del servicio de datos del paciente](../../img/nivel3-datos-paciente.png)

> Archivo editable: `img/fuentes-svg/nivel3-datos-paciente.drawio`

---

## 3. Componentes

### 3.1 Aplicación móvil

**Funcionalidades.** Cada una tiene su pantalla, su ViewModel, sus reglas y sus stores.

| Componente | Responsabilidad | Funcionalidades principales | Carpeta en el código |
|---|---|---|---|
| **Acceso y perfil** | Entrar, registrarse y mantener los datos | Acceso con Google, Apple o enlace (en la primera versión, Google y el enlace); alta en dos pasos con tipo o familia, paciente o cuidador y datos personales; aceptar la política y los términos y autorizar la copia en la nube; cambiar de teléfono; borrar la cuenta; claro u oscuro (RF-01 a RF-10, RF-37, RF-48) | `features/sign-in`, `features/onboarding`, `features/legal` y `features/access-profile` |
| **Inicio** | Dar el dato útil del día | Tarjeta «Hoy» y total de días registrados (RF-12) | `features/home` |
| **Registro diario** | Anotar el día | Síntomas, ánimo, campos propios, días pasados, calendario, urgencias u hospital (RF-14 a RF-19) | `features/daily-log` |
| **Registro de piel** | Seguir una lesión | Zona, causa, palabras del tipo, fotos fuera de la galería y su consentimiento (RF-22, RF-23, RF-47) | `features/skin-log` |
| **Tratamientos y tomas** | Llevar los tratamientos | Pautas, tomas, estados y recordatorios (RF-25) | `features/care` |
| **Tarjeta de urgencias** | Identificar a la persona en una emergencia | La tarjeta completa, su acceso rápido y el botón de emergencia con confirmación (RF-27, RF-29) | `features/emergency-card` |
| **Compartir y exportar** | Sacar la información del teléfono | La tarjeta en PDF o por correo y todo el registro (RF-28, RF-46) | `features/share-export` |
| **Luz del día** | Mostrar la luz según el tipo | Lectura con su fuente y su hora (RF-13, RF-24) | `features/daylight` |
| **Consulta de fármacos** | Buscar un medicamento | Clasificación según la Porphyria Drug List, sin conexión (RF-30) | `features/drug-check` |
| **Contenido y procedencia** | Mostrar la información del tipo y mantener el paquete al día | Textos y vídeos con fuente y fecha, acceso a porphyria.lat, descarga y activación del paquete, versión mínima (RF-11, RF-33, RF-41, RF-44, RF-45) | `features/clinical-content` |
| **Eventos y opinión** | Participar | Eventos, inscripción y opinión sobre la app (RF-31, RF-32, RF-34) | `features/community` |
| **Avisos** | Avisar sin juzgar | Recordatorios, avisos propios, avisos de corrección y lo programado (RF-20, RF-21, RF-35, RF-36, RF-42) | `features/notifications` |
| **Widget** | Llegar al registro desde la pantalla de inicio | Abre el registro y dice si hoy ya se anotó (RF-50) | `features/widget` |

**Proyecciones.** Se montan en la raíz de la app y observan los datos.

| Componente | Responsabilidad | Carpeta en el código |
|---|---|---|
| **Proyección de la tarjeta** | Recalcular la tarjeta cuando cambian el perfil, el registro o los tratamientos, y guardar una copia para abrirla sin esperar | `features/emergency-card` |
| **Proyección del widget** | Guardar si hoy ya se registró para que el widget lo lea | `features/widget` |

**Compartido y plataforma.**

| Componente | Responsabilidad | Carpeta en el código |
|---|---|---|
| **Perfiles y país** | Los once perfiles, los campos de cada tipo, el número de emergencias, la división territorial y las fechas (RF-02, RF-03, RF-16, ADR-007) | `shared/domain` |
| **Componentes accesibles** | Botones, campos y textos que respetan la letra del sistema y no dependen del color (RNF-19) | `shared/ui` |
| **Almacén de documentos** | Leer y escribir los datos de la persona en la caché de Firestore, con su estado de subida | `platform/local-db` |
| **Copia en la nube** | Encender o apagar la red de Firestore según la autorización de la persona; sin ella, nada sale del teléfono | `platform/cloud-sync` |
| **Clave-valor** | Borradores, historial del ciclo, copia de la tarjeta y preferencias en MMKV | `platform/key-value` |
| **Fuente del paquete** | Descargar el paquete, comprobar su firma y guardarlo | `platform/content-source` |
| **Avisos del teléfono** | Programar los recordatorios y recibir el aviso de corrección | `platform/notifications` |
| **Puente del widget** | Pasar a la extensión del widget el estado de hoy | `platform/widget-bridge` |
| **Fuente de luz** | Pedir la luz al intermediario | `platform/light-source` |
| **Sesión** | Entrar y verificar la sesión con Identity Platform, con Google o con el enlace por correo | `platform/session` y `platform/email-link` |
| **Raíz de composición** | Crear los adaptadores una vez y entregarlos por React Context | `platform/services.tsx` |

### 3.2 Servicio de datos del paciente

| Componente | Responsabilidad | Funcionalidades principales | Dónde se ejecuta |
|---|---|---|---|
| **Cambio de teléfono** | Dejar un solo teléfono activo | Cierra la sesión del anterior, que deja de mostrar datos cuando se conecta (RF-09) | Cloud Functions |
| **Borrado y retención** | Borrar y caducar | Borra la cuenta en 30 días, también en copias (RF-08) | Cloud Functions |
| **Inscripción a eventos** | Apuntar a un evento | Deja constancia del envío (RF-32) | Cloud Functions |
| **Registro de auditoría** | Registrar accesos | Quién accedió o cambió qué; almacén por decidir (RNF-04) | Cloud Functions |

Las reglas de seguridad no son código de este servicio: se despliegan con Firestore y con Cloud
Storage, y validan cada lectura y escritura del teléfono. Las de Firestore dejan a cada persona leer y
escribir solo lo suyo, y exigen que un día tenga la fecha de su id, `updatedAt` y `deviceId`; si dos
teléfonos cambian el mismo día, gana la última escritura. Las de Storage solo
admiten fotos con el consentimiento registrado.

---

## 4. Relaciones entre componentes

| Origen | Destino | Descripción | Tipo de comunicación |
|---|---|---|---|
| Funcionalidades | Plataforma | Leen y guardan a través de los contratos | Llamada en la app (inyección por React Context) |
| Funcionalidades | Perfiles y país, componentes accesibles | Usan los perfiles, el país y los componentes | Llamada en la app |
| Proyecciones | Almacén de documentos | Observan el perfil, el registro y los tratamientos | Llamada en la app |
| Proyección de la tarjeta | Clave-valor | Guarda la copia de la tarjeta | Llamada en la app |
| Proyección del widget | Puente del widget | Guarda el estado de hoy | Llamada en la app |
| Raíz de composición | Plataforma | Crea los adaptadores una vez | Llamada en la app |
| Cambio de teléfono | Servicio de identidad | Revoca la sesión anterior | Interno de Google Cloud |
| Borrado y retención | Base de datos del paciente, almacén de fotos | Borra los datos | Interno de Google Cloud |
| Borrado y retención, inscripción a eventos | Servicio de avisos y correo | Piden el correo de borrado o la invitación | HTTPS |

---

## 5. Relaciones con contenedores y sistemas externos

| Componente | Destino | Descripción | Protocolo | Patrón aplicado |
|---|---|---|---|---|
| Almacén de documentos | Caché de Firestore | Lee y escribe al instante | SDK de Firestore | Adapter |
| Almacén de documentos | Servicio de datos del paciente, almacén de fotos | Pide borrar la cuenta o cerrar el teléfono anterior; sube fotos cifradas | HTTPS | Adapter |
| Clave-valor | Almacén local | Guarda valores sueltos | API de MMKV | Adapter |
| Fuente del paquete | Paquete de contenido, archivos del paquete | Descarga el paquete, comprueba la firma y guarda la versión verificada | HTTPS, sistema de archivos | Adapter |
| Sesión | Servicio de identidad | Entra con Google, Apple o enlace (en la primera versión, Google y el enlace) | HTTPS | Adapter |
| Copia en la nube | Caché de Firestore | Enciende o apaga su red | SDK de Firestore | Adapter |
| Fuente de luz | Intermediario de luz | Pide la luz del día | HTTPS | Adapter |
| Avisos del teléfono | Sistema operativo del teléfono | Programa los recordatorios | API nativa | Adapter |
| Servicio de notificaciones | Avisos del teléfono | Entrega el aviso de corrección | FCM | Observer |
| Puente del widget | Widget del registro | Comparte el estado de hoy | API nativa | Adapter |

---

## 6. Reglas

| # | Regla | Motivo |
|---|---|---|
| 1 | En la app, cada funcionalidad tiene su pantalla y su ViewModel, y la pantalla solo conoce a su ViewModel | Separar lo que se ve de las reglas (ADR-002) |
| 2 | Ninguna funcionalidad habla con un almacén o un servicio por su cuenta: todas pasan por los contratos de la plataforma | Solo una parte del código sale hacia el almacén y los servicios (DA02) |
| 3 | Solo los adaptadores de la plataforma importan los SDK nativos | Probar todo lo demás sin teléfono (DA07) |
| 4 | Las reglas viven en funciones puras, en cada funcionalidad o en `shared/domain` | Probarlas en los once perfiles sin teléfono (DA07) |
| 5 | Una funcionalidad solo usa otra a través de su `index.ts` | Que cambiar una no rompa otra |

---
