# Flujos de datos sensibles de PorphyApp

> **Proyecto:** PorphyApp · **Tipo:** vista complementaria de flujos de datos, no es un nivel C4  
> **Versión:** 2.0

---

## 1. Objetivo

Esta vista muestra qué dato de la persona sale de cada sitio, para qué y con qué autorización. Separa
tres zonas: el celular, el proyecto `porphyapp-latam` en Google Cloud y los destinatarios externos.

Resume los límites de la arquitectura. No demuestra que se cumpla una ley ni una guía de seguridad.
Para revisar la seguridad móvil sirven de referencia las categorías de almacenamiento y de privacidad de
OWASP MASVS ([MASVS-STORAGE](https://mas.owasp.org/MASVS/05-MASVS-STORAGE/),
[MASVS-PRIVACY](https://mas.owasp.org/MASVS/12-MASVS-PRIVACY/)).

---

## 2. Diagrama

![Flujos de datos sensibles de PorphyApp](../../img/flujos-datos-sensibles.png)

> Archivo editable: `img/fuentes-svg/flujos-datos-sensibles.drawio`

Las flechas van en el sentido en que viaja el dato. Los cilindros guardan datos y los rectángulos solo los
procesan. Lo que está a la izquierda de la app no sale del celular.

---

## 3. Flujos

| Dato | De → a | Para qué | Autorización o límite |
|---|---|---|---|
| Registro, perfil, tratamientos y lesiones | App móvil → Almacén del registro | Guardarlos al instante, sin red | Se quedan en el celular |
| Borradores, avisos elegidos y ajustes | App móvil → Almacén clave-valor | Guardar lo que no se sincroniza | Se quedan en el celular |
| Fotos de la piel | App móvil → Archivos de la app | Guardarlas fuera de la galería | Sin el consentimiento de fotos en la nube, no salen del celular |
| «Hoy se registró: sí o no» | App móvil → Widget del registro | Mostrar el widget | Sin síntomas, valores ni el nombre de la porfiria (RF-50) |
| Registro, perfil, tratamientos y tarjeta | App móvil → Firestore, `patients/{uid}` | Conservarlos y verlos en otro celular | Solo con la copia en la nube: una casilla aparte y sin marcar, después de saber qué se envía; se guarda la fecha de la autorización. Sin ella, la red del SDK de Firestore queda apagada y nada sale del celular. Solo el dueño lee y escribe |
| Fotos de la piel | App móvil → Cloud Storage, `photos/{uid}/` | Guardar una copia en la nube | Consentimiento propio, aparte y revocable; al revocarlo se borra la copia en la nube. Se cifran con AES-256-GCM en el celular antes de subir (RF-47, ADR-010) |
| Celda de unos 10 km y el token | App móvil → Servicio de PorphyApp | Dar la luz del día | Solo con el permiso de ubicación aproximada. El servicio no guarda nada de quien llama (ADR-008) |
| Solo la celda | Servicio de PorphyApp → Open-Meteo | Consultar la luz de la zona | Sin la IP del celular ni el uid (RNF-05) |
| Nombres, apellidos y correo; la opinión | App móvil → Firestore, `event-signups` y `feedback` | Apuntarse a un encuentro de UPA y opinar sobre la app | Solo al tocar «Apuntarme» o enviar la opinión, por REST. La opinión va sin uid, correo ni nombre. La app no los vuelve a leer (ADR-009) |
| Inscripciones y opiniones | Firestore → Equipo técnico | Hacerlas llegar a UPA | Las lee en la consola de Firebase |
| Correo de la cuenta | App móvil → Identity Platform | Entrar con Google o con el enlace por correo | A Google solo se le pide el correo (ADR-006) |
| Exportación del registro o tarjeta de urgencias | App móvil → quien elija la persona | Llevarla, por ejemplo, a su médico | Solo si la persona la comparte, con las apps del celular (RF-28, RF-46) |

Firestore, Cloud Storage y Cloud Run cifran los datos en reposo, y todo viaja por HTTPS (RNF-02).

La telemetría anónima, los informes de fallos y el correo de borrado de la cuenta son de una versión
posterior; por eso no se dibujan.

---
