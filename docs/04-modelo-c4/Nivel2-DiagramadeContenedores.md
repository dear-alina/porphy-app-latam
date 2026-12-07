# Nivel 2 · Diagrama de contenedores

> **Proyecto:** PorphyApp · **Sistema detallado:** PorphyApp  
> **Modelo:** C4 · Nivel 2 de 4 · **Versión:** 2.0

---

## 1. Objetivo

Mostrar las aplicaciones y los almacenes de datos que forman PorphyApp, la tecnología de cada uno y cómo se comunican entre ellos.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿De qué piezas está hecho PorphyApp y cómo hablan entre ellas? |
| Audiencia | El equipo técnico y quien opere los servicios |
| Qué es un contenedor | Algo que se ejecuta o guarda datos por separado: una app, una extensión, un servicio, una base de datos o un almacén de archivos |
| Nivel anterior | `Nivel1-DiagramadeContextodelSistema.md` |
| Siguiente nivel | `Nivel3-Diagrama-de-Componentes.md` |

---

## 2. Diagrama

![Nivel 2 · Diagrama de contenedores](../../img/nivel2-contenedores.png)

> Archivo editable: `img/fuentes-svg/nivel2-contenedores.drawio`

El límite azul es el sistema PorphyApp. Dentro están sus cuatro agrupaciones: el teléfono, los dos proyectos
de Google Cloud y la herramienta de publicación. Los servicios externos quedan fuera, aunque los dé el mismo
proveedor. Cada flecha va en un solo sentido y dice qué hace y, entre paréntesis, con qué tecnología.

Dónde se ejecuta cada contenedor está en [Despliegue previsto](Despliegue.md).

---

## 3. Contenedores

### 3.1 En el teléfono de la persona

| Contenedor | Tecnología | Responsabilidad | Datos que maneja |
|---|---|---|---|
| **Aplicación móvil** | Expo (React Native), TypeScript | Todo lo que usa la persona, organizado por funcionalidades con su ViewModel (MVVM por funcionalidades) | Los de la persona |
| **Caché de Firestore** | Caché persistente del SDK, dentro de la app | Ser la fuente de verdad de los datos de la persona y dejar escribir sin señal | Registro, perfil, tratamientos y tarjeta |
| **Almacén local** | MMKV | Guardar lo que no se sincroniza | Borradores, historial del ciclo, copia de la tarjeta, preferencias y escrituras pendientes de confirmar |
| **Archivos del paquete** | Archivos del teléfono | Guardar el paquete de contenido verificado | Versión activa y anterior del paquete |
| **Widget del registro** | Extensión nativa, primero en Android; tecnología por decidir | Abrir el registro y decir si hoy ya se anotó (RF-50) | Solo «hoy ya se registró: sí o no» |
| **Almacén compartido del widget** | Almacenamiento compartido entre la app y su extensión | Pasar al widget el estado de hoy | El mismo dato, sin síntomas, valores ni el nombre de la porfiria |

### 3.2 Proyecto de los datos de las personas (Google Cloud)

| Contenedor | Tecnología | Responsabilidad | Datos que maneja |
|---|---|---|---|
| **Base de datos del paciente** | Firestore `(default)`, edición Standard, en `southamerica-west1`, con reglas de seguridad | Guardar los datos de cada persona que activó la copia en la nube: el perfil en `patients/{uid}` y cada día en `patients/{uid}/days/{fecha}`; las reglas deciden quién lee y escribe qué | Datos de salud, cifrados en el servidor |
| **Sitio del enlace** | Firebase Hosting | Publicar `/.well-known/assetlinks.json`, para que Android abra en la app el enlace para entrar, y una página de respaldo si se abre en el navegador | Ninguno |
| **Almacén de fotos** | Cloud Storage, con reglas de seguridad | Guardar las fotos de la piel, solo con consentimiento | Fotos cifradas en el teléfono antes de subir |
| **Servicio de datos del paciente** | Cloud Functions | Borrar la cuenta, cerrar el teléfono anterior e inscribir en eventos | Ninguno propio |
| **Servicio de avisos y correo** | Cloud Run | Enviar la invitación de un evento, el aviso de borrado y el aviso silencioso de una corrección | Correo de la persona, solo para el envío |
| **Intermediario de luz** | Función de Cloud Run | Consultar la luz del día sin dejar ver la IP del teléfono | Ubicación redondeada |
| **Almacén de auditoría** | Por decidir | Registrar quién leyó o cambió qué | Accesos, sin contenido clínico |
| **Almacén de telemetría** | BigQuery | Guardar eventos de uso anónimos de una lista cerrada | Eventos sin datos de salud |

### 3.3 Proyecto del contenido clínico (Google Cloud) y su publicación

| Contenedor | Tecnología | Responsabilidad | Datos que maneja |
|---|---|---|---|
| **Paquete de contenido** | Cloud Storage | Servir al teléfono el contenido publicado, firmado | Tipos, país, textos y lista de fármacos |
| **Vídeos** | Cloud Storage | Servir los vídeos aprobados | Vídeos y transcripciones |
| **Herramienta de publicación del paquete** | Script del equipo técnico, fuera de la nube | Armar, firmar y subir el paquete y los vídeos aprobados, y pedir el aviso de una corrección | Textos aprobados por el comité y la copia autorizada de la Porphyria Drug List |

---

## 4. Relaciones

