# Despliegue previsto de PorphyApp

> **Proyecto:** PorphyApp · **Entorno:** producción prevista; no verificado como despliegue actual  
> **Modelo:** C4 · Vista de despliegue · **Versión:** 1.0

---

## 1. Objetivo

Esta vista muestra dónde se ejecuta cada contenedor del nivel 2: en el teléfono de la persona, en los dos
proyectos de Google Cloud o en el entorno del equipo técnico. Usa los mismos nombres que el nivel 2.

Es el despliegue que se prevé para producción, no uno que ya esté funcionando. Solo dibuja lo que la
documentación define: no hay redes, balanceadores ni réplicas porque no se han decidido.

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
| **Google Cloud** | Región de alojamiento por decidir | Los dos proyectos siguientes |
| **Proyecto de los datos de las personas** | Proyecto de Google Cloud | Servicio de datos del paciente (Cloud Functions), Intermediario de luz y Servicio de avisos y correo (Cloud Run), Base de datos del paciente (Firestore), Almacén de fotos (Cloud Storage), Almacén de telemetría (BigQuery) y Almacén de auditoría |
| **Proyecto del contenido clínico** | Proyecto de Google Cloud | Paquete de contenido y Vídeos (Cloud Storage) |
| **Entorno del equipo técnico** | Fuera de la nube | Herramienta de publicación del paquete |

Los sistemas externos son los del nivel 2: Tiendas de aplicaciones, Servicio de identidad, porphyria.lat,
Servicio de notificaciones, Proveedor de datos de luz, Correo y calendario del paciente y Porphyria Drug List.

---

## 4. Pendientes por definir

| Tema | Detalle |
|---|---|
| Región de alojamiento | Dónde se alojan los datos de cada país, según su ley |
| Tecnología del widget | Qué extensión nativa se usa; empieza en Android |
| Almacén de auditoría | Con qué tecnología se registra quién leyó o cambió qué |
| Proveedor de envío de correo | Qué servicio usará PorphyApp para enviar invitaciones y avisos; el correo del paciente es el que él utiliza |

---
