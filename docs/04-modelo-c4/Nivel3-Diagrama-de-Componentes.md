# Nivel 3 · Diagrama de componentes

> **Proyecto:** PorphyApp · **Contenedores detallados:** aplicación móvil, servicio de datos del paciente y consola de contenido  
> **Modelo:** C4 · Nivel 3 de 4 · **Versión:** 1.0

---

## 1. Objetivo

Mostrar los componentes de los tres contenedores con más lógica (la aplicación móvil, el servicio de datos del paciente y la consola de contenido): qué hace cada uno, con qué se comunica y en qué carpeta del código está.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿Qué piezas hay dentro de la app, del servicio de datos y de la consola, y cómo se reparten el trabajo? |
| Audiencia | El equipo de desarrollo |
| Qué es un componente | Un grupo de código con una responsabilidad clara; en la app, una funcionalidad con su vista y su ViewModel |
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

### 2.3 Consola de contenido

![Nivel 3 · Componentes de la consola de contenido](../../img/nivel3-contenido.png)

> Archivo editable: `img/fuentes-svg/nivel3-contenido.drawio`

---

## 3. Componentes

### 3.1 Aplicación móvil

| Componente | Responsabilidad | Funcionalidades principales | Carpeta en el código |
|---|---|---|---|
| **Acceso y perfil** | Entrar, registrarse y mantener los datos | Acceso con Google, Apple o enlace; paciente o cuidador; datos personales y médicos; cambiar de teléfono; borrar la cuenta; claro u oscuro; aceptar la política (RF-01, RF-05, RF-06, RF-07, RF-08, RF-09, RF-10, RF-37, RF-48) | `screens/profile`, `hooks/`, `domain/onboarding` |
| **Configuración por tipo** | Adaptar la app al tipo de porfiria | Elegir y corregir el tipo o la familia; campos de registro del tipo (RF-02, RF-03, RF-04, RF-16) | `domain/content` |
| **Configuración por país** | Aplicar lo que cambia por país | Número de emergencias, división territorial y fuentes (ADR-007) | `domain/content` |
| **Inicio** | Dar el dato útil del día | Tarjeta «Hoy» y total de días registrados (RF-12) | `screens/home` |
| **Registro diario** | Anotar el día | Síntomas, ánimo, campos propios, días pasados, calendario, urgencias u hospital (RF-14, RF-15, RF-17, RF-18, RF-19) | `screens/log`, `domain/log` |
| **Registro de piel** | Seguir una lesión | Zona, causa, palabras del tipo, fotos fuera de la galería y su consentimiento (RF-22, RF-23, RF-47) | `screens/log`, `data/photos` |
| **Mis patrones** | Ver lo registrado en el tiempo | Síntoma, periodo, gráfico o lista, coincidencias sin interpretar (RF-49) | `screens/patterns` |
| **Tratamientos y tomas** | Llevar los tratamientos | Pautas, tomas, estados y recordatorios (RF-25) | `screens/care`, `domain/care` |
| **Tarjeta de urgencias** | Identificar a la persona en una emergencia | Lo esencial con el teléfono bloqueado, la tarjeta completa y el botón de emergencia (RF-26, RF-27, RF-29) | `screens/emergency-card`, `domain/er-card.ts` |
| **Compartir y exportar** | Sacar la información del teléfono | La tarjeta en PDF o por correo y todo el registro (RF-28, RF-46) | `screens/emergency-card`, `domain/` |
| **Luz del día** | Mostrar la luz según el tipo | Lectura con su fuente y su hora (RF-13, RF-24) | `screens/today-light`, `data/light` |
| **Consulta de fármacos** | Buscar un medicamento | Clasificación según la Porphyria Drug List, sin conexión (RF-30) | `screens/drug-safety`, `domain/drugs` |
| **Contenido y procedencia** | Mostrar la información del tipo | Textos y vídeos con fuente y fecha, acceso a porphyria.lat (RF-11, RF-33, RF-44) | `screens/my-porphyria`, `domain/content` |
| **Eventos y opinión** | Participar | Eventos, inscripción y opinión sobre la app (RF-31, RF-32, RF-34) | `screens/community`, `screens/feedback` |
| **Avisos** | Avisar sin juzgar | Recordatorios, avisos propios, avisos de corrección y lo programado (RF-20, RF-21, RF-35, RF-36, RF-42) | `screens/notify`, `data/notifications` |
| **Widget** | Llegar al registro desde la pantalla de inicio | Abre el registro y dice si hoy ya se anotó (RF-50) | `widgets/` |
| **Almacén y sincronización** | Ser la única puerta a los datos | Repositorios, sincronización, paquete de contenido, correcciones y versión mínima (RF-41, RF-45) | `data/` |

### 3.2 Servicio de datos del paciente

| Componente | Responsabilidad | Funcionalidades principales | Carpeta en el código |
|---|---|---|---|
| **Sesión y permisos** | Comprobar quién pide cada cosa | Valida la sesión de Identity Platform (RNF-03) | Reglas de Firestore |
| **Reglas de sincronización** | Decidir quién escribe qué | Valida cada escritura que llega del teléfono (RNF-14) | Reglas de Firestore |
| **Cambio de teléfono** | Dejar un solo teléfono activo | Cierra la sesión del anterior (RF-09) | Cloud Functions |
| **Borrado y retención** | Borrar y caducar | Borra la cuenta en 30 días, también en copias (RF-08) | Cloud Functions |
| **Perfil del paciente** | Guardar los datos de la tarjeta | Datos personales y médicos (RF-06, RF-07, RF-10) | Firestore |
| **Registros y episodios** | Guardar el registro | Días, lesiones y tomas (RF-14, RF-15) | Firestore |
| **Fotografías** | Guardar las fotos con consentimiento | Reglas de Storage; borra al revocar (RF-22, RF-47) | Reglas de Storage |
| **Eventos e inscripciones** | Apuntar a un evento | Deja constancia del envío (RF-32) | Cloud Functions |
| **Auditoría** | Registrar accesos | Quién leyó o cambió qué; almacén por decidir (RNF-04) | Por decidir |
| **Telemetría anónima** | Medir el uso sin datos de salud | Eventos de una lista cerrada (RNF-05) | BigQuery |

