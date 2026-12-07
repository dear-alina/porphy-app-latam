# Despliegue previsto de PorphyApp

> **Proyecto:** PorphyApp · **Entorno:** el proyecto actual, `porphyapp-latam`, y la producción prevista  
> **Modelo:** C4 · Vista de despliegue · **Versión:** 1.0

---

## 1. Objetivo

Esta vista muestra dónde se ejecuta cada contenedor del nivel 2: en el teléfono de la persona, en los dos
proyectos de Google Cloud o en el entorno del equipo técnico. Usa los mismos nombres que el nivel 2.

Es el despliegue que se prevé para producción. La sección 4 dice qué parte ya está desplegada. Solo
dibuja lo que la documentación define: no hay redes, balanceadores ni réplicas porque no se han decidido.

Está dirigida al equipo técnico y a quienes operen los servicios. Complementa
`Nivel2-DiagramadeContenedores.md`.

---

## 2. Diagrama

![Despliegue previsto de PorphyApp](../../img/despliegue.png)

> Archivo editable: `img/fuentes-svg/despliegue.drawio`

Solo se dibujan las comunicaciones que salen de un nodo. Las que ocurren dentro de cada nodo están en el nivel 2.

---

## 3. Nodos

| Nodo | Tipo | Qué se ejecuta allí |
|---|---|---|
| **Teléfono de la persona** | Android o iOS | Aplicación móvil, Caché de Firestore, Almacén local, Archivos del paquete, Almacén compartido del widget y Widget del registro, que empieza en Android |
| **Google Cloud** | Región `southamerica-west1` (Santiago) | Los dos proyectos siguientes |
| **Proyecto de los datos de las personas** | Proyecto de Google Cloud | Servicio de datos del paciente (Cloud Functions), Intermediario de luz y Servicio de avisos y correo (Cloud Run), Base de datos del paciente (Firestore), Sitio del enlace (Firebase Hosting), Almacén de fotos (Cloud Storage), Almacén de telemetría (BigQuery) y Almacén de auditoría |
| **Proyecto del contenido clínico** | Proyecto de Google Cloud | Paquete de contenido y Vídeos (Cloud Storage) |
| **Entorno del equipo técnico** | Fuera de la nube | Herramienta de publicación del paquete |

Los sistemas externos son los del nivel 2: Tiendas de aplicaciones, Servicio de identidad, porphyria.lat,
Servicio de notificaciones, Proveedor de datos de luz, Correo y calendario del paciente y Porphyria Drug List.

---

## 4. Lo que ya está desplegado

Hoy existe un proyecto, `porphyapp-latam`. Tiene lo que usan el acceso, el alta y el
registro diario de la primera versión.

| Pieza | Dónde | Qué hace |
|---|---|---|
| Base de datos del paciente | Firestore `(default)`, edición Standard, en `southamerica-west1` | Guarda el perfil en `patients/{uid}` y cada día en `patients/{uid}/days/{fecha}`, solo si la persona activó la copia en la nube |
| Reglas de seguridad | [`tecnologia/firebase/firestore.rules`](../../tecnologia/firebase/firestore.rules), publicadas con `firebase deploy --only firestore:rules` | Solo el dueño lee y escribe su `patients/{uid}`; un día debe tener la fecha de su id, `updatedAt` y `deviceId`; todo lo demás se rechaza |
| Servicio de identidad | Identity Platform | Entrar con Google o con el enlace por correo |
| Sitio del enlace | Firebase Hosting ([`tecnologia/firebase/public`](../../tecnologia/firebase/public)) | Publica `/.well-known/assetlinks.json` para que Android abra el enlace en la app, y una página de respaldo si se abre en el navegador |
| Aplicación móvil | APK de prueba para Android, compilada con EAS | La app que se prueba en el teléfono |

## 5. Pendientes por definir

| Tema | Detalle |
|---|---|
| Tecnología del widget | Qué extensión nativa se usa; empieza en Android |
| Almacén de auditoría | Con qué tecnología se registra quién leyó o cambió qué |
| Proveedor de envío de correo | Qué servicio usará PorphyApp para enviar invitaciones y avisos; el correo del paciente es el que él utiliza |

---