| Origen | Destino | Descripción | Protocolo |
|---|---|---|---|
| Aplicación móvil | Caché de Firestore | Lee y escribe al instante, sin esperar a la red | SDK de Firestore |
| Caché de Firestore | Base de datos del paciente | Sincroniza directo cuando vuelve la red, solo con la copia en la nube activa | SDK de Firestore (HTTPS) |
| Aplicación móvil | Sitio del enlace | Android comprueba en el sitio que el enlace para entrar es de la app | HTTPS (App Links) |
| Aplicación móvil | Almacén local | Guarda borradores y la copia de la tarjeta | API de MMKV |
| Aplicación móvil | Archivos del paquete | Guarda y lee el paquete verificado | Sistema de archivos |
| Aplicación móvil | Almacén compartido del widget | Escribe si hoy ya se registró | API nativa |
| Widget del registro | Almacén compartido del widget | Lee el estado de hoy | API nativa |
| Aplicación móvil | Servicio de datos del paciente | Pide borrar la cuenta o cerrar el teléfono anterior | HTTPS |
| Aplicación móvil | Almacén de fotos | Sube fotos cifradas, solo con consentimiento | HTTPS |
| Aplicación móvil | Intermediario de luz | Pide la luz del día | HTTPS |
| Aplicación móvil | Almacén de telemetría | Envía eventos anónimos | HTTPS |
| Aplicación móvil | Servicio de identidad | Verifica la sesión | HTTPS |
| Aplicación móvil | Paquete de contenido | Descarga el paquete y comprueba la firma | HTTPS |
| Aplicación móvil | Vídeos | Reproduce los vídeos | HTTPS |
| Aplicación móvil | Sistema operativo del teléfono | Usa la cámara, la llamada de emergencia y los avisos programados | API nativa |
| Servicio de datos del paciente | Base de datos del paciente | Borra y caduca registros | Interno de Google Cloud |
| Servicio de datos del paciente | Almacén de auditoría | Registra los accesos | Interno de Google Cloud |
| Servicio de datos del paciente | Servicio de avisos y correo | Pide el correo de borrado | HTTPS |
| Servicio de avisos y correo | Correo y calendario del paciente | Envía la invitación y el aviso de borrado | Correo |
| Servicio de avisos y correo | Servicio de notificaciones | Envía el aviso silencioso de una corrección | FCM |
| Servicio de notificaciones | Aplicación móvil | Entrega el aviso de una corrección | FCM |
| Herramienta de publicación | Paquete de contenido | Publica el paquete firmado | Cloud Storage |
| Herramienta de publicación | Vídeos | Sube los vídeos aprobados | Cloud Storage |
| Herramienta de publicación | Servicio de avisos y correo | Pide el aviso de una corrección | HTTPS |
| Porphyria Drug List | Herramienta de publicación | El equipo técnico incluye la copia autorizada | Importación |

---

## 5. Decisiones arquitectónicas reflejadas

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| El teléfono es la fuente de verdad y, con la copia en la nube activa, sincroniza directo con Firestore (ADR-001) | Un servidor propio por el que pase cada escritura | En una emergencia no se puede depender de la red, y el registro tiene que guardarse al instante |
| App con MVVM por funcionalidades e inyección de dependencias (ADR-002) | Pantallas que llaman al almacén por su cuenta | Solo `platform/` habla con los almacenes, y las reglas se prueban sin teléfono |
| Dos proyectos de Google Cloud: personas y contenido (ADR-003) | Un solo proyecto con todo | Quien prepara el contenido no puede llegar a los datos de nadie |
| El contenido viaja como un paquete firmado que publica el equipo técnico (ADR-004) | El teléfono lee el contenido en vivo, o se publica con cada versión de la app | Funciona sin conexión y una corrección llega sin pasar por las tiendas |
| Cada fuente externa detrás de su propio adaptador (ADR-005) | Llamar a cada fuente desde la app | La fuente de luz puede cambiar y la lista de fármacos publica versiones nuevas |
| Identidad delegada en Identity Platform (ADR-006) | Cuentas y contraseñas propias | La app no guarda contraseñas |
| Configuración por país dentro del paquete (ADR-007) | Una versión de la app por país | Abrir un país sin tocar el código |

---

## 6. Seguridad entre contenedores

Qué dato sale de cada sitio, para qué y con qué autorización se ve en
[Flujos de datos sensibles](Flujos-de-datos-sensibles.md).

| Comunicación | Medida |
|---|---|
| Teléfono → base de datos del paciente | Reglas de Firestore: cada persona solo lee y escribe lo suyo, y un día debe tener la fecha de su id, `updatedAt` y `deviceId`; si dos teléfonos cambian el mismo día, gana la última escritura; todo viaja cifrado (RNF-02) |
| Teléfono → almacén de fotos | Solo con el consentimiento registrado; las fotos se cifran antes de subir (RF-47) |
| Teléfono → paquete de contenido | Solo lectura; la app comprueba la firma antes de usarlo |
| Teléfono → intermediario de luz | La ubicación va redondeada y el proveedor nunca ve la IP del teléfono (RNF-05) |
| Teléfono → telemetría | Solo eventos de una lista cerrada, sin datos de salud (RNF-05) |
| App → widget | El widget solo recibe si hoy ya se registró, sin síntomas, valores ni el nombre de la porfiria (RF-50) |
| Herramienta de publicación → proyecto del contenido | Solo tiene acceso al proyecto del contenido, nunca al de las personas (RNF-08) |
| Proyecto de las personas ↔ proyecto del contenido | No comparten almacenes; solo cruza el pedido de un aviso de corrección, sin datos de nadie (RNF-08) |

---