### 3.3 Consola de contenido

| Componente | Responsabilidad | Funcionalidades principales | Carpeta en el código |
|---|---|---|---|
| **Editor** | Escribir sin programar | Textos, vídeos y eventos (RF-38) | Consola web |
| **Estados y permisos** | Llevar cada texto por sus estados | Borrador, en revisión, aprobado, publicado y retirado (RF-39) | Consola web |
| **Aprobación clínica** | Que nada llegue sin aprobación | Registra quién del comité aprobó (RF-39) | Consola web |
| **Alcance por tipo** | Declarar a quién se aplica | Un texto sin tipos no se publica (RF-40) | Consola web |
| **Fechas y revisión** | Avisar de lo que toca revisar | Fecha de vigencia y de revisión (RF-43) | Consola web |
| **Versionado e historial** | Guardar cada versión | Historial consultable (RNF-17) | Firestore de contenido |
| **Definición de los tipos** | Los tipos como datos | Nueve tipos y dos familias (RNF-17) | Paquete de contenido |
| **Configuración por país** | Datos de cada país | Número de emergencias, división territorial y fuentes (ADR-007) | Paquete de contenido |
| **Lista de fármacos** | La copia autorizada de la Porphyria Drug List, la misma en todas las regiones | Nombre, versión y clases (RF-30) | Paquete de contenido |
| **Eventos** | Publicar eventos | Abiertos y de cada tipo (RF-31) | Firestore de contenido |
| **Vídeos y transcripciones** | Publicar vídeos | Subtítulos revisados y transcripción (RF-44) | Cloud Storage |
| **Publicación del paquete** | Armar y firmar el paquete | Solo lo aprobado y vigente (RF-38, ADR-004) | Consola web |
| **Correcciones urgentes** | Corregir lo publicado | Vuelve a firmar el paquete y pide el aviso (RF-41, RF-42) | Consola web |

---

## 4. Relaciones entre componentes

| Origen | Destino | Descripción | Tipo de comunicación |
|---|---|---|---|
| Registro diario | Configuración por tipo | Pide los campos del tipo | Llamada en la app |
| Tarjeta de urgencias | Configuración por país | Pide el número de emergencias | Llamada en la app |
| Todos los componentes de la app | Almacén y sincronización | Leen y guardan a través de los repositorios | Llamada en la app (inyección por React Context) |
| Sesión y permisos | Perfil del paciente | Deja leer solo el perfil propio | Regla de seguridad |
| Reglas de sincronización | Registros y episodios | Valida cada escritura pendiente | Regla de seguridad |
| Editor | Estados y permisos | Envía el texto a revisión | Llamada en la consola |
| Estados y permisos | Aprobación clínica | Pide la aprobación | Llamada en la consola |
| Aprobación clínica | Publicación del paquete | Libera lo aprobado | Llamada en la consola |
| Correcciones urgentes | Publicación del paquete | Vuelve a firmar el paquete | Llamada en la consola |

---

## 5. Relaciones con contenedores y sistemas externos

| Componente | Destino | Descripción | Protocolo | Patrón aplicado |
|---|---|---|---|---|
| Almacén y sincronización | Almacén local | Lee y escribe al instante | SDK de Firestore | Repository |
| Almacén y sincronización | Base de datos del paciente | Sincroniza al volver la red | SDK de Firestore | Repository |
| Almacén y sincronización | Paquete de contenido | Descarga el paquete y comprueba la firma | HTTPS | Repository |
| Acceso y perfil | Servicio de identidad | Entra con Google, Apple o enlace | HTTPS | Adapter |
| Luz del día | Intermediario de luz | Pide la luz del día | HTTPS | Adapter |
| Tarjeta de urgencias | Sistema operativo del teléfono | Muestra lo esencial donde el sistema lo permita y llama con confirmación | API nativa | Adapter |
| Avisos | Servicio de notificaciones | Recibe el aviso de corrección | FCM | Observer |
| Eventos e inscripciones | Servicio de avisos y correo | Pide el correo con la invitación | HTTPS | — |
| Publicación del paquete | Paquete de contenido | Escribe el paquete firmado | Cloud Storage | — |
| Correcciones urgentes | Servicio de avisos y correo | Pide el aviso silencioso | HTTPS | — |

---

## 6. Reglas

| # | Regla | Motivo |
|---|---|---|
| 1 | En la app, cada componente es una funcionalidad con su vista y su ViewModel | Separar lo que se ve de las reglas (ADR-002) |
| 2 | Ningún componente de la app habla con el almacén o con un servicio por su cuenta: todos pasan por «Almacén y sincronización» | Una sola puerta por la que salen los datos (DA02) |
| 3 | Las reglas viven en el dominio, como funciones puras | Probarlas en los nueve tipos sin teléfono (DA07) |
| 4 | Ningún componente de la consola llega a los datos de una persona | Dos dominios que no se tocan (ADR-003) |
| 5 | Nada clínico se publica sin pasar por «Aprobación clínica» | Ningún texto llega sin aprobación (DA03) |

---
