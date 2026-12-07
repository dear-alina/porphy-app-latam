# Flujos de datos sensibles de PorphyApp

> **Proyecto:** PorphyApp · **Tipo:** vista complementaria de flujos de datos, no es un nivel C4  
> **Versión:** 1.0

---

## 1. Objetivo

Esta vista muestra qué dato de la persona sale de cada sitio, para qué y con qué autorización. Separa
tres zonas: el teléfono, los servicios de PorphyApp en Google Cloud y los destinatarios externos.

Resume los límites de la arquitectura. No demuestra que se cumpla una ley ni una guía de seguridad.
Para revisar la seguridad móvil sirven de referencia las categorías de almacenamiento y de privacidad de
OWASP MASVS ([MASVS-STORAGE](https://mas.owasp.org/MASVS/05-MASVS-STORAGE/),
[MASVS-PRIVACY](https://mas.owasp.org/MASVS/12-MASVS-PRIVACY/)).

---

## 2. Diagrama

![Flujos de datos sensibles de PorphyApp](../../img/flujos-datos-sensibles.png)

> Archivo editable: `img/fuentes-svg/flujos-datos-sensibles.drawio`

Las flechas van en el sentido en que viaja el dato. Los cilindros guardan datos y los rectángulos solo los procesan.

---

## 3. Flujos

| Dato | De → a | Para qué | Autorización o límite |
|---|---|---|---|
| Registro, perfil, tratamientos y tarjeta | Caché de Firestore → Base de datos del paciente | Conservarlos y verlos en otro teléfono | Solo con la copia en la nube: una casilla aparte y sin marcar al terminar el alta, después de conocer qué se envía; se guarda la fecha de la autorización. Sin ella, la red de Firestore queda apagada y nada sale del teléfono. Los datos se alojan en `southamerica-west1` (Santiago) |
| Borradores, historial del ciclo, copia de la tarjeta y preferencias | Aplicación móvil → Almacén local | Guardar lo que no se sincroniza | Se quedan en el teléfono |
| Fotos de la piel | Aplicación móvil → Almacén de fotos | Guardar una copia en la nube | Consentimiento aparte y revocable; se cifran antes de subir (RF-47). Sin él, no salen del teléfono |
| «Hoy se registró: sí o no» | Aplicación móvil → Almacén compartido del widget → Widget del registro | Mostrar el widget | Sin síntomas, valores ni tipo de porfiria (RF-50) |
| Ubicación redondeada a unos 10 km | Aplicación móvil → Intermediario de luz → Proveedor de datos de luz | Dar la luz del día | Sin identificador; el proveedor externo no recibe la IP del teléfono (RNF-05) |
| Eventos de uso anónimos | Aplicación móvil → Almacén de telemetría | Por documentar | Lista cerrada, sin datos de salud (RNF-05) |
| Identidad de la cuenta | Aplicación móvil → Servicio de identidad | Verificar quién entra | Con la cuenta que elige la persona: Google, Apple o enlace por correo (en la primera versión, Google y el enlace). A Google solo se le pide el correo |
| Correo de la persona y el enlace para entrar | Servicio de identidad → Correo y calendario del paciente | Entrar sin contraseña | Solo cuando la persona pide el enlace |
| Correo de la persona y el mensaje | Servicio de avisos y correo → Correo y calendario del paciente | Enviar la invitación a un evento o el aviso de borrado | Cuando la persona se inscribe o pide el borrado; proveedor de envío de PorphyApp por decidir |
| Aviso de corrección | Servicio de avisos y correo → Servicio de notificaciones → Aplicación móvil | Avisar al teléfono de una corrección de contenido | Sin síntomas, valores ni el nombre de la porfiria (RNF-05) |
| Exportación del registro o tarjeta de urgencias | Aplicación móvil → quien elija la persona | Llevarla, por ejemplo, a su médico | Solo si la persona lo decide y lo confirma, con vista previa (RF-28, RF-46) |

Los datos de salud viajan y se guardan cifrados (RNF-02). Los informes de fallos solo salen con
consentimiento (RNF-05), pero su destino no está definido y por eso no se dibujan.

---

## 4. Pendientes por definir

| Tema | Detalle |
|---|---|
| Finalidad de la telemetría | Los documentos dicen qué se envía, pero no para qué se usa |
| Autorización de la ubicación | Los documentos limitan la ubicación que sale, pero no dicen cuándo la autoriza la persona |
| Destino de los informes de fallos | Solo consta que salen con consentimiento |
| Proveedor de envío de correo | Qué servicio usará PorphyApp para enviar invitaciones y avisos; el correo del paciente es el que él utiliza |

---
